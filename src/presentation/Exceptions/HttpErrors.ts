export class HttpError extends Error {
  public statusCode: number;

  constructor(message: string, statusCode?: number) {
    super(message);
    this.statusCode = statusCode || 500;
    Object.setPrototypeOf(this, HttpError.prototype);
  }
}

