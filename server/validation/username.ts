export const USERNAME_MIN_LENGTH = 2;
export const USERNAME_MAX_LENGTH = 30;
export const USERNAME_PATTERN = /^[a-zA-Z0-9]+$/;

export type UsernameValidationError =
  | "EMPTY"
  | "TOO_SHORT"
  | "TOO_LONG"
  | "INVALID_CHARACTERS";

export type UsernameValidationResult =
  | { valid: true; username: string }
  | { valid: false; error: UsernameValidationError; message: string };

const errorMessages: Record<UsernameValidationError, string> = {
  EMPTY: "Username is required.",
  TOO_SHORT: `Username must be at least ${USERNAME_MIN_LENGTH} characters.`,
  TOO_LONG: `Username must be at most ${USERNAME_MAX_LENGTH} characters.`,
  INVALID_CHARACTERS: "Username may only contain letters and numbers.",
};

export function validateUsername(value: string): UsernameValidationResult {
  const username = value.trim();

  if (username.length === 0) {
    return { valid: false, error: "EMPTY", message: errorMessages.EMPTY };
  }

  if (username.length < USERNAME_MIN_LENGTH) {
    return { valid: false, error: "TOO_SHORT", message: errorMessages.TOO_SHORT };
  }

  if (username.length > USERNAME_MAX_LENGTH) {
    return { valid: false, error: "TOO_LONG", message: errorMessages.TOO_LONG };
  }

  if (!USERNAME_PATTERN.test(username)) {
    return {
      valid: false,
      error: "INVALID_CHARACTERS",
      message: errorMessages.INVALID_CHARACTERS,
    };
  }

  return { valid: true, username };
}

export function isValidUsername(value: string): boolean {
  return validateUsername(value).valid;
}

/** Strips disallowed characters and enforces max length while typing. */
export function sanitizeUsernameInput(value: string): string {
  return value.replace(/[^a-zA-Z0-9]/g, "").slice(0, USERNAME_MAX_LENGTH);
}
