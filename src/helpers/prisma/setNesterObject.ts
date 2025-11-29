export const setNestedObject = (
  obj: Record<string, any>,
  path: string,
  value: unknown
) => {
  const keys = path.split(".");
  let current = obj;
  // paymentMethods: {
  //         every: {
  //           id: {
  //             in: payload.paymentMethods
  //           }
  //         }
  //       }

  keys.forEach((key, index) => {
    if (index === keys.length - 1) {
      let isRange = false;
      let isIn = false;
      let isInNumber = false;
      let isArrayEvery = false;
      let isArrayEveryOfSingleItem = false;
      let isArraySome = false;
      let fieldName = key;
      // Detect array and range types
      if (key.startsWith("array_")) {
        isArrayEvery = true;
        fieldName = key.slice(6); // remove prefix
      } else if (key.startsWith("arraySome_")) {
        isArraySome = true;
        fieldName = key.slice(10); // remove prefix
      }

      if (key.startsWith("oneItemArray_")) {
        isArrayEveryOfSingleItem = true;
        fieldName = key.slice(13); // remove prefix
      }

      if (key.startsWith("range_")) {
        isRange = true;
        fieldName = key.slice(6); // remove prefix
      }

      if (key.startsWith("in_")) {
        isIn = true;
        fieldName = key.slice(3);
      }
      if (key.startsWith("inNumber_")) {
        isInNumber = true;
        fieldName = key.slice(9);
      }

      // Handle range
      if (isRange) {
        if (typeof value === "string") {
          if (value.includes("-")) {
            const [min, max] = value.split("-").map(Number);
            if (!isNaN(min) && (isNaN(max) || !isNaN(max))) {
              current[fieldName] = {
                gte: min,
                ...(!isNaN(max) ? { lte: max } : {}),
              };
            } else {
              current[fieldName] = value;
            }
          } else if (!isNaN(Number(value))) {
            current[fieldName] = { gte: Number(value) };
          } else {
            current[fieldName] = value;
          }
        } else if (typeof value === "number") {
          current[fieldName] = { gte: value };
        } else {
          current[fieldName] = value;
        }
      } else if (isArrayEvery || isArraySome) {
        if (typeof value === "string") {
          const values = value.split(",").map((v) => v.trim());
          if (keys.length > 1) {
            const logicalKey = isArrayEvery ? "AND" : "OR";
            current[logicalKey] = values.map((id) => ({
              some: { [fieldName]: id },
            }));
          } else {
            current[fieldName] = isArrayEvery
              ? { hasEvery: values }
              : { hasSome: values };
          }
        }
      } else if (isArrayEveryOfSingleItem) {
        if (typeof value === "string") {
          const values = value.split(",").map((v) => v.trim());

          // If path has more than 2 keys, promote AND to parent
          if (keys.length > 2) {
            // parent = obj["firm"] if path = firm.payments.oneItemArray_id
            const parentKeyIndex = keys.length - 2;
            let parent = obj;
            for (let i = 0; i < parentKeyIndex; i++) {
              if (!parent[keys[i]] || typeof parent[keys[i]] !== "object") {
                parent[keys[i]] = {};
              }
              parent = parent[keys[i]];
            }

            // Set AND at parent level
            parent["AND"] = values.map((id) => ({
              [keys[parentKeyIndex]]: { some: { [fieldName]: id } },
            }));
          } else {
            current[fieldName] = { hasEvery: values };
          }
        }

        // ---------- Handle "in" ----------
      } else if (isIn) {
        current[fieldName] = {
          in: (value as string).split(",").map((v) => v.trim()),
        };
      } else if (isInNumber) {
        current[fieldName] = {
          in: (value as string).split(",").map((v) => Number(v.trim())),
        };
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

  const canChangeKey =
    keys[keys.length - 1].startsWith("oneItemArray_") && keys.length > 2;
  console.log({ canChangeKey });
};

type LogicalOperator = "AND" | "OR";

export function wrapIfLogical(key: string, value: any): Record<string, any> {
  const firstKey = Object.keys(value)[0] as string;

  if (firstKey === "AND" || firstKey === "OR") {
    const operator = firstKey as LogicalOperator;
    return {
      [operator]: value[operator].map((cond: any) => ({ [key]: cond })),
    };
  }

  return { [key]: value };
}
