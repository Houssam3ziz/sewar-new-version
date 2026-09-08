export default function LeftArrow({
  //   color = "black",
  className,
}: {
  //   color?: string;
  className?: string;
}) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 7 12"
      fill="none"
      className={className}
      xmlns="http://www.w3.org/2000/svg">
      <path
        d="M5.40002 0.900024L0.900024 5.90002L5.40002 10.9"
        // stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
