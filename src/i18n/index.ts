import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import en from './en';
import hi from './hi';

void i18n.use(initReactI18next).init({
  compatibilityJSON: 'v4',
  resources: { en: { translation: en }, hi: { translation: hi } },
  lng: 'en',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

export async function hydrateLocale(): Promise<void> {
  const saved = await AsyncStorage.getItem('shramii.locale');
  if (saved === 'en' || saved === 'hi') await i18n.changeLanguage(saved);
}
export async function setLocale(locale: 'en' | 'hi'): Promise<void> {
  await i18n.changeLanguage(locale);
  await AsyncStorage.setItem('shramii.locale', locale);
}
export default i18n;
