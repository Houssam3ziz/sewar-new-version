import React, { useState } from "react";

// دالة تحويل الأرقام الإنجليزية إلى عربية
const convertToArabicNumbers = (str: string) => {
  const englishNumbers = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
  const arabicNumbers = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];

  return str.replace(
    /[0-9]/g,
    (digit) => arabicNumbers[englishNumbers.indexOf(digit)],
  );
};

export const BudgetInput = () => {
  const [value, setValue] = useState("٢٠٠,٠٠٠");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;
    // تحويل أي رقم إنجليزي يدخله المستخدم إلى رقم عربي
    const convertedValue = convertToArabicNumbers(inputValue);
    setValue(convertedValue);
  };
  console.log(value);
  return (
    <input
      type="text"
      value={value}
      onChange={handleChange}
      dir="rtl"
      placeholder="٢٠٠,٠٠٠"
      className="w-full rounded-xl bg-white px-4 py-3 text-right font-bold text-black outline-none"
    />
  );
};
