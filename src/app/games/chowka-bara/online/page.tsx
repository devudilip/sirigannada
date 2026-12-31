import type { Metadata } from "next";
import { ChowkaOnline } from "@/features/chowkabara/components/ChowkaOnline";
import { text } from "@/features/online/lib/text";
import { strings } from "@/lib/i18n";

const game = strings.chowkaTitle.kn;
const title = `${game}: ${text("kn", "online")}`;
const description = text("kn", "joinSub", { game });

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/games/chowka-bara/online" },
  openGraph: { title, description },
};

export default function Page() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-8 pb-12 sm:px-6">
      <ChowkaOnline />
    </div>
  );
}
