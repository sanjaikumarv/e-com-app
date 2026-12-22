import { IsOptional, IsString } from 'class-validator';

export class SearchInputDto {
  @IsOptional()
  @IsString({ message: 'Page must be a string' })
  page: string;

  @IsOptional()
  @IsString({ message: 'Per page must be a string' })
  per_page: string;

  @IsOptional()
  @IsString({ message: 'Search must be a string' })
  search: string;

  @IsOptional()
  @IsString({ message: 'Search by must be a string' })
  search_by: string;

  @IsOptional()
  @IsString({ message: 'Sort by must be a string' })
  sort_by: string;

  @IsOptional()
  @IsString({ message: 'Sort order must be a string' })
  sort_order: string;

  @IsOptional()
  @IsString({ message: 'Start date must be a string' })
  start_date: string;

  @IsOptional()
  @IsString({ message: 'End date must be a string' })
  end_date: string;
}
