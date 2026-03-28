"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Leaf, UserPlus, EyeOff, Eye, Loader2 } from "lucide-react";
import { signUp } from "@/lib/auth";

export default function SignUpPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    try {
      await signUp(email, password, fullName);
      router.push("/login?message=Check your email to confirm your account");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to create account";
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
          <p className="text-muted text-center text-lg">Track, monitor, and nurture your reptile collection</p>
          <div className="w-16 h-[3px] bg-terracotta" />
          <div className="w-80 h-56 bg-dark-hover flex items-center justify-center text-8xl">🦎</div>
          <div className="mt-4 px-4">
            <p className="text-sm text-[#666] italic leading-relaxed">
              &quot;Since switching to HerpLog, my routine has never been smoother. The Display to analyze and visualize the last care cycle gets my complete attention.&quot;
            </p>
            <p className="text-xs text-muted font-heading font-semibold mt-3">— Marcus T., Keeper with 8 reptiles</p>
          </div>
        </div>
      </div>

      {/* Right Sign Up Panel */}
      <div className="flex-1 bg-cream flex items-center justify-center px-20">
        <form onSubmit={handleSubmit} className="w-[400px] space-y-6">
          <div>
            <h1 className="font-heading text-[32px] font-bold text-dark">Create your account</h1>
            <p className="text-muted text-[15px] mt-2">Join thousands of reptile keepers using HerpLog</p>
          </div>

          {error && (
            <div className="bg-red-50 border-2 border-red-300 text-red-700 px-4 py-3 text-sm font-body">
              {error}
            </div>
          )}

          {/* Full Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-heading font-bold tracking-[1.5px] text-dark uppercase">Full Name</label>
            <input
              type="text"
              placeholder="Jane Doe"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              className="w-full h-12 px-4 bg-white border-2 border-dark font-body text-sm placeholder:text-[#aaa] outline-none focus:border-terracotta transition-colors"
            />
          </div>

          {/* Email */}
          <div className="space-y-1.5">
            <label className="text-xs font-heading font-bold tracking-[1.5px] text-dark uppercase">Email</label>
            <input
              type="email"
              placeholder="jane@herplog.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full h-12 px-4 bg-white border-2 border-dark font-body text-sm placeholder:text-[#aaa] outline-none focus:border-terracotta transition-colors"
            />
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <label className="text-xs font-heading font-bold tracking-[1.5px] text-dark uppercase">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full h-12 px-4 pr-12 bg-white border-2 border-dark font-body text-sm placeholder:text-[#aaa] outline-none focus:border-terracotta transition-colors"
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

          {/* Confirm Password */}
          <div className="space-y-1.5">
            <label className="text-xs font-heading font-bold tracking-[1.5px] text-dark uppercase">Confirm Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className="w-full h-12 px-4 bg-white border-2 border-dark font-body text-sm placeholder:text-[#aaa] outline-none focus:border-terracotta transition-colors"
            />
          </div>

          {/* Terms */}
          <label className="flex items-center gap-2.5 cursor-pointer">
            <div className="w-5 h-5 border-2 border-dark bg-white shrink-0" />
            <span className="text-sm text-muted">I agree to the Terms of Service</span>
          </label>

          {/* Sign Up Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full h-[52px] bg-terracotta text-white font-heading text-sm font-bold tracking-widest uppercase flex items-center justify-center gap-2.5 hover:bg-terracotta-light transition-colors disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <UserPlus className="w-5 h-5" />
                SIGN UP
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

          {/* Sign In Link */}
          <p className="text-center text-sm text-muted">
            Already have an account?{" "}
            <Link href="/login" className="text-terracotta font-semibold">Sign in</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
