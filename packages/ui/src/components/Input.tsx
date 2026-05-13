import React, { useState } from 'react';
import { View, TextInput, StyleSheet, type TextInputProps } from 'react-native';
import { Text } from './Text';
import { colors } from '../tokens/colors';
import { radius } from '../tokens/radius';
import { spacing } from '../tokens/spacing';
import { typography } from '../tokens/typography';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
}

export function Input({ label, error, style, ...props }: InputProps) {
  const [focused, setFocused] = useState(false);

  const borderColor = error ? colors.error : focused ? colors.accent : colors.border;

  return (
    <View style={styles.wrapper}>
      {label && (
        <Text preset="caption" color={colors.text.secondary} style={styles.label}>
          {label}
        </Text>
      )}
      <TextInput
        placeholderTextColor={colors.text.muted}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[styles.input, { borderColor }, style]}
        {...props}
      />
      {error && (
        <Text preset="caption" color={colors.error} style={styles.error}>
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.xs },
  label: { marginBottom: spacing.xs },
  input: {
    backgroundColor: colors.surface.dark,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    color: colors.text.primary,
    fontFamily: typography.body.fontFamily,
    fontSize: typography.body.fontSize,
  },
  error: { marginTop: spacing.xs },
});
