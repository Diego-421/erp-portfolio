/** ¿La aplicación corre como demostración pública? (variable MODO_DEMO="true") */
export const modoDemo = () => process.env.MODO_DEMO === "true";

export const MENSAJE_DEMO =
  "En la versión de demostración esta acción está desactivada para no afectar a otras personas que están probando el sistema.";