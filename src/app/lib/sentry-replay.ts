// A module of its own, so the dynamic import in entry.client.tsx gets a
// chunk of its own. Importing @sentry/react there resolves to the chunk the
// entry already loads, which keeps Replay eager.
export { replayIntegration } from "@sentry/react";
