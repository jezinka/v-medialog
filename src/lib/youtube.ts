/** A https link to YouTube: it becomes a link on the page, so nothing else (e.g. `javascript:`) may be stored. */
export function isYoutubeUrl(value: unknown): value is string {
  if (typeof value !== "string" || !URL.canParse(value)) return false;
  const { protocol, hostname } = new URL(value);
  return protocol === "https:" && /^(www\.|m\.)?youtube\.com$/.test(hostname);
}
