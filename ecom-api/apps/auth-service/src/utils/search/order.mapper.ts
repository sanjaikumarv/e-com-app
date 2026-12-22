import _ from 'lodash';
import { SearchInputDto } from './search.input.dto';

/** One Prisma `orderBy` entry; nested paths like `course.title` become objects. */
export type OrderByClause = Record<string, unknown>;

export const OrderMapper = (query: SearchInputDto): OrderByClause[] => {
  const sortBy = query.sort_by || 'id';
  const sortOrder = query.sort_order === 'asc' ? 'asc' : 'desc';

  return sortBy.split(',').map((field: string) => {
    const clause: OrderByClause = {};
    _.set(clause, field, sortOrder);
    return clause;
  });
};
