import type { MediaUploadService } from '../../../storage/services/media-upload.service';
import type { Photo } from '../entities/photo.entity';
import type { PhotoRepository } from '../repository/photo.repository';
import { PhotoManagementService } from './photo-management.service';

const SUB_EVENT_ID = '00000000-0000-4000-8000-0000000000a1';
const STORAGE_KEY = 'sub-events/s/photo-aaaaaaaaaaaaaaaaaaaaaaaa';

function photo(id: string, sortOrder = 0): Photo {
  return { id, subEventId: SUB_EVENT_ID, storageKey: STORAGE_KEY, sortOrder } as Photo;
}

function createFixture(galleryPhotoIds: string[] = ['p1', 'p2', 'p3']): {
  service: PhotoManagementService;
  repository: {
    findById: jest.Mock;
    findPageBySubEvent: jest.Mock;
    remove: jest.Mock;
    reorder: jest.Mock;
  };
  media: { discard: jest.Mock };
} {
  const galleryPhotos = galleryPhotoIds.map((id, index) => photo(id, index));
  const repository = {
    findById: jest.fn((id: string) =>
      Promise.resolve(galleryPhotos.find((item) => item.id === id) ?? null),
    ),
    findPageBySubEvent: jest.fn((_subEventId: string, window: { offset: number; limit: number }) =>
      Promise.resolve({
        photos: galleryPhotos.slice(window.offset, window.offset + window.limit),
        total: galleryPhotos.length,
      }),
    ),
    remove: jest.fn().mockResolvedValue(undefined),
    reorder: jest.fn().mockResolvedValue(undefined),
  };
  const media = { discard: jest.fn().mockResolvedValue(undefined) };
  const service = new PhotoManagementService(
    repository as unknown as PhotoRepository,
    media as unknown as MediaUploadService,
  );
  return { service, repository, media };
}

describe('PhotoManagementService.remove', () => {
  it('deletes the photo record and its files', async () => {
    const { service, repository, media } = createFixture();

    await service.remove('p2');

    expect(repository.remove).toHaveBeenCalledWith('p2');
    expect(media.discard).toHaveBeenCalledWith(STORAGE_KEY);
  });

  it('answers not found for a photo that does not exist', async () => {
    const { service, media } = createFixture();

    await expect(service.remove('missing')).rejects.toMatchObject({
      response: { code: 'PHOTO_NOT_FOUND' },
    });
    expect(media.discard).not.toHaveBeenCalled();
  });
});

describe('PhotoManagementService.reorder', () => {
  it('saves the new order of a gallery that was loaded whole', async () => {
    const { service, repository } = createFixture();

    await service.reorder(['p3', 'p1', 'p2']);

    expect(repository.reorder).toHaveBeenCalledWith([
      { id: 'p3', sortOrder: 0 },
      { id: 'p1', sortOrder: 1 },
      { id: 'p2', sortOrder: 2 },
    ]);
  });

  it('reorders only the first photos of a longer gallery and leaves the rest where they are', async () => {
    const { service, repository } = createFixture(['p1', 'p2', 'p3', 'p4', 'p5']);

    await service.reorder(['p2', 'p1', 'p3']);

    expect(repository.reorder).toHaveBeenCalledWith([
      { id: 'p2', sortOrder: 0 },
      { id: 'p1', sortOrder: 1 },
      { id: 'p3', sortOrder: 2 },
    ]);
  });

  it.each([
    { name: 'skips a photo in the middle of the gallery', ordered: ['p1', 'p3'] },
    { name: 'starts after the first photo', ordered: ['p2', 'p3'] },
    { name: 'repeats a photo', ordered: ['p1', 'p1', 'p2'] },
    { name: 'brings a photo from another sub-event', ordered: ['p1', 'p2', 'other'] },
  ])('refuses an order that $name and changes nothing', async ({ ordered }) => {
    const { service, repository } = createFixture(['p1', 'p2', 'p3']);
    repository.findById.mockImplementation((id: string) =>
      Promise.resolve(
        id === 'other' ? ({ id, subEventId: 'another-sub-event' } as Photo) : photo(id),
      ),
    );

    await expect(service.reorder(ordered)).rejects.toMatchObject({
      response: { code: 'PHOTO_ORDER_INVALID', field: 'photoIds' },
    });
    expect(repository.reorder).not.toHaveBeenCalled();
  });
});
