import { COLLATION_IGNORED } from "../collationIgnored.js";

describe("COLLATION_IGNORED", () => {
  // Each checked against MySQL: 'a' + c + 'b' = 'ab' under utf8mb4_0900_ai_ci
  test.each([
    ["the first control character", "\u0000"],
    ["the soft hyphen", "\u00AD"],
    ["a combining acute accent", "\u0301"],
    ["the Arabic tatweel", "\u0640"],
    ["a zero-width space", "\u200B"],
    ["an Arabic presentation form", "\uFE70"],
    ["the BOM", "\uFEFF"],
    ["a musical combining mark (plane 1)", "\u{1D165}"],
    ["a tag (plane 14)", "\u{E0041}"],
    ["the last variation selector", "\u{E01EF}"],
  ])("removes %s", (_name, character) => {
    expect(`a${character}b`.replace(COLLATION_IGNORED, "")).toBe("ab");
  });

  // ... and each one MySQL doesn't ignore
  test.each([
    ["a tab", "\t"],
    ["a space", " "],
    ["U+0085 (next line)", "\u0085"],
    ["a combining Latin small a, just past MySQL's combining range", "\u0363"],
    ["a letter", "x"],
    ["an accented letter", "é"],
    ["the invisible separator before the bidi isolates", "\u2065"],
  ])("keeps %s", (_name, character) => {
    expect(`a${character}b`.replace(COLLATION_IGNORED, "")).toBe(`a${character}b`);
  });
});
