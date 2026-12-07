/**
 * Month tag (yymm) in the document numbers of the seeded TEST BU data, e.g. "2612" in GRN261200001.
 * `data:reset` numbers its documents in the month it runs, and numbering restarts every month,
 * so a spec that looks up a seeded document must not hard-code the month it was written in.
 * Defaults to the current month in Bangkok; set E2E_SEED_YYMM when the reset ran in another month.
 */
function bangkokYymm(): string {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Bangkok", year: "2-digit", month: "2-digit" }).formatToParts(new Date());
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}${get("month")}`;
}

export const YYMM: string = process.env.E2E_SEED_YYMM || bangkokYymm();
