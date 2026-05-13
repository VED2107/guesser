import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Container, Text, Card, Badge, Button } from '@cipher-clash/ui';
import { colors } from '@cipher-clash/ui/tokens';

const PLACEHOLDER_WORDS = [
  'CIPHER', 'SHADOW', 'RAVEN', 'NEXUS', 'GHOST',
  'DELTA', 'OMEGA', 'VIPER', 'STORM', 'ECHO',
  'FROST', 'BLAZE', 'HAWK', 'COBRA', 'TITAN',
  'LUNAR', 'SOLAR', 'PULSE', 'ORBIT', 'APEX',
  'DRIFT', 'SURGE', 'PRISM', 'CRYPT', 'FLUX',
];

export default function GameScreen() {
  const { gameId } = useLocalSearchParams<{ gameId: string }>();
  const router = useRouter();

  return (
    <Container padded={false}>
      <View style={styles.scoreBar}>
        <Badge label="Red: 0/9" variant="red" />
        <Text preset="caption" color={colors.text.muted}>Game: {gameId}</Text>
        <Badge label="Blue: 0/8" variant="blue" />
      </View>
      <View style={styles.grid}>
        {PLACEHOLDER_WORDS.map((word, i) => (
          <Card key={i} word={word} style={styles.card} />
        ))}
      </View>
      <View style={styles.clueBar}>
        <Text preset="body" color={colors.text.secondary}>Waiting for Spymaster clue...</Text>
        <Button title="End Turn" variant="secondary" size="sm" onPress={() => router.push(`/post-game/${gameId}`)} />
      </View>
    </Container>
  );
}

const styles = StyleSheet.create({
  scoreBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  grid: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 8,
    gap: 4,
    justifyContent: 'center',
    alignContent: 'center',
  },
  card: { width: '18.5%', aspectRatio: 1.2 },
  clueBar: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});
