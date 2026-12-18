// NUEVO
import { BadRequestException } from '@nestjs/common';

export class InvalidPhotoUrlException extends BadRequestException {
  constructor() {
    super('La foto debe subirse primero con POST /api/storage/uploads.');
  }
}
