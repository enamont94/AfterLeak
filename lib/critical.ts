/** Data whose loss calls for an action the same day: never missed in silence. */
export const critical: ReadonlySet<string> = new Set(
  "password hash pin iban bank card cvv ssn idcard passport identity biometric health otp totp recovery passkey session token refresh privatekey apikey wallet".split(
    " ",
  ),
);
