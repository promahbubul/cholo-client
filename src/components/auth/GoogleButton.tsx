"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";

// The small part of Google's script that we use
type GoogleIdentity = {
  accounts: {
    id: {
      initialize: (options: { client_id: string; callback: (res: { credential: string }) => void }) => void;
      renderButton: (element: HTMLElement, options: Record<string, string | number>) => void;
    };
  };
};
declare global {
  interface Window {
    google?: GoogleIdentity;
  }
}

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

// "Sign in with Google" using Google Identity Services.
// Google gives the browser a signed ID token (credential). We send it to OUR server,
// which verifies it with Google and then logs the user in with our own JWT cookie.
export function GoogleButton({ onCredential }: { onCredential: (credential: string) => void }) {
  const buttonRef = useRef<HTMLDivElement>(null);
  const [scriptReady, setScriptReady] = useState(false);

  // Keep the latest callback in a ref, so the button is not re-created on every render
  const callbackRef = useRef(onCredential);
  useEffect(() => {
    callbackRef.current = onCredential;
  }, [onCredential]);

  useEffect(() => {
    if (!scriptReady || !CLIENT_ID || !buttonRef.current || !window.google) return;
    window.google.accounts.id.initialize({
      client_id: CLIENT_ID,
      callback: (res) => callbackRef.current(res.credential),
    });
    window.google.accounts.id.renderButton(buttonRef.current, {
      theme: "outline",
      size: "large",
      text: "continue_with",
      width: 320,
    });
  }, [scriptReady]);

  if (!CLIENT_ID) return null; // Google login not configured

  return (
    <>
      {/* onReady also fires when we come back to this page and the script is already loaded */}
      <Script src="https://accounts.google.com/gsi/client" onReady={() => setScriptReady(true)} />
      <div ref={buttonRef} className="flex min-h-11 justify-center" />
    </>
  );
}
