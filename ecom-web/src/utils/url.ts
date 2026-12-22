export type QueryParamValue = string | number | boolean | null | undefined;

export function buildEncodedQueryString(
  params: Record<string, QueryParamValue>,
): string {
  const pairs: string[] = [];

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') {
      continue;
    }
    pairs.push(
      `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`,
    );
  }

  return pairs.join('&');
}

export function appendEncodedQuery(
  path: string,
  params: Record<string, QueryParamValue>,
): string {
  const query = buildEncodedQueryString(params);
  return query ? `${path}?${query}` : path;
}
