import React, { createContext, useContext, useCallback, type ReactNode, useEffect } from 'react';
import type { User, SavedAddress, UserPreferences, Membership } from '../types';

const SESSION_KEY = 'syncplus.session';
const DEMO_OTP = '123456';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  /** OTP flow state */
  pendingPhone: string | null;
  otpSent: boolean;
  error: string | null;
}

type AuthAction =
  | { type: 'RESTORE'; payload: { user: User | null } }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'OTP_SENT'; payload: string }
  | { type: 'LOGIN'; payload: User }
  | { type: 'LOGOUT' }
  | { type: 'AUTH_ERROR'; payload: string }
  | { type: 'CLEAR_ERROR' }
  | { type: 'UPDATE_PROFILE'; payload: Partial<User> }
  | { type: 'ADD_ADDRESS'; payload: SavedAddress }
  | { type: 'UPDATE_ADDRESS'; payload: SavedAddress }
  | { type: 'REMOVE_ADDRESS'; payload: string }
  | { type: 'SET_DEFAULT_ADDRESS'; payload: string }
  | { type: 'UPDATE_PREFERENCES'; payload: Partial<UserPreferences> }
  | { type: 'SET_MEMBERSHIP'; payload: Membership };

function buildUser(phone: string, name?: string): User {
  return {
    id: `user-${phone.slice(-4)}`,
    name: name?.trim() || 'Jeevandeep',
    email: `${phone.slice(-10)}@syncplus.app`,
    phone,
    avatarUrl: undefined,
    addresses: [
      {
        id: 'addr-1',
        label: 'Home',
        address: 'Prestige Shantiniketan, 5th Block, Koramangala',
        landmark: 'Near Forum Mall',
        coordinates: { lat: 12.9352, lng: 77.6245, address: 'Prestige Shantiniketan, Koramangala, Bangalore' },
        isDefault: true,
      },
      {
        id: 'addr-2',
        label: 'Work',
        address: 'Jyoti Nivas Tech Park, Hosur Road',
        landmark: 'ITPL Tech Park',
        coordinates: { lat: 12.9371, lng: 77.6251, address: 'Jyoti Nivas Tech Park, Bangalore' },
        isDefault: false,
      },
    ],
    preferences: {
      dietaryRestrictions: ['vegetarian'],
      healthGoals: ['weight_loss', 'energy_boost'],
      spiceLevel: 'medium',
      cuisinePreferences: ['South Indian', 'Biryani', 'Chinese'],
      allergens: [],
    },
    membership: {
      tier: 'gold',
      expiresAt: new Date('2027-12-31'),
      benefits: [
        { id: 'b1', name: 'Free Delivery', description: 'Unlimited free delivery on orders above ₹199', icon: 'truck' },
        { id: 'b2', name: 'Priority Support', description: '24/7 dedicated customer support', icon: 'headphones' },
        { id: 'b3', name: 'Exclusive Discounts', description: 'Up to 30% off at partner restaurants', icon: 'tag' },
        { id: 'b4', name: 'Early Access', description: 'Early access to new restaurants and features', icon: 'star' },
      ],
    },
  };
}

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'RESTORE':
      return {
        ...state,
        user: action.payload.user,
        isAuthenticated: !!action.payload.user,
        isLoading: false,
      };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'OTP_SENT':
      return { ...state, pendingPhone: action.payload, otpSent: true, error: null, isLoading: false };
    case 'LOGIN':
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        isLoading: false,
        pendingPhone: null,
        otpSent: false,
        error: null,
      };
    case 'LOGOUT':
      return { ...state, user: null, isAuthenticated: false, pendingPhone: null, otpSent: false, error: null };
    case 'AUTH_ERROR':
      return { ...state, error: action.payload, isLoading: false };
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    case 'UPDATE_PROFILE':
      return { ...state, user: state.user ? { ...state.user, ...action.payload } : null };
    case 'ADD_ADDRESS':
      return {
        ...state,
        user: state.user ? { ...state.user, addresses: [...state.user.addresses, action.payload] } : null,
      };
    case 'UPDATE_ADDRESS':
      return {
        ...state,
        user: state.user
          ? {
              ...state.user,
              addresses: state.user.addresses.map((a) => (a.id === action.payload.id ? action.payload : a)),
            }
          : null,
      };
    case 'REMOVE_ADDRESS':
      return {
        ...state,
        user: state.user
          ? { ...state.user, addresses: state.user.addresses.filter((a) => a.id !== action.payload) }
          : null,
      };
    case 'SET_DEFAULT_ADDRESS':
      return {
        ...state,
        user: state.user
          ? {
              ...state.user,
              addresses: state.user.addresses.map((a) => ({ ...a, isDefault: a.id === action.payload })),
            }
          : null,
      };
    case 'UPDATE_PREFERENCES':
      return {
        ...state,
        user: state.user ? { ...state.user, preferences: { ...state.user.preferences, ...action.payload } } : null,
      };
    case 'SET_MEMBERSHIP':
      return { ...state, user: state.user ? { ...state.user, membership: action.payload } : null };
    default:
      return state;
  }
}

