import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, In, Repository } from 'typeorm';
import { Photo } from '../entities/photo.entity';
import type { PhotoPosition } from '../rules/photo-order.rule';

export interface PhotoWindow {
  offset: number;
  limit: number;
}

export interface PhotoPage {
  photos: Photo[];
  total: number;
}

export interface PhotoRecord {
  subEventId: string;
  storageKey: string;
  uploadedById: string;
}

@Injectable()
export class PhotoRepository {
  public constructor(@InjectRepository(Photo) private readonly repository: Repository<Photo>) {}

  public async findPageBySubEvent(subEventId: string, window: PhotoWindow): Promise<PhotoPage> {
    const [photos, total] = await this.repository.findAndCount({
      where: { subEventId },
      order: { sortOrder: 'ASC', createdAt: 'ASC', id: 'ASC' },
      skip: window.offset,
      take: window.limit,
    });
    return { photos, total };
  }

  public findBySubEvents(subEventIds: string[]): Promise<Photo[]> {
    return this.repository.find({
      where: { subEventId: In(subEventIds) },
      order: { subEventId: 'ASC', sortOrder: 'ASC', createdAt: 'ASC', id: 'ASC' },
    });
  }

  public findById(id: string): Promise<Photo | null> {
    return this.repository.findOneBy({ id });
  }

  public create(record: PhotoRecord): Promise<Photo> {
    return this.repository.manager.transaction(async (manager) => {
      await manager.query('SELECT pg_advisory_xact_lock(hashtext($1))', [record.subEventId]);
      const sortOrder = await this.nextSortOrder(manager, record.subEventId);
      return manager.save(Photo, manager.create(Photo, { ...record, sortOrder }));
    });
  }

  public remove(id: string): Promise<unknown> {
    return this.repository.delete({ id });
  }

  public reorder(positions: PhotoPosition[]): Promise<void> {
    return this.repository.manager.transaction(async (manager) => {
      for (const { id, sortOrder } of positions) {
        await manager.update(Photo, { id }, { sortOrder });
      }
    });
  }

  private async nextSortOrder(manager: EntityManager, subEventId: string): Promise<number> {
    const { highest } = (await manager
      .createQueryBuilder(Photo, 'photo')
      .select('max(photo.sort_order)', 'highest')
      .where('photo.sub_event_id = :subEventId', { subEventId })
      .getRawOne<{ highest: number | null }>()) ?? { highest: null };
    return highest === null ? 0 : highest + 1;
  }
}
