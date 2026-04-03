"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useChats } from "@/context/ChatContext";
import { useParams, useRouter } from "next/navigation";
import { v4 as uuidv4 } from "uuid";
import { getChatById, addMessageToChat, saveChat } from "@/lib/storage";
import MessageList from "@/components/MessageList";
import ChatInput from "@/components/ChatInput";

const OPENAI_API_KEY = process.env.NEXT_PUBLIC_OPENAI_API_KEY;
const MODEL = process.env.NEXT_PUBLIC_MODEL;

async function generateTitle(text) {
  try {
    const res = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        input: [
          {
            role: "user",
            content: [
              {
                type: "input_text",
                text: `Generate a concise title (max 5 words) for a conversation with the following message:\n\n${text}`,
              },
            ],
          },
        ],
        max_output_tokens: 200,
        reasoning: { effort: "low" },
      }),
    });
    const data = await res.json();
    console.log("Raw API Response: ", JSON.stringify(data, null, 2));
    const message = data.output?.find((o) => o.type === "message");
    const generatedTitle = message?.content?.[0]?.text?.trim();
    console.log("Generated title:", generatedTitle);
    if (!generatedTitle) return "New Chat";
    return generatedTitle;
  } catch {
    return null;
  }
}
export default function ChatPage() {
  const { id: chatId } = useParams();
  const router = useRouter();
  const { refreshChats } = useChats();

  const [chat, setChat] = useState(null);
  const [loading, setLoading] = useState(false);
  const [streaming, setStreaming] = useState("");
  const abortRef = useRef(null);
  const triggeredRef = useRef(false);

  const loadChat = useCallback(() => {
    const found = getChatById(chatId);
    if (!found) {
      router.replace("/chat");
      return;
    }
    setChat({ ...found });
  }, [chatId, router]);

  useEffect(() => {
    loadChat();
  }, [loadChat]);

  useEffect(() => {
    if (!chat) return;
    const msgs = chat.messages;
    if (
      msgs.length &&
      msgs[msgs.length - 1].role === "user" &&
      !loading &&
      !triggeredRef.current
    ) {
      triggeredRef.current = true;
      callOpenAI(chat);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chat?.id]);

  const callOpenAI = async (currentChat) => {
    setLoading(true);
    setStreaming("");

    const ctrl = new AbortController();
    abortRef.current = ctrl;

    const apiMessages = [
      {
        role: "system",
        content:
          "You are a helpful AI assistant. Respond clearly and helpfully. Use markdown formatting when appropriate — code blocks with language labels, **bold**, bullet lists, numbered lists. Be concise but thorough.",
      },
      ...currentChat.messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
    ];

    const input = apiMessages.map((m) => ({
      role: m.role,
      content: [
        {
          type: m.role === "assistant" ? "output_text" : "input_text",
          text: m.content,
        },
      ],
    }));
    try {
      const res = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: MODEL,
          input,
          max_output_tokens: 3000,
          reasoning: { effort: "low" },
          temperature: 1,
          stream: true,
        }),
        signal: ctrl.signal,
      });

      if (!res.ok) {
        const e = await res.json().catch(() => ({}));
        throw new Error(e?.error?.message || `OpenAI ${res.status}`);
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let fullText = "";
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop();

        for (const line of lines) {
          if (!line.startsWith("data:")) continue;
          const jsonStr = line.slice(6).trim();
          if (jsonStr === "[DONE]") break;

          try {
            const parsed = JSON.parse(jsonStr);
            if (parsed.type === "response.output_text.delta") {
              fullText += parsed.delta;
              setStreaming(fullText);
            }
          } catch {}
        }
      }
      

      if (!fullText) fullText = "Sorry, I couldn't generate a response.";

      addMessageToChat(chatId, {
        id: uuidv4(),
        role: "assistant",
        content: fullText,
        timestamp: Date.now(),
      });

      const freshChat = getChatById(chatId);
      if (freshChat) {
        const generatedTitle = await generateTitle(
          freshChat.messages[0].content,
        );
        if (generatedTitle) {
          freshChat.title = generatedTitle;
          freshChat.updatedAt = Date.now();
          saveChat(freshChat);
          console.log("Chat title updated to:", freshChat.title);
        }

        freshChat.updatedAt = Date.now();
        saveChat(freshChat);
      }
      refreshChats();
      loadChat();
      setStreaming("");
    } catch (err) {
      if (err.name === "AbortError") return;
      setStreaming("");
      addMessageToChat(chatId, {
        id: uuidv4(),
        role: "assistant",
        content: `**Error:** ${err.message}`,
        timestamp: Date.now(),
      });
      loadChat();
    } finally {
      setLoading(false);
      abortRef.current = null;
    }
  };

  const handleSend = async (content) => {
    if (!chat || loading) return;
    const updated = addMessageToChat(chatId, {
      id: uuidv4(),
      role: "user",
      content,
      timestamp: Date.now(),
    });
    if (!updated) return;
    setChat({ ...updated });
    refreshChats();
    await callOpenAI(updated);
  };

  if (!chat)
    return (
      <div className="flex-1 flex items-center justify-center">
        <div
          className="w-5 h-5 rounded-full border-2 border-white/10 animate-spin-fast"
          style={{ borderTopColor: "#A78BFA" }}
        />
      </div>
    );

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Top bar */}
      <div
        className="flex items-center justify-between h-[52px] px-5 flex-shrink-0
                      border-b border-white/7 bg-surface/80 backdrop-blur-xl"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`w-[7px] h-[7px] rounded-full flex-shrink-0 transition-all duration-300
                          ${loading ? "bg-accent shadow-glow" : "bg-ink-4"}`}
          />
          <span className="text-[0.82rem] font-medium text-ink-2 truncate">
            {chat.title}
          </span>
        </div>

        <div className="flex gap-1.5 px-2.5 py-1 rounded-lg bg-surface-elevated border border-white/7">
          <span className="text-[0.7rem] text-ink-3 font-mono">{MODEL}</span>
        </div>
      </div>

      {/* Messages */}
      <MessageList
        messages={chat.messages}
        isLoading={loading}
        streamingContent={streaming}
      />

      {/* Input area */}
      <div className="flex-shrink-0 px-5 pb-4 pt-3 border-t border-white/7 bg-surface/90 backdrop-blur-xl">
        <div className="max-w-full mx-auto">
          <ChatInput
            onSend={handleSend}
            disabled={loading}
            isLoading={loading}
            onStop={() => abortRef.current?.abort()}
          />
          <p className="text-center text-[0.7rem] text-ink-4 mt-2.5">
            AI can make mistakes — verify important information
          </p>
        </div>
      </div>
    </div>
  );
}
