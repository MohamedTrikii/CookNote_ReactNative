import { validateRegisterForm } from '../src/utils/authValidation';

const valid = {
  name: 'Sami',
  email: 'sami@example.com',
  password: 'motdepasse',
  confirmation: 'motdepasse',
};

describe('validateRegisterForm (F1)', () => {
  it('accepts a valid form', () => {
    expect(validateRegisterForm(valid)).toEqual({});
  });

  it('returns one error per empty field', () => {
    const errors = validateRegisterForm({
      name: '  ',
      email: '',
      password: '',
      confirmation: '',
    });
    expect(Object.keys(errors)).toEqual([
      'name',
      'email',
      'password',
      'confirmation',
    ]);
  });

  it.each([
    'sami',
    'sami@',
    '@example.com',
    'sami@example',
    'sa mi@example.com',
  ])('refuses the email "%s"', email => {
    expect(validateRegisterForm({ ...valid, email })).toEqual({
      email: "L'email n'est pas valide.",
    });
  });

  it('needs 8 characters in the password', () => {
    const check = (password: string) =>
      validateRegisterForm({ ...valid, password, confirmation: password });
    expect(check('1234567').password).toContain('8 caractères');
    expect(check('12345678')).toEqual({});
  });

  it('refuses a different confirmation', () => {
    expect(
      validateRegisterForm({ ...valid, confirmation: 'autrechose' }),
    ).toEqual({ confirmation: 'Les mots de passe ne sont pas identiques.' });
  });
});
