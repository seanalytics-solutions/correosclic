// NUEVO: favoritos de la app movil
import { Module } from '@nestjs/common';

import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';

import { FavoritesController } from './controllers/favorites.controller';
import { FavoritesService } from './application/services/favorites.service';
import { FavoritesRepository } from './infrastructure/repositories/favorites.repository';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [FavoritesController],
  providers: [FavoritesService, FavoritesRepository],
})
export class FavoritesModule {}
