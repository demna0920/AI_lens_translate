
import { SupportedLanguage } from './types';

export const LANGUAGE_OPTIONS = [
  { value: SupportedLanguage.KOREAN, label: '한국어 (Korean)', flag: '🇰🇷' },
  { value: SupportedLanguage.ENGLISH, label: '영어 (English)', flag: '🇺🇸' },
  { value: SupportedLanguage.JAPANESE, label: '일본어 (Japanese)', flag: '🇯🇵' },
  { value: SupportedLanguage.CHINESE, label: '중국어 (Chinese)', flag: '🇨🇳' },
  { value: SupportedLanguage.SPANISH, label: '스페인어 (Spanish)', flag: '🇪🇸' },
  { value: SupportedLanguage.FRENCH, label: '프랑스어 (French)', flag: '🇫🇷' },
  { value: SupportedLanguage.GERMAN, label: '독일어 (German)', flag: '🇩🇪' },
  { value: SupportedLanguage.VIETNAMESE, label: '베트남어 (Vietnamese)', flag: '🇻🇳' },
  { value: SupportedLanguage.THAI, label: '태국어 (Thai)', flag: '🇹🇭' },
];

export const MAX_FILE_SIZE_MB = 10;
export const ACCEPTED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/heic', 'image/heif'];
// PDF removed for Image Editing mode
export const ACCEPTED_PDF_TYPES: string[] = [];
export const DEFAULT_DAILY_LIMIT = 50;
export const DEFAULT_RPM_LIMIT = 5;
export const FREE_TRIAL_LIMIT = 3;
