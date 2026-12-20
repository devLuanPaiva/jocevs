import { Injectable } from '@nestjs/common';
import type { CategoryResponseDto } from '../../category/dto/category-response.dto';
import { toCategoryResponse } from '../../category/mappers/category-response.mapper';
import type { PhotoResponseDto } from '../../gallery/dto/photo-response.dto';
import { toPhotoResponse } from '../../gallery/mappers/photo-response.mapper';
import { GalleryService } from '../../gallery/services/gallery.service';
import type { SubEventResponseDto } from '../../sub-event/dto/sub-event-response.dto';
import { toSubEventResponse } from '../../sub-event/mappers/sub-event-response.mapper';
import { EditionScopeLoader, idsOf } from './edition-scope.loader';

@Injectable()
export class EventBackupLoader {
  public constructor(
    private readonly scope: EditionScopeLoader,
    private readonly galleryService: GalleryService,
  ) {}

  public async loadSubEvents(editionId: string): Promise<SubEventResponseDto[]> {
    return (await this.scope.subEvents(editionId)).map(toSubEventResponse);
  }

  public async loadCategories(editionId: string): Promise<CategoryResponseDto[]> {
    return (await this.scope.categories(editionId)).map(toCategoryResponse);
  }

  public async loadPhotos(editionId: string): Promise<PhotoResponseDto[]> {
    const subEventIds = idsOf(await this.scope.subEvents(editionId));
    if (subEventIds.length === 0) {
      return [];
    }
    return (await this.galleryService.listBySubEvents(subEventIds)).map(toPhotoResponse);
  }
}
