"use client";

import { useState, useRef, useEffect } from "react";
import { IoStop } from "react-icons/io5";
import { GrAttachment } from "react-icons/gr";
import { FaArrowUp } from "react-icons/fa6";

export default function ChatInput({ onSend, disabled, isLoading, onStop, placeholder = "Ask anything…" }) {
  const [value,   setValue]   = useState("");
  const [focused, setFocused] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current) return;
    ref.current.style.height = "auto";
    ref.current.style.height = Math.min(ref.current.scrollHeight, 196) + "px";
  }, [value]);

  const send = () => {
    const t = value.trim();
    if (!t || isLoading) return;
    onSend(t);
    setValue("");
    if (ref.current) ref.current.style.height = "auto";
  };

  const onKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
  };

  const canSend = value.trim().length > 0 && !isLoading;

  return (
    <div
      className={`w-full rounded-2xl flex flex-col overflow-hidden
                  bg-surface-elevated border transition-all duration-200
                  ${focused
                    ? "border-accent/50 shadow-ring shadow-[0_8px_32px_rgba(0,0,0,0.35)]"
                    : "border-white/13 shadow-[0_4px_20px_rgba(0,0,0,0.25)]"
                  }`}
    >
      {/* Textarea */}
      <textarea
        ref={ref}
        value={value}
        onChange={e => setValue(e.target.value)}
        onKeyDown={onKey}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={placeholder}
        disabled={isLoading}
        rows={1}
        className="w-full px-4 pt-4 pb-2 bg-transparent border-none outline-none resize-none text-[0.9375rem] leading-relaxed text-ink-1 placeholder:text-ink-4 font-sans disabled:opacity-60"
        style={{ maxHeight: 196 }}
      />

      {/* Bottom bar */}
      <div className="flex items-center justify-between px-3 pb-3 pt-1">
        {/* Left: attach */}
        <button
          title="Attach file (coming soon)"
          className="w-7 h-7 rounded-lg flex items-center justify-center
                     text-ink-4 hover:text-ink-3 transition-colors duration-150 cursor-pointer"
        >
          <GrAttachment />
        </button>

        {/* Right: hint + send/stop */}
        <div className="flex items-center gap-2.5">
          {isLoading ? (
            <button
              onClick={onStop}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-[0.78rem] font-medium bg-surface-overlay border border-white/13 text-ink-2 hover:border-danger/40 hover:text-danger transition-all duration-150 cursor-pointer"
            >
              <IoStop />
              Stop
            </button>
          ) : (
            <button
              onClick={send}
              disabled={!canSend}
              className={`w-9 h-9 rounded-[9px] flex items-center justify-center transition-all duration-200 ${canSend
                            ? "bg-gradient-to-br from-accent to-[#7C3AED] text-white border border-accent/30 shadow-btn hover:-translate-y-px hover:scale-105 cursor-pointer"
                            : "bg-surface-overlay text-ink-4 border border-white/7 cursor-not-allowed"
                          }`}
            >
              <FaArrowUp />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
