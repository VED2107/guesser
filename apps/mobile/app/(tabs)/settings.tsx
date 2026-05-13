import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Container, Text, Button } from '@cipher-clash/ui';
import { colors } from '@cipher-clash/ui/tokens';

export default function SettingsScreen() {
  return (
    <Container>
      <View style={styles.content}>
        <Text preset="h2">Settings</Text>
        <Text preset="body" color={colors.text.secondary}>App configuration</Text>
        <View style={styles.section}>
          <Button title="Sign Out" variant="danger" onPress={() => {}} />
        </View>
      </View>
    </Container>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: 80, gap: 12 },
  section: { marginTop: 32, gap: 16 },
});
