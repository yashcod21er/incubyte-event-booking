const VARIANTS = {
  primary: "bg-sun text-night hover:bg-sun-bright",
  secondary: "bg-raised text-paper hover:bg-line",
  dark: "bg-night text-paper hover:bg-raised",
  onSun: "bg-night/10 text-night hover:bg-night/20",
  danger: "bg-danger-fill text-white hover:bg-[#a82a22]",
};

const buttonClasses = (variant, className) =>
  `inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 py-2 font-semibold transition-[background-color,scale] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 ${VARIANTS[variant]} ${className}`;

export default function Button({
  as: Component = "button",
  variant = "primary",
  isBusy = false,
  busyLabel = "Please wait…",
  className = "",
  children,
  ...props
}) {
  const buttonProps =
    Component === "button"
      ? { type: "button", ...props, disabled: isBusy || props.disabled }
      : props;

  return (
    <Component className={buttonClasses(variant, className)} {...buttonProps}>
      {isBusy ? busyLabel : children}
    </Component>
  );
}
