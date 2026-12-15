import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { cop } from "@/lib/format";
import { COLORES_ESTADO, ESTADOS } from "@/lib/pedidos";
import { datosPagina, TAM_PAGINA } from "@/lib/paginacion";
import {
  construirWhere,
  leerFiltros,
  paramsActivos,
  type ParamsPedidos,
} from "@/lib/filtrosPedidos";
import Buscador from "@/components/Buscador";
import FiltrosPedidos from "@/components/FiltrosPedidos";
import Paginacion from "@/components/Paginacion";
import ConfirmButton from "@/components/ConfirmButton";
import { eliminarPedido } from "./actions";
import EstadoSelector from "./EstadoSelector";
import TabsPedidos from "@/components/TabsPedidos";

export const dynamic = "force-dynamic";

const MAX_PRODUCTOS_VISIBLES = 3;

export default async function PedidosPage({
  searchParams,
}: {
  searchParams: Promise<ParamsPedidos>;
}) {
  const usuario = await requireUser();
  const sp = await searchParams;

  const filtros = leerFiltros(sp);
  const where = construirWhere(filtros);
  const { q, ...otros } = paramsActivos(filtros);
  const hayFiltros = Boolean(filtros.q || filtros.estado || filtros.desde || filtros.hasta);

  const total = await prisma.pedido.count({ where });
  const { pagina, totalPaginas, skip, take } = datosPagina(total, sp.page);

  const [pedidos, itemsVendidos] = await Promise.all([
    prisma.pedido.findMany({
      where,
      orderBy: { creadoEn: "desc" },
      include: { cliente: true, items: { include: { producto: true } }, factura: { select: { id: true } } },
      skip,
      take,
    }),
    // Ventas de TODO el resultado filtrado (no solo de esta página), sin contar cancelados
    prisma.pedidoItem.findMany({
      where: { pedido: { AND: [where, { estado: { not: "CANCELADO" } }] } },
      select: { cantidad: true, precio: true },
    }),
  ]);

  const ventas = itemsVendidos.reduce((acc, it) => acc + it.cantidad * it.precio, 0);
  const enlaceCSV = `/api/pedidos/export?${new URLSearchParams(paramsActivos(filtros)).toString()}`;

  return (
    <section className="max-w-7xl">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-semibold">Pedidos</h1>
        <Link
          href="/pedidos/nuevo"
          className="rounded-md bg-marca px-4 py-2.5 text-sm font-medium text-white hover:bg-marca-oscuro"
        >
          Nuevo pedido
        </Link>
      </div>

      <div className="mb-5">
        <TabsPedidos activa="lista" />
      </div>

      <div className="mb-4">
        <Buscador placeholder="Buscar por cliente, producto o n.º de pedido" />
      </div>

      <FiltrosPedidos estados={ESTADOS} />

      {total === 0 ? (
        <p className="text-suave">
          {hayFiltros
            ? "No hay pedidos con esos filtros. Prueba ampliando el rango de fechas o limpiando los filtros."
            : "Todavía no hay pedidos. Crea el primero con “Nuevo pedido”."}
        </p>
      ) : (
        <>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3 text-sm">
            <p>
              <strong>{total}</strong> {total === 1 ? "pedido" : "pedidos"} · Ventas:{" "}
              <strong>{cop.format(ventas)}</strong>{" "}
              <span className="text-suave">(sin contar cancelados)</span>
            </p>
            {/* Es un enlace normal (<a>) porque descarga un archivo, no es una página */}
            <a
              href={enlaceCSV}
              className="rounded-md border border-borde bg-white px-3 py-1.5 hover:bg-papel"
            >
              Exportar CSV
            </a>
          </div>

          <div className="overflow-x-auto rounded-xl border border-borde bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-borde bg-papel">
                <tr>
                  <th className="px-4 py-3 font-medium">N.º</th>
                  <th className="px-4 py-3 font-medium">Cliente</th>
                  <th className="px-4 py-3 font-medium">Fecha</th>
                  <th className="px-4 py-3 font-medium">Productos</th>
                  <th className="px-4 py-3 font-medium">Total</th>
                  <th className="px-4 py-3 font-medium">Estado</th>
                </tr>
              </thead>
              <tbody>
                {pedidos.map((p) => {
                  const totalPedido = p.items.reduce((acc, it) => acc + it.cantidad * it.precio, 0);
                  const restantes = p.items.length - MAX_PRODUCTOS_VISIBLES;
                  return (
                    <tr key={p.id} className="border-b border-borde align-top last:border-0">
                      <td className="px-4 py-4">
                        <Link
                          href={`/pedidos/${p.id}/comprobante`}
                          title="Ver comprobante"
                          className="font-medium hover:text-marca hover:underline"
                        >
                          #{p.id}
                        </Link>
                      </td>
                      <td className="px-4 py-4">
                        <Link href={`/clientes/${p.clienteId}`} className="hover:text-marca hover:underline">
                          {p.cliente.nombre}
                        </Link>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4">
                        {p.creadoEn.toLocaleDateString("es-CO")}
                      </td>
                      <td className="px-4 py-4">
                        <ul className="space-y-0.5">
                          {p.items.slice(0, MAX_PRODUCTOS_VISIBLES).map((it) => (
                            <li key={it.id}>
                              <span className="text-suave">{it.cantidad} ×</span> {it.producto.nombre}
                            </li>
                          ))}
                          {restantes > 0 && <li className="text-suave">+{restantes} más</li>}
                        </ul>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4">{cop.format(totalPedido)}</td>
                      <td className="px-4 py-3.5">
                        {p.estado === "CANCELADO" ? (
                          <form action={eliminarPedido} className="flex flex-wrap items-center gap-3">
                            <input type="hidden" name="id" value={p.id} />
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-medium ${COLORES_ESTADO[p.estado]}`}
                            >
                              Cancelado
                            </span>
                            {usuario.rol === "ADMIN" && !p.factura && (
                              <ConfirmButton
                                mensaje={`¿Eliminar el pedido #${p.id}?`}
                                className="text-alerta hover:underline"
                              >
                                Eliminar
                              </ConfirmButton>
                            )}
                          </form>
                        ) : (
                          <EstadoSelector id={p.id} estado={p.estado} rol={usuario.rol} />
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Paginacion
            pagina={pagina}
            totalPaginas={totalPaginas}
            total={total}
            tamPagina={TAM_PAGINA}
            basePath="/pedidos"
            q={q}
            extra={otros}
          />
        </>
      )}
    </section>
  );
}