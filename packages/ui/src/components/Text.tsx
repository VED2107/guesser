import React from 'react';
import { Text as RNText, StyleSheet, type TextProps as RNTextProps } from 'react-native';
import { typography } from '../tokens/typography';
import { colors } from '../tokens/colors';

type TextPreset = keyof typeof typography;

interface TextProps extends RNTextProps {
  preset?: TextPreset;
  color?: string;
}

export function Text({ preset = 'body', color, style, children, ...props }: TextProps) {
  const presetStyle = typography[preset];
  return (
    <RNText
      style={[
        styles.base,
        {
          fontFamily: presetStyle.fontFamily,
          fontSize: presetStyle.fontSize,
          fontWeight: presetStyle.fontWeight,
          lineHeight: presetStyle.lineHeight,
        },
        color ? { color } : undefined,
        style,
      ]}
      {...props}
    >
      {children}
    </RNText>
  );
}

const styles = StyleSheet.create({
  base: { color: colors.text.primary },
});
