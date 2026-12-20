import { Injectable } from '@nestjs/common';
import type { Category } from '../../category/entities/category.entity';
import { CategoryService } from '../../category/services/category.service';
import type { SubEvent } from '../../sub-event/entities/sub-event.entity';
import { SubEventService } from '../../sub-event/services/sub-event.service';

export function idsOf(items: { id: string }[]): string[] {
  return items.map((item) => item.id);
}

@Injectable()
export class EditionScopeLoader {
  public constructor(
    private readonly subEventService: SubEventService,
    private readonly categoryService: CategoryService,
  ) {}

  public subEvents(editionId: string): Promise<SubEvent[]> {
    return this.subEventService.listByEdition(editionId, {});
  }

  public async categories(editionId: string): Promise<Category[]> {
    const subEventIds = idsOf(await this.subEvents(editionId));
    return subEventIds.length > 0 ? this.categoryService.listBySubEvents(subEventIds) : [];
  }

  public async categoryIds(editionId: string): Promise<string[]> {
    return idsOf(await this.categories(editionId));
  }
}
