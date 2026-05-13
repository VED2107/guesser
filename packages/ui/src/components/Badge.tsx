import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text } from './Text';
import { colors } from '../tokens/colors';
import { radius } from '../tokens/radius';
import { spacing } from '../tokens/spacing';

type BadgeVariant = 'red' | 'blue' | 'neutral';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
}

const variantStyles: Record<BadgeVariant, { bg: string; border: string; text: string }> = {
  red: { bg: colors.teamRed.surface, border: colors.teamRed.primary, text: colors.teamRed.primary },
  blue: { bg: colors.teamBlue.surface, border: colors.teamBlue.primary, text: colors.teamBlue.primary },
  neutral: { bg: colors.surface.dark, border: colors.border, text: colors.text.secondary },
};

export function Badge({ label, variant = 'neutral' }: BadgeProps) {
  const v = variantStyles[variant];

  return (
    <View style={[styles.container, { backgroundColor: v.bg, borderColor: v.border }]}>
      <Text preset="caption" color={v.text}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: radius.full,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    alignSelf: 'flex-start',
  },
});
