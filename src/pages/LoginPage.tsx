import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Phone, ArrowLeft, ShieldCheck, Sparkles, Zap, UtensilsCrossed, Ticket } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useAuth } from '../context/AuthContext';
import { cn } from '../utils/cn';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { state, requestOtp, verifyOtp, continueAsGuest, clearError, demoOtp } = useAuth();

  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [resendIn, setResendIn] = useState(0);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  const from = (location.state as { from?: string } | null)?.from ?? '/';

  // already logged in → leave
  useEffect(() => {
    if (state.isAuthenticated) navigate(from, { replace: true });
  }, [state.isAuthenticated, from, navigate]);

  // resend countdown
  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  const handleRequestOtp = (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    if (requestOtp(phone)) {
      setStep('otp');
      setResendIn(30);
      setTimeout(() => otpRefs.current[0]?.focus(), 50);
    }
  };

  const handleVerify = (code?: string) => {
    const value = code ?? otp.join('');
    if (value.length < 6) return;
    clearError();
    verifyOtp(value, name);
  };

  const handleOtpChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    const next = [...otp];
    next[index] = digit;
    setOtp(next);
    if (digit && index < 5) otpRefs.current[index + 1]?.focus();
    const joined = next.join('');
    if (joined.length === 6) handleVerify(joined);
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (text.length === 6) {
      e.preventDefault();
      setOtp(text.split(''));
      handleVerify(text);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Left brand panel (desktop) */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-orange-600 via-orange-500 to-amber-500 p-12 flex-col justify-between relative overflow-hidden">
        <div className="flex items-center gap-2">
          <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center text-white font-black text-2xl shadow-lg">S+</div>
          <span className="font-extrabold text-2xl text-white tracking-tight">Swiggy Sync+</span>
        </div>

        <div className="relative z-10">
          <h1 className="text-4xl font-black text-white leading-tight mb-4">
            Food that arrives <br /> exactly when you want it.
          </h1>
          <p className="text-orange-100 text-base max-w-md">
            Schedule & save 15%, pool deliveries with neighbors, beat the rush with smart alternatives, and split group orders — all in one place.
          </p>
          <div className="flex gap-3 mt-8">
            {[
              { icon: UtensilsCrossed, label: 'Food Delivery' },
              { icon: Zap, label: 'Instamart' },
              { icon: Sparkles, label: 'Smart Features' },
              { icon: Ticket, label: 'Dining & Events' },
            ].map((f) => (
              <div key={f.label} className="bg-white/15 backdrop-blur px-3 py-2 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 border border-white/20">
                <f.icon className="w-3.5 h-3.5" />
                {f.label}
              </div>
            ))}
          </div>
        </div>

        <div className="text-orange-100/70 text-xs">By continuing, you agree to our Terms of Service & Privacy Policy.</div>

        {/* decorative orbs */}
        <div className="absolute -top-20 -right-20 w-96 h-96 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-16 w-80 h-80 rounded-full bg-amber-300/20 blur-3xl" />
      </div>

      {/* Right auth card */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-8 justify-center">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center text-white font-black text-lg shadow-md">S+</div>
            <span className="font-extrabold text-xl text-slate-900">Swiggy Sync+</span>
          </div>

          <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-8">
            {step === 'phone' ? (
              <form onSubmit={handleRequestOtp}>
                <h2 className="text-2xl font-extrabold text-slate-900 mb-1">Welcome back</h2>
                <p className="text-sm text-slate-500 mb-6">Log in to continue your Sync+ experience</p>

                <Input
                  label="Phone Number"
                  type="tel"
                  inputMode="numeric"
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  leftIcon={<Phone className="w-4 h-4" />}
                  autoFocus
                />

                {state.error && (
                  <p className="mt-2 text-sm text-red-500 font-medium" role="alert">{state.error}</p>
                )}

                <Button type="submit" variant="primary" fullWidth size="lg" className="mt-4 bg-orange-500 hover:bg-orange-600 font-extrabold">
                  Send OTP
                </Button>

                <div className="flex items-center gap-3 my-6">
                  <div className="h-px flex-1 bg-slate-200" />
                  <span className="text-xs text-slate-400 font-semibold">OR</span>
                  <div className="h-px flex-1 bg-slate-200" />
                </div>

                <Button type="button" variant="secondary" fullWidth size="lg" onClick={continueAsGuest} className="font-bold">
                  Continue as Guest (Demo)
                </Button>

                <p className="mt-6 text-[11px] text-slate-400 text-center flex items-center justify-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  Demo environment — no real SMS is sent
                </p>
              </form>
            ) : (
              <div>
                <button
                  onClick={() => { setStep('phone'); setOtp(['', '', '', '', '', '']); clearError(); }}
                  className="flex items-center gap-1.5 text-sm font-bold text-slate-500 hover:text-slate-800 mb-4"
                >
                  <ArrowLeft className="w-4 h-4" /> Change number
                </button>

                <h2 className="text-2xl font-extrabold text-slate-900 mb-1">Verify OTP</h2>
                <p className="text-sm text-slate-500 mb-6">
                  Sent to <span className="font-bold text-slate-700">{state.pendingPhone}</span>
                </p>

                <div className="bg-orange-50 border border-orange-200 rounded-xl px-4 py-2.5 mb-5 text-sm text-orange-700 flex items-center justify-between">
                  <span className="font-medium">Demo OTP</span>
                  <span className="font-mono font-extrabold tracking-widest">{demoOtp}</span>
                </div>

                {name.trim() === '' && (
                  <Input
                    label="Your Name (first time)"
                    placeholder="e.g. Jeevandeep"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mb-4"
                  />
                )}

                <label className="block text-sm font-medium text-slate-600 mb-2">Enter 6-digit OTP</label>
                <div className="flex gap-2" onPaste={handlePaste}>
                  {otp.map((digit, i) => (
                    <input
                      key={i}
                      ref={(el) => { otpRefs.current[i] = el; }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(i, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(i, e)}
                      className={cn(
                        'w-full h-12 text-center text-lg font-extrabold rounded-xl border-2 transition-all focus:outline-none',
                        state.error ? 'border-red-300 bg-red-50' : digit ? 'border-orange-400 bg-orange-50' : 'border-slate-200 focus:border-orange-400'
                      )}
                      aria-label={`OTP digit ${i + 1}`}
                    />
                  ))}
                </div>

                {state.error && (
                  <p className="mt-3 text-sm text-red-500 font-medium" role="alert">{state.error}</p>
                )}

                <Button
                  type="button"
                  variant="primary"
                  fullWidth
                  size="lg"
                  className="mt-5 bg-orange-500 hover:bg-orange-600 font-extrabold"
                  onClick={() => handleVerify()}
                  disabled={otp.join('').length < 6}
                >
                  Verify & Continue
                </Button>

                <div className="mt-4 text-center text-sm">
                  {resendIn > 0 ? (
                    <span className="text-slate-400">Resend OTP in <span className="font-bold text-slate-600">{resendIn}s</span></span>
                  ) : (
                    <button
                      onClick={() => { requestOtp(phone); setResendIn(30); }}
                      className="font-bold text-orange-500 hover:text-orange-600"
                    >
                      Resend OTP
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
