/** Punto con pulso suave. Úsalo solo para algo que de verdad requiere atención. */
export default function Pulso({ color = "bg-alerta" }: { color?: string }) {
  return (
    <span aria-hidden className="relative flex h-2.5 w-2.5">
      <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${color}`} />
      <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${color}`} />
    </span>
  );
}