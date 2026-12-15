import Link from "next/link";
import { notFound } from "next/navigation";
import { Building2, ChevronLeft, Mail, Phone, Plus, MessageCircle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { cop } from "@/lib/format";
import { resumenCliente } from "@/lib/clientes";
import { COLORES_ESTADO, etiquetaEstado } from "@/lib/pedidos";
import { iniciales } from "@/lib/texto";
import { NEGOCIO } from "@/lib/negocio";
import { enlaceWhatsApp } from "@/lib/whatsapp";
import EditarClienteForm from "../EditarClienteForm";

export const dynamic = "force-dynamic";

const fecha = new Intl.DateTimeFormat("es-CO", { dateStyle: "medium" });

function Dato({ titulo, valor }: { titulo: string; valor: string }) {
  return (
    <div className="rounded-2xl border border-borde bg-white p-5">
      <p className="text-sm text-suave">{titulo}</p>
      <p className="mt-1 font-display text-2xl font-semibold tracking-tight">{valor}</p>
    </div>
  );
}

export default async function ClientePage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();

  const { id } = await params;
  const numero = Number(id);
  if (!Number.isInteger(numero) || numero <= 0) notFound();

  const cliente = await prisma.cliente.findUnique({
    where: { id: numero },
    include: {
      pedidos: {
        orderBy: { creadoEn: "desc" },
        include: { items: { include: { producto: true } } },
      },
    },
  });
  if (!cliente) notFound();

  const r = resumenCliente(cliente.pedidos);
  const whatsapp = enlaceWhatsApp(
    cliente.telefono,
    `Hola ${cliente.nombre}, te escribimos de ${NEGOCIO.nombre}.`
  );

  return (
    <div className="max-w-7xl space-y-6">
      <Link href="/clientes" className="inline-flex items-center gap-1 text-sm font-medium text-suave hover:text-tinta">
        <ChevronLeft size={16} aria-hidden /> Clientes
      </Link>

      <header className="flex flex-wrap items-center justify-between gap-5">
        <div className="flex items-center gap-5">
          <span
            aria-hidden
            className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#0f5c4d,#15806e)] font-display text-2xl font-semibold text-white"
          >
            {iniciales(cliente.nombre)}
          </span>
          <div className="min-w-0">
            <h1 className="text-3xl sm:text-4xl">{cliente.nombre}</h1>
            <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-suave">
              <li className="inline-flex items-center gap-1.5">
                <Mail size={15} aria-hidden /> {cliente.email}
              </li>
              {cliente.empresa && (
                <li className="inline-flex items-center gap-1.5">
                  <Building2 size={15} aria-hidden /> {cliente.empresa}
                </li>
              )}
              {cliente.telefono && (
                <li className="inline-flex items-center gap-1.5">
                  <Phone size={15} aria-hidden /> {cliente.telefono}
                </li>
              )}
              <li>Cliente desde {fecha.format(cliente.creadoEn)}</li>
            </ul>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {whatsapp && (
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-md border border-borde bg-white px-4 py-2.5 text-sm font-medium hover:bg-papel"
            >
              <MessageCircle size={16} aria-hidden /> WhatsApp
            </a>
          )}
          <Link
            href={`/pedidos/nuevo?cliente=${cliente.id}`}
            className="inline-flex items-center gap-2 rounded-md bg-marca px-4 py-2.5 text-sm font-medium text-white hover:bg-marca-oscuro"
          >
            <Plus size={16} aria-hidden /> Nuevo pedido para este cliente
          </Link>
        </div>
      </header>

      <details className="rounded-2xl border border-borde bg-white">
        <summary className="cursor-pointer px-6 py-4 text-sm font-semibold">
          Editar datos del cliente (teléfono, correo, empresa)
        </summary>
        <EditarClienteForm cliente={cliente} />
      </details>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Dato titulo="Pedidos" valor={r.cancelados > 0 ? `${r.total} (${r.cancelados} cancelados)` : String(r.total)} />
        <Dato titulo="Total comprado" valor={cop.format(r.gastado)} />
        <Dato titulo="Ticket promedio" valor={cop.format(r.ticketPromedio)} />
        <Dato titulo="Último pedido" valor={r.ultimoPedido ? fecha.format(r.ultimoPedido) : "—"} />
      </div>

      <section className="rounded-2xl border border-borde bg-white">
        <h2 className="px-6 pt-6 text-sm font-semibold">Historial de pedidos</h2>
        {cliente.pedidos.length === 0 ? (
          <p className="px-6 py-8 text-sm text-suave">Este cliente todavía no tiene pedidos.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="mt-4 w-full text-left text-sm">
              <thead className="border-y border-borde bg-papel/60">
                <tr>
                  <th className="px-6 py-3 font-semibold">N.º</th>
                  <th className="px-6 py-3 font-semibold">Fecha</th>
                  <th className="px-6 py-3 font-semibold">Productos</th>
                  <th className="px-6 py-3 font-semibold">Estado</th>
                  <th className="px-6 py-3 text-right font-semibold">Total</th>
                </tr>
              </thead>
              <tbody>
                {cliente.pedidos.map((p) => (
                  <tr key={p.id} className="border-b border-borde align-top last:border-0">
                    <td className="px-6 py-4 font-medium">
                      <Link href={`/pedidos?q=${encodeURIComponent(`#${p.id}`)}`} className="hover:text-marca hover:underline">
                        #{p.id}
                      </Link>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-suave">{fecha.format(p.creadoEn)}</td>
                    <td className="px-6 py-4">
                      <ul className="space-y-0.5">
                        {p.items.map((it) => (
                          <li key={it.id}>
                            <span className="text-suave">{it.cantidad} ×</span> {it.producto.nombre}
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${COLORES_ESTADO[p.estado]}`}
                      >
                        <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-current" />
                        {etiquetaEstado(p.estado)}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right font-semibold">
                      {cop.format(p.items.reduce((acc, it) => acc + it.cantidad * it.precio, 0))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}