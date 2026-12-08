import { EstadoEnvio } from '@correosclic/database';

/**
 * Rastreo público por número de guía. Cualquiera con la guía puede consultarlo,
 * así que solo expone el avance del paquete: nada de dirección, nombres,
 * teléfonos ni descripciones de eventos (pueden traer observaciones en texto libre).
 */
export class PublicTrackingEventDto {
  estado!: EstadoEnvio;
  fecha!: Date;
}

interface PublicTrackingRecord {
  trackingInterno: string;
  estado: EstadoEnvio;
  fechaEntregaEstimada: Date | null;
  fechaEntregaReal: Date | null;
  sucursalOrigen: { nombre: string };
  sucursalDestino: { nombre: string };
  eventosTracking: { estado: EstadoEnvio; createdAt: Date }[];
}

export class PublicTrackingDto {
  trackingInterno!: string;
  estado!: EstadoEnvio;
  sucursalOrigen!: string;
  sucursalDestino!: string;
  fechaEntregaEstimada!: Date | null;
  fechaEntregaReal!: Date | null;
  historial!: PublicTrackingEventDto[];

  static fromRecord(record: PublicTrackingRecord): PublicTrackingDto {
    const dto = new PublicTrackingDto();

    dto.trackingInterno = record.trackingInterno;
    dto.estado = record.estado;
    dto.sucursalOrigen = record.sucursalOrigen.nombre;
    dto.sucursalDestino = record.sucursalDestino.nombre;
    dto.fechaEntregaEstimada = record.fechaEntregaEstimada;
    dto.fechaEntregaReal = record.fechaEntregaReal;
    dto.historial = record.eventosTracking.map((evento) => ({
      estado: evento.estado,
      fecha: evento.createdAt,
    }));

    return dto;
  }
}