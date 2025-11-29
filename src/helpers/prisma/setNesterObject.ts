export const setNestedObject = (
    obj: Record<string, any>,
    path: string,
    value: unknown
) => {
    const keys = path.split(".");
    let current = obj;

    keys.forEach((key, index) => {
        if (index === keys.length - 1) {
            let isRange = false;
            let isArrayEvery = false;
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

            if (key.startsWith("range_")) {
                isRange = true;
                fieldName = key.slice(6); // remove prefix
            }

            // Handle range
            if (isRange) {
                if (typeof value === "string") {
                    if (value.includes("-")) {
                        const [min, max] = value.split("-").map(Number);
                        if (!isNaN(min) && (isNaN(max) || !isNaN(max))) {
                            current[fieldName] = {
                                gte: min,
                                ...(!isNaN(max) ? { lte: max } : {})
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
            }
            // Handle arrays
            else if (isArrayEvery || isArraySome) {
                if (typeof value === "string") {
                    const values = value.split(",").map(v => v.trim());
                    current[fieldName] = isArrayEvery
                        ? { hasEvery: values }
                        : { hasSome: values };
                }
            }
            // Normal value
            else {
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
