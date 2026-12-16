import { Controller, Get, Param } from '@nestjs/common';

import { ShipmentRepository } from '../infrastructure/repositories/shipment.repository';
import { ShipmentNotFoundException } from '../domain/exceptions/shipment-not-found.exception';
import { PublicTrackingDto } from '../application/dto/public-tracking.dto';

/**
 * Rastreo público por número de guía. No lleva JwtAuthGuard a propósito: quien
 * tiene la guía puede consultarla sin cuenta. Por eso responde con
 * PublicTrackingDto, que no incluye datos personales.
 */
@Controller('logistics/tracking')
export class PublicTrackingController {
  constructor(private readonly shipmentRepository: ShipmentRepository) {}

  @Get(':trackingInterno')
  async track(
    @Param('trackingInterno') trackingInterno: string,
  ): Promise<PublicTrackingDto> {
    const codigo = trackingInterno.trim().toUpperCase();

    // Mismo límite que ConfirmReceptionDto; un código imposible responde igual que uno inexistente
    if (codigo.length === 0 || codigo.length > 50) {
      throw new ShipmentNotFoundException();
    }

    const envio = await this.shipmentRepository.findPublicTracking(codigo);

    if (!envio) {
      throw new ShipmentNotFoundException();
    }

    return PublicTrackingDto.fromRecord(envio);
  }
}