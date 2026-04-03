"use client";

import { useEffect, useRef, useState } from "react";
import { MdContentCopy, MdCheck } from "react-icons/md";
/* ── Inline bold + code formatter ───────────────────── */
function Inline({ text }) {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((p, i) => {
    if (p.startsWith("**") && p.endsWith("**"))
      return (
        <strong key={i} className="font-semibold text-ink-1">
          {p.slice(2, -2)}
        </strong>
      );
    if (p.startsWith("`") && p.endsWith("`"))
      return (
        <code
          key={i}
          className="px-1.5 py-px rounded-[5px] text-[0.83em] font-mono
                                  bg-surface-overlay border border-white/7 text-accent-bright"
        >
          {p.slice(1, -1)}
        </code>
      );
    return p;
  });
}

/* ── Block markdown renderer ─────────────────────────── */
function Markdown({ text }) {
  const lines = text.split("\n");
  const nodes = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    /* Fenced code block */
    if (line.startsWith("```")) {
      const lang = line.slice(3).trim();
      const code = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) {
        code.push(lines[i]);
        i++;
      }
      nodes.push(
        <div
          key={`cb${i}`}
          className="my-3 rounded-xl overflow-hidden border border-white/7 bg-[#09090B]"
        >
          {lang && (
            <div className="flex items-center justify-between px-4 py-2 border-b border-white/7 bg-white/[0.02]">
              <span className="text-[0.7rem] text-ink-4 font-mono">{lang}</span>
              <CopyBtn text={code.join("\n")} label="Copy" />
            </div>
          )}
          <pre className="p-4 overflow-x-auto bg-transparent m-0">
            <code className="text-[0.82rem] text-[#e4e4e7] font-mono leading-relaxed">
              {code.join("\n")}
            </code>
          </pre>
        </div>,
      );
      i++;
      continue;
    }

    if (line.startsWith("### "))
      nodes.push(
        <h3
          key={i}
          className="text-[1.1rem] font-semibold text-ink-1 mt-4 mb-1"
        >
          <Inline text={line.slice(4)} />
        </h3>,
      );
    else if (line.startsWith("## "))
      nodes.push(
        <h2
          key={i}
          className="text-[1.2rem] font-semibold text-ink-1 mt-4 mb-1.5"
        >
          <Inline text={line.slice(3)} />
        </h2>,
      );
    else if (line.startsWith("# "))
      nodes.push(
        <h1 key={i} className="text-[1.4rem] font-bold text-ink-1 mt-5 mb-2">
          <Inline text={line.slice(2)} />
        </h1>,
      );
    else if (line.startsWith("> "))
      nodes.push(
        <div
          key={i}
          className="border-l-[3px] border-accent pl-3.5 my-1.5 opacity-85"
        >
          <p className="text-[0.875rem] text-ink-2 leading-[1.7]">
            <Inline text={line.slice(2)} />
          </p>
        </div>,
      );
    else if (line.match(/^[-*] /))
      nodes.push(
        <div key={i} className="flex gap-2.5 mb-0.5">
          <span className="text-accent text-[0.7rem] mt-[0.45rem] flex-shrink-0">
            ◆
          </span>
          <p className="text-[1.05rem] md:text-[1.1rem] text-ink-1 leading-[1.85]">
            <Inline text={line.slice(2)} />
          </p>
        </div>,
      );
    else if (line.match(/^\d+\. /)) {
      const num = line.match(/^(\d+)\./)?.[1];
      nodes.push(
        <div key={i} className="flex gap-2.5 mb-0.5">
          <span className="text-[0.72rem] font-semibold text-accent min-w-[18px] flex-shrink-0 mt-[0.35rem]">
            {num}.
          </span>
          <p className="text-[1.05rem] md:text-[1.1rem] text-ink-1 leading-[1.85]">
            <Inline text={line.replace(/^\d+\. /, "")} />
          </p>
        </div>,
      );
    } else if (!line.trim())
      nodes.push(<div key={i} className="h-[0.45rem]" />);
    else
      nodes.push(
        <p key={i} className="text-[1.05rem] md:text-[1.1rem] text-ink-1 leading-[1.85] mb-1">
          <Inline text={line} />
        </p>,
      );
    i++;
  }
  return <>{nodes}</>;
}

