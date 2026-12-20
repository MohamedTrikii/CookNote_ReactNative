import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppLayout, Button, Input, Text } from '../components';
import { useTheme } from '../hooks/useTheme';
import type { AuthStackScreenProps } from '../navigation/types';
import { useAuthStore } from '../store/useAuthStore';

/** Login form. The store opens the session, so no `navigate` here. */
export function LoginScreen({
  navigation,
}: AuthStackScreenProps<'Login'>): React.JSX.Element {
  const { theme } = useTheme();
  const login = useAuthStore(state => state.login);
  const resetStatus = useAuthStore(state => state.resetStatus);
  const loading = useAuthStore(state => state.status === 'loading');
  const storeError = useAuthStore(state => state.error);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);

  // This screen stays mounted under Register: clear its error when coming back
  useEffect(
    () => navigation.addListener('focus', resetStatus),
    [navigation, resetStatus],
  );

  const emailMissing = !email.trim();
  const passwordMissing = !password;

  const change = (setValue: (value: string) => void) => (value: string) => {
    setValue(value);
    if (storeError) {
      resetStatus();
    }
  };

  const submit = async () => {
    setSubmitted(true);
    if (emailMissing || passwordMissing) {
      return;
    }
    await login(email, password);
  };

  return (
    <AppLayout
      header={{ title: 'Connexion' }}
      edges={['top', 'bottom', 'left', 'right']}
      scrollable
      padded
    >
      <View style={[styles.form, { gap: theme.spacing.md }]}>
        <Input
          label="Email"
          placeholder="nom@exemple.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          value={email}
          onChangeText={change(setEmail)}
          error={submitted && emailMissing ? "L'email est requis." : undefined}
          editable={!loading}
        />
        <Input
          label="Mot de passe"
          secureTextEntry={!passwordVisible}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="current-password"
          value={password}
          onChangeText={change(setPassword)}
          error={
            submitted && passwordMissing
              ? 'Le mot de passe est requis.'
              : undefined
          }
          editable={!loading}
          rightElement={
            <Pressable
              onPress={() => setPasswordVisible(visible => !visible)}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={
                passwordVisible
                  ? 'Masquer le mot de passe'
                  : 'Afficher le mot de passe'
              }
            >
              <Text variant="label" color="primary">
                {passwordVisible ? 'Masquer' : 'Afficher'}
              </Text>
            </Pressable>
          }
        />

        {storeError ? <Text color="error">{storeError}</Text> : null}

        <Button title="Se connecter" loading={loading} onPress={submit} />
        <Button
          title="Créer un compte"
          variant="outline"
          disabled={loading}
          onPress={() => navigation.navigate('Register')}
        />
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  form: {
    width: '100%',
  },
});
