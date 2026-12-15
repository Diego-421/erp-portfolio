import Link from "next/link";
import { requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

/* ---------- Piezas reutilizables del manual ---------- */

function Seccion({ id, titulo, children }: { id: string; titulo: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-8">
      <h2 className="mb-4 border-b border-borde pb-2 text-2xl font-semibold">{titulo}</h2>
      <div className="space-y-4 leading-relaxed">{children}</div>
    </section>
  );
}

function Sub({ children }: { children: React.ReactNode }) {
  return <h3 className="pt-2 text-lg font-semibold">{children}</h3>;
}

function Pasos({ children }: { children: React.ReactNode }) {
  return <ol className="list-decimal space-y-1.5 pl-6 marker:font-medium marker:text-marca">{children}</ol>;
}

function Lista({ children }: { children: React.ReactNode }) {
  return <ul className="list-disc space-y-1.5 pl-6 marker:text-marca">{children}</ul>;
}

function Nota({ titulo = "Importante", children }: { titulo?: string; children: React.ReactNode }) {
  return (
    <aside className="rounded-r-lg border-l-4 border-marca bg-marca/10 px-4 py-3 text-[0.95rem]">
      <p className="mb-0.5 font-medium text-marca">{titulo}</p>
      {children}
    </aside>
  );
}

function Pregunta({ q, children }: { q: string; children: React.ReactNode }) {
  return (
    <details className="rounded-lg border border-borde bg-white px-4 py-3">
      <summary className="cursor-pointer font-medium">{q}</summary>
      <div className="mt-2 text-[0.95rem] leading-relaxed text-suave">{children}</div>
    </details>
  );
}

/** Enlace a otra pantalla del sistema */
function Ir({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="font-medium text-marca hover:underline">
      {children}
    </Link>
  );
}

function Tabla({ columnas, filas }: { columnas: string[]; filas: React.ReactNode[][] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-borde bg-white">
      <table className="w-full text-left text-[0.95rem]">
        <thead className="border-b border-borde bg-papel">
          <tr>
            {columnas.map((c) => (
              <th key={c} className="px-4 py-3 font-medium">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {filas.map((fila, i) => (
            <tr key={i} className="border-b border-borde align-top last:border-0">
              {fila.map((celda, j) => (
                <td key={j} className="px-4 py-3">
                  {celda}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---------- Datos del manual ---------- */

const permisos: [string, boolean, boolean][] = [
  ["Ver el resumen, el análisis, los clientes, los productos y los pedidos", true, true],
  ["Crear y editar clientes (incluido su teléfono)", true, true],
  ["Eliminar clientes (que no tengan pedidos)", true, false],
  ["Ver los clientes inactivos y escribirles", true, true],
  ["Crear pedidos", true, true],
  ["Avanzar pedidos (Pendiente → Pagado → Enviado) y usar el tablero", true, true],
  ["Cancelar un pedido pendiente", true, true],
  ["Cancelar un pedido ya pagado, o deshacer un cambio de estado", true, false],
  ["Imprimir comprobantes y enviarlos por WhatsApp", true, true],
  ["Exportar pedidos a CSV", true, true],
  ["Eliminar pedidos cancelados (sin factura)", true, false],
  ["Crear, editar y eliminar productos", true, false],
  ["Finanzas: gastos, facturas y reportes", true, false],
  ["Administrar usuarios y restablecer contraseñas", true, false],
  ["Ver la auditoría", true, false],
  ["Cambiar tu propia contraseña y cerrar tus sesiones", true, true],
];

const flujo: [string, string, string, string][] = [
  ["Pendiente", "Pagado", "Vendedor y administrador", "Se guarda la fecha de cobro."],
  ["Pendiente", "Cancelado", "Vendedor y administrador", "El stock se devuelve al inventario."],
  ["Pagado", "Enviado", "Vendedor y administrador", "El pedido sale hacia el cliente."],
  ["Pagado", "Cancelado", "Solo administrador", "El stock se devuelve y, si tenía factura, esta se anula."],
  ["Pagado", "Pendiente", "Solo administrador", "Corrige un pago registrado por error. Si hay una factura emitida, primero hay que anularla."],
  ["Enviado", "Pagado", "Solo administrador", "Corrige un envío marcado por error."],
  ["Pendiente", "Enviado", "Nadie", "Primero debe pagarse."],
  ["Enviado", "Cancelado", "Nadie", "El producto ya salió: una devolución es otro proceso."],
  ["Cancelado", "Cualquiera", "Nadie", "Un pedido cancelado es definitivo."],
];

const glosario: [string, string][] = [
  ["SKU", "Código único de un producto (por ejemplo CAF-500). Sirve para identificarlo sin confundirlo con otro."],
  ["Stock", "Unidades disponibles de un producto. Baja al crear un pedido y se devuelve si se cancela."],
  ["Ticket promedio", "Cuánto vende en promedio cada pedido del mes: ingresos ÷ número de pedidos."],
  ["Cliente activo", "Cliente que hizo al menos un pedido (no cancelado) en el mes."],
  ["Cliente inactivo", "Cliente que compró antes pero lleva muchos días sin volver."],
  ["Pedido cancelado", "Pedido anulado. Su stock vuelve al inventario y deja de contar en las ventas."],
  ["Tablero", "Vista de los pedidos en columnas, una por estado, donde se pueden mover las tarjetas."],
  ["Comprobante", "Resumen imprimible de un pedido. No es una factura."],
  ["Factura", "Documento interno con número consecutivo (F-000001) que desglosa el IVA de un pedido pagado."],
  ["IVA", "Impuesto incluido en los precios de venta (19 %). En las facturas se separa del subtotal."],
  ["Ingresos netos", "Lo cobrado sin el IVA. Es la base para calcular la utilidad."],
  ["Utilidad", "Ingresos netos menos gastos. No incluye el costo de cada producto."],
  ["Cuentas por cobrar", "Pedidos pendientes de pago, agrupados según cuánto tiempo llevan esperando."],
  ["Cobertura de stock", "Cuántos días durará el stock de un producto al ritmo de ventas de los últimos 30 días."],
  ["CSV", "Archivo de texto con datos en columnas que se abre en Excel o Google Sheets."],
  ["Rol", "Conjunto de permisos de una cuenta: Administrador o Vendedor."],
  ["Auditoría", "Registro permanente de quién hizo qué y cuándo dentro del sistema."],
];

export default async function ManualPage() {
  const usuario = await requireUser();
  const esAdmin = usuario.rol === "ADMIN";

  const indice = [
    { id: "orden", texto: "Orden de uso" },
    { id: "inicio", texto: "Primeros pasos" },
    { id: "pantalla", texto: "Conoce la pantalla" },
    { id: "roles", texto: "Roles y permisos" },
    { id: "perfil", texto: "Mi perfil y seguridad" },
    { id: "resumen", texto: "Resumen" },
    { id: "clientes", texto: "Clientes" },
    { id: "productos", texto: "Productos" },
    { id: "pedidos", texto: "Pedidos" },
    { id: "analisis", texto: "Análisis" },
    ...(esAdmin
      ? [
          { id: "finanzas", texto: "Finanzas" },
          { id: "usuarios", texto: "Usuarios" },
          { id: "auditoria", texto: "Auditoría" },
        ]
      : []),
    { id: "busqueda", texto: "Buscar y filtrar" },
    { id: "reglas", texto: "Reglas del sistema" },
    { id: "glosario", texto: "Glosario" },
    { id: "faq", texto: "Preguntas frecuentes" },
  ];

  return (
    <div className="max-w-7xl">
      <header className="mb-10">
        <h1 className="mb-2 text-3xl font-semibold">Manual de usuario</h1>
        <p className="max-w-3xl text-suave">
          Guía completa para usar el sistema, paso a paso. Estás viendo la versión para tu rol:{" "}
          <strong className="text-tinta">{esAdmin ? "Administrador" : "Vendedor"}</strong>. Lo que tu rol no puede hacer
          no aparece aquí. Si es tu primera vez, empieza por <a href="#orden" className="font-medium text-marca hover:underline">el orden de uso</a>.
        </p>
      </header>

      <div className="grid gap-10 lg:grid-cols-[13rem_minmax(0,1fr)]">
        <nav aria-label="Índice del manual" className="lg:sticky lg:top-8 lg:self-start">
          <p className="mb-2 text-sm font-medium text-suave">En esta página</p>
          <ul className="flex flex-wrap gap-x-4 gap-y-1.5 lg:flex-col lg:gap-y-1">
            {indice.map((i) => (
              <li key={i.id}>
                <a href={`#${i.id}`} className="text-sm text-marca hover:underline">
                  {i.texto}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <article className="max-w-3xl space-y-12">
          {/* ================= ORDEN DE USO ================= */}
          <Seccion id="orden" titulo="Orden de uso: de la puesta en marcha al cierre del mes">
            <p>
              Estos son los pasos en el orden en que normalmente se usa el sistema. Cada paso enlaza con la pantalla
              correspondiente; más abajo tienes el detalle de cada sección.
            </p>

            <Sub>1. Puesta en marcha (una sola vez)</Sub>
            {esAdmin ? (
              <Pasos>
                <li>Entra con tu cuenta de administrador y cambia tu contraseña en <Ir href="/perfil">Mi perfil</Ir>.</li>
                <li>Crea las cuentas de tu equipo en <Ir href="/usuarios">Usuarios</Ir> (una por persona) y pídeles que cambien su contraseña en Mi perfil.</li>
                <li>Carga tus <Ir href="/productos">productos</Ir> con su SKU, su precio (con IVA incluido) y su stock inicial.</li>
                <li>Registra tus <Ir href="/clientes">clientes</Ir>, con teléfono si quieres escribirles por WhatsApp.</li>
              </Pasos>
            ) : (
              <Pasos>
                <li>Entra con la cuenta que te dio el administrador y cambia tu contraseña en <Ir href="/perfil">Mi perfil</Ir>.</li>
                <li>Revisa los <Ir href="/productos">productos</Ir> disponibles y sus precios. Si falta alguno, pídeselo a un administrador.</li>
                <li>Registra tus <Ir href="/clientes">clientes</Ir>, con teléfono si quieres escribirles por WhatsApp.</li>
              </Pasos>
            )}

            <Sub>2. El día a día (cada venta)</Sub>
            <Pasos>
              <li>Busca al cliente con <strong>Ctrl+K</strong>. Si es nuevo, agrégalo en <Ir href="/clientes">Clientes</Ir>.</li>
              <li>Crea el <Ir href="/pedidos/nuevo">pedido</Ir>: cliente, productos y cantidades. El stock baja solo y el pedido queda en <strong>Pendiente</strong>.</li>
              <li>Cuando el cliente pague, pasa el pedido a <strong>Pagado</strong> (desde la lista o desde el <Ir href="/pedidos/tablero">tablero</Ir>).</li>
              {esAdmin && (
                <li>Si necesitas factura, emítela desde el comprobante del pedido o desde <Ir href="/finanzas/facturas">Finanzas → Facturas</Ir>.</li>
              )}
              <li>Cuando el pedido salga hacia el cliente, pásalo a <strong>Enviado</strong>.</li>
              <li>Envía el comprobante al cliente por WhatsApp (clic en el número del pedido).</li>
              <li>Si el cliente se arrepiente antes de que el pedido salga, cancélalo (las reglas están en la sección Pedidos).</li>
              {esAdmin && (
                <li>Anota cada gasto el mismo día en <Ir href="/finanzas/gastos">Finanzas → Gastos</Ir>, para que los reportes sean fieles.</li>
              )}
            </Pasos>

            <Sub>3. Cada semana</Sub>
            <Lista>
              <li>Mira el <Ir href="/">Resumen</Ir>: productos con stock bajo y pedidos con actividad reciente.</li>
              <li>Abre <Ir href="/analisis">Análisis</Ir> y revisa la cobertura de stock para saber qué conviene reponer primero.</li>
              <li>
                {esAdmin
                  ? "Revisa en Finanzas → Resumen las cuentas por cobrar: los pedidos pendientes más antiguos."
                  : "Revisa en Pedidos los que siguen en Pendiente hace muchos días (filtra por estado)."}
              </li>
              <li>Escríbeles a los <Ir href="/clientes/inactivos">clientes inactivos</Ir> para invitarlos a volver.</li>
            </Lista>

            {esAdmin && (
              <>
                <Sub>4. Cada mes (administrador)</Sub>
                <Lista>
                  <li>En <Ir href="/finanzas">Finanzas → Resumen</Ir> revisa ingresos, gastos y utilidad, y exporta el reporte en CSV.</li>
                  <li>En <Ir href="/finanzas/facturas">Facturas</Ir> filtra el mes y exporta el listado en CSV para tu contador.</li>
                  <li>Revisa que no queden pedidos pagados sin facturar (aparecen arriba en Facturas).</li>
                  <li>Mira la <Ir href="/auditoria">Auditoría</Ir>: intentos de acceso fallidos, cambios de contraseña y movimientos importantes.</li>
                </Lista>
              </>
            )}
          </Seccion>

          {/* ================= PRIMEROS PASOS ================= */}
          <Seccion id="inicio" titulo="Primeros pasos">
            <Sub>Iniciar sesión</Sub>
            <Pasos>
              <li>Abre la pantalla de inicio de sesión.</li>
              <li>Escribe tu correo y tu contraseña.</li>
              <li>Presiona <strong>Entrar</strong>.</li>
            </Pasos>
            <p>
              Debajo del formulario verás los <strong>roles del sistema</strong> y lo que puede hacer cada uno. Si la versión de
              demostración está activa, también hay un botón para llenar los datos de una cuenta de prueba con un clic.
            </p>
            <p>
              Por seguridad, si algo está mal el sistema dice «Correo o contraseña incorrectos» sin indicar cuál de los dos falló.
              Una cuenta desactivada tampoco puede entrar. Si fallas varias veces seguidas, el acceso se bloquea unos minutos
              (más abajo, en Mi perfil y seguridad, se explica).
            </p>

            <Sub>Cerrar sesión</Sub>
            <p>
              Usa <strong>Cerrar sesión</strong> en la parte inferior del menú. Si no lo haces, la sesión se cierra sola a los 7 días.
            </p>
          </Seccion>

          {/* ================= PANTALLA ================= */}
          <Seccion id="pantalla" titulo="Conoce la pantalla">
            <Lista>
              <li>
                <strong>Menú lateral:</strong> agrupa las secciones (Gestión{esAdmin ? ", Administración" : ""} y Ayuda). La sección donde
                estás aparece resaltada. En el celular se abre con el botón de las tres rayas.
              </li>
              <li>
                <strong>Búsqueda rápida:</strong> presiona <strong>Ctrl+K</strong> (⌘K en Mac) o el botón «Buscar…» del menú. Escribe
                para saltar a una página, ejecutar una acción o encontrar un cliente, un producto o un pedido por su número.
                Muévete con las flechas, abre con Enter y cierra con Esc.
              </li>
              <li>
                <strong>Tarjeta de usuario:</strong> abajo en el menú. Tu nombre abre <Ir href="/perfil">Mi perfil</Ir>; el botón con la
                luna o el sol cambia entre modo claro y oscuro; y «Cerrar sesión» sale del sistema.
              </li>
              <li>
                <strong>Modo oscuro:</strong> se recuerda en tu navegador. Si nunca lo has elegido, usa la preferencia de tu computador.
              </li>
              <li>
                <strong>Impresión:</strong> los comprobantes y facturas se imprimen limpios, sin menú ni botones.
              </li>
            </Lista>
          </Seccion>

          {/* ================= ROLES ================= */}
          <Seccion id="roles" titulo="Roles y permisos">
            <p>Cada cuenta tiene un rol que define lo que puede hacer. Tu rol aparece marcado en la tabla.</p>
            <Tabla
              columnas={["Acción", `Administrador${esAdmin ? " ← tú" : ""}`, `Vendedor${!esAdmin ? " ← tú" : ""}`]}
              filas={permisos.map(([accion, admin, vendedor]) => [accion, admin ? "Sí" : "No", vendedor ? "Sí" : "No"])}
            />
            <p>
              Lo que tu rol no permite no aparece en pantalla, y aunque alguien intente entrar a esa dirección a mano, el sistema lo
              rechaza.
            </p>
          </Seccion>

          {/* ================= PERFIL Y SEGURIDAD ================= */}
          <Seccion id="perfil" titulo="Mi perfil y seguridad">
            <p>
              Haz clic en tu nombre (abajo en el menú) para abrir <Ir href="/perfil">Mi perfil</Ir>. Ahí ves tus datos y manejas tu seguridad.
            </p>

            <Sub>Cambiar tu contraseña</Sub>
            <Pasos>
              <li>Escribe tu contraseña actual.</li>
              <li>Escribe la nueva contraseña dos veces (nueva y confirmación).</li>
              <li>Presiona <strong>Cambiar contraseña</strong>.</li>
            </Pasos>
            <Lista>
              <li>Debe tener <strong>mínimo 8 caracteres</strong>, con al menos <strong>una letra y un número</strong>.</li>
              <li>Debe ser distinta de la actual y no tener más de 72 caracteres.</li>
              <li>
                Al cambiarla, <strong>se cierran tus sesiones en los demás dispositivos</strong>; la que estás usando sigue abierta.
              </li>
            </Lista>

            <Sub>Cerrar sesión en todos los dispositivos</Sub>
            <p>
              Úsalo si entraste desde un computador que no es tuyo o sospechas que alguien más accedió a tu cuenta. Te pide confirmar y
              te devuelve a la pantalla de inicio de sesión.
            </p>

            <Sub>Bloqueo por intentos fallidos</Sub>
            <p>
              Después de <strong>5 intentos fallidos</strong> con el mismo correo, el acceso se bloquea unos 15 minutos y el sistema te
              dice cuánto falta. Es una protección contra quienes intentan adivinar contraseñas. Si te bloqueas por equivocación,
              espera ese tiempo o pídele ayuda a un administrador.
            </p>

            <Nota titulo="Buenas prácticas">
              <p>
                No compartas tu contraseña ni la dejes anotada a la vista. Si la olvidas, {esAdmin ? "otro administrador puede asignarte una nueva en Usuarios" : "pídele a un administrador que te asigne una nueva"}.
                Cuando un administrador restablece una contraseña, las sesiones abiertas de esa persona se cierran.
              </p>
            </Nota>
          </Seccion>

          {/* ================= RESUMEN ================= */}
          <Seccion id="resumen" titulo="Resumen (panel de control)">
            <p>Es la primera pantalla al entrar. Muestra cómo va el negocio de un vistazo.</p>
            <Lista>
              <li>
                <strong>Ingresos del mes:</strong> suma de lo vendido en el mes actual, sin contar pedidos cancelados. Al lado aparece el
                cambio frente al mes anterior (verde si subió, rojo si bajó).
              </li>
              <li>
                <strong>Gráfica de 6 meses:</strong> la evolución de los ingresos. Pasa el mouse sobre ella para ver el valor y el número de
                pedidos de cada mes.
              </li>
              <li>
                <strong>Pedidos del mes, Ticket promedio y Clientes activos:</strong> cada tarjeta trae una mini-gráfica con su tendencia de
                los últimos 6 meses. «Clientes activos» cuenta los que compraron este mes, y abajo dice de cuántos registrados.
              </li>
              <li><strong>Productos más vendidos:</strong> los 5 con más unidades vendidas (sin contar cancelados).</li>
              <li><strong>Pedidos por estado:</strong> cuántos pedidos hay en cada estado, incluidos los cancelados.</li>
              <li>
                <strong>Stock bajo:</strong> productos con menos de 10 unidades. Si hay alguno, aparece un punto que parpadea: es la señal
                para reponer.
              </li>
              <li><strong>Pedidos con actividad reciente:</strong> los 5 pedidos modificados más recientemente. «Ver todos» abre la lista completa.</li>
            </Lista>
            <Nota titulo="¿Por qué el Resumen y Finanzas no muestran la misma cifra?">
              <p>
                El Resumen cuenta todo pedido no cancelado, aunque todavía esté pendiente de pago. Finanzas cuenta únicamente lo{" "}
                <strong>cobrado</strong> (pedidos pagados o enviados). Por eso el Resumen puede ser mayor.
              </p>
            </Nota>
          </Seccion>

          {/* ================= CLIENTES ================= */}
          <Seccion id="clientes" titulo="Clientes">
            <Sub>Agregar un cliente</Sub>
            <Pasos>
              <li>Entra a <Ir href="/clientes">Clientes</Ir>.</li>
              <li>Escribe nombre y correo. El teléfono y la empresa son opcionales, pero el teléfono es necesario para usar WhatsApp.</li>
              <li>Presiona <strong>Agregar cliente</strong>. Aparece de primero en la lista.</li>
            </Pasos>
            <p>
              El correo identifica al cliente, por eso no puede repetirse. Si ya existe, el sistema te dice a quién pertenece. El teléfono
              puede escribirse como quieras (por ejemplo 300 123 4567).
            </p>

            <Sub>Ficha del cliente</Sub>
            <p>
              Haz clic en el nombre de un cliente (en la lista, en un pedido o en el tablero) para abrir su ficha: datos de contacto, cuántos
              pedidos tiene, cuánto ha comprado, su ticket promedio, la fecha de su último pedido y todo su historial. Desde ahí puedes:
            </p>
            <Lista>
              <li><strong>Crearle un pedido nuevo:</strong> el formulario ya viene con ese cliente elegido.</li>
              <li><strong>Escribirle por WhatsApp</strong> (si tiene teléfono).</li>
              <li><strong>Editar sus datos</strong> (nombre, correo, teléfono, empresa) en el bloque «Editar datos del cliente».</li>
            </Lista>
            <p>Los pedidos cancelados aparecen en el historial pero no cuentan como compra.</p>

            <Sub>Clientes inactivos</Sub>
            <p>
              En Clientes, el botón <Ir href="/clientes/inactivos">Clientes inactivos</Ir> muestra a quienes compraron antes y llevan 30, 60, 90
              o 180 días sin volver (tú eliges el periodo). Los que más han gastado salen primero, porque son los que más conviene recuperar.
              Cada fila trae un botón de <strong>WhatsApp</strong> y otro de <strong>Correo</strong> con un mensaje ya escrito. Abajo aparecen
              los clientes registrados hace tiempo que nunca han comprado.
            </p>

            <Sub>Eliminar</Sub>
            {esAdmin ? (
              <p>
                Como administrador ves el botón <strong>Eliminar</strong> (pide confirmación). Un cliente que ya tiene pedidos no se elimina,
                para conservar el historial de ventas.
              </p>
            ) : (
              <p>Si necesitas eliminar un cliente, pídeselo a un administrador.</p>
            )}
          </Seccion>

          {/* ================= PRODUCTOS ================= */}
          <Seccion id="productos" titulo="Productos">
            <p>
              La lista muestra nombre, SKU, precio y stock. Cuando quedan menos de 10 unidades, el stock se marca en rojo. Los precios ya
              incluyen IVA.
            </p>
            {esAdmin ? (
              <>
                <Sub>Crear un producto</Sub>
                <Pasos>
                  <li>Presiona <strong>Nuevo producto</strong>.</li>
                  <li>Escribe nombre, SKU, precio (mayor a 0) y stock inicial (entero, 0 o más).</li>
                  <li>Presiona <strong>Crear producto</strong>.</li>
                </Pasos>
                <p>El SKU se guarda en mayúsculas y no puede repetirse. Si hay un error, el formulario conserva lo que escribiste.</p>

                <Sub>Editar</Sub>
                <p>
                  Con <strong>Editar</strong> cambias cualquier dato, incluido el stock (por ejemplo, al recibir mercancía). Cada edición queda
                  en la auditoría con lo que cambió.
                </p>
                <Nota titulo="Cambiar un precio es seguro">
                  <p>Los pedidos anteriores conservan el precio al que se vendieron; solo cambian los pedidos nuevos.</p>
                </Nota>

                <Sub>Eliminar</Sub>
                <p>
                  Pide confirmación. Un producto que ya aparece en algún pedido no se puede eliminar: el sistema te lo explica. Si dejaste de
                  venderlo, edítalo y ponle <strong>stock 0</strong>: dejará de ofrecerse al crear pedidos, pero el historial queda intacto.
                </p>
              </>
            ) : (
              <p>
                Esta sección es de consulta para tu rol: puedes ver precios y disponibilidad, y buscar por nombre o SKU. Los cambios los hace
                un administrador.
              </p>
            )}
          </Seccion>

          {/* ================= PEDIDOS ================= */}
          <Seccion id="pedidos" titulo="Pedidos">
            <Sub>Crear un pedido</Sub>
            <Pasos>
              <li>Entra a <Ir href="/pedidos">Pedidos</Ir> y presiona <strong>Nuevo pedido</strong>.</li>
              <li>Elige el cliente.</li>
              <li>Elige un producto y la cantidad. Cada línea muestra su subtotal.</li>
              <li>Para más productos, usa <strong>Agregar otro producto</strong>. <strong>Quitar</strong> elimina una línea.</li>
              <li>Revisa el total y presiona <strong>Crear pedido</strong>.</li>
            </Pasos>
            <Lista>
              <li>Solo aparecen productos con stock; la cantidad no puede superar lo disponible.</li>
              <li>Si repites un producto en dos líneas, el sistema suma las cantidades.</li>
              <li>
                Si algo no alcanza (por ejemplo otra persona vendió justo antes), aparece un aviso y <strong>no se guarda nada</strong>: el
                stock queda como estaba.
              </li>
            </Lista>

            <Sub>La lista de pedidos</Sub>
            <p>
              Cada fila muestra número, cliente, fecha, los productos pedidos (si son más de tres, aparece «+N más»), el total y el estado.
              Sobre la tabla ves cuántos pedidos hay y el total de ventas del resultado que estás viendo. Con las pestañas{" "}
              <strong>Lista</strong> y <strong>Tablero</strong> eliges cómo verlos.
            </p>

            <Sub>El flujo de un pedido</Sub>
            <p>
              El camino normal es <strong>Pendiente → Pagado → Enviado</strong>. Un pedido se puede cancelar mientras no haya salido. Esta tabla
              resume qué cambios existen y quién puede hacerlos:
            </p>
            <Tabla columnas={["Desde", "Hacia", "Quién puede", "Qué pasa"]} filas={flujo} />
            <p>
              El selector de estado solo muestra los cambios que puedes hacer; si un pedido no tiene ninguno disponible para tu rol, verás
              únicamente su etiqueta.
            </p>

            <Sub>Cambiar el estado</Sub>
            <p>
              Haz clic sobre la etiqueta de estado y elige el nuevo. <strong>Se guarda al instante</strong>: el color cambia de inmediato y
              aparece «Guardando…» un momento. No hay botón de guardar.
            </p>
            <Nota titulo="Cancelar un pedido">
              <p>
                El sistema pide confirmación. Al cancelar, <strong>el stock se devuelve</strong>, el pedido deja de contar en las ventas y, si
                tenía factura, esta se anula sola. Un pedido cancelado no se puede reactivar: si fue un error, crea uno nuevo.
              </p>
            </Nota>

            <Sub>El tablero</Sub>
            <p>
              En la pestaña <Ir href="/pedidos/tablero">Tablero</Ir> cada estado es una columna y cada pedido una tarjeta con su número, cliente,
              productos y total. Para avanzar un pedido, <strong>arrastra su tarjeta</strong> a la columna siguiente o usa el selector de la
              tarjeta (útil en el celular). Mientras arrastras, las columnas a las que ese pedido no puede ir se atenúan.
            </p>
            <Lista>
              <li>Si sueltas una tarjeta donde no se puede, el sistema te explica el motivo.</li>
              <li>Cada columna muestra las 40 tarjetas más recientes; arriba indica el total real de pedidos en ese estado.</li>
              {!esAdmin && (
                <li>Como vendedor puedes avanzar pedidos y cancelar los pendientes. Cancelar uno pagado o deshacer un paso lo hace un administrador.</li>
              )}
            </Lista>

            <Sub>Comprobante y envío por WhatsApp</Sub>
            <p>
              Haz clic en el <strong>número de un pedido</strong> (en la lista, el tablero o la ficha del cliente) para abrir su comprobante.
              Desde ahí puedes:
            </p>
            <Lista>
              <li><strong>Imprimirlo</strong>: sale limpio, sin menú ni botones.</li>
              <li>
                <strong>Enviarlo por WhatsApp</strong>: se abre WhatsApp con el resumen del pedido ya escrito. Para que funcione, el cliente debe
                tener teléfono; si no lo tiene, el comprobante te lo indica y te lleva a su ficha para agregarlo.
              </li>
              {esAdmin && <li><strong>Emitir la factura</strong>, si el pedido está pagado o enviado y todavía no tiene una.</li>}
            </Lista>
            <p>El comprobante resume el pedido y no es una factura.</p>

            <Sub>Filtrar por estado y fechas</Sub>
            <Pasos>
              <li>Elige un <strong>Estado</strong> para ver solo esos pedidos.</li>
              <li>Elige <strong>Desde</strong> y <strong>Hasta</strong>. El día «Hasta» queda incluido completo.</li>
              <li>O usa los atajos: <strong>Este mes</strong>, <strong>Mes anterior</strong> o <strong>Últimos 30 días</strong>.</li>
              <li><strong>Limpiar filtros</strong> los quita todos.</li>
            </Pasos>
            <p>
              Los filtros se combinan con el buscador (que encuentra por cliente, producto o número de pedido). El total de ventas se
              recalcula con cada filtro: útil para saber cuánto vendiste en un periodo.
            </p>

            <Sub>Exportar a Excel (CSV)</Sub>
            <Pasos>
              <li>Aplica los filtros que quieras (o ninguno para exportar todo).</li>
              <li>Presiona <strong>Exportar CSV</strong>.</li>
              <li>Abre el archivo descargado con Excel o Google Sheets.</li>
            </Pasos>
            <p>
              El archivo incluye <strong>todos</strong> los pedidos del filtro, no solo los de la página visible (hasta 5.000). Si Excel muestra
              todo en una sola columna, usa <strong>Datos → Desde texto/CSV</strong> y elige el punto y coma (;) como separador.
            </p>

            {esAdmin && (
              <>
                <Sub>Eliminar un pedido</Sub>
                <p>
                  Solo se pueden eliminar pedidos cancelados, y únicamente si nunca tuvieron factura (los números de factura no pueden
                  quedar con huecos).
                </p>
              </>
            )}
          </Seccion>

          {/* ================= ANÁLISIS ================= */}
          <Seccion id="analisis" titulo="Análisis de productos">
            <p>
              En <Ir href="/analisis">Análisis</Ir> ves qué productos mueven el negocio, con datos de los últimos 6 meses (sin pedidos cancelados).
              El interruptor <strong>Ingresos | Unidades</strong> cambia la medida de todas las gráficas.
            </p>
            <Lista>
              <li><strong>Producto estrella, unidades vendidas e ingresos:</strong> las cifras principales del periodo.</li>
              <li><strong>Ranking:</strong> los 5 productos que más venden.</li>
              <li><strong>Participación:</strong> qué parte del total representa cada uno (el resto se agrupa en «Otros»).</li>
              <li><strong>Evolución mensual:</strong> cómo se ha movido cada uno de los 5 principales mes a mes.</li>
              <li>
                <strong>Cobertura de stock:</strong> cuántos días durará el stock de cada producto al ritmo de ventas de los últimos 30 días.
                Los <strong>críticos</strong> (7 días o menos) llevan un punto que parpadea: son los primeros que conviene reponer.
              </li>
            </Lista>
            <Nota titulo="Es una estimación">
              <p>
                La cobertura divide el stock entre las ventas diarias del último mes. Sirve para priorizar la reposición, no es una predicción
                exacta (no considera temporadas ni promociones).
              </p>
            </Nota>
          </Seccion>

          {/* ================= FINANZAS ================= */}
          {esAdmin && (
            <Seccion id="finanzas" titulo="Finanzas (administradores)">
              <p>
                <Ir href="/finanzas">Finanzas</Ir> reúne tres pestañas: <strong>Resumen</strong>, <strong>Gastos</strong> y <strong>Facturas</strong>. Es solo
                para administradores porque maneja información de dinero.
              </p>
              <Nota titulo="Cómo se calculan las cifras">
                <p>
                  Los precios de venta ya incluyen IVA (19 %). Los <strong>ingresos</strong> son los pedidos pagados o enviados, contados desde el
                  día en que se marcaron como pagados. La <strong>utilidad</strong> es lo cobrado sin IVA menos los gastos que registras. No incluye
                  el costo de cada producto.
                </p>
              </Nota>

              <Sub>Resumen</Sub>
              <Lista>
                <li>Elige el periodo: 3, 6 o 12 meses.</li>
                <li>Cuatro cifras: ingresos cobrados (con el IVA incluido que contienen), gastos, utilidad con su margen, y lo que está por cobrar.</li>
                <li>Una gráfica de ingresos, gastos y utilidad mes a mes.</li>
                <li>Los gastos por categoría, para ver en qué se va el dinero.</li>
                <li>Las <strong>cuentas por cobrar</strong>: pedidos pendientes según su antigüedad. Si hay alguno con más de 30 días, aparece un punto que parpadea.</li>
                <li>El <strong>estado de resultados</strong> mes a mes, con totales. Se exporta con «Exportar reporte (CSV)».</li>
              </Lista>

              <Sub>Gastos</Sub>
              <Pasos>
                <li>Entra a <Ir href="/finanzas/gastos">Gastos</Ir>.</li>
                <li>Completa fecha, categoría, monto y concepto. Proveedor y notas son opcionales.</li>
                <li>Presiona <strong>Registrar gasto</strong>.</li>
              </Pasos>
              <p>
                Las categorías son: compra de inventario, arriendo, nómina, servicios públicos, publicidad, transporte, impuestos y otros. Debajo del
                formulario puedes buscar, filtrar por categoría y fechas, ver el total del resultado, eliminar un gasto y exportar a CSV.
              </p>

              <Sub>Facturas</Sub>
              <Pasos>
                <li>Un pedido debe estar <strong>Pagado o Enviado</strong>.</li>
                <li>Presiona <strong>Emitir factura</strong> en su comprobante, o en <Ir href="/finanzas/facturas">Facturas</Ir>, en la lista «Pedidos pagados que aún no tienen factura».</li>
                <li>Se crea con el siguiente número consecutivo (F-000001, F-000002…) y se abre lista para imprimir o enviar por WhatsApp.</li>
              </Pasos>
              <Lista>
                <li>La factura separa el subtotal y el IVA del total del pedido, y guarda los datos del cliente tal como estaban al emitirla.</li>
                <li>Cada pedido tiene como máximo una factura.</li>
                <li>
                  <strong>Anular:</strong> abre la factura, escribe el motivo (opcional) y presiona <strong>Anular factura</strong>. El número no se
                  reutiliza y ese pedido no se puede volver a facturar.
                </li>
                <li>Si cancelas un pedido facturado, su factura se anula sola. Y no se puede deshacer el pago de un pedido con factura emitida sin anularla antes.</li>
                <li>La lista permite filtrar por estado, fechas o cliente, muestra los totales de IVA y se exporta a CSV.</li>
              </Lista>
              <Nota titulo="Importante sobre la validez">
                <p>
                  Estas facturas son un <strong>control interno</strong>: no son facturas electrónicas válidas ante la DIAN. Para facturar legalmente se
                  necesita un proveedor tecnológico autorizado.
                </p>
              </Nota>
            </Seccion>
          )}

          {/* ================= USUARIOS ================= */}
          {esAdmin && (
            <Seccion id="usuarios" titulo="Usuarios (administradores)">
              <Sub>Crear una cuenta</Sub>
              <Pasos>
                <li>Entra a <Ir href="/usuarios">Usuarios</Ir>.</li>
                <li>Escribe nombre, correo, una contraseña de mínimo 8 caracteres y el rol.</li>
                <li>Presiona <strong>Crear usuario</strong> y entrega los datos a la persona, pidiéndole que cambie su contraseña en Mi perfil.</li>
              </Pasos>

              <Sub>Administrar cuentas existentes</Sub>
              <Lista>
                <li><strong>Cambiar rol:</strong> elige el rol y presiona Guardar.</li>
                <li>
                  <strong>Desactivar o activar:</strong> una cuenta desactivada pierde el acceso al instante, aunque tenga la sesión abierta. Los usuarios
                  no se eliminan: se desactivan, para conservar su historial.
                </li>
                <li>
                  <strong>Nueva contraseña:</strong> escríbela (mínimo 8) y presiona Cambiar. Úsalo cuando alguien la olvide. Las sesiones abiertas de
                  esa persona se cierran y tendrá que entrar con la nueva.
                </li>
              </Lista>
              <Nota titulo="Protección contra bloqueos">
                <p>
                  No puedes cambiar tu propio rol ni desactivar tu propia cuenta. Así siempre queda al menos un administrador con acceso.
                </p>
              </Nota>
            </Seccion>
          )}

          {/* ================= AUDITORÍA ================= */}
          {esAdmin && (
            <Seccion id="auditoria" titulo="Auditoría">
              <p>
                En <Ir href="/auditoria">Auditoría</Ir> ves el registro de lo que pasa en el sistema. Cada línea indica fecha y hora, quién lo hizo, la
                acción, sobre qué y el detalle.
              </p>
              <p>Se registra:</p>
              <Lista>
                <li>Altas, ediciones y eliminaciones de clientes, productos, pedidos y usuarios.</li>
                <li>Cambios de estado de los pedidos y cancelaciones.</li>
                <li>Gastos registrados o eliminados.</li>
                <li>Facturas emitidas y anuladas.</li>
                <li>Cambios de rol, activaciones, desactivaciones y cambios de contraseña (la propia o la restablecida por un administrador).</li>
                <li>Cierres de sesión en todos los dispositivos.</li>
                <li>Inicios de sesión y también los intentos fallidos, con el correo que se probó.</li>
              </Lista>
              <p>
                Puedes buscar por usuario o detalle y filtrar por tipo de elemento. Al editar un producto o un cliente, el detalle muestra exactamente
                qué cambió.
              </p>
              <Nota titulo="Qué no se guarda">
                <p>
                  Las contraseñas nunca se registran, solo el hecho de que se cambiaron. Los registros no se pueden editar ni borrar desde la aplicación.
                  Varios intentos fallidos seguidos con el mismo correo pueden indicar que alguien intenta entrar sin permiso.
                </p>
              </Nota>
            </Seccion>
          )}

          {/* ================= BÚSQUEDA ================= */}
          <Seccion id="busqueda" titulo="Buscar, filtrar y paginar">
            <Lista>
              <li>
                <strong>Búsqueda rápida (Ctrl+K):</strong> encuentra páginas, acciones, clientes, productos y pedidos desde cualquier pantalla.
              </li>
              <li>
                <strong>Buscar en una lista:</strong> escribe y espera un instante; la tabla se actualiza sola. En Clientes busca por nombre, correo o
                empresa; en Productos por nombre o SKU; en Pedidos por cliente, producto o número (con o sin #)
                {esAdmin ? "; en Gastos por concepto o proveedor; en Facturas por número o cliente; y en Auditoría por usuario o detalle." : "."}
              </li>
              <li>
                <strong>Paginación:</strong> las tablas muestran 10 filas por página (15 o 20 en algunas). Usa Anterior y Siguiente; los filtros se mantienen
                al cambiar de página.
              </li>
              <li>
                <strong>Compartir una vista:</strong> la dirección del navegador guarda tu búsqueda y filtros. Si la copias y se la envías a un compañero con
                acceso, verá lo mismo.
              </li>
            </Lista>
          </Seccion>

          {/* ================= REGLAS ================= */}
          <Seccion id="reglas" titulo="Reglas del sistema (para entender qué pasa y por qué)">
            <Lista>
              <li><strong>El stock es automático:</strong> baja al crear un pedido y vuelve al cancelarlo. No hay que ajustarlo a mano.</li>
              <li><strong>Los precios quedan congelados:</strong> cada pedido guarda el precio de su momento.</li>
              <li><strong>Los precios incluyen IVA:</strong> la factura solo lo desglosa.</li>
              <li><strong>Lo cancelado cuenta como no vendido:</strong> no suma en ingresos, ticket promedio ni más vendidos.</li>
              <li><strong>Un pedido enviado no se cancela:</strong> el producto ya salió. Las devoluciones son otro proceso.</li>
              <li><strong>El historial se protege:</strong> no se elimina un cliente o producto que ya tiene pedidos, ni un pedido que tuvo factura.</li>
              <li><strong>Las facturas son consecutivas:</strong> el número de una factura anulada no se reutiliza.</li>
              <li><strong>Todo queda registrado:</strong> los cambios importantes quedan en la auditoría.</li>
              <li><strong>Operaciones completas o nada:</strong> si un pedido falla a medias, no queda guardado ni descuenta stock.</li>
              <li><strong>Sesiones seguras:</strong> cambiar la contraseña o cerrar todas las sesiones saca a la persona de sus otros dispositivos.</li>
            </Lista>
          </Seccion>

          {/* ================= GLOSARIO ================= */}
          <Seccion id="glosario" titulo="Glosario">
            <dl className="divide-y divide-borde rounded-xl border border-borde bg-white">
              {glosario.map(([termino, definicion]) => (
                <div key={termino} className="grid gap-1 px-4 py-3 sm:grid-cols-[11rem_1fr]">
                  <dt className="font-medium">{termino}</dt>
                  <dd className="text-[0.95rem] text-suave">{definicion}</dd>
                </div>
              ))}
            </dl>
          </Seccion>

          {/* ================= PREGUNTAS FRECUENTES ================= */}
          <Seccion id="faq" titulo="Preguntas frecuentes">
            <div className="space-y-2">
              <Pregunta q="Me equivoqué en un pedido, ¿qué hago?">
                Si solo es el estado, cámbialo (si tu rol lo permite). Si los productos o el cliente están mal, cancela el pedido mientras no haya salido (el
                stock se devuelve) y crea uno nuevo.
              </Pregunta>
              <Pregunta q="Cambié el precio de un producto, ¿se modifican los pedidos anteriores?">
                No. Cada pedido conserva el precio al que se vendió.
              </Pregunta>
              <Pregunta q="No veo un producto al crear un pedido.">
                Solo aparecen los que tienen stock. Si falta uno, probablemente se agotó: pídele a un administrador que lo reponga.
              </Pregunta>
              <Pregunta q="El selector de estado no me ofrece la opción que busco.">
                Solo se muestran los cambios que el flujo permite para tu rol (mira la tabla en Pedidos). Por ejemplo, un pedido pendiente no puede pasar
                directo a enviado, y cancelar uno pagado lo hace un administrador.
              </Pregunta>
              <Pregunta q="¿Por qué no puedo cancelar un pedido enviado?">
                Porque el producto ya salió y el stock no puede devolverse automáticamente. Una devolución se maneja aparte.
              </Pregunta>
              <Pregunta q="No puedo enviar el comprobante por WhatsApp.">
                El cliente no tiene un teléfono válido. Abre su ficha, edita sus datos, agrega el teléfono (por ejemplo 300 123 4567) y vuelve a intentarlo.
              </Pregunta>
              <Pregunta q="Busco algo que sé que existe y no aparece.">
                Prueba con una parte de la palabra y sin tildes (por ejemplo «caf» en vez de «Café»). Revisa también que no haya filtros activos: usa
                «Limpiar filtros».
              </Pregunta>
              <Pregunta q="Aparece «Demasiados intentos fallidos».">
                Por seguridad, después de 5 intentos fallidos con el mismo correo el acceso se bloquea unos minutos. Espera el tiempo que indica el mensaje y
                escribe tus datos con calma. Si no recuerdas la contraseña, pide que te asignen una nueva.
              </Pregunta>
              <Pregunta q="Olvidé mi contraseña.">
                {esAdmin
                  ? "Otro administrador puede asignarte una nueva desde Usuarios. Si eres el único administrador, hay que restablecerla directamente en la base de datos."
                  : "Pídele a un administrador que te asigne una nueva desde Usuarios y cámbiala después en Mi perfil."}
              </Pregunta>
              <Pregunta q="Mi sesión se cerró sola.">
                Puede pasar si cambiaste tu contraseña o cerraste tus sesiones desde otro dispositivo, si un administrador restableció tu contraseña, si tu cuenta
                fue desactivada, o si pasaron 7 días. Vuelve a entrar con tus datos.
              </Pregunta>
              <Pregunta q="No puedo eliminar un cliente, un producto o un pedido.">
                Si ya tiene pedidos (o, en un pedido, si tuvo factura), el sistema lo protege para no perder el historial. En productos, usa stock 0 para dejar de
                ofrecerlo.
              </Pregunta>
              <Pregunta q="El Resumen y Finanzas muestran ingresos distintos.">
                Es normal: el Resumen cuenta todo pedido no cancelado, aunque esté pendiente de pago; Finanzas cuenta solo lo cobrado (pagado o enviado).
              </Pregunta>
              <Pregunta q="El CSV se abre desordenado en Excel.">
                Usa Datos → Desde texto/CSV y elige punto y coma (;) como separador.
              </Pregunta>
              {esAdmin && (
                <Pregunta q="¿Las facturas del sistema sirven ante la DIAN?">
                  No. Son un control interno con numeración consecutiva y desglose de IVA. Para facturar con validez legal se necesita un proveedor tecnológico
                  autorizado por la DIAN.
                </Pregunta>
              )}
              <Pregunta q="Aparece una página en blanco o un error.">
                Recarga con F5. Si persiste, avisa a un administrador indicando qué estabas haciendo.
              </Pregunta>
            </div>
          </Seccion>
        </article>
      </div>
    </div>
  );
}