import { describe, expect, it } from "vitest";
import { contiene } from "./busqueda";

describe("contiene", () => {
  it("busca el texto sin distinguir mayúsculas", () => {
    expect(contiene("café")).toEqual({ contains: "café", mode: "insensitive" });
  });
});