import Image from "next/image";
import Link from "next/link";

export default function ActionsComp() {
  return (
    <div className="flex gap-3">
      {actions.map((action, index: number) => (
        <Link
          href={action.link}
          passHref
          className="rounded-2xl bg-bg p-2 self-center flex justify-center w-12 h-12"
          key={index}>
          <Image alt={action.name} src={action.icon} width={22} height={22} />
        </Link>
      ))}
    </div>
  );
}

const actions = [
  {
    name: "",
    link: "",
    icon: "/icons/dark-cart.svg",
  },
  {
    name: "user",
    link: "",
    icon: "/icons/fav.svg",
  },
  {
    name: "",
    link: "",
    icon: "/icons/user.svg",
  },
];
