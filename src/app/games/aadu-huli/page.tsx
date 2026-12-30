import type { Metadata } from "next";
import { HuliGame } from "@/features/aaduhuli/components/HuliGame";
import { strings } from "@/lib/i18n";

export const metadata: Metadata = {
  title: strings.huliTitle.kn,
  alternates: { canonical: "/games/aadu-huli" },
};

export default function Page() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-8 pb-12 sm:px-6">
      <HuliGame />
    </div>
  );
}
