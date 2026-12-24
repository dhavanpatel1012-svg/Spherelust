import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  Country,
  Destination,
  Enquiry,
  EnquiryNote,
  EnquiryStatus,
  FlightOption,
  Hotel,
  HotelCategory,
  TourPackage,
} from "../types";
import { isSupabaseConfigured, supabase } from "../lib/supabase";
import { useAuth } from "./AuthContext";

interface CreateEnquiryInput
  extends Omit<Enquiry, "id" | "enquiryCode" | "status" | "createdAt" | "updatedAt" | "notes"> {}

export interface DestinationInput {
  id?: string;
  countryId?: string;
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
  attractions: string[];
  isFeatured: boolean;
}

export interface HotelInput {
  id?: string;
  destinationId: string;
  slug: string;
  name: string;
  category: HotelCategory;
  starRating: number;
  approxPriceInr: number;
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
}

export interface TourPackageInput {
  id?: string;
  destinationId: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  durationDays: number;
  durationNights: number;
  pricePerPersonInr: number;
  travelType: TourPackage["travelType"];
  budgetTier: TourPackage["budgetTier"];
  coverImage: string;
  highlights: string[];
  inclusions: string[];
  exclusions: string[];
  recommendedHotelCategory: HotelCategory;
  isFeatured: boolean;
}

export interface EnquiryEmailStatus {
  customerSent: boolean;
  adminSent: boolean;
  reason?: string;
}

interface DataContextValue {
  countries: Country[];
  destinations: Destination[];
  tours: TourPackage[];
  hotels: Hotel[];
  flights: FlightOption[];
  enquiries: Enquiry[];
  savedDestinationIds: string[];
  savedTourIds: string[];
  loadingCatalog: boolean;
  loadingEnquiries: boolean;
  catalogError: string | null;
  refreshCatalog: () => Promise<void>;
  refreshEnquiries: () => Promise<void>;
  submitEnquiry: (
    input: CreateEnquiryInput
  ) => Promise<{ enquiry?: Enquiry; emailStatus?: EnquiryEmailStatus; error?: string }>;
  updateEnquiryStatus: (id: string, status: EnquiryStatus) => Promise<{ error?: string }>;
  addEnquiryNote: (
    enquiryId: string,
    note: string,
    isCustomerVisible: boolean
  ) => Promise<{ note?: EnquiryNote; error?: string }>;
  deleteEnquiry: (id: string) => Promise<{ error?: string }>;
  toggleSaveDestination: (destinationId: string) => Promise<boolean>;
  toggleSaveTour: (tourId: string) => Promise<boolean>;
  // Admin CRUD
  saveDestination: (input: DestinationInput) => Promise<{ error?: string }>;
  deleteDestination: (id: string) => Promise<{ error?: string }>;
  saveHotel: (input: HotelInput) => Promise<{ error?: string }>;
  deleteHotel: (id: string) => Promise<{ error?: string }>;
  saveTourPackage: (input: TourPackageInput) => Promise<{ error?: string }>;
  deleteTourPackage: (id: string) => Promise<{ error?: string }>;
}

const DataContext = createContext<DataContextValue | null>(null);

function generateEnquiryCode(): string {
  const d = new Date();
  const yy = String(d.getFullYear()).slice(-2);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const rand = crypto.randomUUID().replace(/-/g, "").slice(0, 5).toUpperCase();
  return `WL-${yy}${mm}${dd}-${rand}`;
}

function mapCountry(r: Record<string, unknown>): Country {
  return {
    id: String(r.id),
    slug: String(r.slug),
    name: String(r.name),
    region: String(r.region),
    isoCode: String(r.iso_code),
    currencyCode: String(r.currency_code),
    visaInfo: String(r.visa_info || ""),
    heroImage: String(r.hero_image || ""),
  };
}

function mapDestination(r: Record<string, unknown>): Destination {
  return {
    id: String(r.id),
    countryId: String(r.country_id || ""),
    countryName: String(r.country_name || ""),
    slug: String(r.slug),
    name: String(r.name),
    city: String(r.city || ""),
    tagline: String(r.tagline || ""),
    description: String(r.description || ""),
    region: String(r.region || ""),
    airportCode: String(r.airport_code || ""),
    airportName: String(r.airport_name || ""),
    bestTime: String(r.best_time || ""),
    idealDuration: String(r.ideal_duration || ""),
    startingPriceInr: Number(r.starting_price_inr || 0),
    rating: Number(r.rating || 4.8),
    heroImage: String(r.hero_image || ""),
    galleryImages: Array.isArray(r.gallery_images) ? (r.gallery_images as string[]) : [],
    attractions: Array.isArray(r.attractions) ? (r.attractions as string[]) : [],
    travelStyles: Array.isArray(r.travel_styles) ? (r.travel_styles as string[]) : [],
    highlights: Array.isArray(r.highlights) ? (r.highlights as string[]) : [],
    isFeatured: Boolean(r.is_featured),
  };
}

