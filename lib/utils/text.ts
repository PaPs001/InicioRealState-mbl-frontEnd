/**
 * Capitaliza la primera letra de cada palabra
 */
export function capitalizeWords(text: string): string {
  return text
    .toLowerCase()
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

//// Eliminar emojis

export function removeEmojis(text?: string | null): string {
  return (text ?? "")
    .replace(
      /(?:\p{Extended_Pictographic}|\p{Regional_Indicator}|\p{Emoji_Modifier}|[0-9#*]\uFE0F?\u20E3|[\u200D\uFE0E\uFE0F\u{E0020}-\u{E007F}])/gu,
      "",
    )
    .replace(/\s+/g, " ")
    .trim();
}
