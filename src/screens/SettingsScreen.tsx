import React from 'react';
import {StyleSheet, Text} from 'react-native';
import {Button, Screen} from '../components/common';
import {theme} from '../styles/theme';
import {useAppDispatch, useAppSelector} from '../store/hooks';
import {logout, resetOnboarding} from '../store/slices/appSlice';

const SettingsScreen = () => {
  const dispatch = useAppDispatch();
  const token = useAppSelector(state => state.app.accessToken);

  return (
    <Screen>
      <Text style={styles.title}>Settings</Text>
      <Text style={styles.subtitle}>Token set: {String(Boolean(token))}</Text>

      <Button label="Reset onboarding" onPress={() => dispatch(resetOnboarding())} />
      <Button label="Logout" onPress={() => dispatch(logout())} />
    </Screen>
  );
};

const styles = StyleSheet.create({
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: theme.colors.text,
  },
  subtitle: {
    fontSize: 14,
    color: theme.colors.mutedText,
  },
});

export default SettingsScreen;
