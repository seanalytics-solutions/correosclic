// NUEVO
import { IsUUID } from 'class-validator';

export class AddFavoriteDto {
  @IsUUID()
  productoId: string;
}