interface AuthContextType {
  state: AuthState;
  /** Step 1: request OTP for a phone number. Returns false if invalid. */
  requestOtp: (phone: string) => boolean;
  /** Step 2: verify the OTP. Demo OTP is 123456. Returns false if wrong. */
  verifyOtp: (otp: string, name?: string) => boolean;
  /** Skip auth for a demo tour — logs in as the demo profile. */
  continueAsGuest: () => void;
  logout: () => void;
  clearError: () => void;
  updateProfile: (data: Partial<User>) => void;
  addAddress: (address: SavedAddress) => void;
  updateAddress: (address: SavedAddress) => void;
  removeAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  updatePreferences: (prefs: Partial<UserPreferences>) => void;
  setMembership: (membership: Membership) => void;
  getDefaultAddress: () => SavedAddress | null;
  demoOtp: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = React.useReducer(authReducer, {
    user: null,
    isLoading: true,
    isAuthenticated: false,
    pendingPhone: null,
    otpSent: false,
    error: null,
  });

  // Restore session from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (raw) {
        const user = JSON.parse(raw) as User;
        dispatch({ type: 'RESTORE', payload: { user } });
      } else {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    } catch {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  // Keep session in sync
  useEffect(() => {
    if (state.isAuthenticated && state.user) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(state.user));
    } else if (!state.isLoading && !state.isAuthenticated) {
      localStorage.removeItem(SESSION_KEY);
    }
  }, [state.isAuthenticated, state.user, state.isLoading]);

  const normalizePhone = (phone: string) => {
    const digits = phone.replace(/\D/g, '');
    // accept 10-digit Indian numbers (with optional +91 / 0 prefix)
    return digits.length > 10 ? digits.slice(-10) : digits;
  };

  const requestOtp = useCallback((phone: string): boolean => {
    const normalized = normalizePhone(phone);
    if (normalized.length !== 10 || !/^[6-9]/.test(normalized)) {
      dispatch({ type: 'AUTH_ERROR', payload: 'Enter a valid 10-digit Indian mobile number' });
      return false;
    }
    dispatch({ type: 'OTP_SENT', payload: `+91 ${normalized.slice(0, 5)} ${normalized.slice(5)}` });
    return true;
  }, []);

  const verifyOtp = useCallback(
    (otp: string, name?: string): boolean => {
      if (!state.pendingPhone) {
        dispatch({ type: 'AUTH_ERROR', payload: 'Request an OTP first' });
        return false;
      }
      if (otp !== DEMO_OTP) {
        dispatch({ type: 'AUTH_ERROR', payload: 'Incorrect OTP. Please try again.' });
        return false;
      }
      const user = buildUser(state.pendingPhone, name);
      dispatch({ type: 'LOGIN', payload: user });
      return true;
    },
    [state.pendingPhone]
  );

  const continueAsGuest = useCallback(() => {
    dispatch({ type: 'LOGIN', payload: buildUser('+91 78921 43910') });
  }, []);

  const logout = useCallback(() => {
    dispatch({ type: 'LOGOUT' });
  }, []);

  const clearError = useCallback(() => dispatch({ type: 'CLEAR_ERROR' }), []);
  const updateProfile = useCallback((data: Partial<User>) => dispatch({ type: 'UPDATE_PROFILE', payload: data }), []);
  const addAddress = useCallback((address: SavedAddress) => dispatch({ type: 'ADD_ADDRESS', payload: address }), []);
  const updateAddress = useCallback((address: SavedAddress) => dispatch({ type: 'UPDATE_ADDRESS', payload: address }), []);
  const removeAddress = useCallback((id: string) => dispatch({ type: 'REMOVE_ADDRESS', payload: id }), []);
  const setDefaultAddress = useCallback((id: string) => dispatch({ type: 'SET_DEFAULT_ADDRESS', payload: id }), []);
  const updatePreferences = useCallback(
    (prefs: Partial<UserPreferences>) => dispatch({ type: 'UPDATE_PREFERENCES', payload: prefs }),
    []
  );
  const setMembership = useCallback((membership: Membership) => dispatch({ type: 'SET_MEMBERSHIP', payload: membership }), []);
  const getDefaultAddress = useCallback(() => {
    return state.user?.addresses.find((a) => a.isDefault) || state.user?.addresses[0] || null;
  }, [state.user]);

  const value: AuthContextType = {
    state,
    requestOtp,
    verifyOtp,
    continueAsGuest,
    logout,
    clearError,
    updateProfile,
    addAddress,
    updateAddress,
    removeAddress,
    setDefaultAddress,
    updatePreferences,
    setMembership,
    getDefaultAddress,
    demoOtp: DEMO_OTP,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
