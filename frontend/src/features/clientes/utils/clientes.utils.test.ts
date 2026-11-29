import { describe, expect, it } from "vitest";
import { clientesDeEjemplo } from "../services/clientes.mock-data";
import {
  alertaDeCredito,
  coincideBusqueda,
  filtrarClientes,
  formatearDocumento,
  iniciales,
  normalizarDocumento,
  textoDeSaldo,
  validarDocumento,
} from "./clientes.utils";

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

describe("filtrarClientes", () => {
  it("deja a todos con Todos", () => {
    expect(filtrarClientes(clientesDeEjemplo, "Todos")).toHaveLength(clientesDeEjemplo.length);
  });

  it("deja solo a los que tienen cuenta corriente", () => {
    const filtrados = filtrarClientes(clientesDeEjemplo, "Con cuenta corriente");

    expect(filtrados.length).toBeGreaterThan(0);
    expect(filtrados.every((cliente) => cliente.cuentaCorriente !== null)).toBe(true);
  });

  it("deja solo a los deshabilitados", () => {
    const filtrados = filtrarClientes(clientesDeEjemplo, "Deshabilitados");

    expect(filtrados.map((cliente) => cliente.nombreRazonSocial)).toEqual([
      "Carlos Ruiz",
      "Pablo Sosa",
    ]);
  });
});

describe("coincideBusqueda", () => {
  const cliente = { nombreRazonSocial: "Tecno Norte S.R.L.", nroDocumento: "30712345678" };

  it.each(["tecno", "NORTE s.r", "30-71234567-8", "712345"])("encuentra con %j", (texto) => {
    expect(coincideBusqueda(cliente, texto)).toBe(true);
  });

  it.each(["sur", "999", "abc123"])("no encuentra con %j", (texto) => {
    expect(coincideBusqueda(cliente, texto)).toBe(false);
  });

  it("no busca en el documento de un cliente sin documento", () => {
    const sinDocumento = { nombreRazonSocial: "Consumidor Final", nroDocumento: null };

    expect(coincideBusqueda(sinDocumento, "30")).toBe(false);
  });
});

describe("alertaDeCredito", () => {
  it("no avisa por debajo del 90% del límite", () => {
    expect(alertaDeCredito({ saldo: 89999, limiteCredito: 100000 })).toBeNull();
  });

  it("avisa cuánto le queda al llegar al 90%", () => {
    const alerta = alertaDeCredito({ saldo: 90000, limiteCredito: 100000 });

    expect(alerta).toMatchObject({ titulo: "Cerca del límite de crédito", excedido: false });
    expect(sinEspaciosEspeciales(alerta?.texto ?? "")).toContain("hasta $ 10.000 más");
  });

  it("avisa cuánto se pasó al superar el límite", () => {
    const alerta = alertaDeCredito({ saldo: 120000, limiteCredito: 100000 });

    expect(alerta).toMatchObject({ titulo: "Superó el límite de crédito", excedido: true });
    expect(sinEspaciosEspeciales(alerta?.texto ?? "")).toContain("Debe $ 20.000 más");
  });

  it("no avisa con saldo a favor ni sin deuda", () => {
    expect(alertaDeCredito({ saldo: -5000, limiteCredito: 0 })).toBeNull();
    expect(alertaDeCredito({ saldo: 0, limiteCredito: 0 })).toBeNull();
  });
});

describe("formatearDocumento", () => {
  it.each([
    ["DNI", "28456789", "28.456.789"],
    ["DNI", "5123456", "5.123.456"],
    ["CUIT", "30712345678", "30-71234567-8"],
    ["CUIL", "27333444556", "27-33344455-6"],
    ["Pasaporte", "AB123456", "AB123456"],
    ["CUIT", "123", "123"],
  ] as const)("%s %j se muestra %j", (tipo, nro, esperado) => {
    expect(formatearDocumento(tipo, nro)).toBe(esperado);
  });
});
