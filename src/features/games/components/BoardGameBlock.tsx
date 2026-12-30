"use client";

import type { ReactNode } from "react";
import { useT } from "@/components/providers/AppProviders";
import { BilingualLabel } from "@/components/ui/BilingualLabel";
import { LinkButton } from "@/components/ui/LinkButton";
import type { StringKey } from "@/lib/i18n";

/** One traditional board game on the games hub: a small picture, the name, the pitch, Play. */
export function BoardGameBlock({ href, titleKey, subKey, art }: { href: string; titleKey: StringKey; subKey: StringKey; art: ReactNode }) {
  const t = useT();
  return (
    <article className="flex items-start gap-4">
      <div aria-hidden="true" className="size-20 shrink-0">
        {art}
      </div>
      <div className="flex min-w-0 flex-col gap-2">
        <h3 className="text-lg font-semibold leading-tight text-ink">{t(titleKey)}</h3>
        <p className="text-base text-secondary">{t(subKey)}</p>
        <LinkButton href={href} variant="secondary" size="md" className="self-start">
          <BilingualLabel k="gamesPlay" />
        </LinkButton>
      </div>
    </article>
  );
}
