/** Делит многоабзацный текст на отдельные абзацы. */
export function splitParagraphs(text: string): string[] {
  return text
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

/** Разбивает название на две строки для обложек-плакатов. */
export function splitTitleLines(title: string): readonly [string, string] {
  const [first, ...rest] = title.trim().split(/\s+/);
  return [first ?? title, rest.join(" ")];
}

