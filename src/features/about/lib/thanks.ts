import type { StringKey } from "@/lib/i18n";

interface Person {
  name: string;
  /** Public profile, only if the person wants it linked. */
  href?: string;
}

interface ThanksGroup {
  title: StringKey;
  /** Shown while nobody in the group has agreed to be named. */
  body: StringKey;
  people: readonly Person[];
}

/**
 * People thanked on /about. Add app testers and text reviewers only after they agree to be named,
 * and never add an email address or phone number.
 */
export const THANKS_GROUPS: readonly ThanksGroup[] = [
  { title: "thanksTesting", body: "thanksTestingBody", people: [] },
  { title: "thanksReview", body: "thanksReviewBody", people: [] },
  {
    title: "thanksCode",
    body: "thanksCodeBody",
    people: [
      { name: "Madhu S Gowda", href: "https://github.com/MadhuS-1605" },
      { name: "greeshma0x", href: "https://github.com/greeshma0x" },
      { name: "Nithyananda Gowda H G", href: "https://github.com/Gowda1007" },
    ],
  },
];
