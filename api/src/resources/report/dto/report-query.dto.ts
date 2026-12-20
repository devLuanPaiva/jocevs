import { Transform } from 'class-transformer';
import { ArrayMaxSize, ArrayMinSize, IsArray, IsOptional, IsUUID } from 'class-validator';
import { VALIDATION_MESSAGES } from '../../../common/validation/validation-messages';

const MAX_REPORT_CATEGORIES = 200;
const LIST_SEPARATOR = ',';

function splitList({ value }: { value: unknown }): unknown {
  return typeof value === 'string' ? value.split(LIST_SEPARATOR).filter(Boolean) : value;
}

export class ReportQueryDto {
  @IsUUID('4', { message: VALIDATION_MESSAGES.editionId })
  public editionId!: string;

  @IsOptional()
  @Transform(splitList)
  @IsArray({ message: VALIDATION_MESSAGES.reportCategoryIds })
  @ArrayMinSize(1, { message: VALIDATION_MESSAGES.reportCategoryIds })
  @ArrayMaxSize(MAX_REPORT_CATEGORIES, { message: VALIDATION_MESSAGES.reportCategoryIds })
  @IsUUID('4', { each: true, message: VALIDATION_MESSAGES.reportCategoryIds })
  public categoryIds?: string[];
}
