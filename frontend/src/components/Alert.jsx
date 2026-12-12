const TONES = {
  error: { role: "alert", className: "border-danger/40 bg-danger/10 text-danger" },
  success: { role: "status", className: "border-sun/40 bg-sun/10 text-sun-bright" },
};

export default function Alert({ tone = "error", className = "", children }) {
  const { role, className: toneClass } = TONES[tone];

  return (
    <div role={role} className={`rounded-xl border px-4 py-3 font-medium ${toneClass} ${className}`}>
      {children}
    </div>
  );
}
