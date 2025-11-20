/* eslint-disable @typescript-eslint/no-unsafe-assignment */
export const omitExtraFields = (input: any, extraOmit: string[] = []) => {
  const omitSet = new Set(extraOmit);
  const recurse = (value: any): any => {
    if (value === null || value instanceof Date || typeof value !== "object") {
      return value;
    }

    if (Array.isArray(value)) {
      return value.map(recurse);
    }

    const result: Record<string, any> = {};
    for (const [key, val] of Object.entries(value)) {
      if (!omitSet.has(key)) {
        result[key] = recurse(val);
      }
    }
    return result;
  };

  return recurse(input);
};
