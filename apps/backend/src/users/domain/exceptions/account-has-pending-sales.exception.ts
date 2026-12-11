// NUEVO: como eBay o Mercado Libre, no se cierra la cuenta con ventas o dinero pendiente
import { ConflictException } from '@nestjs/common';

export class AccountHasPendingSalesException extends ConflictException {
  constructor() {
    super(
      'No puedes eliminar tu cuenta mientras tengas ventas en proceso o pagos pendientes de liquidar.',
    );
  }
}
