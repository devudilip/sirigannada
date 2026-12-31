"use client";

import { useState } from "react";
import { useApp } from "@/components/providers/AppProviders";
import { Button } from "@/components/ui/Button";
import { text } from "../lib/text";

/** Leaving a running game asks once more, since the others are still playing. */
export function LeaveButton({ onLeave }: { onLeave: () => void }) {
  const { locale } = useApp();
  const [asking, setAsking] = useState(false);
  if (!asking) return <Button variant="secondary" className="mt-4 mb-6" onClick={() => setAsking(true)}>{text(locale, "leave")}</Button>;
  return (
    <div role="group" className="mt-4 mb-6 flex flex-col gap-3">
      <p className="text-base text-ink">{text(locale, "leaveSure")}</p>
      <div className="flex flex-wrap gap-3">
        <Button variant="secondary" onClick={onLeave}>{text(locale, "leave")}</Button>
        <Button onClick={() => setAsking(false)}>{text(locale, "stay")}</Button>
      </div>
    </div>
  );
}
