import { Info } from "lucide-react";
import { restablecerDemo } from "@/app/(app)/demo/actions";
import ConfirmButton from "@/components/ConfirmButton";

export default function BannerDemo({ esAdmin }: { esAdmin: boolean }) {
  return (
    <div
      role="status"
      className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-amber-100 px-4 py-3 text-sm text-amber-900 print:hidden"
    >
      <p className="flex items-start gap-2">
        <Info size={18} className="mt-0.5 shrink-0" aria-hidden />
        <span>
          <strong>Versión de demostración.</strong> Los datos son ficticios y se restablecen cada día. Las acciones sobre
          contraseñas y usuarios están desactivadas.
        </span>
      </p>
      {esAdmin && (
        <form action={restablecerDemo}>
          <ConfirmButton
            mensaje="¿Restablecer todos los datos de demostración? Se perderá lo que hayas cambiado."
            className="rounded-md border border-amber-900/30 px-3 py-1.5 font-medium hover:bg-amber-900/10"
          >
            Restablecer datos ahora
          </ConfirmButton>
        </form>
      )}
    </div>
  );
}