import { Controller, Get, Query } from '@nestjs/common';
import { SellerRepository } from '../infrastructure/repositories/seller.repository';

// NUEVO: rutas publicas de tiendas (no requieren login, igual que el catalogo)
@Controller('catalog/stores')
export class PublicStoreController {
  constructor(private readonly sellerRepository: SellerRepository) {}

  // NUEVO: GET /api/catalog/stores/featured?limit=5
  @Get('featured')
  findFeatured(@Query('limit') limit?: string) {
    const parsedLimit = Math.min(20, Math.max(1, Math.trunc(Number(limit)) || 5));

    return this.sellerRepository.findFeaturedStores(parsedLimit);
  }
}
