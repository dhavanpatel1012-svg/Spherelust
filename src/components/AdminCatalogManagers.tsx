import React, { useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { useData } from "../context/DataContext";
import { useToast } from "../context/ToastContext";
import { Destination, Hotel, HotelCategory, TourPackage } from "../types";
import { formatINR, HOTEL_CATEGORY_META } from "../lib/pricing";

const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const AdminCatalogManagers: React.FC<{
  tab: "destinations" | "hotels" | "packages";
}> = ({ tab }) => {
  const {
    destinations,
    hotels,
    tours,
    countries,
    saveDestination,
    deleteDestination,
    saveHotel,
    deleteHotel,
    saveTourPackage,
    deleteTourPackage,
  } = useData();
  const { showToast } = useToast();

  const [destForm, setDestForm] = useState<Partial<Destination> | null>(null);
  const [hotelForm, setHotelForm] = useState<Partial<Hotel> | null>(null);
  const [tourForm, setTourForm] = useState<Partial<TourPackage> | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSaveDest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!destForm?.name) return;
    setSaving(true);
    const res = await saveDestination({
      id: destForm.id,
      countryId: destForm.countryId || countries[0]?.id,
      countryName: destForm.countryName || "India",
      slug: destForm.slug || slugify(destForm.name),
      name: destForm.name,
      city: destForm.city || destForm.name,
      tagline: destForm.tagline || "",
      description: destForm.description || "",
      region: destForm.region || "Southeast Asia",
      airportCode: destForm.airportCode || "DEL",
      airportName: destForm.airportName || "",
      bestTime: destForm.bestTime || "Year-round",
      idealDuration: destForm.idealDuration || "5 – 7 Days",
      startingPriceInr: Number(destForm.startingPriceInr) || 50000,
      rating: Number(destForm.rating) || 4.8,
      heroImage: destForm.heroImage || "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
      attractions: destForm.attractions || [],
      isFeatured: Boolean(destForm.isFeatured),
    });
    setSaving(false);
    if (res.error) showToast(res.error, "error");
    else {
      showToast(destForm.id ? "Destination updated!" : "Destination added!", "success");
      setDestForm(null);
    }
  };

  const handleSaveHotel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hotelForm?.name || !hotelForm.destinationId) return;
    setSaving(true);
    const res = await saveHotel({
      id: hotelForm.id,
      destinationId: hotelForm.destinationId,
      slug: hotelForm.slug || slugify(hotelForm.name),
      name: hotelForm.name,
      category: (hotelForm.category as HotelCategory) || "4-star",
      starRating: Number(hotelForm.starRating) || 4,
      approxPriceInr: Number(hotelForm.approxPriceInr) || 12000,
      fullAddress: hotelForm.fullAddress || "",
      area: hotelForm.area || "",
      distanceFromAttractions: hotelForm.distanceFromAttractions || "",
      amenities: hotelForm.amenities || ["Free Wi-Fi"],
      roomCategories: hotelForm.roomCategories || ["Deluxe Room"],
      description: hotelForm.description || "",
      imageUrl: hotelForm.imageUrl || "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=80",
      googleMapsUrl: hotelForm.googleMapsUrl || "https://www.google.com/maps",
      websiteUrl: hotelForm.websiteUrl || "https://example.com",
      bookingUrl: hotelForm.bookingUrl || "https://www.booking.com",
    });
    setSaving(false);
    if (res.error) showToast(res.error, "error");
    else {
      showToast(hotelForm.id ? "Hotel updated!" : "Hotel added!", "success");
      setHotelForm(null);
    }
  };

  const handleSaveTour = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tourForm?.title || !tourForm.destinationId) return;
    setSaving(true);
    const res = await saveTourPackage({
      id: tourForm.id,
      destinationId: tourForm.destinationId,
      slug: tourForm.slug || slugify(tourForm.title),
      title: tourForm.title,
      subtitle: tourForm.subtitle || "",
      description: tourForm.description || "",
      durationDays: Number(tourForm.durationDays) || 5,
      durationNights: Number(tourForm.durationNights) || 4,
      pricePerPersonInr: Number(tourForm.pricePerPersonInr) || 65000,
      travelType: (tourForm.travelType as TourPackage["travelType"]) || "Cultural",
      budgetTier: (tourForm.budgetTier as TourPackage["budgetTier"]) || "Mid-Range",
      coverImage: tourForm.coverImage || "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
      highlights: tourForm.highlights || [],
      inclusions: tourForm.inclusions || [],
      exclusions: tourForm.exclusions || [],
      recommendedHotelCategory: (tourForm.recommendedHotelCategory as HotelCategory) || "4-star",
      isFeatured: Boolean(tourForm.isFeatured),
    });
    setSaving(false);
    if (res.error) showToast(res.error, "error");
    else {
      showToast(tourForm.id ? "Tour package updated!" : "Tour package added!", "success");
      setTourForm(null);
    }
  };

  if (tab === "destinations") {
    return (
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl font-bold text-brand-ink">
            Manage Destinations ({destinations.length})
          </h2>
          <button
            onClick={() =>
              setDestForm({
                countryName: "Indonesia",
                region: "Southeast Asia",
                startingPriceInr: 55000,
                rating: 4.8,
                isFeatured: false,
                attractions: [],
              })
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-brand-teal text-white text-xs font-bold hover:bg-brand-teal-light transition"
          >
            <Plus className="w-4 h-4" /> Add Destination
          </button>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[680px] text-sm">
              <thead>
                <tr className="bg-brand-teal-dark text-white text-[11px] uppercase tracking-wider">
                  <th className="py-3 px-4">Destination</th>
                  <th className="py-3 px-4">Region</th>
                  <th className="py-3 px-4">Airport</th>
                  <th className="py-3 px-4">Starting Price</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {destinations.map((d) => (
                  <tr key={d.id} className="hover:bg-brand-cream/50">
                    <td className="py-3 px-4">
                      <p className="font-bold text-brand-ink">{d.name}</p>
                      <p className="text-xs text-brand-muted">{d.countryName} · {d.city}</p>
                    </td>
                    <td className="py-3 px-4 text-xs font-medium text-brand-muted">{d.region}</td>
                    <td className="py-3 px-4 text-xs font-bold text-brand-teal">{d.airportCode}</td>
                    <td className="py-3 px-4 font-bold text-brand-teal-dark">{formatINR(d.startingPriceInr)}</td>
                    <td className="py-3 px-4 text-right whitespace-nowrap space-x-1">
                      <button
                        onClick={() => setDestForm(d)}
                        className="p-2 rounded-full text-brand-teal hover:bg-brand-teal-soft"
                        aria-label={`Edit ${d.name}`}
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={async () => {
                          if (!confirm(`Delete "${d.name}" and its linked hotels/tours?`)) return;
                          const res = await deleteDestination(d.id);
                          if (res.error) showToast(res.error, "error");
                          else showToast(`Deleted ${d.name}.`, "info");
                        }}
                        className="p-2 rounded-full text-rose-500 hover:bg-rose-50"
                        aria-label={`Delete ${d.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {destForm && (
          <div className="fixed inset-0 z-[95] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setDestForm(null)}>
            <form onSubmit={handleSaveDest} onClick={(e) => e.stopPropagation()} className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-white rounded-3xl p-6 space-y-3 shadow-float">
              <div className="flex justify-between items-center pb-2 border-b">
                <h3 className="font-serif text-xl font-bold">{destForm.id ? "Edit Destination" : "New Destination"}</h3>
                <button type="button" onClick={() => setDestForm(null)}><X className="w-5 h-5" /></button>
              </div>
              <div className="grid sm:grid-cols-2 gap-3 text-sm">
                <input required placeholder="Destination Name *" value={destForm.name || ""} onChange={(e) => setDestForm({ ...destForm, name: e.target.value })} className="rounded-xl border px-3 py-2" />
                <input required placeholder="Country Name *" value={destForm.countryName || ""} onChange={(e) => setDestForm({ ...destForm, countryName: e.target.value })} className="rounded-xl border px-3 py-2" />
                <input required placeholder="City / Area *" value={destForm.city || ""} onChange={(e) => setDestForm({ ...destForm, city: e.target.value })} className="rounded-xl border px-3 py-2" />
                <input required placeholder="Region *" value={destForm.region || ""} onChange={(e) => setDestForm({ ...destForm, region: e.target.value })} className="rounded-xl border px-3 py-2" />
                <input placeholder="Airport Code (e.g. DPS)" value={destForm.airportCode || ""} onChange={(e) => setDestForm({ ...destForm, airportCode: e.target.value })} className="rounded-xl border px-3 py-2" />
                <input type="number" placeholder="Starting Price INR" value={destForm.startingPriceInr ?? 50000} onChange={(e) => setDestForm({ ...destForm, startingPriceInr: Number(e.target.value) })} className="rounded-xl border px-3 py-2" />
                <input placeholder="Best Time (e.g. Apr – Oct)" value={destForm.bestTime || ""} onChange={(e) => setDestForm({ ...destForm, bestTime: e.target.value })} className="rounded-xl border px-3 py-2" />
                <input placeholder="Ideal Duration (e.g. 5 – 7 Days)" value={destForm.idealDuration || ""} onChange={(e) => setDestForm({ ...destForm, idealDuration: e.target.value })} className="rounded-xl border px-3 py-2" />
              </div>
              <input placeholder="Tagline" value={destForm.tagline || ""} onChange={(e) => setDestForm({ ...destForm, tagline: e.target.value })} className="w-full rounded-xl border px-3 py-2 text-sm" />
              <textarea rows={2} placeholder="Description" value={destForm.description || ""} onChange={(e) => setDestForm({ ...destForm, description: e.target.value })} className="w-full rounded-xl border px-3 py-2 text-sm" />
              <input placeholder="Hero Image URL" value={destForm.heroImage || ""} onChange={(e) => setDestForm({ ...destForm, heroImage: e.target.value })} className="w-full rounded-xl border px-3 py-2 text-sm" />
              <input placeholder="Attractions (comma-separated)" value={(destForm.attractions || []).join(", ")} onChange={(e) => setDestForm({ ...destForm, attractions: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })} className="w-full rounded-xl border px-3 py-2 text-sm" />
              <button disabled={saving} type="submit" className="w-full py-2.5 rounded-full bg-brand-gold text-brand-teal-dark font-bold text-sm">
                {saving ? "Saving..." : "Save Destination"}
              </button>
            </form>
          </div>
        )}
      </div>
    );
  }

  if (tab === "hotels") {
    return (
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl font-bold text-brand-ink">
            Manage Hotels ({hotels.length})
          </h2>
          <button
            onClick={() =>
              setHotelForm({
                destinationId: destinations[0]?.id,
                category: "4-star",
                starRating: 4,
                approxPriceInr: 15000,
                amenities: ["Free Wi-Fi", "Breakfast Included"],
                roomCategories: ["Deluxe Room"],
              })
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-brand-teal text-white text-xs font-bold hover:bg-brand-teal-light transition"
          >
            <Plus className="w-4 h-4" /> Add Hotel
          </button>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px] text-sm">
              <thead>
                <tr className="bg-brand-teal-dark text-white text-[11px] uppercase tracking-wider">
                  <th className="py-3 px-4">Hotel</th>
                  <th className="py-3 px-4">Destination</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Approx / Night</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {hotels.map((h) => (
                  <tr key={h.id} className="hover:bg-brand-cream/50">
                    <td className="py-3 px-4">
                      <p className="font-bold text-brand-ink">{h.name}</p>
                      <p className="text-xs text-brand-muted">{h.area} · {h.starRating}★</p>
                    </td>
                    <td className="py-3 px-4 text-xs font-semibold text-brand-teal">{h.destinationName}</td>
                    <td className="py-3 px-4 text-xs font-medium">{HOTEL_CATEGORY_META[h.category]?.shortLabel}</td>
                    <td className="py-3 px-4 font-bold text-brand-teal-dark">{formatINR(h.approxPriceInr)}</td>
                    <td className="py-3 px-4 text-right whitespace-nowrap space-x-1">
                      <button onClick={() => setHotelForm(h)} className="p-2 rounded-full text-brand-teal hover:bg-brand-teal-soft" aria-label={`Edit ${h.name}`}>
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={async () => {
                          if (!confirm(`Delete hotel "${h.name}"?`)) return;
                          const res = await deleteHotel(h.id);
                          if (res.error) showToast(res.error, "error");
                          else showToast(`Deleted ${h.name}.`, "info");
                        }}
                        className="p-2 rounded-full text-rose-500 hover:bg-rose-50"
                        aria-label={`Delete ${h.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {hotelForm && (
          <div className="fixed inset-0 z-[95] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setHotelForm(null)}>
            <form onSubmit={handleSaveHotel} onClick={(e) => e.stopPropagation()} className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-white rounded-3xl p-6 space-y-3 shadow-float">
              <div className="flex justify-between items-center pb-2 border-b">
                <h3 className="font-serif text-xl font-bold">{hotelForm.id ? "Edit Hotel" : "New Hotel"}</h3>
                <button type="button" onClick={() => setHotelForm(null)}><X className="w-5 h-5" /></button>
              </div>
              <div className="grid sm:grid-cols-2 gap-3 text-sm">
                <input required placeholder="Hotel Name *" value={hotelForm.name || ""} onChange={(e) => setHotelForm({ ...hotelForm, name: e.target.value })} className="rounded-xl border px-3 py-2" />
                <select value={hotelForm.destinationId || ""} onChange={(e) => setHotelForm({ ...hotelForm, destinationId: e.target.value })} className="rounded-xl border px-3 py-2 bg-white">
                  {destinations.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
                <select value={hotelForm.category || "4-star"} onChange={(e) => setHotelForm({ ...hotelForm, category: e.target.value as HotelCategory })} className="rounded-xl border px-3 py-2 bg-white">
                  {(Object.keys(HOTEL_CATEGORY_META) as HotelCategory[]).map((c) => (
                    <option key={c} value={c}>{HOTEL_CATEGORY_META[c].label}</option>
                  ))}
                </select>
                <input type="number" min={1} max={5} placeholder="Star Rating" value={hotelForm.starRating ?? 4} onChange={(e) => setHotelForm({ ...hotelForm, starRating: Number(e.target.value) })} className="rounded-xl border px-3 py-2" />
                <input type="number" placeholder="Price per night INR" value={hotelForm.approxPriceInr ?? 15000} onChange={(e) => setHotelForm({ ...hotelForm, approxPriceInr: Number(e.target.value) })} className="rounded-xl border px-3 py-2" />
                <input placeholder="Area / District" value={hotelForm.area || ""} onChange={(e) => setHotelForm({ ...hotelForm, area: e.target.value })} className="rounded-xl border px-3 py-2" />
              </div>
              <input placeholder="Full Address" value={hotelForm.fullAddress || ""} onChange={(e) => setHotelForm({ ...hotelForm, fullAddress: e.target.value })} className="w-full rounded-xl border px-3 py-2 text-sm" />
              <input placeholder="Distance from Attractions" value={hotelForm.distanceFromAttractions || ""} onChange={(e) => setHotelForm({ ...hotelForm, distanceFromAttractions: e.target.value })} className="w-full rounded-xl border px-3 py-2 text-sm" />
              <input placeholder="Image URL" value={hotelForm.imageUrl || ""} onChange={(e) => setHotelForm({ ...hotelForm, imageUrl: e.target.value })} className="w-full rounded-xl border px-3 py-2 text-sm" />
              <input placeholder="Official Website URL" value={hotelForm.websiteUrl || ""} onChange={(e) => setHotelForm({ ...hotelForm, websiteUrl: e.target.value })} className="w-full rounded-xl border px-3 py-2 text-sm" />
              <input placeholder="Amenities (comma-separated)" value={(hotelForm.amenities || []).join(", ")} onChange={(e) => setHotelForm({ ...hotelForm, amenities: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })} className="w-full rounded-xl border px-3 py-2 text-sm" />
              <textarea rows={2} placeholder="Short description" value={hotelForm.description || ""} onChange={(e) => setHotelForm({ ...hotelForm, description: e.target.value })} className="w-full rounded-xl border px-3 py-2 text-sm" />
              <button disabled={saving} type="submit" className="w-full py-2.5 rounded-full bg-brand-gold text-brand-teal-dark font-bold text-sm">
                {saving ? "Saving..." : "Save Hotel"}
              </button>
            </form>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-2xl font-bold text-brand-ink">
          Manage Tour Packages ({tours.length})
        </h2>
        <button
          onClick={() =>
            setTourForm({
              destinationId: destinations[0]?.id,
              durationDays: 5,
              durationNights: 4,
              pricePerPersonInr: 65000,
              travelType: "Cultural",
              budgetTier: "Mid-Range",
              recommendedHotelCategory: "4-star",
              highlights: [],
              inclusions: [],
              exclusions: [],
            })
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-brand-teal text-white text-xs font-bold hover:bg-brand-teal-light transition"
        >
          <Plus className="w-4 h-4" /> Add Tour Package
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px] text-sm">
            <thead>
              <tr className="bg-brand-teal-dark text-white text-[11px] uppercase tracking-wider">
                <th className="py-3 px-4">Tour Package</th>
                <th className="py-3 px-4">Destination</th>
                <th className="py-3 px-4">Duration</th>
                <th className="py-3 px-4">Price / Person</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {tours.map((t) => (
                <tr key={t.id} className="hover:bg-brand-cream/50">
                  <td className="py-3 px-4">
                    <p className="font-bold text-brand-ink">{t.title}</p>
                    <p className="text-xs text-brand-muted">{t.travelType} · {t.budgetTier}</p>
                  </td>
                  <td className="py-3 px-4 text-xs font-semibold text-brand-teal">{t.destinationName}</td>
                  <td className="py-3 px-4 text-xs">{t.durationDays}D / {t.durationNights}N</td>
                  <td className="py-3 px-4 font-bold text-brand-teal-dark">{formatINR(t.pricePerPersonInr)}</td>
                  <td className="py-3 px-4 text-right whitespace-nowrap space-x-1">
                    <button onClick={() => setTourForm(t)} className="p-2 rounded-full text-brand-teal hover:bg-brand-teal-soft" aria-label={`Edit ${t.title}`}>
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={async () => {
                        if (!confirm(`Delete tour "${t.title}"?`)) return;
                        const res = await deleteTourPackage(t.id);
                        if (res.error) showToast(res.error, "error");
                        else showToast(`Deleted ${t.title}.`, "info");
                      }}
                      className="p-2 rounded-full text-rose-500 hover:bg-rose-50"
                      aria-label={`Delete ${t.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {tourForm && (
        <div className="fixed inset-0 z-[95] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setTourForm(null)}>
          <form onSubmit={handleSaveTour} onClick={(e) => e.stopPropagation()} className="w-full max-w-xl max-h-[90vh] overflow-y-auto bg-white rounded-3xl p-6 space-y-3 shadow-float">
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-serif text-xl font-bold">{tourForm.id ? "Edit Tour Package" : "New Tour Package"}</h3>
              <button type="button" onClick={() => setTourForm(null)}><X className="w-5 h-5" /></button>
            </div>
            <div className="grid sm:grid-cols-2 gap-3 text-sm">
              <input required placeholder="Tour Title *" value={tourForm.title || ""} onChange={(e) => setTourForm({ ...tourForm, title: e.target.value })} className="rounded-xl border px-3 py-2" />
              <select value={tourForm.destinationId || ""} onChange={(e) => setTourForm({ ...tourForm, destinationId: e.target.value })} className="rounded-xl border px-3 py-2 bg-white">
                {destinations.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
              <input type="number" min={1} placeholder="Days" value={tourForm.durationDays ?? 5} onChange={(e) => setTourForm({ ...tourForm, durationDays: Number(e.target.value) })} className="rounded-xl border px-3 py-2" />
              <input type="number" min={0} placeholder="Nights" value={tourForm.durationNights ?? 4} onChange={(e) => setTourForm({ ...tourForm, durationNights: Number(e.target.value) })} className="rounded-xl border px-3 py-2" />
              <input type="number" placeholder="Price / Person INR" value={tourForm.pricePerPersonInr ?? 65000} onChange={(e) => setTourForm({ ...tourForm, pricePerPersonInr: Number(e.target.value) })} className="rounded-xl border px-3 py-2" />
              <select value={tourForm.travelType || "Cultural"} onChange={(e) => setTourForm({ ...tourForm, travelType: e.target.value as TourPackage["travelType"] })} className="rounded-xl border px-3 py-2 bg-white">
                {["Honeymoon", "Family", "Adventure", "Luxury", "Cultural", "Wellness"].map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <input placeholder="Subtitle" value={tourForm.subtitle || ""} onChange={(e) => setTourForm({ ...tourForm, subtitle: e.target.value })} className="w-full rounded-xl border px-3 py-2 text-sm" />
            <input placeholder="Cover Image URL" value={tourForm.coverImage || ""} onChange={(e) => setTourForm({ ...tourForm, coverImage: e.target.value })} className="w-full rounded-xl border px-3 py-2 text-sm" />
            <textarea rows={2} placeholder="Description" value={tourForm.description || ""} onChange={(e) => setTourForm({ ...tourForm, description: e.target.value })} className="w-full rounded-xl border px-3 py-2 text-sm" />
            <input placeholder="Highlights (comma-separated)" value={(tourForm.highlights || []).join(", ")} onChange={(e) => setTourForm({ ...tourForm, highlights: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })} className="w-full rounded-xl border px-3 py-2 text-sm" />
            <button disabled={saving} type="submit" className="w-full py-2.5 rounded-full bg-brand-gold text-brand-teal-dark font-bold text-sm">
              {saving ? "Saving..." : "Save Tour Package"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
