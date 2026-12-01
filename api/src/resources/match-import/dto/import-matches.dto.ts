import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsISO8601,
  IsOptional,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { VALIDATION_MESSAGES } from '../../../common/validation/validation-messages';
import { CourtLocation } from '../../match/enums/court-location.enum';

export const MAX_IMPORT_MATCHES = 300;

export class ImportMatchRowDto {
  @IsUUID('4', { message: VALIDATION_MESSAGES.categoryId })
  public categoryId!: string;

  @IsUUID('4', { message: VALIDATION_MESSAGES.teamId })
  public teamAId!: string;

  @IsUUID('4', { message: VALIDATION_MESSAGES.teamId })
  public teamBId!: string;

  @IsISO8601({ strict: true }, { message: VALIDATION_MESSAGES.dateTime })
  public scheduledAt!: string;

  @IsOptional()
  @IsEnum(CourtLocation, { message: VALIDATION_MESSAGES.courtLocation })
  public location?: CourtLocation | null;
}

export class ImportMatchesDto {
  @IsArray({ message: VALIDATION_MESSAGES.matchImportRows })
  @ArrayMinSize(1, { message: VALIDATION_MESSAGES.matchImportRows })
  @ArrayMaxSize(MAX_IMPORT_MATCHES, { message: VALIDATION_MESSAGES.matchImportRows })
  @ValidateNested({ each: true })
  @Type(() => ImportMatchRowDto)
  public rows!: ImportMatchRowDto[];
}
