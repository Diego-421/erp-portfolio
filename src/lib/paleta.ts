import { normalizar } from "./texto";

export type EntradaPaleta = {
  id: string;
  texto: string;
  detalle?: string;
  href: string;
  grupo: string;
};

/** Páginas y acciones que ofrece la paleta de comandos según el rol. */
export function entradasPaleta(rol: "ADMIN" | "VENDEDOR"): EntradaPaleta[] {
  const admin = rol === "ADMIN";
  return [
    { id: "ir-resumen", texto: "Resumen", href: "/", grupo: "Ir a" },
    { id: "ir-clientes", texto: "Clientes", href: "/clientes", grupo: "Ir a" },
    { id: "ir-productos", texto: "Productos", href: "/productos", grupo: "Ir a" },
    { id: "ir-pedidos", texto: "Pedidos (lista)", href: "/pedidos", grupo: "Ir a" },
    { id: "ir-tablero", texto: "Pedidos (tablero)", href: "/pedidos/tablero", grupo: "Ir a" },
    { id: "ir-inactivos", texto: "Clientes inactivos", href: "/clientes/inactivos", grupo: "Ir a" },
    { id: "ir-analisis", texto: "Análisis de productos", href: "/analisis", grupo: "Ir a" },
    ...(admin
      ? [
          { id: "ir-finanzas", texto: "Finanzas", href: "/finanzas", grupo: "Ir a" },
          { id: "ir-gastos", texto: "Gastos", href: "/finanzas/gastos", grupo: "Ir a" },
          { id: "ir-facturas", texto: "Facturas", href: "/finanzas/facturas", grupo: "Ir a" },
          { id: "ir-usuarios", texto: "Usuarios", href: "/usuarios", grupo: "Ir a" },
          { id: "ir-auditoria", texto: "Auditoría", href: "/auditoria", grupo: "Ir a" },
        ]
      : []),
    { id: "ir-manual", texto: "Manual de usuario", href: "/manual", grupo: "Ir a" },
    { id: "ir-perfil", texto: "Mi perfil y contraseña", href: "/perfil", grupo: "Ir a" },
    { id: "ac-pedido", texto: "Nuevo pedido", href: "/pedidos/nuevo", grupo: "Acciones" },
    { id: "ac-cliente", texto: "Agregar cliente", href: "/clientes", grupo: "Acciones" },
    ...(admin
      ? [
          { id: "ac-producto", texto: "Nuevo producto", href: "/productos/nuevo", grupo: "Acciones" },
          { id: "ac-usuario", texto: "Crear usuario", href: "/usuarios", grupo: "Acciones" },
          { id: "ac-gasto", texto: "Registrar un gasto", href: "/finanzas/gastos", grupo: "Acciones" },
        ]
      : []),
  ];
}

/** Filtra sin importar tildes ni mayúsculas; cada palabra escrita debe aparecer. */
export function filtrarEntradas(entradas: EntradaPaleta[], consulta: string) {
  const palabras = normalizar(consulta).split(/\s+/).filter(Boolean);
  if (palabras.length === 0) return entradas;
  return entradas.filter((e) => {
    const texto = normalizar(`${e.texto} ${e.detalle ?? ""}`);
    return palabras.every((p) => texto.includes(p));
  });
}