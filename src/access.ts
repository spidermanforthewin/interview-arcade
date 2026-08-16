import AsyncStorage from '@react-native-async-storage/async-storage';

export type AccessMode = 'guest' | 'account';
const ACCESS_KEY = '@interview-arcade/access-mode-v1';

export async function loadAccessMode(): Promise<AccessMode | null> {
  const value = await AsyncStorage.getItem(ACCESS_KEY);
  return value === 'guest' || value === 'account' ? value : null;
}

export async function saveAccessMode(mode: AccessMode) {
  await AsyncStorage.setItem(ACCESS_KEY, mode);
}
