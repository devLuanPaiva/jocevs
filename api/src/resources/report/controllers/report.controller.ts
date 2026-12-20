import { Controller, Get, Query, StreamableFile } from '@nestjs/common';
import { RequirePermission } from '../../auth/decorators/decorators';
import { Permission } from '../../role/enums/permission.enum';
import type { ReportFileDto } from '../dto/report-file.dto';
import { ReportQueryDto } from '../dto/report-query.dto';
import { MatchReportService } from '../services/match-report.service';
import { StandingReportService } from '../services/standing-report.service';

const PDF_CONTENT_TYPE = 'application/pdf';

function toPdfFile(file: ReportFileDto): StreamableFile {
  return new StreamableFile(file.content, {
    type: PDF_CONTENT_TYPE,
    disposition: `attachment; filename="${file.fileName}"`,
    length: file.content.length,
  });
}

@Controller('reports')
export class ReportController {
  public constructor(
    private readonly matchReportService: MatchReportService,
    private readonly standingReportService: StandingReportService,
  ) {}

  @Get('matches')
  @RequirePermission(Permission.REPORT_DOWNLOAD)
  public async matches(@Query() query: ReportQueryDto): Promise<StreamableFile> {
    return toPdfFile(await this.matchReportService.render(query));
  }

  @Get('standings')
  @RequirePermission(Permission.REPORT_DOWNLOAD)
  public async standings(@Query() query: ReportQueryDto): Promise<StreamableFile> {
    return toPdfFile(await this.standingReportService.render(query));
  }
}
