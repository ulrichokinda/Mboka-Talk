// Déclarations pour les tests TypeScript du Worker de paiement (server/worker.js).

declare const worker: {
  fetch(request: Request, env: Record<string, string | undefined>): Promise<Response>;
};

export default worker;
