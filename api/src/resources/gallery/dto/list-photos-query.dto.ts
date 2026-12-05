import { IsInt, Max, Min } from 'class-validator';
import { PaginationQueryDto } from '../../../common/query/pagination-query.dto';
import { VALIDATION_MESSAGES } from '../../../common/validation/validation-messages';

export const MAX_PHOTOS_PER_PAGE = 100;

export class ListPhotosQueryDto extends PaginationQueryDto {
  @IsInt({ message: VALIDATION_MESSAGES.photoLimit })
  @Min(1, { message: VALIDATION_MESSAGES.photoLimit })
  @Max(MAX_PHOTOS_PER_PAGE, { message: VALIDATION_MESSAGES.photoLimit })
  public override limit?: number;
}
