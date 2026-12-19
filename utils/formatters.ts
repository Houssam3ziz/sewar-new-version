export const covertToArabicNumber = (numb: string | number): string => {
  const num = typeof numb === "number" ? numb : Number(numb);

  if (isNaN(num)) return String(numb);

  return new Intl.NumberFormat("ar-EG").format(num);
};

export const formatArabicTime = (isoString: string | null): string => {
  if (isoString === null) return "—";

  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("ar-EG", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Africa/Cairo",
  }).format(date);
};
