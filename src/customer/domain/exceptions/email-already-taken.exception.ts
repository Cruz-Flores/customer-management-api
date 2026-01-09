export class EmailAlreadyTakenException extends Error {
  constructor(email: string) {
    super(`Email "${email}" is already taken`);
    this.name = 'EmailAlreadyTakenException';
  }
}
