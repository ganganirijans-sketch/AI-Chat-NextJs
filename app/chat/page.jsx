"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { v4 as uuidv4 } from "uuid";
import { getUser, createChat, addMessageToChat } from "@/lib/storage";
import ChatInput from "@/components/ChatInput";
import { useChats } from "@/context/ChatContext";

const SUGGESTIONS = [
  { text: "Explain quantum computing simply" },
  { text: "Write a Python function to sort a list" },
  { text: "Plan a 7-day trip to Japan" },
  { text: "Best practices for React performance" },
  { text: "Help me write a professional email" },
  { text: "Explain how JWT authentication works" },
];

export default function NewChatPage() {
  const router = useRouter();
  const [userName, setUserName] = useState("");
  const { refreshChats } = useChats();
  const [loading,  setLoading]  = useState(false);

  useEffect(() => {
    const u = getUser();
    if (u) setUserName(u.name.split(" ")[0]);
  }, []);

  const handleSend = (content) => {
    if (loading) return;
    setLoading(true);
    const id = uuidv4();
    createChat(id, content);
    addMessageToChat(id, { id: uuidv4(), role: "user", content, timestamp: Date.now() });
    refreshChats();
    router.push(`/chat/${id}`);
  };

  const hour  = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-5 py-8 relative overflow-hidden">

      {/* Ambient glow */}
      <div
        className="absolute pointer-events-none"
        style={{
          top: "12%", left: "50%", transform: "translateX(-50%)",
          width: 500, height: 300,
          background: "radial-gradient(ellipse, rgba(167,139,250,0.07) 0%, transparent 70%)",
        }}
      />

      {/* Greeting */}
      <div className="text-center mb-10 animate-fade-up relative z-10">
        <h1 className="font-display text-[clamp(1.75rem,4vw,2.5rem)] font-normal tracking-tight text-ink-1 mb-2 leading-tight">
          {userName ? `${greet}, ${userName}` : "What can I help with?"}
        </h1>
        <p className="text-sm text-ink-3">
          Powered by GPT-5 nano · Ask anything
        </p>
      </div>

      {/* Suggestion grid */}
      <div
        className="grid gap-2.5 w-full max-w-[680px] mb-8 relative z-10 animate-fade-up"
        style={{
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          animationDelay: "0.08s",
        }}
      >
        {SUGGESTIONS.map(({ text }) => (
          <button
            key={text}
            onClick={() => handleSend(text)}
            className="flex items-start gap-2.5 px-3.5 py-3 text-left rounded-xl text-[0.82rem] leading-snug
                       bg-surface-raised border border-white/7 text-ink-2
                       hover:bg-surface-elevated hover:border-accent/40 hover:text-ink-1
                       hover:-translate-y-px hover:shadow-[0_4px_16px_rgba(167,139,250,0.1)]
                       transition-all duration-200 cursor-pointer"
          >
            <span>{text}</span>
          </button>
        ))}
      </div>

      {/* Input */}
      <div
        className="w-full max-w-[680px] relative z-10 animate-fade-up"
        style={{ animationDelay: "0.13s" }}
      >
        <ChatInput
          onSend={handleSend}
          disabled={loading}
          isLoading={loading}
          placeholder="Message PlutoAI…"
        />
        <p className="text-center text-[0.7rem] text-ink-4 mt-3">
          AI can make mistakes — verify important information.
        </p>
      </div>
    </div>
  );
}
