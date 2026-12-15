import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { usuarioActual } from "@/lib/auth";
import { aCSV } from "@/lib/csv";
import { aTexto } from "@/lib/fechas";
import { formatearNumeroFactura, nombreCategoria } from "@/lib/finanzas";
import { obtenerFinanzas } from "@/lib/finanzas-datos";
import {
  leerFiltrosFactura,
  leerFiltrosGasto,
  whereFactura,
  whereGasto,
} from "@/lib/finanzas-filtros";

const LIMITE = 5000; // protección: nunca exporta más de 5.000 filas de una vez

export async function GET(request: NextRequest) {
  const usuario = await usuarioActual();
  if (!usuario) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  if (usuario.rol !== "ADMIN") return NextResponse.json({ error: "Sin permiso" }, { status: 403 });

  const sp = Object.fromEntries(request.nextUrl.searchParams);
  let nombre: string;
  let filas: (string | number)[][];

  if (sp.tipo === "gastos") {
    const gastos = await prisma.gasto.findMany({
      where: whereGasto(leerFiltrosGasto(sp)),
      orderBy: [{ fecha: "desc" }, { id: "desc" }],
      take: LIMITE,
    });
    nombre = "gastos";
    filas = [
      ["Fecha", "Concepto", "Categoría", "Proveedor", "Monto (COP)", "Notas", "Registrado por"],
      ...gastos.map((g) => [
        aTexto(g.fecha),
        g.concepto,
        nombreCategoria(g.categoria),
        g.proveedor ?? "",
        g.monto,
        g.notas ?? "",
        g.creadoPor,
      ]),
    ];
  } else if (sp.tipo === "facturas") {
    const facturas = await prisma.factura.findMany({
      where: whereFactura(leerFiltrosFactura(sp)),
      orderBy: { numero: "desc" },
      take: LIMITE,
    });
    nombre = "facturas";
    filas = [
      ["Factura", "Fecha", "Estado", "Cliente", "Correo", "Pedido", "Subtotal", "IVA %", "IVA", "Total"],
      ...facturas.map((f) => [
        formatearNumeroFactura(f.numero),
        aTexto(f.fecha),
        f.estado === "EMITIDA" ? "Emitida" : "Anulada",
        f.clienteNombre,
        f.clienteEmail,
        f.pedidoId,
        f.subtotal,
        f.ivaPorcentaje,
        f.iva,
        f.total,
      ]),
    ];
  } else if (sp.tipo === "resumen") {
    const meses = [3, 6, 12].find((m) => String(m) === sp.meses) ?? 6;
    const f = await obtenerFinanzas(meses);
    nombre = "resumen-financiero";
    filas = [
      ["Mes", "Ingresos (con IVA)", "IVA incluido", "Ingresos netos", "Gastos", "Utilidad", "Margen %"],
      ...f.mensual.map((m) => [
        m.etiqueta,
        m.ingresos,
        m.iva,
        m.ingresosNetos,
        m.gastos,
        m.utilidad,
        m.margen === null ? "" : Math.round(m.margen),
      ]),
    ];
  } else {
    return NextResponse.json({ error: "Tipo de reporte no válido" }, { status: 400 });
  }

  return new NextResponse(aCSV(filas), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${nombre}-${aTexto(new Date())}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}