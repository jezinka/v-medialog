/** A https link to one of the hosts: it becomes a link on the page, so nothing else (e.g. `javascript:`) may be stored. */
function isLinkTo(hosts: string[], value: unknown): value is string {
  // "https:youtube.com/@x" parses too, but as a link on a https page it is relative
  if (typeof value !== "string" || !/^https:\/\//i.test(value) || !URL.canParse(value)) return false;
  return hosts.includes(new URL(value).hostname);
}

export const isYoutubeUrl = (value: unknown): value is string => isLinkTo(["youtube.com", "www.youtube.com", "m.youtube.com"], value);
export const isSpotifyUrl = (value: unknown): value is string => isLinkTo(["open.spotify.com"], value);
