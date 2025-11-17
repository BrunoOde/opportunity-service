import { HttpError as HttpErrorClass } from './presentation/Exceptions/HttpErrors';

declare global {
  const HttpError: typeof HttpErrorClass;
}

export {};

