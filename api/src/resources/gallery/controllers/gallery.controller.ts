import { Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ParseIdPipe } from '../../../common/pipes/parse-id.pipe';
import { ImageUploadEndpoint } from '../../../storage/upload/upload-decorators';
import { Public, RequirePermission } from '../../auth/decorators/decorators';
import { Permission } from '../../role/enums/permission.enum';
import { UploadedPhoto } from '../decorators/uploaded-photo.decorator';
import { DEFAULT_PAGE_LIMIT } from '../../../interceptors/pagination';
import { ListPhotosQueryDto } from '../dto/list-photos-query.dto';
import type { PhotoPageDto } from '../dto/photo-page.dto';
import type { PhotoResponseDto } from '../dto/photo-response.dto';
import { toPhotoResponse } from '../mappers/photo-response.mapper';
import { GalleryService } from '../services/gallery.service';
import type { PhotoUpload } from '../services/photo-store.service';
import { PhotoUploadService } from '../services/photo-upload.service';

const GALLERY_UPLOADS_PER_MINUTE = 300;

@Controller('sub-events/:subEventId/photos')
export class GalleryController {
  public constructor(
    private readonly galleryService: GalleryService,
    private readonly photoUploadService: PhotoUploadService,
  ) {}

  @Public()
  @Get()
  public async list(
    @Param('subEventId', ParseIdPipe) subEventId: string,
    @Query() query: ListPhotosQueryDto,
  ): Promise<PhotoPageDto> {
    const page = await this.galleryService.listPhotos(subEventId, {
      offset: query.offset ?? 0,
      limit: query.limit ?? DEFAULT_PAGE_LIMIT,
    });
    return { results: page.photos.map(toPhotoResponse), count: page.total };
  }

  @Post()
  @RequirePermission(Permission.PHOTO_UPLOAD)
  @ImageUploadEndpoint(GALLERY_UPLOADS_PER_MINUTE)
  public async upload(
    @Param('subEventId', ParseIdPipe) subEventId: string,
    @UploadedPhoto() upload: PhotoUpload,
  ): Promise<PhotoResponseDto> {
    return toPhotoResponse(await this.photoUploadService.addToSubEvent(subEventId, upload));
  }
}
