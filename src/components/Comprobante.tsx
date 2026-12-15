import { cop } from "@/lib/format";
import { NEGOCIO } from "@/lib/negocio";

export type LineaComprobante = { descripcion: string; cantidad: number; precio: number };

type Props = {
  titulo: string;
  numero: string;
  fecha: string;
  estado?: string;
  /** Texto grande en diagonal (por ejemplo "Anulada") */
  marca?: string;
  cliente: { nombre: string; email: string; empresa?: string | null; telefono?: string | null };
  lineas: LineaComprobante[];
  total: number;
  desglose?: { subtotal: number; ivaPorcentaje: number; iva: number };
  nota?: string;
};

export default function Comprobante({ titulo, numero, fecha, estado, marca, cliente, lineas, total, desglose, nota }: Props) {
  return (
    <article className="relative mx-auto max-w-3xl overflow-hidden rounded-2xl border border-borde bg-white p-8 sm:p-10 print:max-w-none print:rounded-none print:border-0 print:p-0">
      {marca && (
        <p
          aria-hidden
          className="pointer-events-none absolute inset-0 grid -rotate-12 select-none place-items-center text-7xl font-bold uppercase tracking-widest text-alerta/15"
        >
          {marca}
        </p>
      )}

      <header className="flex flex-wrap items-start justify-between gap-6 border-b border-borde pb-6">
        <div>
          <p className="font-display text-2xl font-semibold">{NEGOCIO.nombre}</p>
          <p className="mt-1 text-sm text-suave">{NEGOCIO.nit}</p>
          <p className="text-sm text-suave">{NEGOCIO.direccion}</p>
          <p className="text-sm text-suave">
            {NEGOCIO.telefono} · {NEGOCIO.correo}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-suave">{titulo}</p>
          <p className="font-display text-2xl font-semibold">{numero}</p>
          <p className="text-sm text-suave">{fecha}</p>
          {estado && <p className="mt-1 text-sm font-medium">{estado}</p>}
        </div>
      </header>

      <section className="border-b border-borde py-6">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-suave">Cliente</p>
        <p className="mt-1 font-semibold">{cliente.nombre}</p>
        {cliente.empresa && <p className="text-sm text-suave">{cliente.empresa}</p>}
        <p className="text-sm text-suave">{cliente.email}</p>
        {cliente.telefono && <p className="text-sm text-suave">{cliente.telefono}</p>}
      </section>

      <table className="mt-6 w-full text-left text-sm">
        <thead className="border-b border-borde">
          <tr>
            <th className="py-2 pr-2 font-semibold">Descripción</th>
            <th className="px-2 py-2 text-right font-semibold">Cant.</th>
            <th className="px-2 py-2 text-right font-semibold">Precio</th>
            <th className="py-2 pl-2 text-right font-semibold">Importe</th>
          </tr>
        </thead>
        <tbody>
          {lineas.map((l, i) => (
            <tr key={`${l.descripcion}-${i}`} className="border-b border-borde last:border-0">
              <td className="py-3 pr-2">{l.descripcion}</td>
              <td className="px-2 py-3 text-right">{l.cantidad}</td>
              <td className="px-2 py-3 text-right">{cop.format(l.precio)}</td>
              <td className="py-3 pl-2 text-right font-medium">{cop.format(l.cantidad * l.precio)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <dl className="ml-auto mt-6 w-full max-w-xs space-y-1.5 text-sm">
        {desglose && (
          <>
            <div className="flex justify-between">
              <dt className="text-suave">Subtotal</dt>
              <dd>{cop.format(desglose.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-suave">IVA ({desglose.ivaPorcentaje} %)</dt>
              <dd>{cop.format(desglose.iva)}</dd>
            </div>
          </>
        )}
        <div className="flex justify-between border-t border-borde pt-2 text-base font-semibold">
          <dt>Total</dt>
          <dd>{cop.format(total)}</dd>
        </div>
      </dl>

      {nota && <p className="mt-8 border-t border-borde pt-4 text-xs text-suave">{nota}</p>}
    </article>
  );
}