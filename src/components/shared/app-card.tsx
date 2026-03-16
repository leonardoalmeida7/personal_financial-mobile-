import { ReactNode } from "react";

type AppCardProps = {
  title?: string;
  subtitle?: string;
  rightSlot?: ReactNode;
  children: ReactNode;
  className?: string;
};

export function AppCard({ title, subtitle, rightSlot, children, className }: AppCardProps) {
  return (
    <section
      className={`rounded-3xl border border-[#2a3b58] bg-[linear-gradient(135deg,rgba(33,46,64,0.8),rgba(19,38,27,0.86))] p-5 shadow-[0_16px_40px_rgba(4,16,11,0.45)] ${className ?? ""}`}
    >
      {(title || subtitle || rightSlot) && (
        <header className="mb-4 flex items-start justify-between gap-3">
          <div>
            {title && <h2 className="text-lg font-semibold text-[#e8f2ff]">{title}</h2>}
            {subtitle && <p className="text-sm text-[#9fb4ca]">{subtitle}</p>}
          </div>
          {rightSlot}
        </header>
      )}
      {children}
    </section>
  );
}
