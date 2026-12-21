"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import Script from "next/script";
import type { RecaptchaAction } from "@/lib/recaptcha";

declare global {
  interface Window {
    grecaptcha?: {
      ready: (callback: () => void) => void;
      execute: (siteKey: string, options: { action: string }) => Promise<string>;
    };
  }
}

interface RecaptchaContextValue {
  isConfigured: boolean;
  isReady: boolean;
  execute: (action: RecaptchaAction) => Promise<string>;
}

const RecaptchaContext = createContext<RecaptchaContextValue>({
  isConfigured: false,
  isReady: false,
  execute: async () => "",
});

export function RecaptchaProvider({
  siteKey,
  children,
}: {
  siteKey: string;
  children: React.ReactNode;
}) {
  const isConfigured = siteKey.trim().length > 0;
  const [isReady, setIsReady] = useState(false);

  const execute = useCallback(
    async (action: RecaptchaAction): Promise<string> => {
      if (!isConfigured) return "";
      if (typeof window === "undefined" || !window.grecaptcha) {
        throw new Error("reCAPTCHA is still loading. Please try again in a second.");
      }

      return new Promise<string>((resolve, reject) => {
        window.grecaptcha!.ready(() => {
          window
            .grecaptcha!.execute(siteKey, { action })
            .then(resolve)
            .catch(() => reject(new Error("Could not complete reCAPTCHA check. Please retry.")));
        });
      });
    },
    [isConfigured, siteKey]
  );

  return (
    <RecaptchaContext.Provider value={{ isConfigured, isReady, execute }}>
      {isConfigured && (
        <Script
          src={`https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(siteKey)}`}
          strategy="afterInteractive"
          onLoad={() => {
            if (window.grecaptcha) {
              window.grecaptcha.ready(() => setIsReady(true));
            }
          }}
        />
      )}
      {children}
    </RecaptchaContext.Provider>
  );
}

export function useRecaptcha() {
  return useContext(RecaptchaContext);
}
