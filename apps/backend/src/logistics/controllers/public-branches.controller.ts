import { Controller, Get } from '@nestjs/common';

import { BranchRepository } from '../infrastructure/repositories/branch.repository';

/**
 * NUEVO: lista publica de sucursales para el mapa de la app.
 * No lleva JwtAuthGuard a proposito: es informacion para el publico
 * (nombre, telefono, direccion y coordenadas). No incluye empleados,
 * vehiculos ni envios.
 */
@Controller('logistics/branches')
export class PublicBranchesController {
  constructor(private readonly branchRepository: BranchRepository) {}

  // NUEVO: GET /api/logistics/branches
  @Get()
  findAll() {
    return this.branchRepository.findPublicBranches();
  }
}
