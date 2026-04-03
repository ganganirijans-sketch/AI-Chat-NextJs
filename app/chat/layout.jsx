"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getUser } from "@/lib/storage";
import Sidebar from "@/components/Sidebar";

export default function ChatLayout({ children }) {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!getUser()) router.replace("/");
    else setReady(true);
  }, [router]);

  if (!ready) return (
    <div className="min-h-screen flex items-center justify-center bg-surface">
      <div className="w-5 h-5 rounded-full border-2 border-white/10 animate-spin-fast"
           style={{ borderTopColor: "#A78BFA" }} />
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-surface">
      <Sidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(v => !v)} />

      <main
        className="flex-1 flex flex-col overflow-hidden transition-[margin] duration-[280ms] ease-[cubic-bezier(.4,0,.2,1)]"
        style={{ marginLeft: sidebarOpen ? "268px" : "0" }}
      >
        {children}
      </main>
    </div>
  );
}
