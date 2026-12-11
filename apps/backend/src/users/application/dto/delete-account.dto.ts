// NUEVO: confirmación para eliminar la cuenta propia
import { IsNotEmpty, IsString } from 'class-validator';

export class DeleteAccountDto {
  @IsString()
  @IsNotEmpty({ message: 'Escribe tu contraseña para confirmar.' })
  password!: string;
}
