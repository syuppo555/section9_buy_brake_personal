//frontend/src/components/ui/HeaderIconButton.tsx
"use client";

type Props = {
  onClick?: () => void;
  children: React.ReactNode;
  ariaLabel?: string;
};

export default function HeaderIconButton({ onClick, children, ariaLabel }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className="
        p-2
        rounded-full
        bg-white/20
        hover:bg-white/30
        active:scale-95
        transition
      "
    >
      {children}
    </button>
  );
}
