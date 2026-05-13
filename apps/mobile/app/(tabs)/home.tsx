import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Container, Text, Button } from '@cipher-clash/ui';
import { colors } from '@cipher-clash/ui/tokens';

export default function HomeScreen() {
  const router = useRouter();

  return (
    <Container style={styles.container}>
      <View style={styles.header}>
        <Text preset="h1" style={{ color: colors.accent, letterSpacing: 2 }}>CIPHER CLASH</Text>
        <Text preset="bodySm" color={colors.text.secondary}>Decode. Strategize. Win.</Text>
      </View>
      <View style={styles.actions}>
        <Button title="Play Now" size="lg" onPress={() => router.push('/room/quick-match')} />
        <View style={styles.row}>
          <Button title="Create Room" variant="secondary" onPress={() => router.push('/room/new')} style={styles.halfButton} />
          <Button title="Join Room" variant="secondary" onPress={() => {}} style={styles.halfButton} />
        </View>
      </View>
    </Container>
  );
}

const styles = StyleSheet.create({
  container: { justifyContent: 'center', alignItems: 'center', gap: 48 },
  header: { alignItems: 'center', gap: 8 },
  actions: { width: '100%', paddingHorizontal: 24, gap: 12 },
  row: { flexDirection: 'row', gap: 12 },
  halfButton: { flex: 1 },
});
