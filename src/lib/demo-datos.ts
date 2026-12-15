import bcrypt from "bcryptjs";
import type { PrismaClient } from "@/generated/prisma/client";
import { desglosarIva } from "@/lib/finanzas";
import { IVA_PORCENTAJE } from "@/lib/negocio";
import {
  CLIENTES_DEMO,
  PRODUCTOS_DEMO,
  generarGastosDemo,
  generarPedidosDemo,
} from "@/lib/demo-generador";

const DIA = 86_400_000;

/** Borra TODOS los datos y deja el conjunto de demostración. Úsalo solo en una base de demostración. */
export async function reiniciarDemo(db: PrismaClient) {
  const ahora = new Date();

  // 1) Se borra todo (los hijos primero)
  await db.intentoLogin.deleteMany();
  await db.auditoria.deleteMany();
  await db.factura.deleteMany();
  await db.pedidoItem.deleteMany();
  await db.pedido.deleteMany();
  await db.gasto.deleteMany();
  await db.cliente.deleteMany();
  await db.producto.deleteMany();
  await db.usuario.deleteMany();

  // 2) Usuarios de demostración
  const admin = await db.usuario.create({
    data: {
      nombre: "Administrador",
      email: "admin@erp.local",
      passwordHash: await bcrypt.hash("Admin1234", 10),
      rol: "ADMIN",
    },
  });
  await db.usuario.create({
    data: {
      nombre: "Vendedor Demo",
      email: "vendedor@erp.local",
      passwordHash: await bcrypt.hash("Vendedor1234", 10),
      rol: "VENDEDOR",
    },
  });

  // 3) Productos y clientes
  // 3) Productos y clientes
  const productos = await Promise.all(
    PRODUCTOS_DEMO.map((p) => db.producto.create({ data: p }))
  );
  const clientes = await Promise.all(
    CLIENTES_DEMO.map((c) => db.cliente.create({ data: c }))
  );

  // 4) Pedidos (los pagados o enviados de más de una semana ya tienen factura)
  const pedidos = generarPedidosDemo(ahora, clientes.length, productos.length);
  let facturas = 0;
  for (const p of pedidos) {
    const items = p.lineas.map((l) => ({
      productoId: productos[l.producto].id,
      cantidad: l.cantidad,
      precio: productos[l.producto].precio,
    }));
    const cobrado = p.estado === "PAGADO" || p.estado === "ENVIADO";
    const cliente = clientes[p.cliente];

    const pedido = await db.pedido.create({
      data: {
        clienteId: cliente.id,
        estado: p.estado,
        creadoEn: p.fecha,
        actualizadoEn: p.fecha,
        pagadoEn: cobrado ? p.fecha : null,
        items: { create: items },
      },
    });

    if (cobrado && ahora.getTime() - p.fecha.getTime() > 7 * DIA) {
      const total = items.reduce((acc, it) => acc + it.cantidad * it.precio, 0);
      const { subtotal, iva } = desglosarIva(total, IVA_PORCENTAJE);
      facturas += 1;
      await db.factura.create({
        data: {
          numero: facturas,
          fecha: p.fecha,
          subtotal,
          ivaPorcentaje: IVA_PORCENTAJE,
          iva,
          total,
          clienteNombre: cliente.nombre,
          clienteEmail: cliente.email,
          clienteEmpresa: cliente.empresa,
          pedidoId: pedido.id,
          creadoPor: "Datos de demostración",
        },
      });
    }
  }

  // 5) Gastos
  const gastos = generarGastosDemo(ahora);
  for (const g of gastos) await db.gasto.create({ data: { ...g, creadoPor: "Datos de demostración" } });

  return {
    adminId: admin.id,
    resumen: {
      clientes: clientes.length,
      productos: productos.length,
      pedidos: pedidos.length,
      facturas,
      gastos: gastos.length,
    },
  };
}