import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Container, Text, Button, Input } from '@cipher-clash/ui';
import { colors } from '@cipher-clash/ui/tokens';

export default function UsernameSetupScreen() {
  const router = useRouter();

  return (
    <Container>
      <View style={styles.content}>
        <Text preset="h2">Choose Your Codename</Text>
        <Text preset="body" color={colors.text.secondary}>
          This is how other agents will identify you
        </Text>
        <View style={styles.form}>
          <Input label="Codename" placeholder="Agent_Shadow" autoCapitalize="none" />
          <Button title="Continue" onPress={() => router.replace('/(tabs)/home')} />
        </View>
      </View>
    </Container>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 80, gap: 8 },
  form: { marginTop: 32, gap: 16 },
});
