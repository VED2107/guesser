import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Container, Text, Button } from '@cipher-clash/ui';
import { colors } from '@cipher-clash/ui/tokens';

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <Container style={styles.container}>
      <View style={styles.content}>
        <Text preset="h1">Welcome to</Text>
        <Text preset="h1" style={{ color: colors.accent }}>Cipher Clash</Text>
        <Text preset="body" color={colors.text.secondary} style={styles.subtitle}>
          The ultimate word-association game. Outsmart your opponents.
        </Text>
      </View>
      <View style={styles.actions}>
        <Button title="Get Started" onPress={() => router.push('/(auth)/login')} />
      </View>
    </Container>
  );
}

const styles = StyleSheet.create({
  container: { justifyContent: 'space-between', paddingVertical: 64 },
  content: { alignItems: 'center', gap: 8, marginTop: 120 },
  subtitle: { textAlign: 'center', marginTop: 16, paddingHorizontal: 32 },
  actions: { paddingHorizontal: 24, gap: 12 },
});
