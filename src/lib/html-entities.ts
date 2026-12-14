// ponytail: common named entities only; add one here when a page shows it raw
const NAMED: Record<string, string> = {
  amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", nbsp: " ",
  ndash: "–", mdash: "—", hellip: "…", laquo: "«", raquo: "»",
  bdquo: "„", ldquo: "“", rdquo: "”", lsquo: "‘", rsquo: "’",
  oacute: "ó", Oacute: "Ó", eacute: "é", aacute: "á", uuml: "ü", ouml: "ö", auml: "ä",
};

/** Decodes HTML entities; also undoes double encoding like `&amp;ndash;`, which lubimyczytac sends. */
export function decodeHtmlEntities(s: string): string {
  let prev;
  do {
    prev = s;
    s = s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) =>
{
        if (e[0] !== "#") return NAMED[e] ?? m;
        const n = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : Number(e.slice(1));
        return n <= 0x10ffff ? String.fromCodePoint(n) : m; // out of range: keep as text
      });
  } while (s !== prev);
  return s;
}
