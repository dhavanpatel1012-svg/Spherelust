export type UserRole = "customer" | "admin";

export type HotelCategory =
  | "budget"
  | "3-star"
  | "4-star"
  | "5-star"
  | "luxury-resort";

export type EnquiryStatus =
  | "new"
  | "contacted"
  | "pending"
  | "confirmed"
  | "cancelled";

export type EnquiryType =
  | "enquire_now"
  | "callback_request"
  | "plan_my_trip"
  | "contact";

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  country: string;
  avatarUrl?: string;
  role: UserRole;
  emailVerified?: boolean;
  createdAt: string;
}

export interface Country {
  id: string;
  slug: string;
  name: string;
  region: string;
  isoCode: string;
  currencyCode: string;
  visaInfo: string;
  heroImage: string;
}

export interface Destination {
  id: string;
  countryId: string;
  countryName: string;
  slug: string;
  name: string;
  city: string;
  tagline: string;
  description: string;
  region: string;
  airportCode: string;
  airportName: string;
  bestTime: string;
  idealDuration: string;
  startingPriceInr: number;
  rating: number;
  heroImage: string;
  galleryImages: string[];
  attractions: string[];
  travelStyles: string[];
  highlights: string[];
  isFeatured: boolean;
}

export interface TourPackage {
  id: string;
  destinationId: string;
  destinationSlug: string;
  destinationName: string;
  countryName: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  durationDays: number;
  durationNights: number;
  pricePerPersonInr: number;
  travelType:
    | "Honeymoon"
    | "Family"
    | "Adventure"
    | "Luxury"
    | "Cultural"
    | "Wellness";
  budgetTier: "Value" | "Mid-Range" | "Premium" | "Ultra-Luxury";
  rating: number;
  reviewCount: number;
  coverImage: string;
  highlights: string[];
  inclusions: string[];
  exclusions: string[];
  recommendedHotelCategory: HotelCategory;
  isFeatured: boolean;
}

export interface Hotel {
  id: string;
  destinationId: string;
  destinationSlug: string;
  destinationName: string;
  countryName: string;
  slug: string;
  name: string;
  category: HotelCategory;
  starRating: number;
  approxPriceInr: number;
  isSamplePrice: boolean;
  fullAddress: string;
  area: string;
  distanceFromAttractions: string;
  amenities: string[];
  roomCategories: string[];
  description: string;
  imageUrl: string;
  googleMapsUrl: string;
  websiteUrl: string;
  bookingUrl: string;
  isVerified: boolean;
}

export interface FlightOption {
  id: string;
  destinationId: string;
  destinationSlug: string;
  destinationName: string;
  countryName: string;
  airlineName: string;
  airlineCode: string;
  departureAirportCode: string;
  departureCity: string;
  arrivalAirportCode: string;
  arrivalCity: string;
  estimatedReturnInr: number;
  isSampleEstimate: boolean;
  durationText: string;
  flightType: "Direct" | "Connecting";
  stopsSummary: string;
  travelClass: "Economy" | "Premium Economy" | "Business" | "First Class";
  bookingUrl: string;
  googleFlightsUrl: string;
  skyscannerUrl: string;
}

export interface EnquiryNote {
  id: string;
  enquiryId: string;
  authorId?: string;
  authorName: string;
  note: string;
  isCustomerVisible: boolean;
  createdAt: string;
}

export interface Enquiry {
  id: string;
  enquiryCode: string;
  userId?: string | null;
  enquiryType: EnquiryType;
  status: EnquiryStatus;

  // Personal
  fullName: string;
  email: string;
  phone: string;
  country: string;

  // Travel
  destinationId?: string;
  destinationName: string;
  tourPackageId?: string;
  selectedPackageTitle?: string;
  departureCity: string;
  departureDate: string;
  returnDate: string;
  adults: number;
  children: number;
  hotelPreference: string;
  flightPreference: string;
  travelBudget: string;

  // Additional
  specialRequests: string;
  dietaryPreferences: string;
  otherRequirements: string;

  // Cost & Response
  estimatedCostInr: number;
  consultantResponse?: string;
  notes?: EnquiryNote[];

  createdAt: string;
  updatedAt: string;
}

export interface EnquiryDraft {
  enquiryType?: EnquiryType;
  destinationId?: string;
  destinationName?: string;
  tourPackageId?: string;
  selectedPackageTitle?: string;
  hotelPreference?: string;
  flightPreference?: string;
  travelBudget?: string;
  adults?: number;
  children?: number;
  departureDate?: string;
  returnDate?: string;
  specialRequests?: string;
  basePackagePriceInr?: number;
}
