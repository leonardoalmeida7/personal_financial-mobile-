import { ButtonHTMLAttributes } from "react";

type ActionButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "danger" | "ghost";
};

const variantClasses: Record<NonNullable<ActionButtonProps["variant"]>, string> = {
  primary:
    "bg-[#16F275] text-[#13261B] hover:bg-[#12d965] shadow-[0_10px_30px_rgba(22,242,117,0.35)]",
  secondary:
    "bg-[#212E40] text-[#d8e7f8] hover:bg-[#27364c]",
  danger: "bg-[#F24171] text-white hover:bg-[#d73762]",
  ghost: "bg-transparent text-[#9fc0dc] hover:bg-[#1e3044]",
};

export function ActionButton({
  children,
  className,
  variant = "primary",
  type = "button",
  ...props
}: ActionButtonProps) {
  return (
    <button
      type={type}
      className={`rounded-2xl px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${variantClasses[variant]} ${className ?? ""}`}
      {...props}
    >
      {children}
    </button>
  );
}
