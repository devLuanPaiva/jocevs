import { Body, Controller, Post } from '@nestjs/common';
import { RequirePermission } from '../../auth/decorators/decorators';
import { Permission } from '../../role/enums/permission.enum';
import { ImportMatchesDto } from '../dto/import-matches.dto';
import type { MatchImportResponseDto } from '../dto/match-import-response.dto';
import { MatchImportService } from '../services/match-import.service';

@Controller('match-imports')
export class MatchImportController {
  public constructor(private readonly matchImportService: MatchImportService) {}

  @Post()
  @RequirePermission(Permission.MATCH_CREATE)
  public importMatches(@Body() input: ImportMatchesDto): Promise<MatchImportResponseDto> {
    return this.matchImportService.importMatches(input);
  }
}
