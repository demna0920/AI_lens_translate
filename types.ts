
export enum SupportedLanguage {
  KOREAN = 'Korean',
  ENGLISH = 'English',
  JAPANESE = 'Japanese',
  CHINESE = 'Chinese (Simplified)',
  SPANISH = 'Spanish',
  FRENCH = 'French',
  GERMAN = 'German',
  VIETNAMESE = 'Vietnamese',
  THAI = 'Thai'
}

export type UILanguage = 'ko' | 'en';

export interface FileData {
  file: File;
  previewUrl: string | null;
  base64: string;
  mimeType: string;
  width: number;
  height: number;
}

export interface User {
  id: string;
  email: string;
  credits: number;
  isPro: boolean;
}

export enum AppStatus {
  IDLE = 'IDLE',
  PROCESSING_FILE = 'PROCESSING_FILE',
  READY_TO_TRANSLATE = 'READY_TO_TRANSLATE',
  TRANSLATING = 'TRANSLATING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}