function mapHotel(
  r: Record<string, unknown>,
  destMap: Map<string, Destination>
): Hotel {
  const dest = destMap.get(String(r.destination_id));
  return {
    id: String(r.id),
    destinationId: String(r.destination_id),
    destinationSlug: dest?.slug || "",
    destinationName: dest?.name || "",
    countryName: dest?.countryName || "",
    slug: String(r.slug),
    name: String(r.name),
    category: (r.category as HotelCategory) || "4-star",
    starRating: Number(r.star_rating || 4),
    approxPriceInr: Number(r.approx_price_inr || 0),
    isSamplePrice: Boolean(r.is_sample_price ?? true),
    fullAddress: String(r.full_address || ""),
    area: String(r.area || ""),
    distanceFromAttractions: String(r.distance_from_attractions || ""),
    amenities: Array.isArray(r.amenities) ? (r.amenities as string[]) : [],
    roomCategories: Array.isArray(r.room_categories) ? (r.room_categories as string[]) : [],
    description: String(r.description || ""),
    imageUrl: String(r.image_url || ""),
    googleMapsUrl: String(r.google_maps_url || ""),
    websiteUrl: String(r.website_url || ""),
    bookingUrl: String(r.booking_url || ""),
    isVerified: Boolean(r.is_verified ?? true),
  };
}

function mapTour(
  r: Record<string, unknown>,
  destMap: Map<string, Destination>
): TourPackage {
  const dest = destMap.get(String(r.destination_id));
  return {
    id: String(r.id),
    destinationId: String(r.destination_id),
    destinationSlug: dest?.slug || "",
    destinationName: dest?.name || "",
    countryName: dest?.countryName || "",
    slug: String(r.slug),
    title: String(r.title),
    subtitle: String(r.subtitle || ""),
    description: String(r.description || ""),
    durationDays: Number(r.duration_days || 5),
    durationNights: Number(r.duration_nights || 4),
    pricePerPersonInr: Number(r.price_per_person_inr || 0),
    travelType: (r.travel_type as TourPackage["travelType"]) || "Cultural",
    budgetTier: (r.budget_tier as TourPackage["budgetTier"]) || "Mid-Range",
    rating: Number(r.rating || 4.8),
    reviewCount: Number(r.review_count || 0),
    coverImage: String(r.cover_image || ""),
    highlights: Array.isArray(r.highlights) ? (r.highlights as string[]) : [],
    inclusions: Array.isArray(r.inclusions) ? (r.inclusions as string[]) : [],
    exclusions: Array.isArray(r.exclusions) ? (r.exclusions as string[]) : [],
    recommendedHotelCategory: (r.recommended_hotel_category as HotelCategory) || "4-star",
    isFeatured: Boolean(r.is_featured),
  };
}

function mapFlight(
  r: Record<string, unknown>,
  destMap: Map<string, Destination>
): FlightOption {
  const dest = destMap.get(String(r.destination_id));
  return {
    id: String(r.id),
    destinationId: String(r.destination_id),
    destinationSlug: dest?.slug || "",
    destinationName: dest?.name || "",
    countryName: dest?.countryName || "",
    airlineName: String(r.airline_name),
    airlineCode: String(r.airline_code),
    departureAirportCode: String(r.departure_airport_code),
    departureCity: String(r.departure_city),
    arrivalAirportCode: String(r.arrival_airport_code),
    arrivalCity: String(r.arrival_city),
    estimatedReturnInr: Number(r.estimated_return_inr || 0),
    isSampleEstimate: Boolean(r.is_sample_estimate ?? true),
    durationText: String(r.duration_text || ""),
    flightType: (r.flight_type as "Direct" | "Connecting") || "Direct",
    stopsSummary: String(r.stops_summary || ""),
    travelClass: (r.travel_class as FlightOption["travelClass"]) || "Economy",
    bookingUrl: String(r.booking_url || ""),
    googleFlightsUrl: String(r.google_flights_url || ""),
    skyscannerUrl: String(r.skyscanner_url || ""),
  };
}

