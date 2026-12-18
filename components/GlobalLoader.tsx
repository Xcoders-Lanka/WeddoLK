// src/components/GlobalLoader.tsx
"use client";

import React, {
  Suspense,
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
} from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Hammer, Wrench, Zap, Sparkles } from "lucide-react";

const DEFAULT_MESSAGE = "Building your experience...";
const DEFAULT_SUB_MESSAGE =
  "Please wait a moment while Weddo.LK processes your request.";

interface LoaderContextType {
  showLoader: (message?: string, subMessage?: string) => void;
  hideLoader: () => void;
  isLoading: boolean;
}

const LoaderContext = createContext<LoaderContextType | undefined>(undefined);

function NavigationLoaderWatcher({
  onStartNavigation,
  onCompleteNavigation,
}: {
  onStartNavigation: () => void;
  onCompleteNavigation: () => void;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchString = searchParams.toString();

  // Hide loader whenever route (pathname or query string) completes changing
  useEffect(() => {
    onCompleteNavigation();
  }, [pathname, searchString, onCompleteNavigation]);

  // Show loader on internal link clicks that navigate to a different URL
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }

      const target = e.target as HTMLElement | null;
      const anchor = target?.closest("a");
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      if (
        !href ||
        anchor.target === "_blank" ||
        anchor.hasAttribute("download") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        href.startsWith("#")
      ) {
        return;
      }

      try {
        const nextUrl = new URL(anchor.href, window.location.href);
        if (nextUrl.origin !== window.location.origin) return;

        const currentPathAndQuery =
          window.location.pathname + window.location.search;
        const nextPathAndQuery = nextUrl.pathname + nextUrl.search;

        if (nextPathAndQuery !== currentPathAndQuery) {
          onStartNavigation();
        }
      } catch {
        // Ignore malformed URLs
      }
    };

    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, [onStartNavigation]);

  return null;
}

export function GlobalLoaderProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState(DEFAULT_MESSAGE);
  const [subMessage, setSubMessage] = useState(DEFAULT_SUB_MESSAGE);
  const navTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isNavLoadingRef = useRef(false);

  const clearNavTimeout = useCallback(() => {
    if (navTimeoutRef.current) {
      clearTimeout(navTimeoutRef.current);
      navTimeoutRef.current = null;
    }
  }, []);

  const showLoader = useCallback(
    (msg?: string, sub?: string) => {
      clearNavTimeout();
      isNavLoadingRef.current = false;
      setMessage(msg ?? DEFAULT_MESSAGE);
      setSubMessage(sub ?? DEFAULT_SUB_MESSAGE);
      setIsLoading(true);
    },
    [clearNavTimeout]
  );

  const hideLoader = useCallback(() => {
    clearNavTimeout();
    isNavLoadingRef.current = false;
    setIsLoading(false);
  }, [clearNavTimeout]);

  const handleStartNavigation = useCallback(() => {
    clearNavTimeout();
    isNavLoadingRef.current = true;
    setMessage("Loading page...");
    setSubMessage("Please wait a moment while Weddo.LK loads your page.");
    setIsLoading(true);

    // Safety timeout so navigation loader never stays stuck
    navTimeoutRef.current = setTimeout(() => {
      if (isNavLoadingRef.current) {
        isNavLoadingRef.current = false;
        setIsLoading(false);
      }
    }, 5000);
  }, [clearNavTimeout]);

  const handleCompleteNavigation = useCallback(() => {
    if (isNavLoadingRef.current) {
      hideLoader();
    }
  }, [hideLoader]);

  useEffect(() => {
    return () => clearNavTimeout();
  }, [clearNavTimeout]);

  return (
    <LoaderContext.Provider value={{ showLoader, hideLoader, isLoading }}>
      <Suspense fallback={null}>
        <NavigationLoaderWatcher
          onStartNavigation={handleStartNavigation}
          onCompleteNavigation={handleCompleteNavigation}
        />
      </Suspense>
      {children}

      {isLoading && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/75 backdrop-blur-md transition-all duration-300"
        >
          {/* Subtle Blueprint Grid Background */}
          <div
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(249,115,22,0.28) 1px, transparent 1px), linear-gradient(to bottom, rgba(249,115,22,0.28) 1px, transparent 1px)",
              backgroundSize: "36px 36px",
            }}
          />

          {/* Ambient Orange Glow */}
          <div className="absolute w-72 h-72 rounded-full bg-orange-500/20 blur-3xl animate-pulse pointer-events-none" />

          {/* Main Loader Card */}
          <div className="relative z-10 flex flex-col items-center px-8 py-9 mx-4 max-w-sm w-full rounded-3xl bg-slate-900/85 border border-orange-500/30 shadow-2xl shadow-orange-950/40 text-center">
            {/* Orbital Precision Emblem */}
            <div className="relative w-24 h-24 mb-6 flex items-center justify-center">
              {/* Outer Spinning Arc */}
              <div className="absolute inset-0 rounded-full border-2 border-orange-500/20 border-t-orange-500 border-r-amber-400 animate-spin" />
              {/* Inner Counter-Spinning Arc */}
              <div
                className="absolute inset-2.5 rounded-full border-2 border-dashed border-orange-400/40 animate-spin"
                style={{ animationDirection: "reverse", animationDuration: "3.5s" }}
              />
              {/* Floating Mini Trade Icons */}
              <Hammer className="w-3.5 h-3.5 text-orange-400 absolute -top-1 animate-bounce" />
              <Wrench className="w-3.5 h-3.5 text-amber-300 absolute -bottom-1 animate-pulse" />
              <Zap className="w-3.5 h-3.5 text-orange-300 absolute -left-1 animate-pulse" />
              <Sparkles className="w-3.5 h-3.5 text-amber-400 absolute -right-1 animate-bounce" />

              {/* Center Brand Core */}
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center shadow-lg shadow-orange-500/40 animate-pulse">
                <span className="text-xl font-black text-white tracking-tight">
                  W
                </span>
              </div>
            </div>

            {/* Brand Title */}
            <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-orange-400 mb-1.5">
              Weddo.LK
            </p>

            {/* Dynamic Message */}
            <h2 className="text-lg font-bold text-white leading-snug">
              {message}
            </h2>
            <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
              {subMessage}
            </p>

            {/* Animated Shimmer Progress Bar */}
            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden mt-6 relative">
              <div className="absolute inset-y-0 left-0 w-1/2 rounded-full bg-gradient-to-r from-orange-600 via-amber-400 to-orange-500 animate-[weddo-slide_1.4s_ease-in-out_infinite]" />
            </div>
          </div>

          {/* Inline Keyframes for smooth sliding bar */}
          <style jsx global>{`
            @keyframes weddo-slide {
              0% {
                transform: translateX(-110%);
              }
              100% {
                transform: translateX(220%);
              }
            }
          `}</style>
        </div>
      )}
    </LoaderContext.Provider>
  );
}

export function useGlobalLoader() {
  const ctx = useContext(LoaderContext);
  if (!ctx) {
    throw new Error("useGlobalLoader must be used inside GlobalLoaderProvider");
  }
  return ctx;
}