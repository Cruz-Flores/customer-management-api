export class InvalidIdException extends Error {
  constructor(id: string) {
    super(`Invalid UUID format: "${id}"`);
    this.name = 'InvalidIdException';
  }
}
