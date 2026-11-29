import { describe, expect, it } from "vitest";
import { clientesDeEjemplo } from "../services/clientes.mock-data";
import type { FormularioCliente } from "../types/clientes.types";
import { formularioClienteVacio, formularioDe, validarFormularioCliente } from "./formulario.utils";

const sinContacto = { domicilioFacturacion: null, telefono: null, correo: null, observacion: null };

const valido: FormularioCliente = {
  ...formularioClienteVacio,
  nombre: "  Sofía Molina ",
  nroDocumento: "31.555.666",
};

describe("validarFormularioCliente", () => {
  it("arma el DTO con el nombre recortado y el documento normalizado", () => {
    const { errores, datos } = validarFormularioCliente(valido, sinContacto);

    expect(errores).toEqual({});
    expect(datos).toMatchObject({
      guardar: {
        nombreRazonSocial: "Sofía Molina",
        tipoDocumento: "DNI",
        nroDocumento: "31555666",
      },
      limiteCredito: null,
      saldoInicial: 0,
    });
  });

  it("pide el nombre según el tipo de persona", () => {
    expect(validarFormularioCliente({ ...valido, nombre: " " }, sinContacto).errores.nombre).toBe(
      "Escribí el nombre y el apellido.",
    );
    expect(
      validarFormularioCliente({ ...valido, nombre: "", tipoPersona: "Juridica" }, sinContacto)
        .errores.nombre,
    ).toBe("Escribí la razón social.");
  });

  it("limita el nombre a 180 caracteres", () => {
    const { errores } = validarFormularioCliente(
      { ...valido, nombre: "a".repeat(181) },
      sinContacto,
    );

    expect(errores.nombre).toBe("Usá hasta 180 caracteres.");
  });

  it("no deja que una persona jurídica use DNI", () => {
    const { errores, datos } = validarFormularioCliente(
      { ...valido, tipoPersona: "Juridica", tipoDocumento: "DNI" },
      sinContacto,
    );

    expect(errores.nroDocumento).toBe("Una persona jurídica se identifica con CUIT.");
    expect(datos).toBeNull();
  });

  it("valida el documento según el tipo", () => {
    const { errores } = validarFormularioCliente(
      { ...valido, tipoDocumento: "CUIT", nroDocumento: "123" },
      sinContacto,
    );

    expect(errores.nroDocumento).toBe("El CUIT tiene 11 números.");
  });

  it.each([
    [
      "correo",
      { correo: "sin-arroba" },
      "Escribí un correo válido, por ejemplo nombre@dominio.com.",
    ],
    [
      "domicilioFacturacion",
      { domicilioFacturacion: "a".repeat(251) },
      "Usá hasta 250 caracteres.",
    ],
    ["observacion", { observacion: "a".repeat(501) }, "Usá hasta 500 caracteres."],
  ] as const)("rechaza %s inválido", (campo, contacto, mensaje) => {
    expect(validarFormularioCliente(valido, { ...sinContacto, ...contacto }).errores[campo]).toBe(
      mensaje,
    );
  });

  it("deja el contacto vacío como null", () => {
    const { datos } = validarFormularioCliente(valido, { ...sinContacto, correo: "  " });

    expect(datos?.guardar.correo).toBeNull();
  });

  it("exige el límite si se abre la cuenta corriente", () => {
    const { errores } = validarFormularioCliente({ ...valido, cuentaCorriente: true }, sinContacto);

    expect(errores.limiteCredito).toBe("Escribí el límite en números, por ejemplo 500.000.");
  });

  it("acepta un límite de cero", () => {
    const { datos } = validarFormularioCliente(
      { ...valido, cuentaCorriente: true, limiteCredito: "0" },
      sinContacto,
    );

    expect(datos?.limiteCredito).toBe(0);
  });

  it.each([
    ["debe", "230.000", 230000],
    ["favor", "20.000", -20000],
  ] as const)(
    "envía el saldo inicial %j con su signo",
    (tipoSaldoInicial, saldoInicial, esperado) => {
      const { datos } = validarFormularioCliente(
        {
          ...valido,
          cuentaCorriente: true,
          limiteCredito: "1.500.000",
          tipoSaldoInicial,
          saldoInicial,
        },
        sinContacto,
      );

      expect(datos).toMatchObject({ limiteCredito: 1500000, saldoInicial: esperado });
    },
  );

  it.each(["", "0", "abc"])("exige un saldo inicial mayor que cero, no %j", (saldoInicial) => {
    const { errores } = validarFormularioCliente(
      {
        ...valido,
        cuentaCorriente: true,
        limiteCredito: "1000",
        tipoSaldoInicial: "debe",
        saldoInicial,
      },
      sinContacto,
    );

    expect(errores.saldoInicial).toBe("Escribí el importe en números, mayor que cero.");
  });

  it("ignora el saldo escrito si no hay cuenta corriente", () => {
    const { datos } = validarFormularioCliente(
      { ...valido, tipoSaldoInicial: "debe", saldoInicial: "x" },
      sinContacto,
    );

    expect(datos).toMatchObject({ limiteCredito: null, saldoInicial: 0 });
  });

  it("no toca el pasaporte más que para recortarlo", () => {
    const { datos } = validarFormularioCliente(
      { ...valido, tipoDocumento: "Pasaporte", nroDocumento: " AB-123 " },
      sinContacto,
    );

    expect(datos?.guardar.nroDocumento).toBe("AB-123");
  });
});

describe("formularioDe", () => {
  it("carga el límite con el formato local y marca la cuenta corriente", () => {
    const maria = clientesDeEjemplo.find((cliente) => cliente.nombreRazonSocial === "María Gómez")!;

    expect(formularioDe(maria)).toMatchObject({
      nombre: "María Gómez",
      tipoDocumento: "CUIL",
      cuentaCorriente: true,
      limiteCredito: "500.000",
      tipoSaldoInicial: "ninguno",
    });
  });

  it("deja sin cuenta corriente a quien no la tiene", () => {
    const juan = clientesDeEjemplo.find((cliente) => cliente.nombreRazonSocial === "Juan Pérez")!;

    expect(formularioDe(juan)).toMatchObject({ cuentaCorriente: false, limiteCredito: "" });
  });
});
