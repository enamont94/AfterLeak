/**
 * The 19 types of data offered first on the review screen. They cover most
 * real notices read so far (docs/PRODUCT_VALUE_AUDIT.md). The first ones are
 * always visible; the others are one tap away, named on the closed line.
 */
export const usual =
  "email password phone address iban bank idcard ssn health".split(" ");
export const frequent =
  "name birthdate card passport licence insurance tax family evaluation username".split(
    " ",
  );
