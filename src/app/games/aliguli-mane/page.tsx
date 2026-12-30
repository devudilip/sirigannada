import type { Metadata } from "next";
import { AliguliGame } from "@/features/aliguli/components/AliguliGame";
import { strings } from "@/lib/i18n";

export const metadata: Metadata = {
  title: strings.aliguliTitle.kn,
  alternates: { canonical: "/games/aliguli-mane" },
};

export default function Page() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-8 pb-12 sm:px-6">
      <AliguliGame />
    </div>
  );
}
