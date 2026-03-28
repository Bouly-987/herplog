"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { Leaf, KeyRound, Send, Loader2, CheckCircle } from "lucide-react";
import { resetPassword } from "@/lib/auth";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setError(null);
    setLoading(true);
    try {
      await resetPassword(email);
      setSent(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to send reset link");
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
          <div className="w-80 h-56 bg-dark-hover flex items-center justify-center text-8xl">🦎</div>
          <div className="flex items-center gap-3 mt-4">
            <div className="w-5 h-5 flex items-center justify-center">
              <Leaf className="w-4 h-4 text-olive" />
            </div>
            <p className="text-xs text-[#666]">
              <span className="font-heading font-semibold text-muted">SECURITY TIP:</span>{" "}
              We will never ask for your password via email. Always check that links point to herplog.com.
            </p>
          </div>
        </div>
      </div>

      {/* Right Reset Panel */}
      <div className="flex-1 bg-cream flex items-center justify-center px-20">
        <form onSubmit={handleSubmit} className="w-[400px] flex flex-col items-center gap-7">
          {sent ? (
            <>
              <CheckCircle className="w-12 h-12 text-olive" />
              <div className="text-center">
                <h1 className="font-heading text-[32px] font-bold text-dark">Check your email</h1>
                <p className="text-muted text-[15px] mt-2">We sent a password reset link to {email}</p>
              </div>
              <Link href="/login" className="text-sm text-terracotta font-medium">
                Back to Sign In
              </Link>
            </>
          ) : (
            <>
              <KeyRound className="w-12 h-12 text-terracotta" />

              <div className="text-center">
                <h1 className="font-heading text-[32px] font-bold text-dark">Reset your password</h1>
                <p className="text-muted text-[15px] mt-2">Enter your email and we&apos;ll send you a reset link</p>
              </div>

              {error && (
                <div className="w-full bg-red-50 border-2 border-red-300 text-red-700 px-4 py-3 text-sm font-body">
                  {error}
                </div>
              )}

              {/* Email */}
              <div className="w-full space-y-1.5">
                <label className="text-xs font-heading font-bold tracking-[1.5px] text-dark uppercase">Email</label>
                <input
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full h-12 px-4 bg-white border-2 border-dark font-body text-sm placeholder:text-[#aaa] outline-none focus:border-terracotta transition-colors"
                />
              </div>

              {/* Send Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full h-[52px] bg-terracotta text-white font-heading text-sm font-bold tracking-widest uppercase flex items-center justify-center gap-2.5 hover:bg-terracotta-light transition-colors disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    SEND RESET LINK
                  </>
                )}
              </button>

              {/* Back Link */}
              <Link href="/login" className="text-sm text-terracotta font-medium">
                Back to Sign In
              </Link>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
