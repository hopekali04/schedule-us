/** Up to two letters for an avatar: "Thoko Banda" and "t.banda@x.co" give "TB". */
export function initials(name: string): string {
  const parts = name.split("@")[0].split(/[\s._-]+/).filter(Boolean);
  const letters = parts.length > 1 ? [parts[0], parts[parts.length - 1]] : parts;
  return letters.map((part) => part[0].toUpperCase()).join("") || "?";
}
