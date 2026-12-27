// Déclarations pour les tests TypeScript du socle d'écriture (server/community-core.js).

export const SALON_IDS: string[];
export const COUNTRIES: string[];
export const CORRECTION_REASONS: string[];
export const MAX_POST_TEXT: number;
export const MAX_DAILY_POSTS: number;
export const MAX_DAILY_CORRECTIONS: number;
export const MAX_CHANGED_WORDS: number;
export const MAX_POSTS_PER_REQUEST: number;
export const MAX_ACCEPTED_PER_REQUEST: number;
export const MAX_DOC_POSTS: number;
export const CONTEST_SIZE: number;

export function normalizeForFilter(text: string): string;
export function checkText(text: string): string | null;
export function changedWords(original: string, corrected: string): number;
export function validateSalonWrite(input: {
  salonId: string;
  uid: string;
  payload: unknown;
  existing?: { posts?: unknown[]; accepted?: string[] };
  now?: string;
}):
  | { ok: true; posts: Record<string, unknown>[]; accepted: string[]; changed: boolean }
  | { ok: false; error: string };
export function validateChallengeWrite(input: {
  uid: string;
  payload: unknown;
  now?: string;
}):
  | { ok: true; entry: { id: string; country: string; weekKey: string; score: number; at: string } }
  | { ok: false; error: string };
export function mergeSalonDoc(
  existing: { posts?: Record<string, unknown>[]; accepted?: string[] } | undefined,
  added: { posts?: Record<string, unknown>[]; accepted?: string[] } | undefined,
): { posts: Record<string, unknown>[]; accepted: string[] };
export function fromFirestoreValue(value: unknown): unknown;
export function fromFirestoreFields(fields: Record<string, unknown> | undefined): Record<string, unknown>;
export function toFirestoreFields(obj: Record<string, unknown>): Record<string, unknown>;
