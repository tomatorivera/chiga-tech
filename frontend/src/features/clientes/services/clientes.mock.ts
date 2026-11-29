import { errorDeApi } from "../../../shared/lib/http";
import { errorDeValidacion, esperarRespuesta, noEncontrado } from "../../../shared/lib/mock";
import type { ClienteDTO } from "../models/ClienteDTO";
import type { ClienteGuardarDTO } from "../models/ClienteGuardarDTO";
import { coincideBusqueda, normalizarDocumento } from "../utils/clientes.utils";
import { clientesDeEjemplo } from "./clientes.mock-data";
import type { IClientesService } from "./clientes.service";

const LIMITE_BUSQUEDA = 20;

const rechazarConsumidorFinal = (accion: string) =>
  errorDeApi(400, {
    title: "Bad Request",
    detail: `Consumidor Final es un cliente del sistema: no se puede ${accion}.`,
  });

// Imita al backend en memoria: cada instancia tiene su propia copia de los clientes.
export function crearClientesMockService(
  clientes: ClienteDTO[] = structuredClone(clientesDeEjemplo),
  esperar: () => Promise<void> = esperarRespuesta,
): IClientesService {
  const obtenerModificable = (id: number, accion: string) => {
    const cliente = clientes.find((actual) => actual.id === id);
    if (!cliente) throw noEncontrado("No existe el cliente.");
    if (cliente.esConsumidorFinal) throw rechazarConsumidorFinal(accion);
    return cliente;
  };
  const datosDe = (dto: ClienteGuardarDTO, id?: number) => {
    const nroDocumento = normalizarDocumento(dto.nroDocumento);
    const dueno = clientes.find((otro) => otro.id !== id && otro.nroDocumento === nroDocumento);
    if (dueno) {
      throw errorDeValidacion(
        "nroDocumento",
        `Ese documento ya es de «${dueno.nombreRazonSocial}».`,
      );
    }
    return { ...dto, nroDocumento, nombreRazonSocial: dto.nombreRazonSocial.trim() };
  };
  const cambiar = async (id: number, accion: string, cambio: (cliente: ClienteDTO) => void) => {
    await esperar();
    const cliente = obtenerModificable(id, accion);
    cambio(cliente);
    return structuredClone(cliente);
  };

  return {
    buscar: async (busqueda = "") => {
      await esperar();
      return structuredClone(
        clientes
          .filter((cliente) => coincideBusqueda(cliente, busqueda))
          .sort((a, b) =>
            a.nombreRazonSocial.localeCompare(b.nombreRazonSocial, "es", { sensitivity: "base" }),
          )
          .slice(0, LIMITE_BUSQUEDA),
      );
    },
    crear: async ({ cuentaCorriente, ...dto }) => {
      await esperar();
      const nuevo: ClienteDTO = {
        ...datosDe(dto),
        id: Math.max(0, ...clientes.map((cliente) => cliente.id)) + 1,
        estado: "Activo",
        motivoBaja: null,
        esConsumidorFinal: false,
        cuentaCorriente: cuentaCorriente && {
          limiteCredito: cuentaCorriente.limiteCredito,
          saldo: cuentaCorriente.saldoInicial,
        },
      };
      clientes.push(nuevo);
      return structuredClone(nuevo);
    },
    actualizar: (id, { limiteCredito, ...dto }) =>
      cambiar(id, "editar", (cliente) => {
        Object.assign(cliente, datosDe(dto, id));
        if (cliente.cuentaCorriente && limiteCredito !== null) {
          cliente.cuentaCorriente.limiteCredito = limiteCredito;
        }
      }),
    darDeBaja: (id, motivo) =>
      cambiar(id, "dar de baja", (cliente) =>
        Object.assign(cliente, { estado: "Inactivo", motivoBaja: motivo }),
      ),
    reactivar: (id) =>
      cambiar(id, "reactivar", (cliente) =>
        Object.assign(cliente, { estado: "Activo", motivoBaja: null }),
      ),
  };
}

export const clientesMockService = crearClientesMockService();
