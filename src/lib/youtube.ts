/** A https link to YouTube: it becomes a link on the page, so nothing else (e.g. `javascript:`) may be stored. */
export function isYoutubeUrl(value: unknown): value is string {
  // "https:youtube.com/@x" parses too, but as a link on a https page it is relative
  if (typeof value !== "string" || !/^https:\/\//i.test(value) || !URL.canParse(value)) return false;
  return /^(www\.|m\.)?youtube\.com$/.test(new URL(value).hostname);
}
