export default function Logo({ claro = false }: { claro?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        aria-hidden
        className="grid h-9 w-9 place-items-center rounded-xl bg-[linear-gradient(135deg,#0f5c4d,#15806e)] shadow-sm ring-1 ring-white/20"
      >
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="white" strokeWidth="2.4" strokeLinecap="round">
          <path d="M5 19V10M12 19V5M19 19v-6" />
        </svg>
      </span>
      <span className={`font-display text-xl font-semibold tracking-tight ${claro ? "text-white" : ""}`}>
        ERP <span className={claro ? "text-white/70" : "text-marca"}>Portfolio</span>
      </span>
    </span>
  );
}