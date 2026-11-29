import { describe, expect, it } from "vitest";
import { iniciales, normalizarDocumento, textoDeSaldo, validarDocumento } from "./clientes.utils";

const sinEspaciosEspeciales = (texto: string) => texto.replace(/\s/g, " ");

describe("normalizarDocumento", () => {
  it("saca puntos, guiones y espacios", () => {
    expect(normalizarDocumento("30.111.222")).toBe("30111222");
    expect(normalizarDocumento(" 30-71234567-8 ")).toBe("30712345678");
  });
});

describe("validarDocumento", () => {
  it.each([
    ["DNI", "30.111.222", null],
    ["DNI", "1234567", null],
    ["DNI", "123456", "El DNI tiene 7 u 8 números."],
    ["DNI", "123456789", "El DNI tiene 7 u 8 números."],
    ["DNI", "12345a78", "El DNI tiene 7 u 8 números."],
    ["CUIL", "27-33344455-6", null],
    ["CUIL", "2733344455", "El CUIL tiene 11 números."],
    ["CUIT", "30-71234567-8", null],
    ["CUIT", "3071234567", "El CUIT tiene 11 números."],
    ["Pasaporte", "AAB123456", null],
    ["Otro", "X-1", null],
    ["DNI", "  ", "Escribí el número de documento."],
    ["Pasaporte", "", "Escribí el número de documento."],
  ] as const)("%s %j da %j", (tipo, nro, esperado) => {
    expect(validarDocumento(tipo, nro)).toBe(esperado);
  });
});

describe("textoDeSaldo", () => {
  it("muestra la deuda en ámbar", () => {
    const { texto, colorClassName } = textoDeSaldo({ saldo: 12000, limiteCredito: 100000 });
    expect(sinEspaciosEspeciales(texto)).toBe("Debe $ 12.000");
    expect(colorClassName).toBe("text-warning-ink");
  });

  it("marca en rojo la deuda que pasa el límite", () => {
    expect(textoDeSaldo({ saldo: 120000, limiteCredito: 100000 }).colorClassName).toBe(
      "text-danger-ink",
    );
  });

  it("muestra el saldo a favor sin signo y en verde", () => {
    const { texto, colorClassName } = textoDeSaldo({ saldo: -15000, limiteCredito: 800000 });
    expect(sinEspaciosEspeciales(texto)).toBe("A favor $ 15.000");
    expect(colorClassName).toBe("text-success-ink");
  });

  it("dice Sin deuda con saldo cero", () => {
    expect(textoDeSaldo({ saldo: 0, limiteCredito: 1000 }).texto).toBe("Sin deuda");
  });

  it("dice No tiene sin cuenta corriente", () => {
    expect(textoDeSaldo(null)).toEqual({ texto: "No tiene", colorClassName: "text-muted" });
  });
});

describe("iniciales", () => {
  it.each([
    ["Carlos Ruiz", "CR"],
    ["Tecno Norte S.R.L.", "TN"],
    ["consumidor final", "CF"],
    ["Estudio", "E"],
    ["  «Ana»   María Gómez ", "AM"],
    ["", ""],
  ])("%j da %j", (nombre, esperado) => {
    expect(iniciales(nombre)).toBe(esperado);
  });
});
