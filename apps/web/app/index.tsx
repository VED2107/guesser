import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Button, Container } from '@cipher-clash/ui';
import { colors } from '@cipher-clash/ui/tokens';

export default function WebHome() {
  return (
    <Container style={styles.container}>
      <View style={styles.content}>
        <Text preset="h1" style={{ color: colors.accent, letterSpacing: 4 }}>
          CIPHER CLASH
        </Text>
        <Text preset="body" color={colors.text.secondary}>
          The ultimate word-association game. Coming soon to web.
        </Text>
        <Button title="Play Now" onPress={() => {}} />
      </View>
    </Container>
  );
}

const styles = StyleSheet.create({
  container: { justifyContent: 'center', alignItems: 'center' },
  content: { alignItems: 'center', gap: 16 },
});
