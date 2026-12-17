// Ari 'ere. I done nicked this from the API repo. Probably err on the side of using this as-is and copying over the new version, rather than editing this directly.
export class DuplicateError extends Error {
  constructor(errorMessage: string) {
    super(errorMessage);
  }
}

export class NotFoundError extends Error {
  constructor(errorMessage: string) {
    super(errorMessage);
  }
}
