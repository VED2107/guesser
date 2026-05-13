import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Container, Text, Button, Input } from '@cipher-clash/ui';
import { colors } from '@cipher-clash/ui/tokens';

export default function LoginScreen() {
  const router = useRouter();

  return (
    <Container>
      <View style={styles.content}>
        <Text preset="h2">Sign In</Text>
        <Text preset="body" color={colors.text.secondary}>
          Enter your credentials to continue
        </Text>
        <View style={styles.form}>
          <Input label="Email" placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" />
          <Input label="Password" placeholder="Your password" secureTextEntry />
          <Button title="Sign In" onPress={() => router.replace('/(tabs)/home')} />
          <Button title="Create Account" variant="secondary" onPress={() => router.push('/(auth)/username-setup')} />
        </View>
      </View>
    </Container>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 80, gap: 8 },
  form: { marginTop: 32, gap: 16 },
});
