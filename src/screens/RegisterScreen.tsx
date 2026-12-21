import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppLayout, Button, Input, Text } from '../components';
import { useTheme } from '../hooks/useTheme';
import type { AuthStackScreenProps } from '../navigation/types';
import { AUTH_ERRORS, useAuthStore } from '../store/useAuthStore';
import {
  PASSWORD_MIN_LENGTH,
  validateRegisterForm,
  type RegisterForm,
} from '../utils/authValidation';

type Field = keyof RegisterForm;

const EMPTY_FORM: RegisterForm = {
  name: '',
  email: '',
  password: '',
  confirmation: '',
};

const ALL_TOUCHED: Record<Field, boolean> = {
  name: true,
  email: true,
  password: true,
  confirmation: true,
};

/** Registration form. The store opens the session, so no `navigate` here. */
export function RegisterScreen({
  navigation,
}: AuthStackScreenProps<'Register'>): React.JSX.Element {
  const { theme } = useTheme();
  const register = useAuthStore(state => state.register);
  const resetStatus = useAuthStore(state => state.resetStatus);
  const loading = useAuthStore(state => state.status === 'loading');
  const storeError = useAuthStore(state => state.error);

  const [form, setForm] = useState(EMPTY_FORM);
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});

  // Do not keep an old error when the screen opens
  useEffect(() => resetStatus(), [resetStatus]);

  const errors = validateRegisterForm(form);
  const emailTaken = storeError === AUTH_ERRORS.emailTaken;

  const fieldProps = (field: Field) => ({
    value: form[field],
    onChangeText: (value: string) => {
      setForm(current => ({ ...current, [field]: value }));
      if (storeError) {
        resetStatus();
      }
    },
    // A field shows its error only once the user has left it
    onBlur: () => setTouched(current => ({ ...current, [field]: true })),
    error: touched[field] ? errors[field] : undefined,
    editable: !loading,
  });

  const submit = async () => {
    setTouched(ALL_TOUCHED);
    if (Object.keys(errors).length > 0) {
      return;
    }
    await register({
      name: form.name,
      email: form.email,
      password: form.password,
    });
  };

  const emailProps = fieldProps('email');

  return (
    <AppLayout
      header={{
        title: 'Inscription',
        showBack: true,
        onBack: () => navigation.goBack(),
      }}
      edges={['top', 'bottom', 'left', 'right']}
      scrollable
      padded
    >
      <View style={[styles.form, { gap: theme.spacing.md }]}>
        <Input
          label="Nom"
          placeholder="Votre nom"
          autoCapitalize="words"
          autoComplete="name"
          {...fieldProps('name')}
        />
        <Input
          label="Email"
          placeholder="nom@exemple.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          {...emailProps}
          error={emailProps.error ?? (emailTaken ? storeError : undefined)}
        />
        <Input
          label="Mot de passe"
          helperText={`Au moins ${PASSWORD_MIN_LENGTH} caractères`}
          secureTextEntry
          autoCapitalize="none"
          autoComplete="new-password"
          {...fieldProps('password')}
        />
        <Input
          label="Confirmer le mot de passe"
          secureTextEntry
          autoCapitalize="none"
          autoComplete="new-password"
          {...fieldProps('confirmation')}
        />

        {storeError && !emailTaken ? (
          <Text color="error">{storeError}</Text>
        ) : null}

        <Button title="Créer mon compte" loading={loading} onPress={submit} />
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  form: {
    width: '100%',
  },
});
