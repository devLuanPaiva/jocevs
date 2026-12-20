import { Injectable } from '@nestjs/common';
import type { ReportFileDto } from '../dto/report-file.dto';
import { toMatchEntries } from '../rules/match-entries.rule';
import { buildMatchSections, MATCH_REPORT_LEGEND } from '../rules/match-report.rule';
import { nameCategories } from '../rules/report-catalog.rule';
import { MatchReportDataLoader } from './match-report-data.loader';
import { ReportCatalogService, type ReportRequest } from './report-catalog.service';
import { renderReportFile } from './report-file';

const FILE_PREFIX = 'tabela-de-jogos';

@Injectable()
export class MatchReportService {
  public constructor(
    private readonly catalogService: ReportCatalogService,
    private readonly dataLoader: MatchReportDataLoader,
  ) {}

  public async render(request: ReportRequest): Promise<ReportFileDto> {
    const scope = await this.catalogService.resolveScope(request);
    const sources = await this.dataLoader.load(nameCategories(scope.modalities));
    return renderReportFile(FILE_PREFIX, scope, {
      title: 'Tabela de jogos',
      sections: buildMatchSections(toMatchEntries(sources)),
      emptyMessage: 'Nenhuma partida cadastrada para as categorias escolhidas.',
      legend: MATCH_REPORT_LEGEND,
    });
  }
}
