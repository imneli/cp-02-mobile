import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import { Button } from '@/components/Button';
import { BrutoLogo } from '@/components/BrutoLogo';
import { Theme } from '@/constants/theme';
import { useAuth } from '@/context/auth';

export default function LoginScreen() {
  const { login, isLoggedIn } = useAuth();
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [focusedField, setFocusedField] = useState<string | null>(null);

  useEffect(() => {
    if (isLoggedIn) router.replace('/');
  }, [isLoggedIn]);

  function handleLogin() {
    const ok = login(username.trim(), password);
    if (ok) {
      router.replace('/');
    } else {
      Alert.alert('ERRO', 'Usuário ou senha inválidos');
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.outer}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        bounces={false}
      >
        <View style={styles.logoArea}>
          <BrutoLogo size="lg" />
        </View>

        <View style={styles.form}>
          <TextInput
            style={[styles.input, focusedField === 'user' && styles.inputFocused]}
            placeholder="usuário"
            placeholderTextColor={Theme.textMuted}
            autoCapitalize="none"
            value={username}
            onChangeText={setUsername}
            onFocus={() => setFocusedField('user')}
            onBlur={() => setFocusedField(null)}
          />
          <TextInput
            style={[styles.input, focusedField === 'pass' && styles.inputFocused]}
            placeholder="senha"
            placeholderTextColor={Theme.textMuted}
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            onSubmitEditing={handleLogin}
            onFocus={() => setFocusedField('pass')}
            onBlur={() => setFocusedField(null)}
          />
          <Button label="Entrar" onPress={handleLogin} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  outer: {
    flex: 1,
    backgroundColor: Theme.background,
  },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingVertical: 48,
    gap: 48,
  },
  logoArea: {
    alignItems: 'center',
  },
  form: {
    gap: 12,
  },
  input: {
    fontFamily: Theme.fontBody,
    fontSize: 16,
    color: Theme.text,
    backgroundColor: Theme.background,
    borderWidth: 1,
    borderColor: Theme.border,
    borderRadius: 0,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  inputFocused: {
    borderColor: Theme.accent,
  },
});
