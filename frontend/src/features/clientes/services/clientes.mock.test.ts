import { describe, expect, it } from "vitest";
import { getErrorMessage, getFieldErrors } from "../../../shared/lib/http";
import type { ClienteDTO } from "../models/ClienteDTO";
import type { ClienteActualizarDTO, ClienteCrearDTO } from "../models/ClienteGuardarDTO";
import { crearClientesMockService } from "./clientes.mock";
import { clientesDeEjemplo } from "./clientes.mock-data";

const consumidorFinal = clientesDeEjemplo[0];
const juan = clientesDeEjemplo.find((cliente) => cliente.nombreRazonSocial === "Juan Pérez")!;
const maria = clientesDeEjemplo.find((cliente) => cliente.nombreRazonSocial === "María Gómez")!;

const crear = (clientes: ClienteDTO[] = structuredClone(clientesDeEjemplo)) =>
  crearClientesMockService(clientes, () => Promise.resolve());

const nuevo: ClienteCrearDTO = {
  tipoPersona: "Fisica",
  nombreRazonSocial: "Sofía Molina",
  tipoDocumento: "DNI",
  nroDocumento: "31.555.666",
  condicionIva: "Consumidor Final",
  domicilioFacturacion: null,
  telefono: null,
  correo: null,
  observacion: null,
  cuentaCorriente: null,
};

const { cuentaCorriente: _cuentaDelAlta, ...datosGuardables } = nuevo;

const edicionDe = (cliente: ClienteDTO): ClienteActualizarDTO => ({
  ...datosGuardables,
  nombreRazonSocial: cliente.nombreRazonSocial,
  nroDocumento: cliente.nroDocumento ?? "",
  limiteCredito: cliente.cuentaCorriente?.limiteCredito ?? null,
});

describe("clientesMockService", () => {
  it("busca como mucho 20 clientes, ordenados por nombre", async () => {
    const muchos = Array.from({ length: 25 }, (_, indice) => ({
      ...juan,
      id: indice + 1,
      nombreRazonSocial: `Cliente ${String(25 - indice).padStart(2, "0")}`,
      nroDocumento: `${indice}`,
    }));

    const clientes = await crear(muchos).buscar();

    expect(clientes).toHaveLength(20);
    expect(clientes[0].nombreRazonSocial).toBe("Cliente 01");
    expect(clientes[19].nombreRazonSocial).toBe("Cliente 20");
  });

  it.each(["30.111.222", "30111222", "30-111-222"])(
    "encuentra por documento al buscar «%s»",
    async (busqueda) => {
      const encontrados = await crear().buscar(busqueda);

      expect(encontrados.map((cliente) => cliente.nombreRazonSocial)).toEqual(["Juan Pérez"]);
    },
  );

  it("encuentra por parte del nombre sin importar mayúsculas ni tildes", async () => {
    const encontrados = await crear().buscar("perez");

    expect(encontrados.map((cliente) => cliente.id)).toEqual([juan.id]);
  });

  it("devuelve todos los clientes sin búsqueda", async () => {
    expect(await crear().buscar()).toHaveLength(clientesDeEjemplo.length);
  });

  it("guarda el saldo inicial en la cuenta corriente del cliente nuevo", async () => {
    const servicio = crear();

    const creado = await servicio.crear({
      ...nuevo,
      cuentaCorriente: { limiteCredito: 150000, saldoInicial: -20000 },
    });

    expect(creado).toMatchObject({
      estado: "Activo",
      nroDocumento: "31555666",
      cuentaCorriente: { limiteCredito: 150000, saldo: -20000 },
    });
    const [guardado] = await servicio.buscar("31555666");
    expect(guardado.cuentaCorriente).toEqual({ limiteCredito: 150000, saldo: -20000 });
  });

  it("rechaza el alta de un documento que ya tiene otro cliente, con el error en el campo", async () => {
    const error = await crear()
      .crear({ ...nuevo, nroDocumento: "30.111.222" })
      .catch((cause: unknown) => cause);

    expect(getFieldErrors(error)).toEqual({
      nroDocumento: "Ese documento ya es de «Juan Pérez».",
    });
  });

  it("deja a un cliente quedarse con su propio documento al editarlo", async () => {
    const editado = await crear().actualizar(juan.id, {
      ...edicionDe(juan),
      nombreRazonSocial: "Juan P. Pérez",
    });

    expect(editado.nombreRazonSocial).toBe("Juan P. Pérez");
  });

  it("actualiza el límite de crédito sin tocar el saldo", async () => {
    const editado = await crear().actualizar(maria.id, {
      ...edicionDe(maria),
      limiteCredito: 900000,
    });

    expect(editado.cuentaCorriente).toEqual({ limiteCredito: 900000, saldo: 470000 });
  });

  it.each([
    [
      "editar",
      (servicio: ReturnType<typeof crear>) =>
        servicio.actualizar(consumidorFinal.id, edicionDe(consumidorFinal)),
    ],
    [
      "dar de baja",
      (servicio: ReturnType<typeof crear>) => servicio.darDeBaja(consumidorFinal.id, "Motivo"),
    ],
    ["reactivar", (servicio: ReturnType<typeof crear>) => servicio.reactivar(consumidorFinal.id)],
  ])("rechaza %s a Consumidor Final con un 400 y su detail", async (_accion, pedir) => {
    const error = await pedir(crear()).catch((cause: unknown) => cause);

    expect(getErrorMessage(error)).toContain("Consumidor Final");
    expect(getFieldErrors(error)).toBeUndefined();
  });

  it("da de baja con el motivo y reactiva", async () => {
    const servicio = crear();

    expect(await servicio.darDeBaja(juan.id, "Se mudó")).toMatchObject({
      estado: "Inactivo",
      motivoBaja: "Se mudó",
    });
    expect(await servicio.reactivar(juan.id)).toMatchObject({ estado: "Activo", motivoBaja: null });
  });

  it("responde 404 con un detail si el cliente no existe", async () => {
    const error = await crear()
      .reactivar(999)
      .catch((cause: unknown) => cause);

    expect(getErrorMessage(error)).toBe("No existe el cliente.");
  });
});
