/** An error whose message is safe and useful to show to the user. */
export class AppError extends Error {
  constructor(
    readonly status: 400 | 401 | 403 | 404 | 409 | 410 | 503,
    message: string,
  ) {
    super(message);
  }
}
