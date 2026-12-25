/** Error thrown on purpose by the « Simuler des erreurs » mode (C6). */
export class SimulatedRequestError extends Error {
  constructor() {
    super('Erreur simulée : la requête a échoué (1 sur 3).');
    this.name = 'SimulatedRequestError';
  }
}

/**
 * Returns a `beforeRequest` hook that makes 1 request out of 3 fail:
 * requests 1 and 2 pass, request 3 throws, then it starts again.
 */
export function createOneInThreeFailure(): () => void {
  let count = 0;
  return () => {
    count += 1;
    if (count % 3 === 0) {
      throw new SimulatedRequestError();
    }
  };
}
