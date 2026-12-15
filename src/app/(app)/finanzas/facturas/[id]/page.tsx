import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, MessageCircle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { cop } from "@/lib/format";
import { formatearNumeroFactura } from "@/lib/finanzas";
import { NEGOCIO } from "@/lib/negocio";
import { enlaceWhatsApp, mensajeFactura } from "@/lib/whatsapp";
import BotonImprimir from "@/components/BotonImprimir";
import Comprobante from "@/components/Comprobante";
import ConfirmButton from "@/components/ConfirmButton";
import { anularFactura } from "../actions";

export const dynamic = "force-dynamic";

const fechaLarga = new Intl.DateTimeFormat("es-CO", { dateStyle: "long" });

export default async function FacturaPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  await requireRole("ADMIN");

  const { id } = await params;
  const { error } = await searchParams;
  const numero = Number(id);
  if (!Number.isInteger(numero) || numero <= 0) notFound();

  const factura = await prisma.factura.findUnique({
    where: { id: numero },
    include: { pedido: { include: { cliente: true, items: { include: { producto: true } } } } },
  });
  if (!factura) notFound();

  const codigo = formatearNumeroFactura(factura.numero);
  const anulada = factura.estado === "ANULADA";
  const whatsapp = enlaceWhatsApp(
    factura.pedido.cliente.telefono,
    mensajeFactura({
      negocio: NEGOCIO.nombre,
      cliente: factura.clienteNombre,
      numero: codigo,
      total: cop.format(factura.total),
    })
  );

  return (
    <div>
      <div className="mx-auto mb-6 max-w-3xl space-y-3 print:hidden">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/finanzas/facturas"
            className="mr-auto inline-flex items-center gap-1 text-sm font-medium text-suave hover:text-tinta"
          >
            <ChevronLeft size={16} aria-hidden /> Facturas
          </Link>
          <BotonImprimir />
          {whatsapp ? (
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-md bg-marca px-4 py-2.5 text-sm font-medium text-white hover:bg-marca-oscuro"
            >
              <MessageCircle size={16} aria-hidden /> Enviar por WhatsApp
            </a>
          ) : (
            <span className="text-sm text-suave">El cliente no tiene teléfono registrado.</span>
          )}
        </div>

        {error && (
          <p role="alert" className="rounded-md bg-alerta/10 px-4 py-3 text-sm text-alerta">
            {error}
          </p>
        )}

        {!anulada && (
          <form action={anularFactura} className="flex flex-wrap items-center gap-2">
            <input type="hidden" name="id" value={factura.id} />
            <input
              name="motivo"
              placeholder="Motivo de la anulación (opcional)"
              className="min-w-0 flex-1 rounded-md border border-borde px-3 py-2 text-sm"
            />
            <ConfirmButton
              mensaje={`¿Anular la factura ${codigo}? El número no se reutiliza y el pedido no se podrá volver a facturar.`}
              className="rounded-md border border-borde bg-white px-4 py-2 text-sm font-medium text-alerta hover:bg-papel"
            >
              Anular factura
            </ConfirmButton>
          </form>
        )}
      </div>

      <Comprobante
        titulo="Factura"
        numero={codigo}
        fecha={fechaLarga.format(factura.fecha)}
        estado={`Pedido #${factura.pedidoId}${anulada ? " · ANULADA" : ""}`}
        marca={anulada ? "Anulada" : undefined}
        cliente={{
          nombre: factura.clienteNombre,
          email: factura.clienteEmail,
          empresa: factura.clienteEmpresa,
          telefono: factura.pedido.cliente.telefono,
        }}
        lineas={factura.pedido.items.map((it) => ({
          descripcion: it.producto.nombre,
          cantidad: it.cantidad,
          precio: it.precio,
        }))}
        total={factura.total}
        desglose={{ subtotal: factura.subtotal, ivaPorcentaje: factura.ivaPorcentaje, iva: factura.iva }}
        nota="Documento interno de control. No constituye factura electrónica de venta válida ante la DIAN."
      />
    </div>
  );
}