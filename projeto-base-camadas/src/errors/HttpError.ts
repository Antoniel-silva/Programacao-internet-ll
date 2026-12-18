export class HttpError extends Error {
  public readonly statusCode: number;
  public readonly details: unknown;

  constructor(statusCode: number, message: string, details: unknown = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class BadRequestError extends HttpError {
  constructor(message: string = "Requisição inválida.", details: unknown = null) {
    super(400, message, details);
  }
}

export class NotFoundError extends HttpError {
  constructor(message: string = "Recurso não encontrado.") {
    super(404, message);
  }
}

export class ConflictError extends HttpError {
  constructor(message: string = "Conflito com o estado atual do recurso.") {
    super(409, message);
  }
}

export class UnprocessableEntityError extends HttpError {
  constructor(message: string = "Entidade não processável.", details: unknown = null) {
    super(422, message, details);
  }
}

export class PayloadTooLargeError extends HttpError {
  constructor(message: string = "Carga útil muito grande.") {
    super(413, message);
  }
}