"use client";

import { useLDClient } from "launchdarkly-react-client-sdk";
import { useEffect } from "react";
import { DEFAULT_FLAGS, FLAG_KEYS } from "@/lib/flags";

export const LD_2026_THEME_ATTR = "ld-2026";

/**
 * Toggles the 2026 LaunchDarkly brand theme by setting `data-theme="ld-2026"` on <html>.
 * The palette itself lives in globals.css under `:root[data-theme="ld-2026"]`.
 *
 * Evaluates `ld-2026-theme` once per page load with an explicit `variation()` call, then
 * re-evaluates on that flag's `change` event. (Reading from `useFlags()` would also record
 * an evaluation event; the explicit call is used here because this component owns a DOM
 * side effect and a change listener, which belong in an effect rather than in render.)
 * With the flag off (or missing) the attribute is absent and every token keeps its original
 * value, so the site renders exactly as before. Must render inside LDProvider.
 */
export function ThemeFlagEffect() {
  const ldClient = useLDClient();

  useEffect(() => {
    if (!ldClient) return;

    const applyTheme = () => {
      const enabled = Boolean(
        ldClient.variation(
          FLAG_KEYS.ld2026Theme,
          DEFAULT_FLAGS[FLAG_KEYS.ld2026Theme],
        ),
      );
      const root = document.documentElement;
      if (enabled) {
        root.dataset.theme = LD_2026_THEME_ATTR;
      } else if (root.dataset.theme === LD_2026_THEME_ATTR) {
        delete root.dataset.theme;
      }
    };

    applyTheme();
    const changeEvent = `change:${FLAG_KEYS.ld2026Theme}`;
    ldClient.on(changeEvent, applyTheme);
    return () => {
      ldClient.off(changeEvent, applyTheme);
    };
  }, [ldClient]);

  return null;
}
