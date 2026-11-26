import { initials } from "@/utils/formatters";

const SIZES = {
  sm: "h-10 w-10 text-xs",
  md: "h-11 w-11 text-[13px]",
  lg: "h-[72px] w-[72px] rounded-2xl text-2xl",
  xl: "h-20 w-20 rounded-2xl text-3xl",
};

interface AvatarProps {
  name: string;
  size?: keyof typeof SIZES;
  className?: string;
}

export default function Avatar({ name, size = "md", className = "" }: AvatarProps) {
  const shape = size === "lg" || size === "xl" ? "" : "rounded-full";
  return (
    <span
      aria-hidden
      className={`inline-flex flex-shrink-0 items-center justify-center bg-brand-soft font-extrabold text-brand ${shape} ${SIZES[size]} ${className}`}
    >
      {initials(name)}
    </span>
  );
}
