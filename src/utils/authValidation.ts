export const PASSWORD_MIN_LENGTH = 8;

export interface RegisterForm {
  name: string;
  email: string;
  password: string;
  confirmation: string;
}

export type RegisterErrors = Partial<Record<keyof RegisterForm, string>>;

// Something before and after the @, then a dot: enough for a local account
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Returns one message per invalid field, or an empty object. */
export function validateRegisterForm(form: RegisterForm): RegisterErrors {
  const errors: RegisterErrors = {};

  if (!form.name.trim()) {
    errors.name = 'Le nom est requis.';
  }

  const email = form.email.trim();
  if (!email) {
    errors.email = "L'email est requis.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "L'email n'est pas valide.";
  }

  if (!form.password) {
    errors.password = 'Le mot de passe est requis.';
  } else if (form.password.length < PASSWORD_MIN_LENGTH) {
    errors.password = `Le mot de passe doit contenir au moins ${PASSWORD_MIN_LENGTH} caractères.`;
  }

  if (!form.confirmation) {
    errors.confirmation = 'La confirmation est requise.';
  } else if (form.confirmation !== form.password) {
    errors.confirmation = 'Les mots de passe ne sont pas identiques.';
  }

  return errors;
}
