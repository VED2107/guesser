import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Container, Text, Button, Badge } from '@cipher-clash/ui';
import { colors } from '@cipher-clash/ui/tokens';

export default function PostGameScreen() {
  const { gameId } = useLocalSearchParams<{ gameId: string }>();
  const router = useRouter();

  return (
    <Container style={styles.container}>
      <View style={styles.content}>
        <Text preset="h1" style={{ color: colors.accent }}>Game Over</Text>
        <Text preset="body" color={colors.text.secondary}>Game: {gameId}</Text>
        <View style={styles.result}>
          <Badge label="Red Team Wins!" variant="red" />
        </View>
        <View style={styles.stats}>
          <Text preset="h4">Final Score</Text>
          <View style={styles.scoreRow}>
            <Badge label="Red: 9/9" variant="red" />
            <Badge label="Blue: 5/8" variant="blue" />
          </View>
        </View>
      </View>
      <View style={styles.actions}>
        <Button title="Play Again" onPress={() => router.replace('/(tabs)/home')} />
        <Button title="Back to Home" variant="ghost" onPress={() => router.replace('/(tabs)/home')} />
      </View>
    </Container>
  );
}

const styles = StyleSheet.create({
  container: { justifyContent: 'space-between', paddingVertical: 64 },
  content: { alignItems: 'center', gap: 16, marginTop: 80 },
  result: { marginTop: 24 },
  stats: { marginTop: 32, alignItems: 'center', gap: 12 },
  scoreRow: { flexDirection: 'row', gap: 12 },
  actions: { paddingHorizontal: 24, gap: 12 },
});
