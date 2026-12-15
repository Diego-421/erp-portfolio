import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const COOKIE = "sesion";
const DIAS = 7;

function clave() {
  const secreto = process.env.SESSION_SECRET;
  if (!secreto || secreto.length < 32) {
    throw new Error("SESSION_SECRET falta o es demasiado corto (mínimo 32 caracteres) en el archivo .env");
  }
  return new TextEncoder().encode(secreto);
}

/** `version` es la sesionVersion del usuario: si cambia, todos los tokens anteriores dejan de valer. */
export async function crearSesion(usuarioId: number, version: number) {
  const token = await new SignJWT({ v: version })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(usuarioId))
    .setIssuedAt()
    .setExpirationTime(`${DIAS}d`)
    .sign(clave());

  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DIAS * 24 * 60 * 60,
  });
}

export async function leerSesion(): Promise<{ id: number; version: number } | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, clave());
    const id = Number(payload.sub);
    if (!Number.isInteger(id)) return null;
    // Los tokens anteriores a esta mejora no traen versión: se tratan como la 0
    return { id, version: typeof payload.v === "number" ? payload.v : 0 };
  } catch {
    return null; // token vencido o manipulado
  }
}

export async function borrarSesion() {
  (await cookies()).delete(COOKIE);
}