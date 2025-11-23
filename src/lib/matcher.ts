/**
 * Updates the current guess based on new speech input, using a fuzzy matching algorithm
 * to handle minor errors or skipped words.
 *
 * @param targetText The full expected text (correct verse).
 * @param currentGuess The accumulated text guessed so far.
 * @param newTranscript The new chunk of text received from speech recognition.
 * @returns The updated guess string.
 */
export function updateGuess(targetText: string, currentGuess: string, newTranscript: string): string {
    const target = targetText.toLowerCase();
    const guess = currentGuess.toLowerCase();
    const input = newTranscript.toLowerCase();

    const cleanInput = input.replace(/[^\w\s]/g, '');
    const inputWords = cleanInput.split(/\s+/).filter(w => w);

    // If input is empty/garbage, just return current guess
    if (inputWords.length === 0) return currentGuess;

    // Find the end of the "correct" part of the current guess.
    // This is our anchor point for matching the new input.
    let correctIndex = 0;
    while (correctIndex < guess.length && correctIndex < target.length && guess[correctIndex] === target[correctIndex]) {
        correctIndex++;
    }

    // Normalize `input` and the relevant slice of `target` (from the error point onwards).
    const targetSlice = target.slice(correctIndex);
    const cleanTargetSlice = targetSlice.replace(/[^\w\s]/g, '').trim();
    const cleanInputFull = input.replace(/[^\w\s]/g, '').trim();

    // 1. Perfect Continuation Check
    // If the input exactly matches the start of the remaining target text, it's a perfect match.
    // We discard the "wrong" suffix of the current guess and append the new input.
    if (cleanTargetSlice.startsWith(cleanInputFull)) {
        return currentGuess.slice(0, correctIndex) + newTranscript.toLowerCase();
    }

    // 2. Fuzzy / Skipped Word Check
    const targetWords = cleanTargetSlice.split(/\s+/).filter(w => w);
    const inputWordsList = cleanInputFull.split(/\s+/).filter(w => w);

    if (targetWords.length > 0 && inputWordsList.length > 0) {
        // If the first word matches, treat it as a correction/continuation.
        if (targetWords[0] === inputWordsList[0]) {
            return currentGuess.slice(0, correctIndex) + newTranscript.toLowerCase();
        }

        // Look ahead up to 5 words to see if the user skipped some words.
        for (let k = 0; k < 5; k++) {
            if (k < targetWords.length && targetWords[k] === inputWordsList[0]) {
                // Found a match after k skipped words.
                // Insert placeholders for the skipped words.
                let padding = "";
                for (let j = 0; j < k; j++) {
                    padding += "___ ";
                }

                let newGuess = currentGuess.slice(0, correctIndex);
                // Ensure proper spacing
                if (newGuess.length > 0 && !newGuess.endsWith(' ') && !padding.startsWith(' ')) {
                    newGuess += ' ';
                }

                newGuess += padding + newTranscript.toLowerCase();
                return newGuess;
            }
        }
    }

    // 3. Fallback: Just append/replace the wrong part with the new input.
    // This allows the user to see what they said (even if wrong) and try again.
    return currentGuess.slice(0, correctIndex) + newTranscript.toLowerCase();
}
