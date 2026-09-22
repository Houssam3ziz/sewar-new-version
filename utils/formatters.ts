export const covertToArabicNumber = (numb: string | number) => {
  const englishNumbers = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
  const arabicNumbers = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];

  return JSON.stringify(numb).replace(
    /[0-9]/g,
    (digit) => arabicNumbers[englishNumbers.indexOf(digit)],
  );
};
