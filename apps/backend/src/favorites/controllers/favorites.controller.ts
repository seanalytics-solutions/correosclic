// NUEVO: GET/POST /api/favorites y DELETE /api/favorites/:productoId (requieren login)
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';

import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';
import { AuthenticatedUserDto } from '../../auth/dto/authenticated-user.dto';

import { FavoritesService } from '../application/services/favorites.service';
import { AddFavoriteDto } from '../application/dto/add-favorite.dto';

@Controller('favorites')
@UseGuards(JwtAuthGuard)
export class FavoritesController {
  constructor(private readonly favoritesService: FavoritesService) {}

  /** Favoritos del cliente, con el mismo formato de tarjeta que GET /catalog/products. */
  @Get()
  list(@CurrentUser() user: AuthenticatedUserDto) {
    return this.favoritesService.list(user.id);
  }

  /** Agrega un producto. Si ya estaba, no falla. */
  @Post()
  add(
    @CurrentUser() user: AuthenticatedUserDto,
    @Body() dto: AddFavoriteDto,
  ) {
    return this.favoritesService.add(user.id, dto.productoId);
  }

  /** Quita un producto. Si no estaba, no falla. */
  @Delete(':productoId')
  @HttpCode(200)
  remove(
    @CurrentUser() user: AuthenticatedUserDto,
    @Param('productoId', ParseUUIDPipe) productoId: string,
  ) {
    return this.favoritesService.remove(user.id, productoId);
  }
}
