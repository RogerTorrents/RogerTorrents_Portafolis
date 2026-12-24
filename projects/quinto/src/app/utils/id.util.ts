/** Identificador únic. No usa `crypto.randomUUID`, que no existeix fora d'HTTPS (p. ex. provant des del mòbil per la xarxa local). */
export function nouId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
