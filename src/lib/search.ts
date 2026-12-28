/** True when every word of the search is somewhere in the texts. */
export function matchesSearch(search: string, texts: (string | null | undefined)[]) {
  const text = texts.filter(Boolean).join(" ").toLowerCase();
  return search
    .toLowerCase()
    .split(/\s+/)
    .every((word) => text.includes(word));
}
