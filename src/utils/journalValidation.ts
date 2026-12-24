import type { JournalEntryInput } from '../store/useJournalStore';

export type JournalField = 'recipe' | 'photo' | 'date' | 'rating';
export type JournalErrors = Partial<Record<JournalField, string>>;

const pad = (value: number) => String(value).padStart(2, '0');

/** ISO date -> "JJ/MM/AAAA", the format typed in the form. */
export function formatDate(iso: string): string {
  const date = new Date(iso);
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
}

/** "JJ/MM/AAAA" -> Date, or `null` when the day does not exist (31/02...). */
export function parseDate(text: string): Date | null {
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(text.trim());
  if (!match) {
    return null;
  }
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  // Noon, so the time zone never moves the day
  const date = new Date(year, month - 1, day, 12);
  const sameDay =
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day;
  return sameDay ? date : null;
}

export interface JournalDraft {
  recipe: { id: string; title: string } | null;
  photoUri: string;
  dateText: string;
  rating: number;
  comment: string;
}

export type JournalValidation =
  | { isValid: true; input: JournalEntryInput }
  | { isValid: false; errors: JournalErrors };

/** Checks the form; when it is valid, gives what the store expects. */
export function validateJournalDraft(
  draft: JournalDraft,
  today: Date = new Date(),
): JournalValidation {
  const errors: JournalErrors = {};

  if (!draft.recipe) {
    errors.recipe = 'Choisissez la recette réalisée.';
  }
  if (!draft.photoUri) {
    errors.photo = 'Ajoutez une photo du plat.';
  }
  const date = parseDate(draft.dateText);
  if (!date) {
    errors.date = 'Date invalide (format JJ/MM/AAAA).';
  } else if (
    date.getTime() >
    new Date(today.getFullYear(), today.getMonth(), today.getDate(), 12).getTime()
  ) {
    errors.date = 'La date ne peut pas être dans le futur.';
  }
  if (!Number.isInteger(draft.rating) || draft.rating < 1 || draft.rating > 5) {
    errors.rating = 'Donnez une note de 1 à 5.';
  }

  if (!draft.recipe || !date || Object.keys(errors).length > 0) {
    return { isValid: false, errors };
  }
  return {
    isValid: true,
    input: {
      recipeId: draft.recipe.id,
      recipeTitle: draft.recipe.title,
      photoUri: draft.photoUri,
      date: date.toISOString(),
      rating: draft.rating,
      comment: draft.comment.trim(),
    },
  };
}
