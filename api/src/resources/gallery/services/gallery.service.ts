import { Injectable } from '@nestjs/common';
import type { Photo } from '../entities/photo.entity';
import { SubEventService } from '../../sub-event/services/sub-event.service';
import { PhotoRepository, type PhotoPage, type PhotoWindow } from '../repository/photo.repository';

@Injectable()
export class GalleryService {
  public constructor(
    private readonly subEventService: SubEventService,
    private readonly photoRepository: PhotoRepository,
  ) {}

  public async listPhotos(subEventId: string, window: PhotoWindow): Promise<PhotoPage> {
    await this.subEventService.findByIdOrFail(subEventId);
    return this.photoRepository.findPageBySubEvent(subEventId, window);
  }

  public listBySubEvents(subEventIds: string[]): Promise<Photo[]> {
    return this.photoRepository.findBySubEvents(subEventIds);
  }
}
