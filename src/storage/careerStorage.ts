import AsyncStorage from '@react-native-async-storage/async-storage';
import {JobCategory} from '../types';

const KEY = '@ethio_exam_prep/career_v1';

export async function loadCareer(): Promise<JobCategory | null> {
  try {
    const value = await AsyncStorage.getItem(KEY);
    return (value as JobCategory) || null;
  } catch {
    return null;
  }
}

export async function saveCareer(career: JobCategory): Promise<void> {
  await AsyncStorage.setItem(KEY, career);
}
