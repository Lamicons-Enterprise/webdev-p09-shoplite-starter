// A small error class for "expected" errors (400, 401, 403, 404, 409).
// Throw it from any route: throw new HttpError(404, "Product not found")
// The error handler in app.js turns it into { error: { message, details? } }.
export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}
