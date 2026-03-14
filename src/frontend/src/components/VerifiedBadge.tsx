import { Check } from "lucide-react";

interface VerifiedBadgeProps {
  size?: "sm" | "md";
  className?: string;
}

export function VerifiedBadge({
  size = "sm",
  className = "",
}: VerifiedBadgeProps) {
  const dim = size === "md" ? "w-5 h-5" : "w-4 h-4";
  const iconDim = size === "md" ? "h-3 w-3" : "h-2.5 w-2.5";
  return (
    <span
      title="Verified Creator"
      className={`inline-flex items-center justify-center rounded-full bg-blue-500 flex-shrink-0 ${dim} ${className}`}
    >
      <Check className={`${iconDim} text-white stroke-[3]`} />
    </span>
  );
}
