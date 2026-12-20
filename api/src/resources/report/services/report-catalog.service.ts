import { BadRequestException, Injectable } from '@nestjs/common';
import { apiError } from '../../../common/errors/api-error';
import { CategoryService } from '../../category/services/category.service';
import { EditionService } from '../../edition/services/edition.service';
import { SubEventService } from '../../sub-event/services/sub-event.service';
import { buildCatalog } from '../rules/report-catalog.rule';
import {
  describeSelection,
  findUnknownCategoryId,
  selectCategories,
  type ReportModality,
} from '../rules/report-selection.rule';

export interface ReportScope {
  editionName: string;
  description: string;
  modalities: ReportModality[];
}

export interface ReportRequest {
  editionId: string;
  categoryIds?: string[];
}

@Injectable()
export class ReportCatalogService {
  public constructor(
    private readonly editionService: EditionService,
    private readonly subEventService: SubEventService,
    private readonly categoryService: CategoryService,
  ) {}

  public async resolveScope(request: ReportRequest): Promise<ReportScope> {
    const edition = await this.editionService.findByIdOrFail(request.editionId);
    const catalog = await this.loadCatalog(edition.id);
    this.assertCategoriesBelongToEdition(catalog, request.categoryIds ?? []);
    const modalities = selectCategories(catalog, request.categoryIds);
    return {
      editionName: edition.name,
      description: describeSelection(catalog, modalities),
      modalities,
    };
  }

  private async loadCatalog(editionId: string): Promise<ReportModality[]> {
    const subEvents = await this.subEventService.listByEdition(editionId, {});
    const categories = await this.categoryService.listBySubEvents(
      subEvents.map((subEvent) => subEvent.id),
    );
    return buildCatalog(subEvents, categories);
  }

  private assertCategoriesBelongToEdition(catalog: ReportModality[], categoryIds: string[]): void {
    if (findUnknownCategoryId(catalog, categoryIds) !== undefined) {
      throw new BadRequestException(
        apiError(
          'REPORT_CATEGORY_NOT_IN_EDITION',
          'Uma das categorias escolhidas não pertence a esta edição. Atualize a página e tente novamente.',
          'categoryIds',
        ),
      );
    }
  }
}
