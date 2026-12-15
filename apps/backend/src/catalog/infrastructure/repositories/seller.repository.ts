import { Injectable } from '@nestjs/common';

import { PrismaService } from '../../../prisma/prisma.service';

@Injectable()
export class SellerRepository {

  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async findStoreByUserId(
    userId: string,
  ) {
    return this.prisma.tienda.findFirst({
      where: {
        vendedor: {
          usuarioId: userId,
        },
      },
    });
  }

  // NUEVO: tiendas activas con productos publicados, de la que tiene mas a la que tiene menos
  async findFeaturedStores(take: number) {
    const productoVisible = { publicado: true, activo: true };

    const tiendas = await this.prisma.tienda.findMany({
      where: {
        activa: true,
        productos: { some: productoVisible },
      },
      select: {
        id: true,
        codigoPublico: true,
        nombre: true,
        descripcion: true,
        logoUrl: true,
        _count: { select: { productos: { where: productoVisible } } },
      },
      orderBy: { productos: { _count: 'desc' } },
      take,
    });

    return tiendas.map(({ _count, ...tienda }) => ({
      ...tienda,
      totalProductos: _count.productos,
    }));
  }

}