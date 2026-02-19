import React from 'react';
import {StyleSheet, Text} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {Button, Screen} from '../components/common';
import {ENV} from '../config/env';
import {theme} from '../styles/theme';
import {RootStackParamList} from '../navigation/types';
import {useAppDispatch, useAppSelector} from '../store/hooks';
import {completeOnboarding} from '../store/slices/appSlice';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

const HomeScreen = ({navigation}: Props) => {
  const dispatch = useAppDispatch();
  const isOnboarded = useAppSelector(state => state.app.isOnboarded);

  return (
    <Screen>
      <Text style={styles.title}>{ENV.appName}</Text>
      <Text style={styles.subtitle}>Environment: {ENV.appEnv}</Text>
      <Text style={styles.subtitle}>API: {ENV.apiBaseUrl || 'not configured'}</Text>
      <Text style={styles.subtitle}>Onboarded: {String(isOnboarded)}</Text>

      <Button label="Complete onboarding" onPress={() => dispatch(completeOnboarding())} />
      <Button label="Go to settings" onPress={() => navigation.navigate('Settings')} />
    </Screen>
  );
};

const styles = StyleSheet.create({
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.text,
  },
  subtitle: {
    fontSize: 14,
    color: theme.colors.mutedText,
  },
});

export default HomeScreen;
