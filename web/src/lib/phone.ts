import { parsePhoneNumberFromString } from "libphonenumber-js";

export const normalizeArPhone = (input: string): string | null => {
  if (input.replace(/\D/g, "").length < 8) return null;

  const parsed = parsePhoneNumberFromString(input, "AR");
  if (!parsed || parsed.country !== "AR" || !parsed.isValid()) return null;

  const national = parsed.nationalNumber.toString();
  const withoutMobilePrefix = national.startsWith("9")
    ? national.slice(1)
    : national;
  if (withoutMobilePrefix.length !== 10) return null;

  return `+549${withoutMobilePrefix}`;
};
