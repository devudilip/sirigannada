"use client";

import { useApp } from "@/components/providers/AppProviders";
import { IconButton } from "@/components/ui/Button";
import { wakeSound } from "../lib/sound";

const LABELS = {
  off: { kn: "ಸದ್ದು ನಿಲ್ಲಿಸಿ", en: "Mute" },
  on: { kn: "ಸದ್ದು ಬರಲಿ", en: "Turn sound on" },
};

export function SoundToggle({ on, onChange }: { on: boolean; onChange: (on: boolean) => void }) {
  const { locale } = useApp();
  return (
    <IconButton aria-label={LABELS[on ? "off" : "on"][locale]} onClick={() => { wakeSound(); onChange(!on); }}>
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6 fill-none stroke-current" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" />
        {on ? <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" /> : <path d="m16 9.5 5 5M21 9.5l-5 5" />}
      </svg>
    </IconButton>
  );
}
