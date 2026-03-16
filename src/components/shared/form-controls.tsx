import { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

type FieldWrapperProps = {
  label: string;
  error?: string;
  children: ReactNode;
};

function FieldWrapper({ label, error, children }: FieldWrapperProps) {
  return (
    <label className="flex flex-col gap-2 text-sm text-[#bfd2e6]">
      <span>{label}</span>
      {children}
      {error && <span className="text-xs text-[#F24171]">{error}</span>}
    </label>
  );
}

export function TextField({
  label,
  error,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }) {
  return (
    <FieldWrapper label={label} error={error}>
      <input
        {...props}
        className="rounded-xl border border-[#2f4664] bg-[#122131] px-3 py-2 text-[#e7f2ff] outline-none transition placeholder:text-[#6683a0] focus:border-[#16F275]"
      />
    </FieldWrapper>
  );
}

export function SelectField({
  label,
  error,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <FieldWrapper label={label} error={error}>
      <select
        {...props}
        className="rounded-xl border border-[#2f4664] bg-[#122131] px-3 py-2 text-[#e7f2ff] outline-none transition focus:border-[#16F275]"
      >
        {children}
      </select>
    </FieldWrapper>
  );
}

export function TextAreaField({
  label,
  error,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; error?: string }) {
  return (
    <FieldWrapper label={label} error={error}>
      <textarea
        {...props}
        className="min-h-20 rounded-xl border border-[#2f4664] bg-[#122131] px-3 py-2 text-[#e7f2ff] outline-none transition placeholder:text-[#6683a0] focus:border-[#16F275]"
      />
    </FieldWrapper>
  );
}
