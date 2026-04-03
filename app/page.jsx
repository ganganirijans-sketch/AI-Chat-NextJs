"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { setUser, getUser } from "@/lib/storage";
import { useChats } from "@/context/ChatContext";

export default function LoginPage() {
  const router = useRouter();
  const [name,    setName]    = useState("");
  const [email,   setEmail]   = useState("");
  const [loading, setLoading] = useState(false);
  const [ready,   setReady]   = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const { refreshChats } = useChats();

  useEffect(() => {
    if (getUser()) router.replace("/chat");
    else setReady(true);
  }, [router]);

  const handleMousemove = (e) => {
    setPosition({ x: e.clientX, y: e.clientY });
  }
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    setLoading(true);
    setUser({ name: name.trim(), email: email.trim() });
    refreshChats();
    setTimeout(() => router.push("/chat"), 350);
  };

  const canSubmit = name.trim() && email.trim() && !loading;

  if (!ready) return (
    <div className="min-h-screen flex items-center justify-center bg-surface">
      <Spinner />
    </div>
  );

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-surface p-6 overflow-hidden" onMouseMove={handleMousemove}>

      {/* Grid pattern */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.02) 1px, transparent 0.5px),
                            linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 0.5px)`,
          backgroundSize: "47px 47px",
          maskImage: "radial-gradient(ellipse 80% 80% at 50% 50%, black 30%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(ellipse 80% 80% at 50% 50%, black 30%, transparent 100%)",
        }}
      />
      <div className="fixed inset-0 pointer-events-none" style={{ background: `radial-gradient(circle at ${position.x}px ${position.y}px, rgba(124, 58, 237, 0.18), transparent 60%)`}}/>
      
      {/* Card */}
      <div className="relative z-10 w-full max-w-md animate-fade-up">

        {/* Logo + heading */}
        <div className="text-center mb-6">
          <h1 className="font-display text-[2.2rem] leading-tight tracking-tight text-ink-1 mb-2 ">
            Welcome to PlutoAI
          </h1>
          <p className="text-sm text-ink-3">Sign in to start your conversation</p>
        </div>

        {/* Form card */}
        <div className="p-7">
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">

            <Field label="Full Name">
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="John Doe"
                required
                className="w-full p-2 rounded-md text-md bg-white/[0.04] border border-white/10 text-white placeholder:text-white/30 outline-none focus:border-purple-400/60 focus:bg-white/[0.06] focus:shadow-[0_0_0_2px_rgba(124,58,237,0.2)] transition-all duration-200"
              />
            </Field>

            <Field label="Email Address">
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="john@example.com"
                required
                className="w-full p-2 rounded-md text-md bg-white/[0.04] border border-white/10 text-white placeholder:text-white/30 outline-none focus:border-purple-400/60 focus:bg-white/[0.06] focus:shadow-[0_0_0_2px_rgba(124,58,237,0.2)] transition-all duration-200"
              />
            </Field>

            <button
              type="submit"
              disabled={!canSubmit}
              className={`w-full py-3.5 rounded-lg text-sm font-semibold mt-4 flex items-center justify-center gap-2 transition-all duration-200
              ${canSubmit ? "bg-gradient-to-br from-purple-500 to-indigo-500 shadow-lg  text-white border border-accent/30 hover:scale-[1.02] active:scale-[0.98] hover:-translate-y-[1px] cursor-pointer" : "bg-surface-overlay text-ink-4 border border-white/7 cursor-not-allowed"}`}
            >
              {loading ? <><Spinner size={15}/> Signing in…</> : "Continue →"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="text-[0.72rem] font-semibold tracking-widest uppercase text-ink-3 mb-2">
        {label}
      </label>
      {children}
    </div>
  );
}

function Spinner({ size = 20 }) {
  return (
    <div
      className="rounded-full border-2 border-white/10 animate-spin-fast"
      style={{ width: size, height: size, borderTopColor: "#A78BFA" }}
    />
  );
}
