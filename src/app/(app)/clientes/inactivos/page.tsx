import Link from "next/link";
import { ChevronLeft, Mail, MessageCircle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { cop } from "@/lib/format";
import { clasificarClientes } from "@/lib/inactivos";
import { NEGOCIO } from "@/lib/negocio";
import { enlaceWhatsApp, mensajeReactivacion } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

const OPCIONES = [30, 60, 90, 180];
const fecha = new Intl.DateTimeFormat("es-CO", { dateStyle: "medium" });

export default async function InactivosPage({ searchParams }: { searchParams: Promise<{ dias?: string }> }) {
  await requireUser();

  const { dias: pedido } = await searchParams;
  const dias = OPCIONES.find((d) => String(d) === pedido) ?? 60;

  const clientes = await prisma.cliente.findMany({
    include: {
      pedidos: {
        where: { estado: { not: "CANCELADO" } },
        select: { creadoEn: true, items: { select: { cantidad: true, precio: true } } },
      },
    },
  });

  const { inactivos, sinCompras } = clasificarClientes(
    clientes.map((c) => ({
      id: c.id,
      nombre: c.nombre,
      email: c.email,
      telefono: c.telefono,
      empresa: c.empresa,
      creadoEn: c.creadoEn,
      compras: c.pedidos.map((p) => ({
        fecha: p.creadoEn,
        total: p.items.reduce((acc, it) => acc + it.cantidad * it.precio, 0),
      })),
    })),
    new Date(),
    dias
  );

  const enRiesgo = inactivos.reduce((acc, c) => acc + c.gastado, 0);

  return (
    <div className="max-w-7xl space-y-6">
      <Link href="/clientes" className="inline-flex items-center gap-1 text-sm font-medium text-suave hover:text-tinta">
        <ChevronLeft size={16} aria-hidden /> Clientes
      </Link>

      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl">Clientes inactivos</h1>
          <p className="mt-1 text-sm text-suave">
            Clientes que compraron antes y llevan {dias} días o más sin volver. Los que más han gastado, primero.
          </p>
        </div>

        {/* Formulario GET: el periodo queda en la URL */}
        <form className="flex items-end gap-2">
          <label className="text-sm">
            <span className="mb-1 block text-suave">Sin comprar desde hace</span>
            <select
              name="dias"
              defaultValue={String(dias)}
              className="rounded-md border border-borde bg-white px-3 py-2 text-sm"
            >
              {OPCIONES.map((d) => (
                <option key={d} value={d}>
                  {d} días o más
                </option>
              ))}
            </select>
          </label>
          <button className="rounded-md bg-marca px-4 py-2 text-sm font-medium text-white hover:bg-marca-oscuro">
            Aplicar
          </button>
        </form>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-borde bg-white p-5">
          <p className="text-sm text-suave">Clientes inactivos</p>
          <p className="mt-1 font-display text-2xl font-semibold tracking-tight">{inactivos.length}</p>
        </div>
        <div className="rounded-2xl border border-borde bg-white p-5">
          <p className="text-sm text-suave">Lo que han comprado en total</p>
          <p className="mt-1 font-display text-2xl font-semibold tracking-tight">{cop.format(enRiesgo)}</p>
        </div>
      </div>

      <section className="rounded-2xl border border-borde bg-white">
        {inactivos.length === 0 ? (
          <p className="px-6 py-8 text-sm text-suave">
            Ningún cliente lleva {dias} días o más sin comprar. ¡Buena señal!
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-borde bg-papel/60">
                <tr>
                  <th className="px-6 py-3 font-semibold">Cliente</th>
                  <th className="px-6 py-3 font-semibold">Última compra</th>
                  <th className="px-6 py-3 text-right font-semibold">Pedidos</th>
                  <th className="px-6 py-3 text-right font-semibold">Total comprado</th>
                  <th className="px-6 py-3 font-semibold">Contactar</th>
                </tr>
              </thead>
              <tbody>
                {inactivos.map((c) => {
                  const texto = mensajeReactivacion({ negocio: NEGOCIO.nombre, cliente: c.nombre, dias: c.diasSinComprar });
                  const whatsapp = enlaceWhatsApp(c.telefono, texto);
                  const correo = `mailto:${c.email}?subject=${encodeURIComponent(`Te extrañamos en ${NEGOCIO.nombre}`)}&body=${encodeURIComponent(texto)}`;
                  return (
                    <tr key={c.id} className="border-b border-borde last:border-0">
                      <td className="px-6 py-4">
                        <Link href={`/clientes/${c.id}`} className="font-medium text-marca hover:underline">
                          {c.nombre}
                        </Link>
                        {c.empresa && <p className="text-xs text-suave">{c.empresa}</p>}
                      </td>
                      <td className="px-6 py-4">
                        {fecha.format(c.ultimaCompra)}
                        <p className="text-xs text-suave">hace {c.diasSinComprar} días</p>
                      </td>
                      <td className="px-6 py-4 text-right">{c.pedidos}</td>
                      <td className="px-6 py-4 text-right font-semibold">{cop.format(c.gastado)}</td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap items-center gap-3">
                          {whatsapp ? (
                            <a
                              href={whatsapp}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 font-medium text-marca hover:underline"
                            >
                              <MessageCircle size={15} aria-hidden /> WhatsApp
                            </a>
                          ) : (
                            <span className="text-xs text-suave">Sin teléfono</span>
                          )}
                          <a href={correo} className="inline-flex items-center gap-1.5 text-suave hover:text-tinta hover:underline">
                            <Mail size={15} aria-hidden /> Correo
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {sinCompras.length > 0 && (
        <section className="rounded-2xl border border-borde bg-white p-6">
          <h2 className="text-sm font-semibold">Registrados hace {dias} días o más y sin ninguna compra</h2>
          <ul className="mt-4 divide-y divide-borde text-sm">
            {sinCompras.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <Link href={`/clientes/${c.id}`} className="font-medium hover:text-marca hover:underline">
                  {c.nombre}
                </Link>
                <span className="text-suave">registrado hace {c.diasRegistrado} días</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}