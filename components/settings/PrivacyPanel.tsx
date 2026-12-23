"use client";

import { useEffect, useState } from "react";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { SettingsRow, SettingsSection } from "@/components/settings/SettingsCard";

export function PrivacyPanel() {
  const [approachVis, setApproachVis] = useState<"private" | "squad" | "public">("squad");

  useEffect(() => {
    try {
      const a = localStorage.getItem("mahayuddh.approachVis");
      if (a === "private" || a === "squad" || a === "public") setApproachVis(a);
    } catch {
      // Private mode: prefs just don't persist. The toggles still work.
    }
  }, []);

  const saveApproachVis = (v: "private" | "squad" | "public") => {
    setApproachVis(v);
    try {
      localStorage.setItem("mahayuddh.approachVis", v);
    } catch {
      // Ignore.
    }
  };

  return (
    <SettingsSection id="privacy" title="Privacy defaults" note="Who sees your write-ups and notes.">
      <SettingsRow label="Default visibility for new approaches" caption="Saved on this device.">
        <SegmentedControl
          label="Default visibility for new approaches"
          value={approachVis}
          onChange={saveApproachVis}
          className="w-full border border-hairline max-md:h-auto sm:w-[260px]"
          options={[
            { value: "private", label: "Private" },
            { value: "squad", label: "Squad" },
            { value: "public", label: "Public" },
          ]}
        />
      </SettingsRow>
      <SettingsRow label="Notes" caption="Notes stay private. Share one at a time from your Notebook.">
        <span className="text-[15px] text-text-primary">Private</span>
      </SettingsRow>
    </SettingsSection>
  );
}