/* ── Copy button ─────────────────────────────────────── */
function CopyBtn({ text, label }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button
      onClick={copy}
      className={`flex items-center gap-1.5 px-2 py-1 rounded-[5px] text-[0.7rem]
                  border transition-all duration-150 cursor-pointer font-sans
                  ${
                    copied
                      ? "bg-accent/10 border-accent/30 text-accent"
                      : "bg-transparent border-transparent text-ink-4 hover:text-ink-3"
                  }`}
    >
      {copied ? (
        <>
          <MdCheck size={18} />
          {label ? "Copied!" : ""}
        </>
      ) : (
        <>
          <MdContentCopy size={18} />
          {label || ""}
        </>
      )}
    </button>
  );
}

/* ── AI Avatar ───────────────────────────────────────── */
function AIAvatar({ pulse }) {
  return (
    <div
      className={`w-[30px] h-[30px] rounded-[9px] flex-shrink-0 flex items-center justify-center mt-0.5 bg-surface-elevated border border-white/13 transition-shadow duration-300
                     ${pulse ? "shadow-glow" : ""}`}
    >
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
        <path
          d="M12 3C7 3 3 7 3 12s4 9 9 9 9-4 9-9"
          stroke="#A78BFA"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M12 8v4l3 3"
          stroke="#A78BFA"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle
          cx="18"
          cy="6"
          r="2.5"
          fill="#A78BFA"
          opacity={pulse ? 1 : 0.6}
        />
      </svg>
    </div>
  );
}

/* ── User Avatar ─────────────────────────────────────── */
function UserAvatar() {
  return (
    <div
      className="w-[30px] h-[30px] rounded-full flex-shrink-0 flex items-center justify-center mt-0.5
                    text-[0.68rem] font-bold text-white
                    bg-gradient-to-br from-accent to-[#7C3AED]"
    >
      U
    </div>
  );
}
 

/* ── Main component ──────────────────────────────────── */
export default function MessageList({ messages, isLoading, streamingContent }) {
  const bottomRef = useRef(null);

  const lastMessageId = messages.at(-1)?.id; 
  
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, streamingContent, isLoading]);

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="w-full mx-auto px-5 py-6">
        {/* Empty state */}
        {messages.length === 0 && !isLoading && (
          <div className="text-center py-16 opacity-40">
            <p className="text-sm text-ink-3">Start the conversation below</p>
          </div>
        )}

        {/* Messages */}
        {messages.map((msg, idx) => (
          <div
            key={msg.id}
            className={`group flex gap-4 mb-5 animate-msg-in
                        ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}
            style={{ animationDelay: `${Math.min(idx * 0.03, 0.15)}s` }}
          >
            {msg.role === "assistant" ? (
              <AIAvatar pulse={false} />
            ) : (
              <UserAvatar />
            )}

            <div
              className={`flex flex-col
                            ${
                              msg.role === "user"
                                ? "items-end max-w-[72%]"
                                : "items-start flex-1 min-w-0"
                            }`}
            >
              {msg.role === "user" ? (
                <div className="p-[10px] rounded-2xl rounded-tr-sm text-[16px] leading-[1.7] text-ink-1 bg-gradient-to-br from-accent/10 to-[#7C3AED]/10 border border-white/7">
                  <p className="m-0">{msg.content}</p>
                </div>
              ) : (
                <div className="w-full">
                  {msg.id === lastMessageId && isLoading ? (
                    <Markdown text={streamingContent || msg.content} />
                  ) : (<Markdown text={msg.content} />)}
                </div>
              )}

              {/* Copy row — visible on group hover */}
              <div className="flex items-center gap-1 mt-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                <CopyBtn text={msg.content} />
              </div>
            </div>
          </div>
        ))}

        {/* Streaming / Loading */}
        {isLoading && (
          <div className="flex gap-3 mb-5 animate-msg-in">
            <AIAvatar pulse={true} />
            <div className="flex-1">
              {streamingContent ? (
                <>
                  <Markdown text={streamingContent} />
                  <span className="typing-cursor" />
                </>
              ) : (
                <div className="flex items-center gap-1.5 pt-2">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className="w-[7px] h-[7px] rounded-full bg-accent animate-pulse-dot"
                      style={{ animationDelay: `${i * 0.2}s` }}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}
