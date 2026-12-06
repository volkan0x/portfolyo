"use client";

import { SignInButton, SignUpButton, UserButton, useAuth } from "@clerk/nextjs";
import { useEffect, useState } from "react";

export function AuthControls() {
  const [mounted, setMounted] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const { isLoaded, isSignedIn } = useAuth();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    let previousScrollY = window.scrollY;
    let animationFrame: number | null = null;

    function handleScroll() {
      if (animationFrame !== null) return;

      animationFrame = requestAnimationFrame(() => {
        const currentScrollY = window.scrollY;
        setIsVisible(currentScrollY < 40 || currentScrollY < previousScrollY);
        previousScrollY = currentScrollY;
        animationFrame = null;
      });
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (animationFrame !== null) cancelAnimationFrame(animationFrame);
    };
  }, []);

  if (!mounted || !isLoaded) return null;

  return (
    <header
      className={`fixed right-2 top-4 z-[60] flex items-center gap-2 rounded-md border border-zinc-800 bg-zinc-950 px-2 py-2 text-xs text-zinc-300 shadow-lg transition-all duration-300 sm:right-4 sm:gap-3 sm:px-3 sm:text-sm ${
        isVisible
          ? "translate-y-0 opacity-100"
          : "-translate-y-20 pointer-events-none opacity-0"
      }`}
    >
      {isSignedIn ? (
        <UserButton />
      ) : (
        <>
          <SignInButton>
            <button type="button" className="hover:text-white">
              Sign in
            </button>
          </SignInButton>
          <SignUpButton>
            <button type="button" className="rounded border border-cyan-300/30 bg-cyan-400/10 px-3 py-1.5 font-medium text-cyan-100 shadow-lg shadow-cyan-950/20 backdrop-blur-md transition-colors hover:border-cyan-200/50 hover:bg-cyan-300/20 hover:text-white">
              Sign up
            </button>
          </SignUpButton>
        </>
      )}
    </header>
  );
}