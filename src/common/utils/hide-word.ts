export function HideWord(word: string) {
  if (word.length < 3) return word;
  return word.substring(0, 2) + '*'.repeat(word.length - 2);
}
