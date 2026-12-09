import { STORE_LOCATION } from "@/constants/storeLocation";

export default function Location() {
  return (
    <div className="relative h-full min-h-80 w-full overflow-hidden rounded-2xl border border-white/10 shadow-lg">
      <iframe
        title="موقع المعرض على الخريطة"
        src={STORE_LOCATION.embedUrl}
        className="absolute inset-0 h-full w-full border-0"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
      <a
        href={STORE_LOCATION.directionsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="absolute bottom-3 start-3 rounded-full bg-white/95 px-4 py-2 text-sm font-bold text-theme shadow-md transition hover:bg-white"
      >
        افتح الاتجاهات
      </a>
    </div>
  );
}
