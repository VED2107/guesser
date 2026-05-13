import React from 'react';
import {
  Modal as RNModal,
  View,
  Pressable,
  StyleSheet,
  type ModalProps as RNModalProps,
} from 'react-native';
import { colors } from '../tokens/colors';
import { radius } from '../tokens/radius';
import { spacing } from '../tokens/spacing';

type ModalVariant = 'centered' | 'bottom-sheet';

interface ModalProps extends Omit<RNModalProps, 'transparent'> {
  variant?: ModalVariant;
  onClose?: () => void;
  children: React.ReactNode;
}

export function Modal({
  variant = 'centered',
  onClose,
  children,
  ...props
}: ModalProps) {
  return (
    <RNModal transparent animationType={variant === 'bottom-sheet' ? 'slide' : 'fade'} {...props}>
      <Pressable
        style={[styles.backdrop, variant === 'bottom-sheet' && styles.backdropBottom]}
        onPress={onClose}
      >
        <Pressable
          style={[styles.content, variant === 'bottom-sheet' && styles.bottomSheet]}
          onPress={(e) => e.stopPropagation()}
        >
          {children}
        </Pressable>
      </Pressable>
    </RNModal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: '#00000080',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backdropBottom: { justifyContent: 'flex-end' },
  content: {
    backgroundColor: colors.surface.dark,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    width: '85%',
    maxHeight: '80%',
  },
  bottomSheet: {
    width: '100%',
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
  },
});
