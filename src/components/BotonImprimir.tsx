"use client";

import { Printer } from "lucide-react";

export default function BotonImprimir() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center gap-2 rounded-md border border-borde bg-white px-4 py-2.5 text-sm font-medium hover:bg-papel"
    >
      <Printer size={16} aria-hidden /> Imprimir
    </button>
  );
}