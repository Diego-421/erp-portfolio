# ERP Portfolio

Sistema de gestión empresarial para pequeños negocios: clientes, inventario, pedidos, facturación interna y
finanzas, con roles, auditoría y un panel de análisis.

[![CI](https://github.com/Diego-421/erp-portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/Diego-421/erp-portfolio/actions/workflows/ci.yml)
![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-7-2D3748?logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-e2e-2EAD33?logo=playwright&logoColor=white)
![Licencia](https://img.shields.io/badge/licencia-todos%20los%20derechos%20reservados-b91c1c)

🔗 **Demo en vivo:** https://erp-portfolio-sigma.vercel.app/
Entra con el botón **«Usar cuenta demo»** del login (administrador o vendedor). Los datos son ficticios y se
restablecen cada día.

### Recorrido en video (2:19)

https://github.com/user-attachments/assets/43d87517-0ba5-4a47-a4d8-9301eb1c0acf

### Vista previa del panel

![Panel de resumen](docs/capturas/resumen_modo_claro.png)

## Contenido

[Recorrido](#recorrido-de-3-minutos) ·
[Qué hace](#qué-hace) ·
[Capturas](#capturas) ·
[Arquitectura](#arquitectura) ·
[Modelo de datos](#modelo-de-datos) ·
[Flujo de un pedido](#flujo-de-un-pedido) ·
[Decisiones técnicas](#decisiones-técnicas) ·
[Seguridad](#seguridad) ·
[Pruebas y CI](#pruebas-e-integración-continua) ·
[Despliegue](#despliegue-y-modo-demostración) ·
[Estructura](#estructura-del-proyecto) ·
[Ejecutarlo](#ejecutarlo-en-tu-computador) ·
[Retos](#retos-y-aprendizajes) ·
[Limitaciones](#limitaciones-y-próximos-pasos)

## Recorrido de 3 minutos

Si solo tienes unos minutos, esto es lo que más vale la pena ver en la [demo](https://erp-portfolio-sigma.vercel.app/):

1. Entra como **Administrador** y mira el **Resumen**: ingresos, tendencias de 6 meses y la alerta de stock bajo.
2. **Pedidos → Nuevo pedido**: créalo y comprueba en **Productos** que el stock bajó solo.
3. **Pedidos → Tablero**: arrastra la tarjeta a «Pagado». Mientras arrastras, las columnas a las que ese pedido no
   puede ir se atenúan.
4. Haz clic en el número del pedido: **comprobante imprimible**, botón de WhatsApp y **emisión de factura**.
5. **Finanzas**: ingresos, gastos, utilidad y cuentas por cobrar, con reportes en CSV.
6. Prueba **Ctrl+K** (búsqueda rápida), el **modo oscuro** y revisa la **Auditoría**.
7. Cierra sesión y entra como **Vendedor**: fíjate en lo que desaparece (finanzas, usuarios, auditoría) y en los
   límites del tablero.

## Qué hace

- **Pedidos con flujo de estados** (Pendiente → Pagado → Enviado) validado en el servidor, con vista de lista y
  **tablero kanban** con arrastrar y soltar. El stock se descuenta y se devuelve de forma atómica.
- **Clientes**: ficha con historial, edición y **clientes inactivos** con mensaje listo para WhatsApp.
- **Comprobantes imprimibles** y envío por WhatsApp.
- **Finanzas** (administrador): ingresos, gastos, utilidad, cuentas por cobrar, **facturas** consecutivas con IVA y
  reportes en CSV.
- **Análisis de productos**: ranking, participación, evolución y **cobertura de stock** (¿cuándo se agota cada producto?).
- **Auditoría** de cada acción importante, guardada en la misma transacción que el cambio.
- **Roles** (administrador y vendedor), búsqueda rápida con **Ctrl+K**, modo oscuro y diseño adaptable a celular.
- **Seguridad**: límite de intentos de acceso, sesiones revocables y cabeceras de seguridad.

## Capturas

| Tablero | Finanzas | Resumen (modo oscuro) |
|---|---|---|
| <img src="docs/capturas/tablero.png" alt="Tablero" width="260" /> | <img src="docs/capturas/finanzas.png" alt="Finanzas" width="260" /> | <img src="docs/capturas/resumen_modo_oscuro.png" alt="Resumen modo oscuro" width="260" /> |

<details>
<summary><b>Ver todas las capturas</b></summary>

| Login | Resumen (modo claro) | Resumen (modo oscuro) |
|---|---|---|
| <img src="docs/capturas/login.png" alt="Login" width="260" /> | <img src="docs/capturas/resumen_modo_claro.png" alt="Resumen modo claro" width="260" /> | <img src="docs/capturas/resumen_modo_oscuro.png" alt="Resumen modo oscuro" width="260" /> |

| Tablero | Análisis ingresos (modo claro) | Análisis unidades (modo oscuro) |
|---|---|---|
| <img src="docs/capturas/tablero.png" alt="Tablero" width="260" /> | <img src="docs/capturas/analisis_ingresos_modo_claro.png" alt="Análisis ingresos modo claro" width="260" /> | <img src="docs/capturas/analisis_unidades_modo_oscuro.png" alt="Análisis unidades modo oscuro" width="260" /> |

| Pedidos por cliente | Finanzas | Comprobante |
|---|---|---|
| <img src="docs/capturas/pedidos_por_cliente.png" alt="Pedidos por cliente" width="260" /> | <img src="docs/capturas/finanzas.png" alt="Finanzas" width="260" /> | <img src="docs/capturas/comprobante.png" alt="Comprobante" width="260" /> |

| Emitir factura | Manual (administrador) | Interfaz del vendedor |
|---|---|---|
| <img src="docs/capturas/emitir_factura.png" alt="Emitir factura" width="260" /> | <img src="docs/capturas/manual_usuarios.png" alt="Manual usuarios" width="260" /> | <img src="docs/capturas/interfaz_vendedor.png" alt="Interfaz vendedor" width="260" /> |

| Manual (vendedor) | Vista móvil | |
|---|---|---|
| <img src="docs/capturas/manual_vendedor.png" alt="Manual vendedor" width="260" /> | <img src="docs/capturas/movil.png" alt="Vista móvil" width="260" /> | |

</details>

## Arquitectura

Es una aplicación **Next.js (App Router)** de un solo despliegue: las pantallas son *Server Components* que consultan la
base con Prisma, las escrituras son *Server Actions* que validan sesión, rol y datos antes de tocar nada, y las descargas
y búsquedas son *Route Handlers*. Las reglas de negocio viven aparte, en funciones puras.

```mermaid
flowchart LR
    U["Navegador<br/>React 19 + Tailwind"]
    subgraph SERVIDOR["Vercel: Next.js, App Router"]
        P["Páginas<br/>Server Components"]
        A["Server Actions<br/>sesión, rol y validación"]
        R["Route Handlers<br/>/api"]
        L["Lógica de dominio<br/>src/lib"]
    end
    DB[("PostgreSQL<br/>Neon")]
    CR["Vercel Cron<br/>diario"]

    U --> P
    U --> A
    U --> R
    CR --> R
    P --> L
    A --> L
    R --> L
    L --> DB
```

**Por qué así**

- **Menos JavaScript en el navegador**: solo son componentes de cliente los que lo necesitan (tablero, búsqueda rápida,
  gráficas y formularios con estado).
- **Tipos de punta a punta**: el esquema de Prisma genera los tipos que usan las pantallas, las acciones y las pruebas.
- **Lógica sin base de datos**: el flujo de estados, el IVA, los reportes, los filtros y las cifras del resumen son
  funciones puras en `src/lib`, así que se prueban en milisegundos y sin infraestructura.

**Qué pasa cuando alguien mueve una tarjeta en el tablero**

```mermaid
sequenceDiagram
    actor V as Vendedor
    participant UI as Tablero
    participant SA as Server Action
    participant DB as PostgreSQL

    V->>UI: arrastra la tarjeta a Pagado
    UI->>UI: la mueve al instante con useOptimistic
    UI->>SA: cambiarEstado con el id y PAGADO
    SA->>SA: valida la sesión y las reglas del flujo según el rol
    SA->>DB: abre la transacción
    SA->>DB: actualiza el pedido y guarda la fecha de cobro
    SA->>DB: registra la auditoría
    SA->>DB: confirma la transacción
    SA-->>UI: éxito, o un error y la tarjeta vuelve a su columna
```

## Modelo de datos

```mermaid
erDiagram
    CLIENTE ||--o{ PEDIDO : realiza
    PEDIDO ||--|{ PEDIDO_ITEM : contiene
    PRODUCTO ||--o{ PEDIDO_ITEM : "aparece en"
    PEDIDO ||--o| FACTURA : "se factura con"

    CLIENTE {
        int id PK
        string nombre
        string email UK
        string telefono
    }
    PEDIDO {
        int id PK
        string estado
        datetime creadoEn
        datetime pagadoEn
    }
    PEDIDO_ITEM {
        int cantidad
        float precio
    }
    PRODUCTO {
        int id PK
        string sku UK
        float precio
        int stock
    }
    FACTURA {
        int numero UK
        string estado
        float subtotal
        float iva
        float total
    }
```

Además hay `Usuario` (roles y versión de sesión), `Gasto`, `Auditoria` e `IntentoLogin`. Algunas decisiones del modelo:

- **El precio se guarda en cada ítem del pedido**, no se lee del producto: cambiar un precio no reescribe el historial.
- **La factura guarda una copia de los datos del cliente** al emitirse: si el cliente cambia después, la factura no.
- **La auditoría guarda el nombre de quien actuó, no una relación**: el registro sobrevive aunque cambie la cuenta.
- **`pagadoEn`** separa *cuándo se cobró* de *cuándo se creó* el pedido, para que los reportes de finanzas sean correctos.

## Flujo de un pedido

Las reglas están en **una sola tabla** (`src/lib/pedidos.ts`). La interfaz la usa para decidir qué opciones ofrecer y
el servidor la usa para aceptar o rechazar el cambio: no pueden contradecirse.

```mermaid
stateDiagram-v2
    [*] --> Pendiente
    Pendiente --> Pagado
    Pagado --> Enviado
    Pendiente --> Cancelado
    Pagado --> Cancelado: solo admin
    Pagado --> Pendiente: solo admin, corrige un error
    Enviado --> Pagado: solo admin, corrige un error
    Enviado --> [*]
    Cancelado --> [*]
```

| Cambio | Quién | Efecto |
|---|---|---|
| Pendiente → Pagado | Vendedor y administrador | Guarda la fecha de cobro |
| Pendiente → Cancelado | Vendedor y administrador | Devuelve el stock |
| Pagado → Enviado | Vendedor y administrador | |
| Pagado → Cancelado | Solo administrador | Devuelve el stock y anula la factura si existe |
| Enviado → Cancelado | **Nadie** | El producto ya salió: una devolución sería otro proceso |

## Decisiones técnicas

| Decisión | Por qué |
|---|---|
| Reglas del flujo en **una sola tabla** | La interfaz y el servidor usan la misma fuente; no se pueden contradecir. |
| Auditoría **dentro de la transacción** del cambio | Nunca existe un cambio importante sin su registro (si uno falla, falla todo). |
| Descuento de stock **condicional y atómico** (`stock >= cantidad`) | Dos ventas simultáneas no pueden dejar el stock en negativo. |
| Precios **congelados** en cada pedido | Cambiar un precio no reescribe el historial. |
| Facturas **consecutivas** que nunca reutilizan número | Numeración sin huecos; las anuladas quedan registradas. |
| Los precios **incluyen IVA**; la factura lo desglosa | Es lo habitual en venta al público y evita cobrar de más. |
| Permisos validados **en cada Server Action** | Ocultar un botón no es seguridad. |
| Sesiones con **versión** | Cambiar la contraseña cierra las demás sesiones al instante. |
| Límite de intentos **en base de datos** | Funciona igual con varias instancias del servidor (serverless). |
| Lógica de negocio en **funciones puras** | Se prueba sin base de datos y sin mocks. |
| Actualización **optimista** (`useOptimistic`) | La interfaz responde al instante y se corrige sola si el servidor rechaza el cambio. |
| Colores como **variables CSS** (Tailwind 4) | El modo oscuro cambia toda la aplicación sin duplicar clases. |

## Seguridad

- **Contraseñas** con bcrypt; sesión en cookie `httpOnly` y `SameSite=Lax` (y `Secure` en producción), firmada con JWT.
- **Límite de intentos de acceso**: 5 por correo y 20 por IP cada 15 minutos. Cuenta también los correos que no existen,
  y el login tarda lo mismo exista o no el usuario (no revela qué cuentas hay).
- **Sesiones revocables**: cambiar la contraseña, cerrar todas las sesiones o que un administrador restablezca una clave
  invalida los tokens anteriores.
- **Autorización en el servidor**: cada acción comprueba sesión y rol; la interfaz solo oculta lo que no corresponde.
- **Validación de entradas** con Zod y consultas parametrizadas con Prisma.
- **Cabeceras de seguridad** (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`).
- **Configuración validada al arrancar**: sin un `SESSION_SECRET` válido, la aplicación no inicia en producción.
- **CSV seguro**: los textos que empiezan con `=`, `+`, `-` o `@` se neutralizan para evitar inyección de fórmulas en Excel.
- **Auditoría** de accesos (incluidos los fallidos) y de cada cambio importante.

## Pruebas e integración continua

- **Unitarias (Vitest)**: más de 170 pruebas de la lógica de negocio: flujo de estados y permisos, IVA, reportes
  financieros, filtros, cobertura de stock, clientes inactivos, límite de intentos, validación de contraseñas y de
  configuración, y la auditoría (con una base simulada).
- **De punta a punta (Playwright)**: 16 pruebas en un navegador real contra una base de datos aparte (`erp_test`) con
  datos fijos: acceso y permisos, bloqueo por intentos, cambio de contraseña, creación de pedidos y su efecto en el stock,
  tablero con arrastrar y soltar según el rol, y facturación hasta la anulación.
- **GitHub Actions** en cada cambio: ESLint, TypeScript, pruebas unitarias, compilación y pruebas de punta a punta con un
  PostgreSQL de servicio.

## Despliegue y modo demostración

```mermaid
flowchart LR
    D["git push"] --> GH["GitHub"]
    GH --> CI["Actions<br/>lint, tipos, pruebas, build, e2e"]
    GH --> VE["Vercel<br/>compila y despliega"]
    VE --> MIG["prisma migrate deploy"]
    MIG --> NEON[("Neon<br/>PostgreSQL")]
    VE --> PROD["Producción"]
```

- **Hosting**: Vercel. Cada `push` a `main` se despliega solo y aplica antes las migraciones pendientes.
- **Base de datos**: Neon (PostgreSQL). La app usa la conexión con *pooler*; las migraciones, la conexión directa.
- **Zona horaria**: el servidor trabaja en UTC, pero el negocio usa la de Colombia; se fija al arrancar
  (`src/instrumentation.ts`), así los cortes de día y de mes son correctos.

**Modo demostración** (`MODO_DEMO="true"`): muestra un aviso, desactiva el cambio de contraseñas y la gestión de usuarios
para que nadie arruine la demo, limita los intentos solo por IP, y un *cron* de Vercel restablece los datos cada día. Un
administrador también puede restablecerlos con un botón. Los datos de demostración son deterministas y cubren todos los
casos: stock bajo, clientes inactivos, cuentas por cobrar vencidas y facturas.

| Variable | Para qué sirve |
|---|---|
| `DATABASE_URL` | Conexión de la aplicación (con *pooler* en producción) |
| `DIRECT_URL` | Conexión directa, usada solo para migrar |
| `SESSION_SECRET` | Firma de las sesiones (32 caracteres o más) |
| `MODO_DEMO` | Activa el modo demostración |
| `MOSTRAR_CUENTAS_DEMO` | Muestra el botón «Usar cuenta demo» en el login |
| `CRON_SECRET` | Protege la ruta que restablece la demo |

## Estructura del proyecto

```text
src/
├── app/
│   ├── (app)/            Pantallas protegidas (menú, búsqueda rápida, modo demo)
│   │   ├── clientes/  productos/  pedidos/  analisis/  finanzas/
│   │   └── usuarios/  auditoria/  perfil/  manual/
│   ├── api/              Búsqueda, exportaciones CSV y restablecimiento de la demo
│   └── login/
├── components/           Menú, paleta de comandos, gráficas, comprobantes
├── lib/                  Lógica de dominio (funciones puras con sus pruebas)
└── instrumentation.ts    Zona horaria y validación de la configuración al arrancar
prisma/                   Esquema, migraciones y datos de demostración
e2e/                      Pruebas de punta a punta (Playwright)
.github/workflows/        Integración continua
docker-compose.yml        PostgreSQL para desarrollo local
```

## Ejecutarlo en tu computador

Necesitas **Node 22** y **Docker Desktop** (para la base de datos PostgreSQL).

```bash
npm install
copy .env.example .env     # en Mac o Linux: cp .env.example .env
npm run db:up              # levanta PostgreSQL con Docker
```

Abre `.env` y completa `SESSION_SECRET` con un valor aleatorio de 32 caracteres o más. Puedes generarlo con:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Después:

```bash
npx prisma migrate dev     # crea las tablas
npm run db:demo            # carga datos de demostración y los usuarios de prueba
npm run dev
```

Entra con `admin@erp.local` / `Admin1234` (administrador) o `vendedor@erp.local` / `Vendedor1234` (vendedor).

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Compilación de producción |
| `npm run lint` | ESLint |
| `npm test` | Pruebas unitarias (Vitest) |
| `npm run test:e2e` | Pruebas de punta a punta (necesita Docker encendido) |
| `npm run db:up` / `db:down` | Enciende / apaga PostgreSQL |
| `npm run db:demo` | Reemplaza los datos por los de demostración |
| `npm run db:studio` | Explorador visual de la base de datos |

> La primera vez que corras las pruebas de punta a punta, instala el navegador con `npx playwright install chromium`.

## Retos y aprendizajes

- **Un formulario que se desincronizaba.** React 19 reinicia los formularios al terminar una acción del servidor, y un
  `<select>` no controlado mostraba el estado viejo con el color del nuevo. Se resolvió con un selector controlado y
  actualización optimista.
- **Dos ventas, un solo producto.** El descuento de stock es una actualización condicional dentro de una transacción, de
  modo que la segunda venta falla en lugar de dejar el inventario en negativo.
- **Un servidor en otra zona horaria.** Los cortes de mes y de día se corrían 5 horas en producción; se fijó la zona al
  arrancar y se verificó contra las horas de la auditoría.
- **Un modo oscuro con un error real.** Redefinir el color blanco de Tailwind para las superficies oscuras volvió
  invisible todo `text-white`. Se corrigió con una variable propia para las superficies.
- **Pruebas de punta a punta que no fallan por azar.** Base de datos aparte, datos fijos y un ayudante que espera a que
  termine la acción del servidor antes de seguir.

## Limitaciones y próximos pasos

- Las facturas son un **control interno**, no facturas electrónicas válidas ante la DIAN (se necesitaría un proveedor
  tecnológico autorizado).
- La utilidad no incluye el **costo de cada producto**; con un campo de costo se podría calcular el margen por producto.
- Un único estado por pedido: separar **estado de pago** y **estado de envío** permitiría ventas contra entrega.
- No hay **devoluciones ni notas crédito**.
- La búsqueda ignora mayúsculas pero no tildes (se podría resolver con la extensión `unaccent` de PostgreSQL).

## Licencia

**Todos los derechos reservados © 2026 [Diego Andrés Galeano Carvajal].** El código se publica para que pueda ser revisado y evaluado
(portafolio), no para reutilizarse: no se permite copiarlo, modificarlo, distribuirlo ni usarlo comercialmente sin
autorización escrita. Para licenciarlo o adquirirlo, escríbeme a [diegodag421@gmail.com]. Detalles en [LICENSE](LICENSE).

## Autor

**Diego** · [GitHub](https://github.com/Diego-421)
