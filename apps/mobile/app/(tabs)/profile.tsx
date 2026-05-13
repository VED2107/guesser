import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Container, Text, Avatar, Badge } from '@cipher-clash/ui';
import { colors } from '@cipher-clash/ui/tokens';

export default function ProfileScreen() {
  return (
    <Container>
      <View style={styles.content}>
        <Avatar name="Agent" size="xl" />
        <Text preset="h2">Agent Shadow</Text>
        <Text preset="body" color={colors.text.secondary}>@agent_shadow</Text>
        <View style={styles.stats}>
          <Badge label="0 Wins" variant="blue" />
          <Badge label="0 Games" variant="neutral" />
        </View>
      </View>
    </Container>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 80, alignItems: 'center', gap: 12 },
  stats: { flexDirection: 'row', gap: 8, marginTop: 16 },
});
