import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Container, Text, Button, Badge } from '@cipher-clash/ui';
import { colors } from '@cipher-clash/ui/tokens';

export default function RoomScreen() {
  const { roomId } = useLocalSearchParams<{ roomId: string }>();
  const router = useRouter();

  return (
    <Container>
      <View style={styles.content}>
        <Text preset="h2">Room Lobby</Text>
        <Badge label={`Room: ${roomId}`} variant="neutral" />
        <Text preset="body" color={colors.text.secondary}>
          Waiting for players to join...
        </Text>
        <View style={styles.players}>
          <Text preset="h4">Players (0/8)</Text>
          <Text preset="bodySm" color={colors.text.muted}>No players yet</Text>
        </View>
        <View style={styles.actions}>
          <Button title="Start Game" onPress={() => router.push('/game/new-game')} />
          <Button title="Leave Room" variant="ghost" onPress={() => router.back()} />
        </View>
      </View>
    </Container>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 80, gap: 16 },
  players: { marginTop: 24, gap: 8 },
  actions: { marginTop: 32, gap: 12 },
});
