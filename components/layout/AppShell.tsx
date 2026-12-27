"use client";

import React, { useState, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { X } from "lucide-react";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { NowSolvingBar } from "./NowSolvingBar";
import { MobileTabBar } from "./MobileTabBar";
import { MobileDrawer } from "./MobileDrawer";
import { SearchModal } from "../modals/SearchModal";
import { LeetCodeAutoSync } from "@/components/providers/LeetCodeAutoSync";
import { FirstRunTour } from "@/components/tour/FirstRunTour";
import { useAuth } from "@/components/providers/AuthProvider";
import { isPublicSharePath } from "@/lib/publicPaths";
import { isAppPage } from "@/lib/appRoutes";
import { isDialogOpen, useDialog } from "@/hooks/useDialog";
import { Spinner } from "@/components/ui/Spinner";

/**
 * Pages a not-yet-onboarded account may still open: the setup itself, the
 * auth flow, the landing and legal pages, the offline fallback, and a year
 * (theirs or a shared one): the setup comes when they leave it. Every
 * other signed-in page sends them to /onboarding first and comes back after.
 */
function skipsOnboarding(path: string): boolean {
  return (
    path === "/onboarding" ||
    path.startsWith("/login") ||
    path.startsWith("/auth") ||
    path === "/welcome" ||
    path === "/privacy" ||
    path === "/terms" ||
    path === "/offline" ||
    path === "/rewind" ||
    path.startsWith("/r/") ||
    !isAppPage(path) // the 404 page
  );
}

function BackupModeBanner() {
  const [dismissed, setDismissed] = useState(false);
  if (process.env.NEXT_PUBLIC_BACKUP_MODE !== "true") return null;
  if (dismissed) return null;
  return (
    <div
      role="status"
      className="flex items-center justify-between gap-3 border-b border-hairline bg-primary-tint px-4 py-2 text-sm leading-5 text-text-primary"
    >
      <p>You are on the backup server. Data may be up to a day old.</p>
      <button
        type="button"
        aria-label="Dismiss backup notice"
        onClick={() => setDismissed(true)}
        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-text-secondary transition-colors hover:bg-surface-raised hover:text-text-primary"
      >
        <X className="h-4 w-4" strokeWidth={1.5} />
      </button>
    </div>
  );
}

function Drawer({ onClose }: { onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  useDialog(box, onClose);
  return (
    <div className="fixed inset-0 z-200 flex md:hidden">
      <div className="modal-scrim fixed inset-0" onClick={onClose} />
      <div
        ref={box}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation"
        className="relative z-10 h-full w-[280px] max-w-[85vw] border-r border-hairline bg-surface shadow-overlay"
      >
        <MobileDrawer onClose={onClose} />
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, profile, loading: authLoading } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        // Not on top of another dialog.
        setIsSearchOpen((open) => !open && !isDialogOpen());
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsSearchOpen(false);
  }, [pathname]);

  // First-run setup comes before anything else. The page that was asked for
  // (an invite, a challenge, the Arena) is kept as ?next= and opens after
  // the setup is finished or skipped.
  const needsOnboarding = Boolean(user && profile && !profile.onboarded_at && !skipsOnboarding(pathname ?? ""));
  useEffect(() => {
    if (!needsOnboarding) return;
    const target = `${window.location.pathname}${window.location.search}`;
    router.replace(`/onboarding?next=${encodeURIComponent(target)}`);
  }, [needsOnboarding, router]);

  if (needsOnboarding) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-canvas" aria-busy="true">
        <Spinner size="xl" />
      </main>
    );
  }

  // The landing page has its own header; login, auth and the first-run setup
  // are focused screens. None of them get the app chrome.
  if (pathname === "/welcome" || pathname?.startsWith("/login") || pathname?.startsWith("/auth") || pathname === "/onboarding" || /^\/(rewind|squad\/[^/]+\/rewind)$/.test(pathname ?? "")) {
    return (
      <main className="min-h-screen bg-canvas">
        <BackupModeBanner />
        {children}
      </main>
    );
  }

  // Every page outside the public list requires a session (middleware), so
  // while auth is still resolving its visitor is signed in. Drawing the shell
  // now keeps a hard reload from rendering full width and then jumping when
  // the sidebar arrives. A path no page serves (the 404) is open to everyone,
  // so it waits for auth instead of assuming a session.
  const p = pathname ?? "";
  const signedInChrome = !!user || (authLoading && !isPublicSharePath(p) && isAppPage(p));

  if (!signedInChrome) {
    return (
      <main className="min-h-screen bg-canvas">
        <BackupModeBanner />
        {children}
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-canvas text-text-primary">
      <BackupModeBanner />
      {/* Desktop sidebar S1 */}
      <div className="shell-sidebar hidden md:flex">
        <Sidebar onSearchOpen={() => setIsSearchOpen(true)} />
      </div>

      {/* Mobile drawer S2 */}
      {isMobileMenuOpen && <Drawer onClose={() => setIsMobileMenuOpen(false)} />}

      <div className="shell-content">
        <Header
          onMenuToggle={() => setIsMobileMenuOpen(true)}
          onSearchOpen={() => setIsSearchOpen(true)}
        />
        <div className="shell-content-inner">
          <main className="pb-8 pt-6 md:pt-8">{children}</main>
        </div>
      </div>

      <NowSolvingBar onSearchOpen={() => setIsSearchOpen(true)} />
      <MobileTabBar />
      <FirstRunTour />

      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
      <LeetCodeAutoSync />
    </div>
  );
}
