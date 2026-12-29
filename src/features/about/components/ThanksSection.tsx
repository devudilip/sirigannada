"use client";

import { useApp } from "@/components/providers/AppProviders";
import { THANKS_GROUPS } from "../lib/thanks";

export function ThanksSection() {
  const { t, locale } = useApp();
  return (
    <section className="flex flex-col gap-3 text-base text-secondary" lang={locale}>
      <h2 className="text-lg font-semibold text-ink">{t("thanksTitle")}</h2>
      <p>{t("thanksIntro")}</p>
      <dl className="flex flex-col gap-3">
        {THANKS_GROUPS.map(({ title, body, people }) => (
          <div key={title}>
            <dt className="font-semibold text-ink">{t(title)}</dt>
            <dd>
              {people.length === 0
                ? t(body)
                : people.map(({ name, href }, i) => (
                    <span key={name}>
                      {i > 0 && ", "}
                      {href ? (
                        <a className="text-accent underline" href={href} rel="noopener noreferrer">
                          {name}
                        </a>
                      ) : (
                        name
                      )}
                    </span>
                  ))}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
