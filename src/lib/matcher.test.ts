import { describe, it, expect } from 'vitest';
import { updateGuess } from './matcher';

describe('updateGuess', () => {
    it('appends correct continuation', () => {
        const target = "The Lord is my shepherd";
        const guess = "The Lord ";
        const input = "is my";
        const result = updateGuess(target, guess, input);
        expect(result.trim()).toBe("The Lord is my");
    });

    it('replaces wrong suffix with correct input', () => {
        const target = "The Lord is my shepherd";
        const guess = "The Lord was"; // "was" is wrong
        const input = "is my";
        const result = updateGuess(target, guess, input);
        // Should back up to "The Lord " and append "is my"
        expect(result.trim()).toBe("The Lord is my");
    });

    it('handles skipped words by inserting placeholders', () => {
        const target = "The Lord is my shepherd";
        const guess = "The Lord ";
        const input = "my shepherd"; // skipped "is"
        const result = updateGuess(target, guess, input);
        // Should be "The Lord ___ my shepherd"
        expect(result).toContain("___");
        expect(result).toContain("my shepherd");
        // "The Lord ___ my shepherd"
        // Let's check exact string roughly
        expect(result.replace(/\s+/g, ' ').trim()).toBe("The Lord ___ my shepherd");
    });

    it('handles garbage input', () => {
        const target = "The Lord is my shepherd";
        const guess = "The Lord ";
        const input = "banana";
        const result = updateGuess(target, guess, input);
        // Should just append/replace
        expect(result.trim()).toBe("The Lord banana");
    });

    it('handles alignment when multiple words skipped', () => {
        const target = "The Lord is my shepherd I shall not want";
        const guess = "The Lord ";
        const input = "shepherd"; // skipped "is my"
        const result = updateGuess(target, guess, input);
        // "The Lord ___ ___ shepherd"
        expect(result.replace(/\s+/g, ' ').trim()).toBe("The Lord ___ ___ shepherd");
    });
});
