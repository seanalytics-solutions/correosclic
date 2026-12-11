// NUEVO: las cuentas de empleados (recepcionistas, repartidores) las da de baja la empresa
import { ForbiddenException } from '@nestjs/common';

export class EmployeeAccountDeletionException extends ForbiddenException {
  constructor() {
    super('Las cuentas de empleados se dan de baja con el administrador.');
  }
}
