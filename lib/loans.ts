export const LOAN_SECTORS = {
  photography: "Photography",
  business: "Business",
  personal: "Personal",
  wedding: "Wedding",
  home: "Home",
} as const;

export type LoanSector = keyof typeof LOAN_SECTORS;

export const LOANS = [
  {
    slug: "gear",
    kind: "photography",
    name: "Gear",
    summary: "Cameras, lenses, lights, and the rest of the kit a brief needs.",
    minAmount: 50_000,
    maxAmount: 1_500_000,
    minTenure: 6,
    maxTenure: 36,
  },
  {
    slug: "studio",
    kind: "photography",
    name: "Studio",
    summary: "Fit-out, a deposit, or the room you shoot in.",
    minAmount: 100_000,
    maxAmount: 2_500_000,
    minTenure: 12,
    maxTenure: 48,
  },
  {
    slug: "float",
    kind: "photography",
    name: "Assignment float",
    summary: "Cover a shoot before the client pays.",
    minAmount: 25_000,
    maxAmount: 500_000,
    minTenure: 1,
    maxTenure: 6,
  },
  {
    slug: "business",
    kind: "business",
    name: "Business",
    summary: "Working capital, a hire, or an expansion for a studio, a production house, or an agency.",
    minAmount: 100_000,
    maxAmount: 5_000_000,
    minTenure: 6,
    maxTenure: 84,
  },
  {
    slug: "personal",
    kind: "personal",
    name: "Personal",
    summary: "A request that is not tied to a shoot. Household, medical, or travel.",
    minAmount: 20_000,
    maxAmount: 1_000_000,
    minTenure: 6,
    maxTenure: 60,
  },
  {
    slug: "wedding",
    kind: "wedding",
    name: "Wedding",
    summary: "Fund your own wedding, or a family one.",
    minAmount: 50_000,
    maxAmount: 2_000_000,
    minTenure: 6,
    maxTenure: 60,
  },
  {
    slug: "home",
    kind: "home",
    name: "Home",
    summary: "Buy, build, or renovate a home.",
    minAmount: 500_000,
    maxAmount: 10_000_000,
    minTenure: 60,
    maxTenure: 240,
  },
] as const;

export type LoanProduct = (typeof LOANS)[number];
export type LoanSlug = LoanProduct["slug"];

export function loanBySlug(slug: string): LoanProduct | undefined {
  return LOANS.find((loan) => loan.slug === slug);
}

export function rupees(amount: number): string {
  return `₹${Number(amount).toLocaleString("en-IN")}`;
}

export function loanRequestError(
  product: LoanProduct,
  input: { amount: number; tenureMonths: number; city: string; purpose: string }
): string | null {
  if (!Number.isInteger(input.amount) || input.amount < product.minAmount || input.amount > product.maxAmount) {
    return `Amount has to sit between ${rupees(product.minAmount)} and ${rupees(product.maxAmount)}.`;
  }
  if (
    !Number.isInteger(input.tenureMonths) ||
    input.tenureMonths < product.minTenure ||
    input.tenureMonths > product.maxTenure
  ) {
    return `Tenure has to sit between ${product.minTenure} and ${product.maxTenure} months.`;
  }
  const city = input.city.trim();
  if (city.length < 1 || city.length > 80) return "Add a city.";
  const purpose = input.purpose.trim();
  if (purpose.length < 8 || purpose.length > 500) return "Say what the money is for, in a short note.";
  return null;
}
