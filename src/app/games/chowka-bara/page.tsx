import type { Metadata } from "next";
import { ChowkaGame } from "@/features/chowkabara/components/ChowkaGame";
import { strings } from "@/lib/i18n";

export const metadata: Metadata = {
  title: strings.chowkaTitle.kn,
  alternates: { canonical: "/games/chowka-bara" },
};

export default function Page() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-8 pb-12 sm:px-6">
      <ChowkaGame />
    </div>
  );
}
