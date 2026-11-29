import { beforeEach, describe, expect, it, vi } from "vitest";
import { errorDeApi } from "../../../shared/lib/http";
import { clientesDeEjemplo } from "../services/clientes.mock-data";
import { clientesService } from "../services/clientes.service";
import { agregarClienteAction, editarClienteAction } from "./guardar-cliente.action";

const [consumidorFinal, , , juan, maria] = clientesDeEjemplo;

const formulario = (campos: Record<string, string>) => {
  const formData = new FormData();
  for (const [campo, valor] of Object.entries(campos)) formData.set(campo, valor);
  return formData;
};

const altaValida = {
  tipoPersona: "Fisica",
  nombre: "  Sofía Molina ",
  tipoDocumento: "DNI",
  nroDocumento: "31.555.666",
  condicionIva: "Consumidor Final",
};

const agregar = (campos: Record<string, string> = {}) =>
  agregarClienteAction({ status: "idle" }, formulario({ ...altaValida, ...campos }));

describe("agregarClienteAction", () => {
  const crear = vi.spyOn(clientesService, "crear");

  beforeEach(() => {
    crear.mockReset();
    crear.mockImplementation((dto) =>
      Promise.resolve({ ...juan, nombreRazonSocial: dto.nombreRazonSocial }),
    );
  });

  it("crea sin cuenta corriente con el nombre recortado y el documento normalizado", async () => {
    const resultado = await agregar();

    expect(crear).toHaveBeenCalledWith(
      expect.objectContaining({
        nombreRazonSocial: "Sofía Molina",
        tipoDocumento: "DNI",
        nroDocumento: "31555666",
        cuentaCorriente: null,
      }),
    );
    expect(resultado).toMatchObject({
      status: "ok",
      cliente: { nombreRazonSocial: "Sofía Molina" },
    });
  });

  it("rechaza sin llamar al servicio un nombre vacío y un DNI corto", async () => {
    expect(await agregar({ nombre: " ", nroDocumento: "123" })).toEqual({
      status: "error",
      fieldErrors: {
        nombre: "Escribí el nombre y el apellido.",
        nroDocumento: "El DNI tiene 7 u 8 números.",
      },
    });
    expect(crear).not.toHaveBeenCalled();
  });

  it("rechaza una persona jurídica con DNI", async () => {
    const resultado = await agregar({ tipoPersona: "Juridica", tipoDocumento: "DNI" });

    expect(resultado).toMatchObject({
      status: "error",
      fieldErrors: { nroDocumento: "Una persona jurídica se identifica con CUIT." },
    });
    expect(crear).not.toHaveBeenCalled();
  });

  it("exige el límite si se abre la cuenta corriente", async () => {
    const resultado = await agregar({ cuentaCorriente: "on", limiteCredito: "" });

    expect(resultado).toMatchObject({
      status: "error",
      fieldErrors: { limiteCredito: "Escribí el límite en números, por ejemplo 500.000." },
    });
    expect(crear).not.toHaveBeenCalled();
  });

  it.each([
    ["debe", "230.000", 230000],
    ["favor", "20.000", -20000],
    ["ninguno", "", 0],
  ])("envía el saldo inicial %j con su signo", async (tipoSaldoInicial, saldoInicial, esperado) => {
    await agregar({
      cuentaCorriente: "on",
      limiteCredito: "1.500.000",
      tipoSaldoInicial,
      saldoInicial,
    });

    expect(crear).toHaveBeenCalledWith(
      expect.objectContaining({
        cuentaCorriente: { limiteCredito: 1500000, saldoInicial: esperado },
      }),
    );
  });

  it("exige un importe mayor que cero si hay saldo inicial", async () => {
    const resultado = await agregar({
      cuentaCorriente: "on",
      limiteCredito: "1000",
      tipoSaldoInicial: "debe",
      saldoInicial: "0",
    });

    expect(resultado).toMatchObject({
      status: "error",
      fieldErrors: { saldoInicial: "Escribí el importe en números, mayor que cero." },
    });
  });

  it("lleva a cada campo los errores del servidor", async () => {
    crear.mockRejectedValue(
      errorDeApi(400, {
        errors: {
          nroDocumento: ["Ese documento ya es de «Juan Pérez»."],
          "cuentaCorriente.limiteCredito": ["El límite no puede ser negativo."],
        },
      }),
    );

    expect(await agregar({ cuentaCorriente: "on", limiteCredito: "10" })).toEqual({
      status: "error",
      fieldErrors: {
        nroDocumento: "Ese documento ya es de «Juan Pérez».",
        limiteCredito: "El límite no puede ser negativo.",
      },
    });
  });

  it("devuelve el detail si el error no corresponde a ningún campo", async () => {
    crear.mockRejectedValue(errorDeApi(409, { detail: "Otro cliente tomó ese código." }));

    expect(await agregar()).toEqual({ status: "error", message: "Otro cliente tomó ese código." });
  });
});

describe("editarClienteAction", () => {
  const actualizar = vi.spyOn(clientesService, "actualizar");
  const editar = (cliente: typeof maria, campos: Record<string, string>) =>
    editarClienteAction(cliente, { status: "idle" }, formulario(campos));

  beforeEach(() => {
    actualizar.mockReset();
    actualizar.mockResolvedValue(maria);
  });

  it("guarda el límite y conserva el tipo de persona y el contacto del cliente", async () => {
    const resultado = await editar(maria, {
      nombre: "María G. Gómez",
      tipoDocumento: "CUIL",
      nroDocumento: "27-33344455-6",
      condicionIva: "Responsable Monotributo",
      limiteCredito: "900.000",
    });

    expect(actualizar).toHaveBeenCalledWith(
      maria.id,
      expect.objectContaining({
        tipoPersona: "Fisica",
        nombreRazonSocial: "María G. Gómez",
        nroDocumento: "27333444556",
        limiteCredito: 900000,
        correo: null,
      }),
    );
    expect(resultado).toMatchObject({ status: "ok", cliente: { id: maria.id } });
  });

  it("no manda límite si el cliente no tiene cuenta corriente", async () => {
    await editar(juan, { nombre: "Juan P. Pérez", limiteCredito: "123" });

    expect(actualizar).toHaveBeenCalledWith(
      juan.id,
      expect.objectContaining({ limiteCredito: null }),
    );
  });

  it("rechaza sin llamar al servicio un límite vacío", async () => {
    const resultado = await editar(maria, { limiteCredito: " " });

    expect(resultado).toMatchObject({
      status: "error",
      fieldErrors: { limiteCredito: "Escribí el límite en números, por ejemplo 500.000." },
    });
    expect(actualizar).not.toHaveBeenCalled();
  });

  it("no edita a Consumidor Final", async () => {
    const resultado = await editar(consumidorFinal, { nombre: "Otro" });

    expect(resultado).toMatchObject({
      status: "error",
      message: expect.stringContaining("no se edita"),
    });
    expect(actualizar).not.toHaveBeenCalled();
  });

  it("lleva al campo el documento repetido que informa el servidor", async () => {
    actualizar.mockRejectedValue(
      errorDeApi(400, { errors: { nroDocumento: ["Ese documento ya es de «Juan Pérez»."] } }),
    );

    expect(await editar(maria, { nroDocumento: "30111222", tipoDocumento: "DNI" })).toEqual({
      status: "error",
      fieldErrors: { nroDocumento: "Ese documento ya es de «Juan Pérez»." },
    });
  });
});
