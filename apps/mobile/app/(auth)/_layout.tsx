import React from 'react';
import { Stack } from 'expo-router';
import { colors } from '@cipher-clash/ui/tokens';

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background.dark },
      }}
    />
  );
}
