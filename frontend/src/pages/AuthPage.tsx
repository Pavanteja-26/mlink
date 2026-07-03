import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Mail, Phone, ShieldCheck, ArrowRight, Loader2, Link2 } from "lucide-react";
import { supabase } from "../lib/supabase";
import toast from "react-hot-toast";

export default function AuthPage() {
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Redirect if already logged in
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        navigate("/dashboard");
      }
    });
  }, [navigate]);

  async function handleGoogleLogin() {
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: window.location.origin + "/dashboard",
        },
      });
      if (error) throw error;
    } catch (err: any) {
      toast.error(err.message || "Google login failed.");
      setLoading(false);
    }
  }

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    if (!phone.trim()) {
      toast.error("Please enter a phone number.");
      return;
    }
    
    // Simple verification formatting check (Supabase expects +countrycode...)
    if (!phone.startsWith("+")) {
      toast.error("Please include your country code (e.g. +1 or +91).");
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        phone: phone.trim(),
      });
      if (error) throw error;
      toast.success("OTP sent to your mobile number!");
      setStep("otp");
    } catch (err: any) {
      toast.error(err.message || "Failed to send OTP.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    if (!otp.trim()) {
      toast.error("Please enter the verification code.");
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.verifyOtp({
        phone: phone.trim(),
        token: otp.trim(),
        type: "sms",
      });
      if (error) throw error;
      toast.success("Successfully logged in!");
      navigate("/dashboard");
    } catch (err: any) {
      toast.error(err.message || "Invalid OTP code.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="max-w-md mx-auto px-4 py-16 sm:py-24">
      <div className="glass-card gradient-border p-8 text-center animate-slide-up">
        {/* App Emblem */}
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-violet-500 shadow-lg shadow-brand-500/30 mb-6">
          <Link2 className="w-5 h-5 text-white" strokeWidth={2.5} />
        </div>

        <h1 className="text-3xl font-black text-white mb-2">Welcome to MLink</h1>
        <p className="text-sm text-slate-400 mb-8">
          Log in or sign up to secure your links and view custom click statistics.
        </p>

        {/* Auth providers */}
        <div className="space-y-4">
          {/* Google login */}
          <button
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full btn-secondary py-3 flex items-center justify-center gap-3 hover:bg-white/10 hover:border-white/20 transition-all font-semibold"
          >
            <Mail className="w-4 h-4 text-red-400" />
            Continue with Google
          </button>

          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-white/5"></div>
            <span className="flex-shrink mx-4 text-xs font-semibold uppercase tracking-wider text-slate-600">
              or
            </span>
            <div className="flex-grow border-t border-white/5"></div>
          </div>

          {/* Phone login OTP flow */}
          {step === "phone" ? (
            <form onSubmit={handleSendOtp} className="space-y-3 text-left">
              <div>
                <label htmlFor="phone" className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">
                  Mobile Number
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm">
                    <Phone className="w-4 h-4" />
                  </span>
                  <input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+919876543210"
                    className="input-field pl-10 text-sm"
                    disabled={loading}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary py-3 font-semibold flex items-center justify-center gap-2"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    Send verification code
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-3 text-left">
              <div>
                <label htmlFor="otp" className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">
                  Enter 6-Digit OTP Code
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm">
                    <ShieldCheck className="w-4 h-4" />
                  </span>
                  <input
                    id="otp"
                    type="text"
                    pattern="[0-9]*"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="123456"
                    className="input-field pl-10 text-sm tracking-[0.2em] font-mono text-center text-lg"
                    disabled={loading}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary py-3 font-semibold flex items-center justify-center gap-2"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  "Verify & Log In"
                )}
              </button>

              <button
                type="button"
                onClick={() => setStep("phone")}
                className="w-full text-center text-xs text-slate-500 hover:text-slate-300 transition-colors mt-2"
              >
                Change mobile number
              </button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
