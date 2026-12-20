import { Injectable } from '@nestjs/common';
import { EditionService } from '../../edition/services/edition.service';
import type { BackupSnapshot } from '../dto/backup-snapshot.dto';
import {
  mapCategoryIds,
  mapSubEventIds,
  pickEditionId,
  type IdMap,
} from '../rules/restore-ids.rule';
import { EditionScopeLoader } from './edition-scope.loader';

export interface RestoreTarget {
  editionId: string;
  subEventIds: IdMap;
  categoryIds: IdMap;
}

const MISSING_SUB_EVENTS =
  'O backup de modalidades e eventos não foi encontrado. Ele é necessário para restaurar o restante.';
const MISSING_EDITION =
  'A edição do backup não existe no banco. Rode as migrations (npm run migration:run) e tente de novo.';

@Injectable()
export class RestoreTargetResolver {
  public constructor(
    private readonly editionService: EditionService,
    private readonly scope: EditionScopeLoader,
  ) {}

  public async resolve(snapshot: BackupSnapshot): Promise<RestoreTarget> {
    const editionId = await this.findEditionId(snapshot);
    const [subEvents, categories] = await Promise.all([
      this.scope.subEvents(editionId),
      this.scope.categories(editionId),
    ]);
    const subEventIds = mapSubEventIds(snapshot.subEvents, subEvents);
    const categoryIds = mapCategoryIds(snapshot.categories, categories, subEventIds);
    return { editionId, subEventIds, categoryIds };
  }

  private async findEditionId({ subEvents: [reference] }: BackupSnapshot): Promise<string> {
    if (!reference) {
      throw new Error(MISSING_SUB_EVENTS);
    }
    const editionId = pickEditionId(await this.editionService.list({}), reference);
    if (!editionId) {
      throw new Error(MISSING_EDITION);
    }
    return editionId;
  }
}
