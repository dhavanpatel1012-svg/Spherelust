import { HotelCategory } from "../types";

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export const HOTEL_CATEGORY_META: Record<
  HotelCategory,
  { label: string; shortLabel: string; nightAddonInr: number; description: string }
> = {
  budget: {
    label: "Budget Hotels",
    shortLabel: "Budget",
    nightAddonInr: 4500,
    description: "Smart, clean, well-located stays offering standout value.",
  },
  "3-star": {
    label: "3-Star Hotels",
    shortLabel: "3-Star",
    nightAddonInr: 9500,
    description: "Comfortable boutique & international 3-star properties.",
  },
  "4-star": {
    label: "4-Star Hotels",
    shortLabel: "4-Star",
    nightAddonInr: 18500,
    description: "Upscale design, spacious rooms, dining, and prime access.",
  },
  "5-star": {
    label: "5-Star Hotels",
    shortLabel: "5-Star",
    nightAddonInr: 36000,
    description: "Iconic luxury hospitality, fine dining, and full-service spas.",
  },
  "luxury-resort": {
    label: "Luxury Resorts",
    shortLabel: "Luxury Resort",
    nightAddonInr: 68000,
    description: "Secluded sanctuaries, private villas, and bucket-list escapes.",
  },
};

export interface CostEstimateInput {
  adults: number;
  children: number;
  nights: number;
  basePackagePriceInr?: number;
  hotelPreference?: string;
  flightPreference?: string;
  destinationStartingPriceInr?: number;
}

export function calculateEstimatedTourCost(input: CostEstimateInput): {
  totalInr: number;
  breakdown: {
    packageOrStay: number;
    flightsEstimate: number;
    hotelUpgrade: number;
    taxesAndService: number;
  };
} {
  const adults = Math.max(1, input.adults || 1);
  const children = Math.max(0, input.children || 0);
  const nights = Math.max(2, Math.min(21, input.nights || 5));

  const perAdultBase =
    input.basePackagePriceInr && input.basePackagePriceInr > 0
      ? input.basePackagePriceInr
      : input.destinationStartingPriceInr || 65000;

  const packageOrStay = Math.round(perAdultBase * (adults + children * 0.65));

  // Indicative round-trip flight estimate component
  const prefFlight = (input.flightPreference || "").toLowerCase();
  let perPaxFlight = 32000;
  if (prefFlight.includes("business")) perPaxFlight = 135000;
  else if (prefFlight.includes("first")) perPaxFlight = 240000;
  else if (prefFlight.includes("premium")) perPaxFlight = 68000;
  else if (prefFlight.includes("no flight") || prefFlight.includes("own flight")) {
    perPaxFlight = 0;
  }

  const flightsEstimate = Math.round(perPaxFlight * (adults + children * 0.8));

  // Hotel category adjustment relative to 4-star baseline
  const prefHotel = (input.hotelPreference || "").toLowerCase();
  const rooms = Math.max(1, Math.ceil((adults + children * 0.5) / 2));
  let deltaPerRoomNight = 0;
  if (prefHotel.includes("budget")) deltaPerRoomNight = -3500;
  else if (prefHotel.includes("3-star")) deltaPerRoomNight = -2000;
  else if (prefHotel.includes("5-star")) deltaPerRoomNight = 11000;
  else if (prefHotel.includes("luxury resort") || prefHotel.includes("resort")) {
    deltaPerRoomNight = 24000;
  }

  const hotelUpgrade = Math.max(
    -Math.round(packageOrStay * 0.2),
    Math.round(deltaPerRoomNight * rooms * nights)
  );

  const subtotal = Math.max(15000, packageOrStay + flightsEstimate + hotelUpgrade);
  const taxesAndService = Math.round(subtotal * 0.05);

  return {
    totalInr: subtotal + taxesAndService,
    breakdown: {
      packageOrStay,
      flightsEstimate,
      hotelUpgrade,
      taxesAndService,
    },
  };
}

export function computeNightsBetween(start?: string, end?: string): number {
  if (!start || !end) return 5;
  const s = new Date(start).getTime();
  const e = new Date(end).getTime();
  if (Number.isNaN(s) || Number.isNaN(e) || e <= s) return 5;
  return Math.max(1, Math.min(30, Math.round((e - s) / (1000 * 60 * 60 * 24))));
}
