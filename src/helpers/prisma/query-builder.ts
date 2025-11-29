// Query Builder in Prisma

type ExtractSelect<T> = T extends { findMany(args: { select: infer S }): any }
  ? S
  : never;

class QueryBuilder<
  ModelDelegate extends { findMany: Function; count: Function },
> {
  private model: ModelDelegate;
  private query: Record<string, unknown>;
  private prismaQuery: any = {};
  private primaryKeyField: string = "id"; // Default primary key field

  constructor(model: ModelDelegate, query: Record<string, unknown>) {
    this.model = model;
    this.query = query;
  }

  // Search
  search(searchableFields: string[]) {
    const q = this.query.q as string;
    if (q) {
      this.prismaQuery.where = {
        ...this.prismaQuery.where,
        OR: searchableFields.map((field) => {
          if (field.includes(".")) {
            const [parentField, childField] = field.split(".");
            return {
              [parentField]: {
                [childField]: { search: q },
              },
            };
          }
          return { [field]: { search: q } };
        }),
      };
    }
    return this;
  }

  // Filter
  filter() {
    const queryObj = { ...this.query };
    const excludeFields = ["q", "sort", "limit", "page", "fields", "exclude"];
    excludeFields.forEach((field) => delete queryObj[field]);

    const formattedFilters: Record<string, unknown> = {};

    const setNestedObject = (
      obj: Record<string, any>,
      path: string,
      value: unknown
    ) => {
      const keys = path.split(".");
      let current = obj;

      keys.forEach((key, index) => {
        if (index === keys.length - 1) {
          let isRange = false;
          let isArray = false;
          let fieldName = key;

          // Detect range: key starts with "range_"
          if (key.startsWith("array_")) {
            isArray = true;
            fieldName = key.slice(6); // remove prefix
          }
          if (key.startsWith("range_")) {
            isRange = true;
            fieldName = key.slice(6); // remove prefix
          }

          if (isRange) {
            if (typeof value === "string") {
              if (value.includes("-")) {
                const [min, max] = value.split("-").map(Number);
                if (!isNaN(min) && (isNaN(max) || !isNaN(max))) {
                  current[fieldName] = {
                    gte: min,
                    lte: isNaN(max) ? Infinity : max,
                  };
                } else {
                  // Non-numeric → fallback string
                  current[fieldName] = value;
                }
              } else if (!isNaN(Number(value))) {
                current[fieldName] = { gte: Number(value), lte: Infinity };
              } else {
                // Non-numeric → fallback string
                current[fieldName] = value;
              }
            } else if (typeof value === "number") {
              current[fieldName] = { gte: value, lte: Infinity };
            } else {
              current[fieldName] = value;
            }
          } else if (isArray) {
            if (typeof value === "string") {
              const values = value.split(",").map(v => v.trim());
              current[fieldName] = { hasEvery: values };
            }
          } else {
            current[fieldName] = value;
          }
        } else {
          if (!current[key] || typeof current[key] !== "object") {
            current[key] = {};
          }
          current = current[key];
        }
      });
    };


    for (const [key, value] of Object.entries(queryObj)) {
      setNestedObject(formattedFilters, key, value);
    }

    this.prismaQuery.where = {
      ...this.prismaQuery.where,
      ...formattedFilters,
    };

    return this;
  }


  // Sorting
  sort() {
    const sort = (this.query.sort as string)?.split(",") || ["-createdAt"];
    this.prismaQuery.orderBy = sort.map((field) =>
      field.startsWith("-") ? { [field.slice(1)]: "desc" } : { [field]: "asc" }
    );
    return this;
  }

  // Pagination
  paginate() {
    const page = Number(this.query.page) || 1;
    const limit = Number(this.query.limit) || 10;
    const skip = (page - 1) * limit;

    this.prismaQuery.skip = skip;
    this.prismaQuery.take = limit;

    return this;
  }

  // Fields Selection
  fields() {
    const fieldsParam = this.query.fields as string;
    if (fieldsParam) {
      const fields = fieldsParam
        .split(",")
        .filter((field) => field.trim() !== "");

      if (fields.length > 0) {
        this.prismaQuery.select = {};
        fields.forEach((field) => {
          const trimmedField = field.trim();
          if (trimmedField.startsWith("-")) {
            this.prismaQuery.select[trimmedField.slice(1)] = false;
          } else {
            this.prismaQuery.select[trimmedField] = true;
          }
        });

        const hasAtLeastOneTrueField = Object.values(
          this.prismaQuery.select
        ).some((value) => value === true);
        if (!hasAtLeastOneTrueField) {
          this.prismaQuery.select[this.primaryKeyField] = true;
        }
      }
    }
    return this;
  }

  customFields(data: ExtractSelect<ModelDelegate>) {
    if (data) {
      this.prismaQuery.select = data;
    }
    return this;
  }

  // Exclude Fields
  exclude() {
    const excludeParam = this.query.exclude as string;
    if (excludeParam) {
      const excludeFields = excludeParam
        .split(",")
        .filter((field) => field.trim() !== "");

      if (!this.prismaQuery.select) {
        this.prismaQuery.select = {};
      }

      excludeFields.forEach((field) => {
        this.prismaQuery.select[field.trim()] = false;
      });

      const hasAtLeastOneTrueField = Object.values(
        this.prismaQuery.select
      ).some((value) => value === true);
      if (!hasAtLeastOneTrueField) {
        this.prismaQuery.select[this.primaryKeyField] = true;
      }
    }
    return this;
  }

  // Execute Query
  async execute() {
    if (this.prismaQuery.select) {
      if (Object.keys(this.prismaQuery.select).length === 0) {
        delete this.prismaQuery.select;
      }

      if (this.query.fields) {
        const hasAtLeastOneTrueField = Object.values(
          this.prismaQuery.select
        ).some((value) => value === true);
        if (!hasAtLeastOneTrueField) {
          this.prismaQuery.select[this.primaryKeyField] = true;
        }
      }
    }

    // Run findMany and count in parallel
    const [results, total] = await Promise.all([
      this.model.findMany(this.prismaQuery),
      this.model.count({ where: this.prismaQuery.where }),
    ]);

    // Handle removing primary key from results if requested
    let processedResults = results;
    if (this.query.fields && results.length > 0) {
      const fieldsRequested = (this.query.fields as string)
        .split(",")
        .map((f) => f.trim());
      if (!fieldsRequested.includes(this.primaryKeyField)) {
        processedResults = results.map((item: Record<string, unknown>) => {
          const newItem = { ...item };
          delete newItem[this.primaryKeyField];
          return newItem;
        });
      }
    }

    const page = Number(this.query.page) || 1;
    const limit = Number(this.query.limit) || 10;

    return {
      data: processedResults,
      meta: {
        page,
        limit,
        total,
        totalPage: Math.ceil(total / limit),
      },
    };
  }
}

export default QueryBuilder;
