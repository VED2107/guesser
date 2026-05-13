import React from 'react';
import { View, Image, StyleSheet, type ImageSourcePropType } from 'react-native';
import { Text } from './Text';
import { colors } from '../tokens/colors';

type AvatarSize = 'sm' | 'md' | 'lg' | 'xl';

interface AvatarProps {
  source?: ImageSourcePropType;
  name?: string;
  size?: AvatarSize;
  teamColor?: 'red' | 'blue';
}

const sizeMap: Record<AvatarSize, number> = { sm: 32, md: 40, lg: 56, xl: 80 };

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function Avatar({ source, name, size = 'md', teamColor }: AvatarProps) {
  const dim = sizeMap[size];
  const borderColor = teamColor === 'red' ? colors.teamRed.primary : teamColor === 'blue' ? colors.teamBlue.primary : colors.border;

  return (
    <View style={[styles.container, { width: dim, height: dim, borderRadius: dim / 2, borderColor }]}>
      {source ? (
        <Image source={source} style={{ width: dim - 4, height: dim - 4, borderRadius: (dim - 4) / 2 }} />
      ) : (
        <Text preset="caption" style={{ fontSize: dim * 0.35 }}>
          {name ? getInitials(name) : '?'}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 2,
    backgroundColor: colors.surface.dark,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
