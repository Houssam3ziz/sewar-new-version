/**
 * Showroom location (Helwan, Cairo) — same pin as the live sewarjewelryeg.com site.
 * Uses the keyless Google Maps embed, so no API key or billing account is required.
 */
export const STORE_LOCATION = {
  lat: 29.8453422,
  lng: 31.3345738,
  embedUrl:
    "https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d305.88168872038784!2d31.334573826694943!3d29.84534220430942!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2zMjnCsDUwJzQzLjEiTiAzMcKwMjAnMDUuMCJF!5e0!3m2!1sen!2seg!4v1775215237475!5m2!1sen!2seg",
  directionsUrl:
    "https://www.google.com/maps/search/?api=1&query=29.8453,31.3346",
} as const;
