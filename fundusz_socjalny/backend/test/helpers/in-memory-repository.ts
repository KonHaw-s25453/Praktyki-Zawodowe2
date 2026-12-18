export interface InMemoryRepositoryOptions<T extends object> {
  idField: keyof T;
  defaults?: () => Partial<T>;
  beforeSave?: (entity: T, existing: T[]) => void;
  beforeRemove?: (entity: T, existing: T[]) => void;
  hydrateRelations?: (entity: T, relations?: Record<string, boolean>) => T;
}

export class InMemoryRepository<T extends object> {
  private items: T[] = [];
  private nextId = 1;

  constructor(private readonly options: InMemoryRepositoryOptions<T>) {}

  reset(): void {
    this.items = [];
    this.nextId = 1;
  }

  seed(records: T[]): void {
    this.items = records.map((r) => ({ ...r }));
    this.nextId = records.length + 1;
  }

  create(dto: Partial<T>): T {
    const defaults = this.options.defaults ? this.options.defaults() : {};
    return {
      ...defaults,
      ...dto,
    } as T;
  }

  async save(entity: T): Promise<T> {
    if (this.options.beforeSave) {
      this.options.beforeSave(entity, this.items);
    }

    const idField = this.options.idField;
    const currentId = entity[idField];

    if (currentId === undefined || currentId === null || currentId === '') {
      const assigned = {
        ...entity,
        [idField]: String(this.nextId++),
      } as T;
      this.items.push(assigned);
      return { ...assigned };
    }

    const idx = this.items.findIndex((item) => item[idField] === currentId);
    if (idx === -1) {
      const inserted = { ...entity };
      this.items.push(inserted);
      return { ...inserted };
    }

    const updated = { ...this.items[idx], ...entity };
    this.items[idx] = updated;
    return { ...updated };
  }

  async update(
    criteria: string | number | Partial<T>,
    partialEntity: Partial<T>,
  ): Promise<{ affected: number }> {
    const idx = this.items.findIndex((item) => {
      if (typeof criteria === 'object' && criteria !== null) {
        return this.matchesWhere(item, criteria);
      }

      return item[this.options.idField] === criteria;
    });

    if (idx === -1) {
      return { affected: 0 };
    }

    this.items[idx] = {
      ...this.items[idx],
      ...partialEntity,
    };

    return { affected: 1 };
  }

  async find(options?: {
    where?: Partial<T>;
    relations?: Record<string, boolean>;
  }): Promise<T[]> {
    const filtered = options?.where
      ? this.items.filter((item) => this.matchesWhere(item, options.where!))
      : this.items;

    return filtered.map((item) =>
      this.options.hydrateRelations
        ? this.options.hydrateRelations({ ...item }, options?.relations)
        : { ...item },
    );
  }

  async findOne(options: {
    where: Partial<T>;
    relations?: Record<string, boolean>;
  }): Promise<T | null> {
    const found = this.items.find((item) =>
      this.matchesWhere(item, options.where),
    );
    if (!found) {
      return null;
    }

    return this.options.hydrateRelations
      ? this.options.hydrateRelations({ ...found }, options.relations)
      : { ...found };
  }

  async findOneBy(where: Partial<T>): Promise<T | null> {
    return this.findOne({ where });
  }

  async remove(entity: T): Promise<T> {
    if (this.options.beforeRemove) {
      this.options.beforeRemove(entity, this.items);
    }

    const idField = this.options.idField;
    const idx = this.items.findIndex(
      (item) => item[idField] === entity[idField],
    );
    if (idx !== -1) {
      this.items.splice(idx, 1);
    }
    return { ...entity };
  }

  private matchesWhere(item: T, where: Partial<T>): boolean {
    return (Object.keys(where) as (keyof T)[]).every(
      (key) => item[key] === where[key],
    );
  }
}
