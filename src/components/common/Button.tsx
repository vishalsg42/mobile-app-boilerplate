import React from 'react';
import {Pressable, StyleSheet, Text} from 'react-native';
import {theme} from '../../styles/theme';

type ButtonProps = {
  label: string;
  onPress: () => void;
};

const Button = ({label, onPress}: ButtonProps) => (
  <Pressable style={styles.button} onPress={onPress}>
    <Text style={styles.label}>{label}</Text>
  </Pressable>
);

const styles = StyleSheet.create({
  button: {
    backgroundColor: theme.colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: theme.radius.md,
  },
  label: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default Button;