function mapSupabaseEnquiry(row: Record<string, unknown>): Enquiry {
  return {
    id: String(row.id),
    enquiryCode: String(row.enquiry_code),
    userId: (row.user_id as string | null) || null,
    enquiryType: (row.enquiry_type as Enquiry["enquiryType"]) || "enquire_now",
    status: (row.status as EnquiryStatus) || "new",
    fullName: String(row.full_name || ""),
    email: String(row.email || ""),
    phone: String(row.phone || ""),
    country: String(row.country || "India"),
    destinationId: (row.destination_id as string | undefined) || undefined,
    destinationName: String(row.destination_name || ""),
    tourPackageId: (row.tour_package_id as string | undefined) || undefined,
    selectedPackageTitle: (row.selected_package_title as string | undefined) || undefined,
    departureCity: String(row.departure_city || ""),
    departureDate: String(row.departure_date || ""),
    returnDate: String(row.return_date || ""),
    adults: Number(row.adults || 2),
    children: Number(row.children || 0),
    hotelPreference: String(row.hotel_preference || ""),
    flightPreference: String(row.flight_preference || ""),
    travelBudget: String(row.travel_budget || ""),
    specialRequests: String(row.special_requests || ""),
    dietaryPreferences: String(row.dietary_preferences || ""),
    otherRequirements: String(row.other_requirements || ""),
    estimatedCostInr: Number(row.estimated_cost_inr || 0),
    consultantResponse: (row.consultant_response as string | undefined) || undefined,
    notes: Array.isArray(row.enquiry_notes)
      ? (row.enquiry_notes as Record<string, unknown>[]).map((n) => ({
          id: String(n.id),
          enquiryId: String(n.enquiry_id),
          authorId: (n.author_id as string | undefined) || undefined,
          authorName: String(n.author_name || "Admin"),
          note: String(n.note || ""),
          isCustomerVisible: Boolean(n.is_customer_visible),
          createdAt: String(n.created_at),
        }))
      : [],
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at || row.created_at),
  };
}

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user } = useAuth();
  const [countries, setCountries] = useState<Country[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [tours, setTours] = useState<TourPackage[]>([]);
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [flights, setFlights] = useState<FlightOption[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [savedDestinationIds, setSavedDestinationIds] = useState<string[]>([]);
  const [savedTourIds, setSavedTourIds] = useState<string[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [loadingEnquiries, setLoadingEnquiries] = useState(false);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  const refreshCatalog = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setCatalogError(
        "Supabase credentials missing. Configure VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env.local."
      );
      setLoadingCatalog(false);
      return;
    }

    setLoadingCatalog(true);
    setCatalogError(null);
    try {
      const [cRes, dRes, hRes, tRes, fRes] = await Promise.all([
        supabase.from("countries").select("*").order("name"),
        supabase.from("destinations").select("*").order("is_featured", { ascending: false }).order("name"),
        supabase.from("hotels").select("*").order("approx_price_inr", { ascending: true }),
        supabase.from("tour_packages").select("*").order("is_featured", { ascending: false }).order("price_per_person_inr", { ascending: true }),
        supabase.from("flights").select("*").order("estimated_return_inr", { ascending: true }),
      ]);

      const firstErr = cRes.error || dRes.error || hRes.error || tRes.error || fRes.error;
      if (firstErr) {
        setCatalogError(firstErr.message);
        return;
      }

      const mappedCountries = (cRes.data || []).map((r) => mapCountry(r as Record<string, unknown>));
      const mappedDests = (dRes.data || []).map((r) => mapDestination(r as Record<string, unknown>));
      const destMap = new Map(mappedDests.map((d) => [d.id, d]));

      setCountries(mappedCountries);
      setDestinations(mappedDests);
      setHotels((hRes.data || []).map((r) => mapHotel(r as Record<string, unknown>, destMap)));
      setTours((tRes.data || []).map((r) => mapTour(r as Record<string, unknown>, destMap)));
      setFlights((fRes.data || []).map((r) => mapFlight(r as Record<string, unknown>, destMap)));
    } finally {
      setLoadingCatalog(false);
    }
  }, []);

  useEffect(() => {
    refreshCatalog();
  }, [refreshCatalog]);

  const refreshEnquiries = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase || !user) {
      setEnquiries([]);
      return;
    }
    setLoadingEnquiries(true);
    try {
      const { data, error } = await supabase
        .from("enquiries")
        .select("*, enquiry_notes(*)")
        .order("created_at", { ascending: false });
      if (!error && data) {
        setEnquiries(data.map((r) => mapSupabaseEnquiry(r as Record<string, unknown>)));
      }
    } finally {
      setLoadingEnquiries(false);
    }
  }, [user]);

  useEffect(() => {
    refreshEnquiries();
  }, [refreshEnquiries]);

  useEffect(() => {
    async function loadSaved() {
      if (!user || !supabase) {
        setSavedDestinationIds([]);
        setSavedTourIds([]);
        return;
      }
      const [{ data: sd }, { data: st }] = await Promise.all([
        supabase.from("saved_destinations").select("destination_id").eq("user_id", user.id),
        supabase.from("saved_tours").select("tour_package_id").eq("user_id", user.id),
      ]);
      setSavedDestinationIds((sd || []).map((r) => r.destination_id));
      setSavedTourIds((st || []).map((r) => r.tour_package_id));
    }
    loadSaved();
  }, [user]);

  const submitEnquiry: DataContextValue["submitEnquiry"] = async (input) => {
    if (!supabase) {
      return { error: "Supabase is not configured." };
    }

    // 1. Try the submit-enquiry Edge Function first (saves enquiry + sends
    //    real confirmation email to the customer & alert email to admin).
    try {
      const { data: fnData, error: fnErr } = await supabase.functions.invoke(
        "submit-enquiry",
        {
          body: {
            user_id: user?.id || null,
            enquiry_type: input.enquiryType,
            full_name: input.fullName,
            email: input.email,
            phone: input.phone,
            country: input.country,
            destination_id: input.destinationId || null,
            destination_name: input.destinationName,
            tour_package_id: input.tourPackageId || null,
            selected_package_title: input.selectedPackageTitle || null,
            departure_city: input.departureCity,
            departure_date: input.departureDate || null,
            return_date: input.returnDate || null,
            adults: input.adults,
            children: input.children,
            hotel_preference: input.hotelPreference,
            flight_preference: input.flightPreference,
            travel_budget: input.travelBudget,
            special_requests: input.specialRequests,
            dietary_preferences: input.dietaryPreferences,
            other_requirements: input.otherRequirements,
            estimated_cost_inr: input.estimatedCostInr,
          },
        }
      );

      if (!fnErr && fnData?.enquiry) {
        const created = mapSupabaseEnquiry(fnData.enquiry as Record<string, unknown>);
        if (user) await refreshEnquiries();
        return {
          enquiry: created,
          emailStatus: fnData.emailStatus as EnquiryEmailStatus | undefined,
        };
      }
    } catch {
      // Edge Function not deployed yet — fall back to direct RLS insert below
    }

    // 2. Direct RLS insert fallback so enquiries are ALWAYS saved to Postgres
    const code = generateEnquiryCode();
    const row = {
      enquiry_code: code,
      user_id: user?.id || null,
      enquiry_type: input.enquiryType,
      status: "new",
      full_name: input.fullName,
      email: input.email,
      phone: input.phone,
      country: input.country,
      destination_id: input.destinationId || null,
      destination_name: input.destinationName,
      tour_package_id: input.tourPackageId || null,
      selected_package_title: input.selectedPackageTitle || null,
      departure_city: input.departureCity,
      departure_date: input.departureDate || null,
      return_date: input.returnDate || null,
      adults: input.adults,
      children: input.children,
      hotel_preference: input.hotelPreference,
      flight_preference: input.flightPreference,
      travel_budget: input.travelBudget,
      special_requests: input.specialRequests,
      dietary_preferences: input.dietaryPreferences,
      other_requirements: input.otherRequirements,
      estimated_cost_inr: input.estimatedCostInr,
    };

    if (user) {
      // Signed-in customer matches SELECT RLS policy, so RETURNING works cleanly
      const { data, error } = await supabase
        .from("enquiries")
        .insert(row)
        .select()
        .single();
      if (error) return { error: error.message };
      const created = mapSupabaseEnquiry(data as Record<string, unknown>);
      await refreshEnquiries();
      return {
        enquiry: created,
        emailStatus: {
          customerSent: false,
          adminSent: false,
          reason:
            "Enquiry saved, but submit-enquiry Edge Function is not deployed yet.",
        },
      };
    }

    // Guest submission (anon role intentionally has INSERT-only, NO SELECT on enquiries!)
    const { error } = await supabase.from("enquiries").insert(row);
    if (error) return { error: error.message };

    const now = new Date().toISOString();
    return {
      enquiry: {
        ...input,
        id: code,
        enquiryCode: code,
        userId: null,
        status: "new",
        notes: [],
        createdAt: now,
        updatedAt: now,
      },
      emailStatus: {
        customerSent: false,
        adminSent: false,
        reason:
          "Enquiry saved, but submit-enquiry Edge Function is not deployed yet.",
      },
    };
  };

  const updateEnquiryStatus: DataContextValue["updateEnquiryStatus"] = async (
    id,
    status
  ) => {
    if (!supabase) return { error: "Supabase is not configured." };
    const { error } = await supabase
      .from("enquiries")
      .update({ status })
      .eq("id", id);
    if (error) return { error: error.message };
    await refreshEnquiries();
    return {};
  };

  const addEnquiryNote: DataContextValue["addEnquiryNote"] = async (
    enquiryId,
    noteText,
    isCustomerVisible
  ) => {
    if (!supabase) return { error: "Supabase is not configured." };
    const authorName = user?.fullName || "Travel Consultant";
    const { data, error } = await supabase
      .from("enquiry_notes")
      .insert({
        enquiry_id: enquiryId,
        author_id: user?.id || null,
        author_name: authorName,
        note: noteText,
        is_customer_visible: isCustomerVisible,
      })
      .select()
      .single();
    if (error) return { error: error.message };
    if (isCustomerVisible) {
      await supabase
        .from("enquiries")
        .update({ consultant_response: noteText })
        .eq("id", enquiryId);
    }
    await refreshEnquiries();
    return {
      note: {
        id: data.id,
        enquiryId: data.enquiry_id,
        authorName: data.author_name,
        note: data.note,
        isCustomerVisible: data.is_customer_visible,
        createdAt: data.created_at,
      },
    };
  };

  const deleteEnquiry: DataContextValue["deleteEnquiry"] = async (id) => {
    if (!supabase) return { error: "Supabase is not configured." };
    const { error } = await supabase.from("enquiries").delete().eq("id", id);
    if (error) return { error: error.message };
    await refreshEnquiries();
    return {};
  };

  const toggleSaveDestination = async (destinationId: string): Promise<boolean> => {
    if (!user || !supabase) return false;
    const exists = savedDestinationIds.includes(destinationId);
    if (exists) {
      const { error } = await supabase
        .from("saved_destinations")
        .delete()
        .eq("user_id", user.id)
        .eq("destination_id", destinationId);
      if (error) return exists;
      setSavedDestinationIds((prev) => prev.filter((id) => id !== destinationId));
      return false;
    } else {
      const { error } = await supabase
        .from("saved_destinations")
        .insert({ user_id: user.id, destination_id: destinationId });
      if (error) return false;
      setSavedDestinationIds((prev) => [...prev, destinationId]);
      return true;
    }
  };

  const toggleSaveTour = async (tourId: string): Promise<boolean> => {
    if (!user || !supabase) return false;
    const exists = savedTourIds.includes(tourId);
    if (exists) {
      const { error } = await supabase
        .from("saved_tours")
        .delete()
        .eq("user_id", user.id)
        .eq("tour_package_id", tourId);
      if (error) return exists;
      setSavedTourIds((prev) => prev.filter((id) => id !== tourId));
      return false;
    } else {
      const { error } = await supabase
        .from("saved_tours")
        .insert({ user_id: user.id, tour_package_id: tourId });
      if (error) return false;
      setSavedTourIds((prev) => [...prev, tourId]);
      return true;
    }
  };

  // ============================================================================
  // ADMIN CRUD — Protected server-side by private.is_admin() Postgres RLS
  // ============================================================================
  const saveDestination: DataContextValue["saveDestination"] = async (input) => {
    if (!supabase) return { error: "Supabase is not configured." };
    const payload = {
      country_id: input.countryId || null,
      country_name: input.countryName.trim(),
      slug: input.slug.trim().toLowerCase(),
      name: input.name.trim(),
      city: input.city.trim(),
      tagline: input.tagline.trim(),
      description: input.description.trim(),
      region: input.region.trim(),
      airport_code: input.airportCode.trim().toUpperCase(),
      airport_name: input.airportName.trim(),
      best_time: input.bestTime.trim(),
      ideal_duration: input.idealDuration.trim(),
      starting_price_inr: Number(input.startingPriceInr) || 0,
      rating: Number(input.rating) || 4.8,
      hero_image: input.heroImage.trim(),
      gallery_images: input.heroImage.trim() ? [input.heroImage.trim()] : [],
      attractions: input.attractions,
      is_featured: input.isFeatured,
    };
    const { error } = input.id
      ? await supabase.from("destinations").update(payload).eq("id", input.id)
      : await supabase.from("destinations").insert(payload);
    if (error) return { error: error.message };
    await refreshCatalog();
    return {};
  };

  const deleteDestination: DataContextValue["deleteDestination"] = async (id) => {
    if (!supabase) return { error: "Supabase is not configured." };
    const { error } = await supabase.from("destinations").delete().eq("id", id);
    if (error) return { error: error.message };
    await refreshCatalog();
    return {};
  };

  const saveHotel: DataContextValue["saveHotel"] = async (input) => {
    if (!supabase) return { error: "Supabase is not configured." };
    const payload = {
      destination_id: input.destinationId,
      slug: input.slug.trim().toLowerCase(),
      name: input.name.trim(),
      category: input.category,
      star_rating: Number(input.starRating) || 4,
      approx_price_inr: Number(input.approxPriceInr) || 0,
      is_sample_price: true,
      full_address: input.fullAddress.trim(),
      area: input.area.trim(),
      distance_from_attractions: input.distanceFromAttractions.trim(),
      amenities: input.amenities,
      room_categories: input.roomCategories,
      description: input.description.trim(),
      image_url: input.imageUrl.trim(),
      google_maps_url: input.googleMapsUrl.trim(),
      website_url: input.websiteUrl.trim(),
      booking_url: input.bookingUrl.trim(),
      is_verified: true,
    };
    const { error } = input.id
      ? await supabase.from("hotels").update(payload).eq("id", input.id)
      : await supabase.from("hotels").insert(payload);
    if (error) return { error: error.message };
    await refreshCatalog();
    return {};
  };

  const deleteHotel: DataContextValue["deleteHotel"] = async (id) => {
    if (!supabase) return { error: "Supabase is not configured." };
    const { error } = await supabase.from("hotels").delete().eq("id", id);
    if (error) return { error: error.message };
    await refreshCatalog();
    return {};
  };

  const saveTourPackage: DataContextValue["saveTourPackage"] = async (input) => {
    if (!supabase) return { error: "Supabase is not configured." };
    const payload = {
      destination_id: input.destinationId,
      slug: input.slug.trim().toLowerCase(),
      title: input.title.trim(),
      subtitle: input.subtitle.trim(),
      description: input.description.trim(),
      duration_days: Number(input.durationDays) || 5,
      duration_nights: Number(input.durationNights) || 4,
      price_per_person_inr: Number(input.pricePerPersonInr) || 0,
      travel_type: input.travelType,
      budget_tier: input.budgetTier,
      cover_image: input.coverImage.trim(),
      highlights: input.highlights,
      inclusions: input.inclusions,
      exclusions: input.exclusions,
      recommended_hotel_category: input.recommendedHotelCategory,
      is_featured: input.isFeatured,
    };
    const { error } = input.id
      ? await supabase.from("tour_packages").update(payload).eq("id", input.id)
      : await supabase.from("tour_packages").insert(payload);
    if (error) return { error: error.message };
    await refreshCatalog();
    return {};
  };

  const deleteTourPackage: DataContextValue["deleteTourPackage"] = async (id) => {
    if (!supabase) return { error: "Supabase is not configured." };
    const { error } = await supabase.from("tour_packages").delete().eq("id", id);
    if (error) return { error: error.message };
    await refreshCatalog();
    return {};
  };

  return (
    <DataContext.Provider
      value={{
        countries,
        destinations,
        tours,
        hotels,
        flights,
        enquiries,
        savedDestinationIds,
        savedTourIds,
        loadingCatalog,
        loadingEnquiries,
        catalogError,
        refreshCatalog,
        refreshEnquiries,
        submitEnquiry,
        updateEnquiryStatus,
        addEnquiryNote,
        deleteEnquiry,
        toggleSaveDestination,
        toggleSaveTour,
        saveDestination,
        deleteDestination,
        saveHotel,
        deleteHotel,
        saveTourPackage,
        deleteTourPackage,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used inside DataProvider");
  return ctx;
}
