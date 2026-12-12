// Sync+ Core Types
// Original food delivery platform types - no Swiggy proprietary IP

export interface Location {
  lat: number;
  lng: number;
  address: string;
  landmark?: string;
}

export interface Restaurant {
  id: string;
  name: string;
  cuisines: string[];
  rating: number;
  reviewCount: number;
  imageUrl: string;
  deliveryTime: number; // minutes
  deliveryFee: number;
  minimumOrder: number;
  discount?: string;
  isOpen: boolean;
  distance: number; // km
  tags: string[];
  coordinates: Location;
}

// Sync+ kitchen-load telemetry (drives Beat-the-Rush Radar)
export interface KitchenTelemetry {
  kotVolume: number; // active kitchen order tickets right now
  avgPrepTime: number; // minutes per order
  riderDensity: number; // riders nearby (0-10)
  openingHour: number; // 24h
  closingHour: number;
}

export interface RestaurantWithTelemetry extends Restaurant {
  kitchen: KitchenTelemetry;
  geoCell: string; // H3-style 300m cell id
  priceBand: 1 | 2 | 3; // ₹ , ₹₹ , ₹₹₹
  signatureDish: string;
}

export interface DishVector {
  ingredients: string[]; // for culinary-similarity matching
  spiceLevel: 0 | 1 | 2 | 3; // mild -> extra hot
  mealTypes: ('breakfast' | 'lunch' | 'snack' | 'dinner')[];
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  imageUrl: string;
  isVeg: boolean;
  isAvailable: boolean;
  category: string;
  tags: string[];
  vector?: DishVector;
  nutrition?: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
  customizations?: SelectedCustomization[];
}

export interface SelectedCustomization {
  id: string;
  name: string;
  price: number;
}

export interface Order {
  id: string;
  userId: string;
  restaurantId: string;
  restaurantName?: string;
  items: CartItem[];
  status: OrderStatus;
  totalAmount: number;
  deliveryFee: number;
  discount: number;
  scheduledFor?: Date;
  deliveryAddress: Location;
  createdAt: Date;
  estimatedDelivery?: Date;
  tracking?: DeliveryTracking;
  // Sync+ metadata
  orderType?: 'instant' | 'scheduled' | 'group' | 'pooled';
  scheduleLabel?: string; // "Today, 8:00 PM - 8:30 PM"
  poolCode?: string; // shared-delivery pool id
  groupCode?: string; // meal-circle code
}

