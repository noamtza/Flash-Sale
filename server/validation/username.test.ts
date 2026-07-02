import { describe, expect, it } from "vitest";
import {
  sanitizeUsernameInput,
  USERNAME_MAX_LENGTH,
  USERNAME_MIN_LENGTH,
  validateUsername,
} from "@/server/validation/username";

describe("validateUsername", () => {
  it("accepts a valid alphanumeric username", () => {
    expect(validateUsername("Noam12")).toEqual({
      valid: true,
      username: "Noam12",
    });
  });

  it("trims whitespace before validating", () => {
    expect(validateUsername("  ab  ")).toEqual({
      valid: true,
      username: "ab",
    });
  });

  it("rejects empty usernames", () => {
    const result = validateUsername("   ");
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.error).toBe("EMPTY");
    }
  });

  it(`rejects usernames shorter than ${USERNAME_MIN_LENGTH} characters`, () => {
    const result = validateUsername("a");
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.error).toBe("TOO_SHORT");
    }
  });

  it(`rejects usernames longer than ${USERNAME_MAX_LENGTH} characters`, () => {
    const result = validateUsername("a".repeat(USERNAME_MAX_LENGTH + 1));
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.error).toBe("TOO_LONG");
    }
  });

  it("rejects special characters that could be used for XSS", () => {
    const maliciousInputs = [
      "<script>alert(1)</script>",
      '"><img src=x onerror=alert(1)>',
      "user;DROP TABLE",
      "name@email.com",
      "hello world",
    ];

    for (const input of maliciousInputs) {
      const result = validateUsername(input);
      expect(result.valid).toBe(false);
      if (!result.valid) {
        expect(["INVALID_CHARACTERS", "TOO_SHORT", "EMPTY"]).toContain(
          result.error,
        );
      }
    }
  });

  it("accepts usernames at the length boundaries", () => {
    expect(validateUsername("ab").valid).toBe(true);
    expect(validateUsername("a".repeat(USERNAME_MAX_LENGTH)).valid).toBe(true);
  });
});

describe("sanitizeUsernameInput", () => {
  it("removes non-alphanumeric characters", () => {
    expect(sanitizeUsernameInput("<Noam>")).toBe("Noam");
    expect(sanitizeUsernameInput("hello world!")).toBe("helloworld");
  });

  it("truncates input to the maximum allowed length", () => {
    expect(sanitizeUsernameInput("a".repeat(40))).toHaveLength(
      USERNAME_MAX_LENGTH,
    );
  });
});
