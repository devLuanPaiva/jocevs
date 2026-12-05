import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { apiError } from '../../../common/errors/api-error';
import { MediaUploadService } from '../../../storage/services/media-upload.service';
import type { Photo } from '../entities/photo.entity';
import { PhotoRepository } from '../repository/photo.repository';
import { assignSortOrders, isPermutationOf } from '../rules/photo-order.rule';

@Injectable()
export class PhotoManagementService {
  public constructor(
    private readonly photoRepository: PhotoRepository,
    private readonly mediaUploadService: MediaUploadService,
  ) {}

  public async remove(id: string): Promise<void> {
    const photo = await this.findByIdOrFail(id);
    await this.photoRepository.remove(photo.id);
    await this.mediaUploadService.discard(photo.storageKey);
  }

  public async reorder(photoIds: string[]): Promise<Photo[]> {
    const [firstId = ''] = photoIds;
    const { subEventId } = await this.findByIdOrFail(firstId);
    const window = { offset: 0, limit: photoIds.length };
    const { photos: leadingPhotos } = await this.photoRepository.findPageBySubEvent(
      subEventId,
      window,
    );
    this.assertLeadingPhotos(photoIds, leadingPhotos);
    await this.photoRepository.reorder(
      assignSortOrders(
        photoIds,
        leadingPhotos.map((photo) => photo.sortOrder),
      ),
    );
    return (await this.photoRepository.findPageBySubEvent(subEventId, window)).photos;
  }

  private assertLeadingPhotos(photoIds: string[], leadingPhotos: Photo[]): void {
    if (
      !isPermutationOf(
        photoIds,
        leadingPhotos.map((photo) => photo.id),
      )
    ) {
      throw new BadRequestException(
        apiError(
          'PHOTO_ORDER_INVALID',
          'A lista deve conter as primeiras fotos da galeria do sub-evento, em sequência e sem repetir nenhuma.',
          'photoIds',
        ),
      );
    }
  }

  private async findByIdOrFail(id: string): Promise<Photo> {
    const photo = await this.photoRepository.findById(id);
    if (!photo) {
      throw new NotFoundException(apiError('PHOTO_NOT_FOUND', 'Foto não encontrada.', 'id'));
    }
    return photo;
  }
}
