export function getSpellingPromptKey(currentWord, currentIndex) {
  if (!currentWord) return "";
  return `${currentIndex}:${currentWord.id || currentWord.word}`;
}

export function syncSpellingInputFocus({
  input,
  promptKey,
  shouldFocus,
  lastFocusedPromptKey,
}) {
  if (!shouldFocus || !promptKey) {
    return null;
  }
  if (lastFocusedPromptKey === promptKey) {
    return lastFocusedPromptKey;
  }
  input?.focus({ preventScroll: true });
  return promptKey;
}
