"use client";

import { useEffect, useRef, useState } from "react";
import { GOOGLE_CLIENT_ID } from "@/lib/config";

interface GoogleCredentialResponse {
  credential?: string;
}

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: GoogleCredentialResponse) => void;
          }) => void;
          renderButton: (
            element: HTMLElement,
            options: {
              theme?: "outline" | "filled_blue" | "filled_black";
              size?: "large" | "medium" | "small";
              text?: "signin_with" | "signup_with" | "continue_with";
              width?: number;
              shape?: "rectangular" | "pill";
            }
          ) => void;
        };
      };
    };
  }
}

interface GoogleSignInButtonProps {
  onCredential: (credential: string) => Promise<void>;
  disabled?: boolean;
}

export function GoogleSignInButton({
  onCredential,
  disabled = false,
}: GoogleSignInButtonProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [scriptReady, setScriptReady] = useState(false);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || disabled) return;

    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]'
    );
    if (existing && window.google?.accounts?.id) {
      queueMicrotask(() => setScriptReady(true));
      return;
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => setScriptReady(true);
    document.head.appendChild(script);
  }, [disabled]);

  useEffect(() => {
    if (!scriptReady || !GOOGLE_CLIENT_ID || !containerRef.current || !window.google) {
      return;
    }

    window.google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: (response) => {
        if (response.credential) {
          void onCredential(response.credential);
        }
      },
    });

    containerRef.current.innerHTML = "";
    window.google.accounts.id.renderButton(containerRef.current, {
      theme: "outline",
      size: "large",
      text: "continue_with",
      shape: "rectangular",
      width: Math.min(360, containerRef.current.clientWidth || 340),
    });
  }, [scriptReady, onCredential]);

  if (!GOOGLE_CLIENT_ID) {
    return (
      <div className="rounded-[8px] border border-[var(--fb-border)] bg-[var(--fb-raised)] px-3.5 py-2.5 text-[13px] leading-5 text-[var(--fb-ink-secondary)]">
        Google sign-in is wired on the server and client. Set{" "}
        <code className="font-mono text-[12px] text-[var(--fb-ink)]">
          NEXT_PUBLIC_GOOGLE_CLIENT_ID
        </code>{" "}
        and{" "}
        <code className="font-mono text-[12px] text-[var(--fb-ink)]">
          GOOGLE_CLIENT_ID
        </code>{" "}
        to enable the button.
      </div>
    );
  }

  return (
    <div className="flex w-full justify-center">
      <div ref={containerRef} className="min-h-[40px] w-full flex justify-center" />
    </div>
  );
}
