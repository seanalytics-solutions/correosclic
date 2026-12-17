// NUEVO
import { Injectable } from '@nestjs/common';

import { UserRepository } from '../../../auth/infrastructure/repositories/user.repository';
import { FavoritesRepository } from '../../infrastructure/repositories/favorites.repository';
import { CustomerNotFoundException } from '../../../addresses/domain/exceptions/customer-not-found.exception';
import { ProductNotFoundException } from '../../../catalog/domain/exceptions/product-not-found.exception';

@Injectable()
export class FavoritesService {
  constructor(
    private readonly repository: FavoritesRepository,
    private readonly userRepository: UserRepository,
  ) {}

  async list(userId: string) {
    const client = await this.getClientByUserId(userId);
    const favoritos = await this.repository.findByClient(client.id);

    // Mismo calculo que ProductService.findPublic: precio minimo de las variantes con stock
    return favoritos.map(({ producto }) => {
      const precios = producto.variantes
        .filter((variante) => (variante.inventario?.stockDisponible ?? 0) > 0)
        .map((variante) => Number(variante.precio));

      return {
        id: producto.id,
        codigoPublico: producto.codigoPublico,
        nombre: producto.nombre,
        categoria: producto.categoria,
        tienda: producto.tienda,
        imagenPrincipalUrl: producto.imagenes[0]?.url ?? null,
        precioDesde: precios.length > 0 ? Math.min(...precios) : null,
        disponible: precios.length > 0,
      };
    });
  }

  async add(userId: string, productoId: string) {
    const client = await this.getClientByUserId(userId);

    if (!(await this.repository.isVisibleProduct(productoId))) {
      throw new ProductNotFoundException();
    }

    await this.repository.add(client.id, productoId);
    return { productoId, favorito: true };
  }

  async remove(userId: string, productoId: string) {
    const client = await this.getClientByUserId(userId);
    await this.repository.remove(client.id, productoId);
    return { productoId, favorito: false };
  }

  private async getClientByUserId(userId: string) {
    const client = await this.userRepository.findClientByUserId(userId);
    if (!client) {
      throw new CustomerNotFoundException();
    }
    return client;
  }
}
