import React from 'react';
import { Pressable, StyleSheet, type ViewStyle } from 'react-native';
import { Text } from './Text';
import { colors } from '../tokens/colors';
import { radius } from '../tokens/radius';
import { spacing } from '../tokens/spacing';

type CardType = 'red' | 'blue' | 'neutral' | 'assassin';

interface CardProps {
  word: string;
  type?: CardType;
  revealed?: boolean;
  onPress?: () => void;
  style?: ViewStyle;
}

const revealedColors: Record<CardType, string> = {
  red: colors.teamRed.primary,
  blue: colors.teamBlue.primary,
  neutral: colors.neutral.primary,
  assassin: colors.assassin.primary,
};

export function Card({ word, type = 'neutral', revealed = false, onPress, style }: CardProps) {
  const backgroundColor = revealed ? revealedColors[type] : colors.card.unrevealed;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.container,
        { backgroundColor },
        pressed && styles.pressed,
        style,
      ]}
    >
      <Text preset="cardWord" style={styles.word}>
        {word.toUpperCase()}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
  },
  word: { textAlign: 'center', textTransform: 'uppercase' },
  pressed: { transform: [{ scale: 0.95 }] },
});
