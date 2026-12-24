export function buildGoogleMapsUrl(hotelName: string, address: string): string {
  const query = encodeURIComponent(`${hotelName}, ${address}`);
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

export function buildBookingSearchUrl(hotelName: string, city: string): string {
  const query = encodeURIComponent(`${hotelName} ${city}`);
  return `https://www.booking.com/searchresults.html?ss=${query}`;
}

export function buildGoogleFlightsUrl(
  fromCode: string,
  toCode: string,
  toCity: string
): string {
  const q = encodeURIComponent(`flights from ${fromCode} to ${toCity} ${toCode}`);
  return `https://www.google.com/travel/flights?q=${q}`;
}

export function buildSkyscannerUrl(fromCode: string, toCode: string): string {
  return `https://www.skyscanner.co.in/transport/flights/${fromCode.toLowerCase()}/${toCode.toLowerCase()}/`;
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const cleanPhone = phone.replace(/[^\d]/g, "");
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

export function buildMailtoUrl(email: string, subject: string, body: string): string {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export const DEPARTURE_HUBS = [
  { code: "DEL", city: "New Delhi", airport: "Indira Gandhi Intl (DEL)" },
  { code: "BOM", city: "Mumbai", airport: "Chhatrapati Shivaji Maharaj Intl (BOM)" },
  { code: "BLR", city: "Bengaluru", airport: "Kempegowda Intl (BLR)" },
  { code: "MAA", city: "Chennai", airport: "Chennai Intl (MAA)" },
  { code: "HYD", city: "Hyderabad", airport: "Rajiv Gandhi Intl (HYD)" },
  { code: "CCU", city: "Kolkata", airport: "Netaji Subhas Chandra Bose Intl (CCU)" },
];
