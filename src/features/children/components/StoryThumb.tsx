import { thumbUrl } from "@/lib/thumbUrl";

/** A story's first panel for shelves: a small file, loaded only when it nears the screen. The readers use StoryArt. */
export function StoryThumb({ image, alt, className = "aspect-square w-full rounded-lg" }: { image: string; alt: string; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- same-origin static asset, no optimiser in static export
    <img src={thumbUrl(image)} alt={alt} lang="kn" width={480} height={480} loading="lazy" decoding="async" className={`block bg-paper object-cover ${className}`} />
  );
}
