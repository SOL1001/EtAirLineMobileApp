import AsyncStorage from '@react-native-async-storage/async-storage';
import {AuthUser} from '../types/auth';

const TOKEN_KEY = '@ethio_exam_prep/auth_token_v1';
const USER_KEY = '@ethio_exam_prep/auth_user_v1';

export async function loadAuthSession(): Promise<{
  token: string | null;
  user: AuthUser | null;
}> {
  try {
    const [token, rawUser] = await Promise.all([
      AsyncStorage.getItem(TOKEN_KEY),
      AsyncStorage.getItem(USER_KEY),
    ]);
    if (!token || !rawUser) {
      return {token: null, user: null};
    }
    return {token, user: JSON.parse(rawUser) as AuthUser};
  } catch {
    return {token: null, user: null};
  }
}

export async function saveAuthSession(
  token: string,
  user: AuthUser,
): Promise<void> {
  await AsyncStorage.multiSet([
    [TOKEN_KEY, token],
    [USER_KEY, JSON.stringify(user)],
  ]);
}

export async function clearAuthSession(): Promise<void> {
  await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
}
