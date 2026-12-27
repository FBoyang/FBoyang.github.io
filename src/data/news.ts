import records from "./news.json";

export interface NewsEntry {
  date: string;
  featured: boolean;
  text: string;
}

// All records are public. Within a month, the order in the file breaks ties.
for (const item of records) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(item.date) ||
      typeof item.featured !== "boolean" || !item.text?.trim()) {
    throw new Error("Check the date (YYYY-MM), featured flag and text in src/data/news.json. Invalid item " + JSON.stringify(item));
  }
}
export const news: NewsEntry[] = [...records].sort((a, b) => b.date.localeCompare(a.date));
export const selectedNews = news.filter((item) => item.featured).slice(0, 4);
export const years = Array.from(new Set(news.map((item) => item.date.slice(0, 4))));

export function monthLabel(date: string, withYear: boolean) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: withYear ? "numeric" : undefined,
    timeZone: "UTC",
  }).format(new Date(date + "-01T00:00:00Z"));
}

// Support only [label](https://...) or a site path, and *journal*. Astro escapes
// the text of each part, including plain text. No HTML is taken from the file.
type Part = { kind: "plain" | "journal" | "link"; value: string; url?: string };
export function newsParts(text: string) {
  const parts: Part[] = [];
  const tokens = /\[([^\]\n]+)\]\((https:\/\/[^()\s]+|\/(?!\/)[^\s()\\]*)\)|\*([^*\n]+)\*/g;
  let start = 0;
  for (const token of text.matchAll(tokens)) {
    const index = token.index ?? 0;
    if (index > start) parts.push({ kind: "plain", value: text.slice(start, index) });
    parts.push(token[1] ? { kind: "link", value: token[1], url: token[2] } : { kind: "journal", value: token[3] });
    start = index + token[0].length;
  }
  if (start < text.length) parts.push({ kind: "plain", value: text.slice(start) });
  return parts;
}
