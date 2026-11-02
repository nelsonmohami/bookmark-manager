export class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

export class NotFoundError extends DomainError {
  constructor(resource = "Resource") {
    super(`${resource} not found`);
  }
}

export class ValidationError extends DomainError {
  constructor(
    public readonly fieldErrors: Record<string, string[] | undefined> = {},
  ) {
    super("Invalid input");
  }
}
