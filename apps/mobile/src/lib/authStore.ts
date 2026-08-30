/**
 * JWT session storage. Uses expo-secure-store (encrypted keychain/keystore
 * storage) rather than AsyncStorage, since this holds an auth token.
 */

import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'wariplus_token';
const PHONE_KEY = 'wariplus_phone';
const ROLE_KEY = 'wariplus_role';

export type AuthRole = 'LEADER' | 'VOLUNTEER';

export async function getToken(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(TOKEN_KEY);
  } catch {
    return null;
  }
}

export async function setSession(token: string, phone: string, role: AuthRole): Promise<void> {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
  await SecureStore.setItemAsync(PHONE_KEY, phone);
  await SecureStore.setItemAsync(ROLE_KEY, role);
}

export async function clearSession(): Promise<void> {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
  await SecureStore.deleteItemAsync(PHONE_KEY);
  await SecureStore.deleteItemAsync(ROLE_KEY);
}

export async function getPhone(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync(PHONE_KEY);
  } catch {
    return null;
  }
}

export async function getRole(): Promise<AuthRole | null> {
  try {
    return (await SecureStore.getItemAsync(ROLE_KEY)) as AuthRole | null;
  } catch {
    return null;
  }
}
