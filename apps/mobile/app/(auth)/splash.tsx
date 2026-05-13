import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Container, Text } from '@cipher-clash/ui';
import { colors } from '@cipher-clash/ui/tokens';

export default function SplashScreen() {
  return (
    <Container style={styles.container}>
      <View style={styles.content}>
        <Text preset="h1" style={styles.title}>CIPHER CLASH</Text>
        <Text preset="body" color={colors.text.secondary}>
          Decode. Strategize. Win.
        </Text>
      </View>
    </Container>
  );
}

const styles = StyleSheet.create({
  container: { justifyContent: 'center', alignItems: 'center' },
  content: { alignItems: 'center', gap: 12 },
  title: { color: colors.accent, letterSpacing: 4 },
});
