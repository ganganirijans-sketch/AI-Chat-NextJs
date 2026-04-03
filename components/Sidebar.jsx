"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import { getAllChats, deleteChat, clearUser, getUser } from "@/lib/storage";
import { FaChevronLeft, FaChevronRight, FaPlus } from "react-icons/fa6";
import { FiLogOut } from "react-icons/fi";
import { IoChatboxOutline } from "react-icons/io5";
import { IoMdTrash } from "react-icons/io";
import { useChats } from "@/context/ChatContext";

export default function Sidebar({ isOpen, onToggle }) {
  const router   = useRouter();
  const pathname = usePathname();
  const [user,    setUser]    = useState(null);
  const { chats, refreshChats } = useChats();

  useEffect(() => {
    setUser(getUser());
  }, []);

  const handleDelete = (e, id) => {
    e.stopPropagation();
    deleteChat(id);
    refreshChats();
    if (pathname === `/chat/${id}`) router.push("/chat");
  };

  const activeChatId   = pathname.startsWith("/chat/") ? pathname.split("/chat/")[1] : null;
  const todayStart     = new Date(new Date().setHours(0,0,0,0)).getTime();
  const yesterdayStart = todayStart - 86400000;
  const weekStart      = todayStart - 7 * 86400000;

  const groups = [
    { label:"Today",       items: chats.filter(c => c.updatedAt >= todayStart) },
    { label:"Yesterday",   items: chats.filter(c => c.updatedAt >= yesterdayStart && c.updatedAt < todayStart) },
    { label:"This Week",   items: chats.filter(c => c.updatedAt >= weekStart && c.updatedAt < yesterdayStart) },
    { label:"Older",       items: chats.filter(c => c.updatedAt < weekStart) },
  ].filter(g => g.items.length);

  const initials = user?.name?.split(" ").map(w => w[0]).join("").slice(0,2).toUpperCase() || "?";

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          onClick={onToggle}
          className="fixed inset-0 z-[39] md:hidden bg-black/60 backdrop-blur-sm"
        />
      )}

      {/* Sidebar panel */}
      <aside
        className={`fixed top-0 left-0 h-full z-40 flex flex-col w-sidebar
                    bg-surface-raised border-r border-white/7
                    transition-transform duration-[280ms] ease-[cubic-bezier(.4,0,.2,1)]
                    ${isOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-4 border-b border-white/7">
          <div className="flex items-center gap-2.5">
            <span className="text-xl font-semibold tracking-tight text-ink-1 cursor-pointer" onClick={() => router.push("/chat")}>PlutoAI</span>
          </div>
          <button
            onClick={onToggle}
            className="w-7 h-7 rounded-md flex items-center justify-center
                       text-ink-3 hover:text-ink-2 hover:bg-surface-overlay
                       transition-all duration-150"
          >
            <FaChevronLeft />
          </button>
        </div>

        {/* New chat */}
        <div className="px-3 pt-3 pb-2">
          <button
            onClick={() => router.push("/chat")}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-[10px] text-sm font-medium
                       bg-surface-elevated border border-white/7 text-ink-2
                       hover:border-accent/50 hover:text-accent hover:bg-accent/10
                       transition-all duration-150 cursor-pointer"
          >
            <FaPlus  />
            New conversation
          </button>
        </div>

        {/* Chat list */}
        <div className="flex-1 overflow-y-auto px-2 pb-2">
          {chats.length === 0 ? (
            <div className="text-center py-10 px-4">
              <div className="w-11 h-11 rounded-xl mx-auto mb-3 flex items-center justify-center text-ink-3 bg-surface-elevated border border-white/7">
                <IoChatboxOutline size={24} />
              </div>
              <p className="text-xs text-ink-4 leading-relaxed">
                No conversations yet.<br />Start a new chat above.
              </p>
            </div>
          ) : (
            groups.map(({ label, items }) => (
              <div key={label} className="mb-1">
                <p className="text-[0.68rem] font-semibold tracking-[0.08em] uppercase text-ink-4 px-2.5 py-1.5">
                  {label}
                </p>
                {items.map(chat => {
                  const active = chat.id === activeChatId;
                  return (
                    <div
                      key={chat.id}
                      onClick={() => router.push(`/chat/${chat.id}`)}
                      className={`group relative flex items-center gap-2 px-2.5 py-2 rounded-[9px] mb-1
                                  cursor-pointer border transition-all duration-150
                                  ${active
                                    ? "bg-surface-overlay border-white/13"
                                    : "border-transparent hover:bg-surface-elevated hover:border-white/7"
                                  }`}
                    >
                      {/* Active dot */}
                      {active && (
                        <div className="w-1.5 h-1.5 rounded-full flex-shrink-0 bg-accent shadow-glow" />
                      )}

                      <span className={`flex-1 text-[0.82rem] truncate
                                       ${active ? "text-ink-1 font-medium" : "text-ink-2"}`}>
                        {chat.title}
                      </span>

                      <button
                        onClick={e => handleDelete(e, chat.id)}
                        className="opacity-0 group-hover:opacity-100 w-6 h-6 flex-shrink-0
                                   flex items-center justify-center rounded-md
                                   text-ink-4 hover:text-danger hover:bg-danger/10
                                   transition-all duration-150"
                      >
                        <IoMdTrash />
                      </button>
                    </div>
                  );
                })}
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="px-3 pb-3 pt-2 border-t border-white/7">
          {/* User card */}
          {user && (
            <div className="flex items-center gap-2.5 px-3 py-2.5 mb-1.5 rounded-[10px]
                            bg-surface-elevated border border-white/7">
              <div className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center
                              text-[0.68rem] font-bold text-white
                              bg-gradient-to-br from-accent to-[#7C3AED]">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="text-[0.8rem] font-medium text-ink-1 truncate">{user.name}</p>
                <p className="text-[0.7rem] text-ink-4 truncate">{user.email}</p>
              </div>
            </div>
          )}

          <button
            onClick={() => { 
              clearUser(); 
              refreshChats();
              router.push("/"); }}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-[9px] text-sm
                       text-ink-3 border border-transparent
                       hover:bg-danger/10 hover:text-danger hover:border-danger/15
                       transition-all duration-150 cursor-pointer"
          >
            <FiLogOut />
            Sign out
          </button>
        </div>
      </aside>

      {/* Toggle button (sidebar closed) */}
      {!isOpen && (
        <button
          onClick={onToggle}
          className="fixed top-4 left-4 z-[35] w-9 h-9 rounded-[10px]
                     flex items-center justify-center
                     bg-surface-elevated border border-white/10 text-ink-2
                     hover:border-white/20 hover:text-ink-1
                     shadow-[0_4px_12px_rgba(0,0,0,0.3)]
                     transition-all duration-150 cursor-pointer"
        >
          <FaChevronRight  />
        </button>
      )}
    </>
  );
}
