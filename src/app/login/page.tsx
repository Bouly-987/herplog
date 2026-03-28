"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Leaf, Activity, Thermometer, TrendingUp, Bell, LogIn, EyeOff, Eye, Loader2 } from "lucide-react";
import { signIn } from "@/lib/auth";

const features = [
  { icon: Activity, text: "Track health, feeding & shedding cycles" },
  { icon: Thermometer, text: "Monitor vivarium environment in real-time" },
  { icon: TrendingUp, text: "Growth analytics & veterinary reports" },
  { icon: Bell, text: "Smart reminders for care schedules" },
];

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await signIn(email, password);
      router.push("/");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to sign in";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen flex">
      {/* Left Brand Panel */}
      <div className="w-[600px] bg-dark text-white flex flex-col items-center justify-center p-16 shrink-0">
        <div className="w-[400px] flex flex-col items-center gap-8">
          <div className="flex items-center gap-3">
            <Leaf className="w-12 h-12 text-olive" />
            <span className="font-heading text-5xl font-bold tracking-wider">HerpLog</span>
          </div>
          <p className="text-muted text-center text-lg">Your complete reptile care companion</p>
          <div className="w-16 h-[3px] bg-terracotta" />
          <div className="w-80 h-56 bg-dark-hover flex items-center justify-center text-8xl">🐍</div>
          <div className="space-y-5 w-full pt-4">
            {features.map((f) => (
              <div key={f.text} className="flex items-center gap-3.5">
                <f.icon className="w-5 h-5 text-terracotta shrink-0" />
                <span className="text-sm text-[#aaa]">{f.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Login Panel */}
      <div className="flex-1 bg-cream flex items-center justify-center px-20">
        <form onSubmit={handleSubmit} className="w-[400px] space-y-7">
          <div>
            <h1 className="font-heading text-[32px] font-bold text-dark">Welcome back</h1>
            <p className="text-muted text-[15px] mt-2">Sign in to your HerpLog account</p>
          </div>

          {error && (
            <div className="bg-red-50 border-2 border-red-300 text-red-700 px-4 py-3 text-sm font-body">
              {error}
            </div>
          )}

          {/* Email */}
          <div className="space-y-1.5">
            <label className="text-xs font-heading font-bold tracking-[1.5px] text-dark uppercase">Email</label>
            <input
              type="email"
              placeholder="jane.doe@herplog.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full h-12 px-4 bg-white border-2 border-dark font-body text-sm placeholder:text-[#aaa] outline-none focus:border-terracotta transition-colors"
            />
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <div className="flex justify-between">
              <label className="text-xs font-heading font-bold tracking-[1.5px] text-dark uppercase">Password</label>
              <Link href="/forgot-password" className="text-xs text-terracotta font-medium">Forgot password?</Link>
            </div>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full h-12 px-4 pr-12 bg-white border-2 border-dark font-body text-sm outline-none focus:border-terracotta transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted"
              >
                {showPassword ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Sign In */}
          <button
            type="submit"
            disabled={loading}
            className="w-full h-[52px] bg-terracotta text-white font-heading text-sm font-bold tracking-widest uppercase flex items-center justify-center gap-2.5 hover:bg-terracotta-light transition-colors disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <LogIn className="w-5 h-5" />
                SIGN IN
              </>
            )}
          </button>

          {/* Divider */}
          <div className="flex items-center gap-4">
            <div className="flex-1 h-px bg-border" />
            <span className="text-xs font-heading font-semibold text-muted tracking-widest">OR</span>
            <div className="flex-1 h-px bg-border" />
          </div>

          {/* Google */}
          <button type="button" className="w-full h-12 bg-white border-2 border-dark font-body text-sm font-medium text-dark flex items-center justify-center gap-2.5 hover:bg-cream transition-colors">
            Continue with Google
          </button>

          {/* Sign Up Link */}
          <p className="text-center text-sm text-muted">
            Don&apos;t have an account?{" "}
            <Link href="/signup" className="text-terracotta font-semibold">Create one</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
