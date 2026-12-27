import type { SocialNetwork } from "@/constants/contactDetails";

/**
 * Brand glyphs for the store's social links (lucide 1.x dropped brand icons).
 * Line style, 18px, `currentColor` — same weight as the vuesax contact icons.
 */
export default function SocialIcon({
  network,
  size = 18,
}: {
  network: SocialNetwork;
  size?: number;
}) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  switch (network) {
    case "facebook":
      return (
        <svg {...common}>
          <path d="M14 8.5h2.5V5H14a3.5 3.5 0 0 0-3.5 3.5V11H8v3.5h2.5V21H14v-6.5h2.5L17 11h-3V8.5Z" />
        </svg>
      );
    case "instagram":
      return (
        <svg {...common}>
          <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
          <circle cx="12" cy="12" r="3.8" />
          <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" />
        </svg>
      );
    case "youtube":
      return (
        <svg {...common}>
          <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
          <path d="m10.2 9.4 4.4 2.6-4.4 2.6V9.4Z" fill="currentColor" />
        </svg>
      );
    case "tiktok":
      return (
        <svg {...common}>
          <path d="M14 3.5v11.2a3.3 3.3 0 1 1-3.3-3.3" />
          <path d="M14 3.5c.4 2.6 2.2 4.3 4.8 4.5" />
        </svg>
      );
    case "x":
      return (
        <svg {...common}>
          <path d="M4.5 4.5h4l11 15h-4l-11-15Z" />
          <path d="M19 4.5 13.4 10.6M10.6 13.4 5 19.5" />
        </svg>
      );
  }
}
