import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
  ACCESS_TOKEN: 'access_token',
} as const;

export const storage = {
  async setAccessToken(token: string) {
    await AsyncStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, token);
  },

  async getAccessToken() {
    return AsyncStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
  },

  async clearAccessToken() {
    await AsyncStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
  },
};
