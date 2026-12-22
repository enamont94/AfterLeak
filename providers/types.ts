import type { Finding } from "../engine.ts";
/** Every provider answers with data or an explicit reason. None may throw. */
export type Failure =
  | "disabled"
  | "offline"
  | "timeout"
  | "rate-limited"
  | "unavailable"
  | "invalid";
export type Result<T> = { ok: true; data: T } | { ok: false; reason: Failure };
export type ProviderInfo = {
  id: string;
  name: string;
  homepage: string;
  /** Exact network origin, or null when the provider works on the device. */
  origin: string | null;
  licence: string;
  enabled: boolean;
};
export type Breach = {
  id: string;
  title: string;
  domain: string;
  date: string;
  added: string;
  verified: boolean;
  fabricated: boolean;
  sensitive: boolean;
  spamList: boolean;
  /** Source categories exactly as published. */
  classes: string[];
};
export interface BreachProvider extends ProviderInfo {
  /** Public metadata only. Takes no personal data and no search term. */
  catalogue(): Promise<Result<Breach[]>>;
  /** Official page where a person can search their own address. */
  personalSearch: string;
}
export interface PasswordExposureProvider extends ProviderInfo {
  /** Number of known occurrences. The password never leaves the device. */
  count(password: string): Promise<Result<number>>;
}
export type Advisory = {
  id: string;
  name: string;
  url: string;
  purpose: readonly [fr: string, en: string];
};
export interface AdvisoryProvider extends ProviderInfo {
  /** Contacts for a country code: FR, US, or anything else. */
  list(country: string): Advisory[];
}
export interface RemediationKnowledgeProvider extends ProviderInfo {
  version: string;
  size: number;
}
export type { Finding };
