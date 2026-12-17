// NUEVO
import { Injectable } from '@nestjs/common';

import { PrismaService } from '../../../prisma/prisma.service';

// Mismas reglas que el catalogo publico: solo productos que un cliente puede ver
const PRODUCTO_VISIBLE = {
  publicado: true,
  activo: true,
  tienda: { activa: true },
};

@Injectable()
export class FavoritesRepository {
  constructor(private readonly prisma: PrismaService) {}

  /** Favoritos del cliente (los mas recientes primero) con los datos de la tarjeta del producto. */
  async findByClient(clienteId: string) {
    return this.prisma.favorito.findMany({
      where: { clienteId, producto: PRODUCTO_VISIBLE },
      orderBy: { createdAt: 'desc' },
      select: {
        producto: {
          select: {
            id: true,
            codigoPublico: true,
            nombre: true,
            tienda: { select: { id: true, nombre: true } },
            categoria: { select: { id: true, nombre: true } },
            imagenes: {
              where: { esPrincipal: true },
              take: 1,
              select: { url: true },
            },
            variantes: {
              where: { activa: true },
              select: {
                precio: true,
                inventario: { select: { stockDisponible: true } },
              },
            },
          },
        },
      },
    });
  }

  async isVisibleProduct(productoId: string): Promise<boolean> {
    const total = await this.prisma.producto.count({
      where: { id: productoId, ...PRODUCTO_VISIBLE },
    });
    return total > 0;
  }

  /** upsert: si ya existe no crea otro ni falla. */
  async add(clienteId: string, productoId: string) {
    await this.prisma.favorito.upsert({
      where: { clienteId_productoId: { clienteId, productoId } },
      create: { clienteId, productoId },
      update: {},
    });
  }

  /** deleteMany: si no existe no falla. */
  async remove(clienteId: string, productoId: string) {
    await this.prisma.favorito.deleteMany({ where: { clienteId, productoId } });
  }
}
