import { startTransition, StrictMode } from "react";
import { hydrateRoot } from "react-dom/client";
import { HydratedRouter } from "react-router/dom";
import { I18nextProvider, initReactI18next } from "react-i18next";

import { PostHogProvider } from "@posthog/react";
import * as Sentry from "@sentry/react";
import i18next from "i18next";
import I18nextBrowserLanguageDetector from "i18next-browser-languagedetector";
import Fetch from "i18next-fetch-backend";
import posthog from "posthog-js";

import { getAuthToken } from "@/entities/user";
import { configureTokenProvider } from "@/shared/api";
import { env } from "@/shared/config";
import { DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES } from "@/shared/i18n";

configureTokenProvider(getAuthToken);

Sentry.init({
  dsn: env.VITE_SENTRY_DSN,
  // Sentry 11 collects user info, cookies and HTTP bodies by default. Auth
  // requests carry passwords, so keep the v10 opt-out defaults.
  dataCollection: { userInfo: false, cookies: false, httpBodies: [] },
  integrations: [Sentry.browserTracingIntegration()],
  tracesSampleRate: env.NODE_ENV === "production" ? 0.1 : 1.0,
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0,
});

// Replay is the largest part of the SDK, so it loads in its own chunk, and
// only when Sentry has a DSN to send recordings to.
if (env.VITE_SENTRY_DSN) {
  void import("./lib/sentry-replay").then(({ replayIntegration }) =>
    Sentry.addIntegration(replayIntegration())
  );
}

if (env.VITE_POSTHOG_KEY) {
  posthog.init(env.VITE_POSTHOG_KEY, {
    api_host: env.VITE_POSTHOG_HOST ?? "https://us.i.posthog.com",
  });
}

async function main() {
  await i18next
    .use(initReactI18next)
    .use(Fetch)
    .use(I18nextBrowserLanguageDetector)
    .init({
      fallbackLng: DEFAULT_LANGUAGE,
      // cspell:disable-next-line
      supportedLngs: [...SUPPORTED_LANGUAGES],
      defaultNS: "common",
      ns: ["common", "components", "validation"],
      detection: { order: ["htmlTag"], caches: [] },
      backend: { loadPath: "/api/locales/{{lng}}/{{ns}}" },
      interpolation: {
        escapeValue: false,
      },
    });

  startTransition(() => {
    hydrateRoot(
      document,
      <I18nextProvider i18n={i18next}>
        <PostHogProvider client={posthog}>
          <StrictMode>
            <HydratedRouter />
          </StrictMode>
        </PostHogProvider>
      </I18nextProvider>
    );
  });
}

main().catch((error) => {
  console.error(error);

  Sentry.captureException(error);
});
