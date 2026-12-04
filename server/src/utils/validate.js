import { HttpError } from "./httpError.js";

// Checks `data` with a zod schema. Returns the parsed data, or throws
// HttpError(400, "Validation failed", details) where details is a list of
// { field, message } objects, one per problem.
export function validate(schema, data) {
  const result = schema.safeParse(data ?? {});
  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));
    throw new HttpError(400, "Validation failed", details);
  }
  return result.data;
}

// true when `id` looks like a MongoDB ObjectId (24 hex characters)
export function isValidId(id) {
  return /^[a-f\d]{24}$/i.test(String(id));
}
