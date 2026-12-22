export function applyCreatedAtFilter<
  T extends {
    createdAtFrom?: string;
    createdAtTo?: string;
    createdAt?: {
      gte?: Date;
      lte?: Date;
    };
  },
>(filterInput: T): void {
  if (filterInput.createdAtFrom || filterInput.createdAtTo) {
    filterInput.createdAt = {};

    if (filterInput.createdAtFrom) {
      const startDate = new Date(filterInput.createdAtFrom);
      startDate.setHours(0, 0, 0, 0);

      filterInput.createdAt.gte = startDate;
    }

    if (filterInput.createdAtTo) {
      const endDate = new Date(filterInput.createdAtTo);
      endDate.setHours(23, 59, 59, 999);

      filterInput.createdAt.lte = endDate;
    }

    delete filterInput.createdAtFrom;
    delete filterInput.createdAtTo;
  }
}
