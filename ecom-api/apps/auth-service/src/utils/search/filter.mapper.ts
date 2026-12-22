import _ from 'lodash';
import { SearchInputDto } from './search.input.dto';

/** A runtime-built Prisma `where`; index-signature shaped because callers narrow it to their own `XWhereInput`. */
export type WhereClause = Record<string, unknown>;

/** The request-only keys a filter body may carry alongside real columns. */
interface FilterInput extends WhereClause {
  search?: string;
  search_by?: string;
}

// Callers pass their own filter DTOs, which have no index signature, so the
// widening happens once here rather than at every call site.
export const FilterMapper = <T extends object>(filterInput: T, query: SearchInputDto): WhereClause => {
  const input = filterInput as FilterInput;

  let search = query.search;
  let searchBy = query.search_by;

  const rest: FilterInput = { ...input };

  if (input?.search) {
    search = input.search;
    delete rest.search;
  }

  if (input?.search_by) {
    searchBy = input.search_by;
    delete rest.search_by;
  }

  const baseFilter: WhereClause = { ...rest };

  const searchFields = (searchBy || 'name').split(',');

  if (search) {
    const OR = searchFields.map((field: string) => {
      const condition: WhereClause = {};
      _.set(condition, field, {
        contains: search,
        mode: 'insensitive',
      });
      return condition;
    });

    return {
      AND: [baseFilter, { OR }],
    };
  }

  return baseFilter;
};
