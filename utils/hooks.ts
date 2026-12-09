import { useEffect, useState } from "react";

export const useDebounceState = ({
  value,
  timeOut,
}: {
  value: number | string | number[];
  timeOut: number;
}) => {
  const [debouncedVal, setDebouncedVal] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedVal(value);
    }, timeOut);

    return () => clearTimeout(timer);
  }, [value, timeOut]);

  return debouncedVal;
};
