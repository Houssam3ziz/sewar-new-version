"use client";
import { TextField } from "@/components/TextField";

export default function SearchComp() {
  const handleChange = () => {};

  return (
    <div className="w-full">
      <TextField
        parent_classname="bg-bg! rounded-2xl pr-3"
        className="grow pr-10 py-3 "
        onChange={handleChange}
        placeholder="ابحث عن خاتم، غويشة، سلسلة..."
        icon="/icons/search.svg"
        type="search"
        name="search"
      />
    </div>
  );
}
