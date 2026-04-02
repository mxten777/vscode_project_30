"use client";

import { useState, useCallback } from "react";
import { Sidebar } from "./sidebar";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const openSidebar  = useCallback(() => setMobileOpen(true),  []);
  const closeSidebar = useCallback(() => setMobileOpen(false), []);

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: "#f7f8fa" }}>
      {/* ── Mobile overlay backdrop ── */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={closeSidebar}
          aria-hidden="true"
        />
      )}

      {/* ── Sidebar: hidden on mobile unless open ── */}
      <div
        className={[
          "fixed inset-y-0 left-0 z-40 transition-transform duration-300 ease-in-out lg:static lg:z-auto lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
        ].join(" ")}
      >
        <Sidebar onClose={closeSidebar} />
      </div>

      {/* ── Main content ── */}
      <main className="flex-1 overflow-y-auto min-w-0">
        {/* Inject onMenuClick to children via a wrapper div data attr and CSS trick isn't clean —
            Instead we pass it via a context-like DOM event */}
        <MobileMenuTriggerProvider onOpen={openSidebar}>
          {children}
        </MobileMenuTriggerProvider>
      </main>
    </div>
  );
}

/* ── Context so Header can call openSidebar ────────────────── */
import { createContext, useContext } from "react";

const MobileMenuContext = createContext<() => void>(() => {});

export function useMobileMenu() {
  return useContext(MobileMenuContext);
}

function MobileMenuTriggerProvider({
  children,
  onOpen,
}: {
  children: React.ReactNode;
  onOpen: () => void;
}) {
  return (
    <MobileMenuContext.Provider value={onOpen}>
      {children}
    </MobileMenuContext.Provider>
  );
}
