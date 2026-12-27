export function configuredProperty() {
  const name = process.env.BELLBOOK_HOTEL_NAME?.trim();
  if (!name) return null;
  return {
    hotelName: name,
    phone: process.env.BELLBOOK_FRONT_DESK_PHONE?.trim() ?? "",
    location: process.env.BELLBOOK_LOCATION ?? "",
    amenities: process.env.BELLBOOK_AMENITIES ?? "",
    checkIn: process.env.BELLBOOK_CHECK_IN ?? "",
    checkOut: process.env.BELLBOOK_CHECK_OUT ?? "",
    notes: process.env.BELLBOOK_PUBLIC_NOTES ?? "",
  };
}
