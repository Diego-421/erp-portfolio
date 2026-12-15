import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, MessageCircle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { cop } from "@/lib/format";
import { formatearNumeroFactura } from "@/lib/finanzas";
import { NEGOCIO } from "@/lib/negocio";
import { etiquetaEstado } from "@/lib/pedidos";
import { enlaceWhatsApp, mensajePedido } from "@/lib/whatsapp";
import BotonImprimir from "@/components/BotonImprimir";
import Comprobante from "@/components/Comprobante";
import { emitirFactura } from "@/app/(app)/finanzas/facturas/actions";

export const dynamic = "force-dynamic";

const fechaLarga = new Intl.DateTimeFormat("es-CO", { dateStyle: "long" });

export default async function ComprobantePage({ params }: { params: Promise<{ id: string }> }) {
  const usuario = await requireUser();

  const { id } = await params;
  const numero = Number(id);
  if (!Number.isInteger(numero) || numero <= 0) notFound();

  const pedido = await prisma.pedido.findUnique({
    where: { id: numero },
    include: { cliente: true, items: { include: { producto: true } }, factura: true },
  });
  if (!pedido) notFound();

  const lineas = pedido.items.map((it) => ({
    descripcion: it.producto.nombre,
    cantidad: it.cantidad,
    precio: it.precio,
  }));
  const total = lineas.reduce((acc, l) => acc + l.cantidad * l.precio, 0);

  const mensaje = mensajePedido({
    negocio: NEGOCIO.nombre,
    cliente: pedido.cliente.nombre,
    pedidoId: pedido.id,
    estado: etiquetaEstado(pedido.estado),
    total: cop.format(total),
    lineas: lineas.map((l) => `${l.cantidad} × ${l.descripcion}`),
  });
  const whatsapp = enlaceWhatsApp(pedido.cliente.telefono, mensaje);

  const esAdmin = usuario.rol === "ADMIN";
  const puedeFacturar = esAdmin && (pedido.estado === "PAGADO" || pedido.estado === "ENVIADO") && !pedido.factura;

  return (
    <div>
      {/* Barra de acciones: no se imprime */}
      <div className="mx-auto mb-6 flex max-w-3xl flex-wrap items-center gap-3 print:hidden">
        <Link href="/pedidos" className="mr-auto inline-flex items-center gap-1 text-sm font-medium text-suave hover:text-tinta">
          <ChevronLeft size={16} aria-hidden /> Pedidos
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
          <span className="text-sm text-suave">
            Para enviarlo por WhatsApp,{" "}
            <Link href={`/clientes/${pedido.clienteId}`} className="font-medium text-marca hover:underline">
              agrega el teléfono del cliente
            </Link>
            .
          </span>
        )}

        {puedeFacturar && (
          <form action={emitirFactura}>
            <input type="hidden" name="pedidoId" value={pedido.id} />
            <button className="inline-flex items-center gap-2 rounded-md border border-borde bg-white px-4 py-2.5 text-sm font-medium hover:bg-papel">
              Emitir factura
            </button>
          </form>
        )}
        {esAdmin && pedido.factura && (
          <Link
            href={`/finanzas/facturas/${pedido.factura.id}`}
            className="text-sm font-medium text-marca hover:underline"
          >
            Ver factura {formatearNumeroFactura(pedido.factura.numero)}
          </Link>
        )}
      </div>

      <Comprobante
        titulo="Comprobante de pedido"
        numero={`Pedido #${pedido.id}`}
        fecha={fechaLarga.format(pedido.creadoEn)}
        estado={`Estado: ${etiquetaEstado(pedido.estado)}`}
        marca={pedido.estado === "CANCELADO" ? "Cancelado" : undefined}
        cliente={pedido.cliente}
        lineas={lineas}
        total={total}
        nota="Este comprobante resume tu pedido y no es una factura. Los precios incluyen IVA."
      />
    </div>
  );
}