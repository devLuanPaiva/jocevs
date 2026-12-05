import type { PhotoResponseDto } from './photo-response.dto';

export interface PhotoPageDto {
  results: PhotoResponseDto[];
  count: number;
}