export interface PlacedOrder extends Order {
  // Client-side order record persisted to localStorage
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'ready'
  | 'picked_up'
  | 'on_the_way'
  | 'delivered'
  | 'cancelled';

export interface DeliveryTracking {
  orderId: string;
  rider?: Rider;
  status: OrderStatus;
  route: Coordinate[];
  currentPosition: Coordinate;
  estimatedArrival: Date;
  distanceRemaining: number; // meters
}

export interface Rider {
  id: string;
  name: string;
  phone: string;
  rating: number;
  vehicleType: 'bike' | 'scooter' | 'bicycle';
  currentLocation: Coordinate;
}

export interface Coordinate {
  lat: number;
  lng: number;
  timestamp: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatarUrl?: string;
  addresses: SavedAddress[];
  preferences: UserPreferences;
  membership?: Membership;
}

export interface SavedAddress {
  id: string;
  label: string;
  address: string;
  landmark?: string;
  coordinates: Location;
  isDefault: boolean;
}

export interface UserPreferences {
  dietaryRestrictions: DietaryRestriction[];
  healthGoals: HealthGoal[];
  spiceLevel: 'mild' | 'medium' | 'hot' | 'extra_hot';
  cuisinePreferences: string[];
  allergens: string[];
}

export type DietaryRestriction =
  | 'vegetarian'
  | 'vegan'
  | 'gluten_free'
  | 'dairy_free'
  | 'keto'
  | 'paleo'
  | 'halal'
  | 'jain';

export type HealthGoal =
  | 'weight_loss'
  | 'muscle_gain'
  | 'maintenance'
  | 'energy_boost'
  | 'heart_health'
  | 'diabetes_friendly';

export interface Membership {
  tier: 'free' | 'silver' | 'gold' | 'platinum';
  expiresAt?: Date;
  benefits: MembershipBenefit[];
}

export interface MembershipBenefit {
  id: string;
  name: string;
  description: string;
  icon: string;
}

export interface ScheduledOrder {
  id: string;
  userId: string;
  restaurantId: string;
  items: CartItem[];
  scheduledFor: Date;
  timeSlot: TimeSlot;
  totalAmount: number;
  discount: number;
  status: 'scheduled' | 'confirmed' | 'preparing' | 'delivered' | 'cancelled';
}

export interface TimeSlot {
  start: string; // HH:mm
  end: string;   // HH:mm
  discountPercent: number;
}

export interface SharedDeliveryGroup {
  id: string;
  creatorId: string;
  restaurantId: string;
  participants: GroupParticipant[];
  status: 'collecting' | 'confirmed' | 'preparing' | 'on_the_way' | 'delivered';
  totalAmount: number;
  totalSavings: number;
  deliveryAddress: Location;
  createdAt: Date;
  expiresAt: Date;
}

export interface GroupParticipant {
  userId: string;
  name: string;
  avatarUrl?: string;
  items: CartItem[];
  individualTotal: number;
  savings: number;
  hasPaid: boolean;
}

export interface MealPlan {
  id: string;
  userId: string;
  name: string;
  goal: HealthGoal;
  dietaryRestrictions: DietaryRestriction[];
  dailyCalories: number;
  macroSplit: {
    protein: number;
    carbs: number;
    fat: number;
  };
  meals: PlannedMeal[];
  generatedAt: Date;
  validUntil: Date;
}

export interface PlannedMeal {
  day: number; // 0-6
  mealType: 'breakfast' | 'lunch' | 'snack' | 'dinner';
  items: MealPlanItem[];
  totalCalories: number;
  macros: {
    protein: number;
    carbs: number;
    fat: number;
  };
}

export interface MealPlanItem {
  restaurantId?: string;
  menuItemId?: string;
  customRecipe?: CustomRecipe;
  quantity: number;
}

export interface CustomRecipe {
  name: string;
  ingredients: RecipeIngredient[];
  instructions: string[];
  calories: number;
  macros: {
    protein: number;
    carbs: number;
    fat: number;
  };
  prepTime: number;
  cookTime: number;
}

export interface RecipeIngredient {
  name: string;
  amount: number;
  unit: string;
}

export interface GroupOrderSession {
  id: string;
  hostId: string;
  restaurantId: string;
  participants: GroupOrderParticipant[];
  status: 'open' | 'closed' | 'ordered';
  shareCode: string;
  qrCode: string;
  expiresAt: Date;
  createdAt: Date;
}

export interface GroupOrderParticipant {
  userId: string;
  name: string;
  avatarUrl?: string;
  items: CartItem[];
  individualTotal: number;
  isHost: boolean;
}

export interface SmartAlternative {
  restaurant: Restaurant;
  reason: 'faster_delivery' | 'open_now' | 'better_rating' | 'similar_cuisine' | 'discount';
  timeSaved: number; // minutes
  matchScore: number; // 0-100
}

export interface Notification {
  id: string;
  userId: string;
  type: 'order_update' | 'promotion' | 'group_invite' | 'meal_plan' | 'delivery_nearby';
  title: string;
  message: string;
  data?: Record<string, unknown>;
  read: boolean;
  createdAt: Date;
}

// ─── Sync+ Feature: Schedule & Save ────────────────────────────────
export interface ScheduleSlot {
  start: string; // HH:mm
  end: string; // HH:mm
  discountPercent: number;
  label: string; // "8:00 PM - 8:30 PM"
  peak: 'peak' | 'off-peak' | 'shoulder';
}

export interface RecurringSchedule {
  id: string;
  restaurantId: string;
  restaurantName: string;
  days: number[]; // 0=Sun .. 6=Sat
  slot: ScheduleSlot;
  items: CartItem[];
  active: boolean;
  createdAt: Date;
}

// ─── Sync+ Feature: Smart Shared Delivery ──────────────────────────
export interface PoolWindow {
  id: string;
  geoCell: string; // 300m neighborhood cell
  cellName: string; // "Prestige Shantiniketan"
  neighborsActive: number;
  maxBatch: number; // thermal-bag limit
  detourCapMin: number; // max detour minutes
  windowEndsAt: number; // epoch ms countdown
  savingsPerUser: number;
}

// ─── Sync+ Feature: Meal Circle (live session events) ──────────────
export type CircleEventType =
  | 'participant_joined'
  | 'item_added'
  | 'item_removed'
  | 'bill_locked'
  | 'order_placed';

export interface CircleEvent {
  id: string;
  type: CircleEventType;
  participantName: string;
  itemName?: string;
  amount?: number;
  at: number; // epoch ms
}