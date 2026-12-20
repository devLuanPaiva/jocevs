import { Injectable } from '@nestjs/common';
import { StandingService } from '../../standing/services/standing.service';
import type { ReportFileDto } from '../dto/report-file.dto';
import { nameCategories } from '../rules/report-catalog.rule';
import type { ReportModality } from '../rules/report-selection.rule';
import {
  buildStandingSections,
  STANDING_REPORT_LEGEND,
  type CategoryStandings,
} from '../rules/standing-report.rule';
import { ReportCatalogService, type ReportRequest } from './report-catalog.service';
import { renderReportFile } from './report-file';

const FILE_PREFIX = 'classificacao-dos-grupos';

@Injectable()
export class StandingReportService {
  public constructor(
    private readonly catalogService: ReportCatalogService,
    private readonly standingService: StandingService,
  ) {}

  public async render(request: ReportRequest): Promise<ReportFileDto> {
    const scope = await this.catalogService.resolveScope(request);
    return renderReportFile(FILE_PREFIX, scope, {
      title: 'Classificação dos grupos',
      sections: buildStandingSections(await this.loadStandings(scope.modalities)),
      emptyMessage: 'Nenhuma categoria cadastrada para as modalidades escolhidas.',
      legend: STANDING_REPORT_LEGEND,
    });
  }

  private loadStandings(modalities: ReportModality[]): Promise<CategoryStandings[]> {
    const categories = [...nameCategories(modalities).entries()];
    return Promise.all(
      categories.map(async ([categoryId, names]) => ({
        heading: `${names.modalityLabel} · ${names.categoryLabel}`,
        groups: await this.standingService.listByCategory(categoryId),
      })),
    );
  }
}
