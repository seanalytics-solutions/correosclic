// NUEVO
import { ConflictException } from '@nestjs/common';

export class AccountHasPendingOrdersException extends ConflictException {
  constructor() {
    super(
      'No puedes eliminar tu cuenta mientras tengas pedidos en camino. Espera a que se entreguen o se cancelen.',
    );
  }
}
