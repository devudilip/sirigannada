/** The small shelf copy of a story picture, written beside the original by scripts/build-thumbs.ts. */
export function thumbUrl(image: string): string {
  return image.replace(/\.webp$/, "-thumb.webp");
}
