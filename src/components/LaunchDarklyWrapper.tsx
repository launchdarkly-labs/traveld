"use client";

import { LDProvider } from "launchdarkly-react-client-sdk";
import { useMemo } from "react";
import { LaunchDarklyDevToolbar } from "@/components/LaunchDarklyDevToolbar";
import { LdAdminWithLd } from "@/components/LdAdminPanel";
import { LdContextIdentifyEffect } from "@/components/LdContextIdentifyEffect";
import { ThemeFlagEffect } from "@/components/ThemeFlagEffect";
import { useSession } from "@/context/session";
import { buildLdContext } from "@/lib/ld-context";
import {
  eventInterceptionPlugin,
  flagOverridePlugin,
  observabilityPlugin,
  sessionReplayPlugin,
} from "@/lib/ld-toolbar-plugins";

const clientSideID = process.env.NEXT_PUBLIC_LAUNCHDARKLY_CLIENT_SIDE_ID ?? "";

export function LaunchDarklyWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const { anonymousKey, user, ready } = useSession();

  // Undefined until the session has read its anonymous key from localStorage.
  // With `deferInitialization`, LDProvider waits for a context instead of
  // initializing against a placeholder key, so every evaluation (and exposure
  // event) belongs to the real context from the first call.
  const context = useMemo(
    () => (ready ? buildLdContext({ anonymousKey, user }) : undefined),
    [anonymousKey, user, ready],
  );

  if (!clientSideID) {
    return <>{children}</>;
  }

  return (
    <LDProvider
      clientSideID={clientSideID}
      context={context}
      deferInitialization
      options={{
        evaluationReasons: true,
        plugins: [flagOverridePlugin, eventInterceptionPlugin, observabilityPlugin, sessionReplayPlugin],
      }}
      reactOptions={{ useCamelCaseFlagKeys: false }}
    >
      <LdContextIdentifyEffect />
      <ThemeFlagEffect />
      <LaunchDarklyDevToolbar />
      {children}
      <LdAdminWithLd />
    </LDProvider>
  );
}

export function hasLaunchDarklyClientId(): boolean {
  return Boolean(clientSideID);
}
