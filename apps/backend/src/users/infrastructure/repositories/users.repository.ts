// NUEVO: consultas de Prisma para el perfil del usuario (módulo users)
import { Injectable } from '@nestjs/common';

import {
  EstadoLiquidacion,
  EstadoPedido,
  EstadoPedidoVendedor,
} from '@correosclic/database'; // NUEVO

import { PrismaService } from '../../../prisma/prisma.service';

/** Campos públicos del perfil. Nunca incluye passwordHash ni los datos del reset. */
const PROFILE_SELECT = {
  id: true,
  email: true,
  nombre: true,
  apellidoPaterno: true,
  apellidoMaterno: true,
  telefono: true,
  emailVerificado: true,
  createdAt: true,
} as const;

export type UserProfileRecord = Awaited<
  ReturnType<UsersRepository['findProfileById']>
>;

@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  /** Perfil de un usuario activo. null si no existe o fue dado de baja. */
  async findProfileById(userId: string) {
    return this.prisma.usuario.findFirst({
      where: { id: userId, activo: true, deletedAt: null },
      select: PROFILE_SELECT,
    });
  }

  /** Edita nombre, apellidos y teléfono. Los campos undefined no se tocan. */
  async updateProfile(
    userId: string,
    data: {
      nombre?: string;
      apellidoPaterno?: string;
      apellidoMaterno?: string | null;
      telefono?: string | null;
    },
  ) {
    return this.prisma.usuario.update({
      where: { id: userId },
      data,
      select: PROFILE_SELECT,
    });
  }

  /** Solo el hash, para comprobar la contraseña actual. */
  async findPasswordHashById(userId: string) {
    return this.prisma.usuario.findFirst({
      where: { id: userId, activo: true, deletedAt: null },
      select: { id: true, passwordHash: true },
    });
  }

  async updatePasswordHash(userId: string, passwordHash: string): Promise<void> {
    await this.prisma.usuario.update({
      where: { id: userId },
      data: { passwordHash },
    });
  }

  // ─── NUEVO: eliminar cuenta ─────────────────────────────────────────────────

  /** true si el usuario es empleado activo (recepcionista, repartidor...). */
  async isActiveEmployee(userId: string): Promise<boolean> {
    const empleado = await this.prisma.empleado.findUnique({
      where: { usuarioId: userId },
      select: { activo: true },
    });
    return empleado?.activo === true;
  }

  /** Pedidos del cliente que ya se pagaron y todavía no se entregan. */
  async countClientOrdersInProgress(userId: string): Promise<number> {
    return this.prisma.pedido.count({
      where: {
        cliente: { usuarioId: userId },
        estado: {
          in: [EstadoPedido.PAGADO, EstadoPedido.PREPARANDO, EstadoPedido.ENVIADO],
        },
      },
    });
  }

  /** Ventas en proceso y liquidaciones pendientes del vendedor (0 si no es vendedor). */
  async countVendorPendingWork(userId: string): Promise<number> {
    const vendedor = await this.prisma.vendedor.findUnique({
      where: { usuarioId: userId },
      select: { id: true },
    });

    if (!vendedor) {
      return 0;
    }

    const [ventas, liquidaciones] = await Promise.all([
      this.prisma.pedidoVendedor.count({
        where: {
          vendedorId: vendedor.id,
          estado: {
            in: [
              EstadoPedidoVendedor.PAGADO,
              EstadoPedidoVendedor.PREPARANDO,
              EstadoPedidoVendedor.ENVIADO,
            ],
          },
        },
      }),
      this.prisma.liquidacionVendedor.count({
        where: { vendedorId: vendedor.id, estado: EstadoLiquidacion.PENDIENTE },
      }),
    ]);

    return ventas + liquidaciones;
  }

  /**
   * Borrado lógico de la cuenta, todo o nada. No se borra ningún registro:
   * pedidos, pagos y liquidaciones se conservan por temas fiscales.
   * - Usuario: inactivo, con deletedAt y el correo anonimizado (sigue siendo
   *   único y la persona puede volver a registrarse con su correo).
   * - Cliente, vendedor y tienda: inactivos. Productos: despublicados.
   * - Sesiones: revocadas.
   */
  async deactivateAccount(userId: string): Promise<void> {
    const ahora = new Date();

    await this.prisma.$transaction(async (tx) => {
      await tx.usuario.update({
        where: { id: userId },
        data: {
          activo: false,
          deletedAt: ahora,
          email: `eliminado-${userId}@correosclic.invalid`,
          resetPasswordTokenHash: null,
          resetPasswordExpiresAt: null,
        },
      });

      await tx.cliente.updateMany({
        where: { usuarioId: userId },
        data: { activo: false },
      });

      const vendedor = await tx.vendedor.findUnique({
        where: { usuarioId: userId },
        select: { id: true, tienda: { select: { id: true } } },
      });

      if (vendedor) {
        await tx.vendedor.update({
          where: { id: vendedor.id },
          data: { activo: false },
        });

        if (vendedor.tienda) {
          await tx.tienda.update({
            where: { id: vendedor.tienda.id },
            data: { activa: false },
          });
          await tx.producto.updateMany({
            where: { tiendaId: vendedor.tienda.id },
            data: { publicado: false },
          });
        }
      }

      await tx.sesion.updateMany({
        where: { usuarioId: userId, revocadaAt: null },
        data: { revocadaAt: ahora },
      });
    });
  }
}
