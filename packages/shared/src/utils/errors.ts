export class AppError extends Error {
  public readonly code: string;
  public readonly statusCode: number;
  public readonly details?: Record<string, any>;

  constructor(message: string, code = 'INTERNAL_ERROR', statusCode = 500, details?: Record<string, any>) {
    super(message);
    this.name = this.constructor.name;
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class NotFoundError extends AppError {
  constructor(entity: string, id: string) {
    super(`${entity} with id '${id}' was not found`, 'NOT_FOUND', 404, { entity, id });
  }
}

export class ValidationError extends AppError {
  constructor(message: string, details?: Record<string, any>) {
    super(message, 'VALIDATION_ERROR', 400, details);
  }
}

export class WhatsAppConnectionError extends AppError {
  constructor(message: string, details?: Record<string, any>) {
    super(message, 'WHATSAPP_CONNECTION_ERROR', 503, details);
  }
}

export class OllamaServiceError extends AppError {
  constructor(message: string, details?: Record<string, any>) {
    super(message, 'OLLAMA_SERVICE_ERROR', 502, details);
  }
}

export class SafetyViolationError extends AppError {
  constructor(message: string, details?: Record<string, any>) {
    super(message, 'SAFETY_VIOLATION', 422, details);
  }
}
