export const SUPPORTED_LANGUAGES = [
  { code: 'en-GB', label: 'English (UK)', name: 'English (UK)' },
  { code: 'en-US', label: 'English (US)', name: 'English (US)' },
  { code: 'en-AU', label: 'English (Australia)', name: 'English (Australia)' },
  { code: 'es', label: 'Español', name: 'Spanish' }, { code: 'fr', label: 'Français', name: 'French' },
  { code: 'de', label: 'Deutsch', name: 'German' }, { code: 'it', label: 'Italiano', name: 'Italian' },
  { code: 'pt', label: 'Português', name: 'Portuguese' }, { code: 'nl', label: 'Nederlands', name: 'Dutch' },
  { code: 'pl', label: 'Polski', name: 'Polish' }, { code: 'sv', label: 'Svenska', name: 'Swedish' },
  { code: 'da', label: 'Dansk', name: 'Danish' }, { code: 'no', label: 'Norsk', name: 'Norwegian' },
  { code: 'fi', label: 'Suomi', name: 'Finnish' }, { code: 'el', label: 'Ελληνικά', name: 'Greek' },
  { code: 'tr', label: 'Türkçe', name: 'Turkish' }, { code: 'ru', label: 'Русский', name: 'Russian' },
  { code: 'uk', label: 'Українська', name: 'Ukrainian' }, { code: 'ar', label: 'العربية', name: 'Arabic' },
  { code: 'hi', label: 'हिन्दी', name: 'Hindi' }, { code: 'bn', label: 'বাংলা', name: 'Bengali' },
  { code: 'ur', label: 'اردو', name: 'Urdu' }, { code: 'zh', label: '中文（普通话）', name: 'Chinese (Mandarin)' },
  { code: 'ja', label: '日本語', name: 'Japanese' }, { code: 'ko', label: '한국어', name: 'Korean' },
  { code: 'th', label: 'ไทย', name: 'Thai' }, { code: 'vi', label: 'Tiếng Việt', name: 'Vietnamese' },
  { code: 'id', label: 'Bahasa Indonesia', name: 'Indonesian' }, { code: 'ms', label: 'Bahasa Melayu', name: 'Malay' },
  { code: 'sw', label: 'Kiswahili', name: 'Swahili' },
];
const supportedByPrefix = new Map(SUPPORTED_LANGUAGES.map(item => [item.code.toLowerCase().split('-')[0], item.code]));
export function getInitialLanguage(savedLanguage, browserLanguages = []) {
  if (SUPPORTED_LANGUAGES.some(item => item.code === savedLanguage)) return savedLanguage;
  for (const raw of browserLanguages) {
    const value = String(raw || '').toLowerCase();
    if (value.startsWith('en-')) return SUPPORTED_LANGUAGES.find(item => item.code.toLowerCase() === value)?.code || 'en-GB';
    const prefix = value.split('-')[0];
    if (supportedByPrefix.has(prefix)) return supportedByPrefix.get(prefix);
  }
  return 'en-GB';
}
export function getLanguageName(code) {
  return SUPPORTED_LANGUAGES.find(item => item.code === code)?.name || 'English (UK)';
}
export function detectLanguageFromText(value, fallback = 'en-GB') {
  const text = String(value || '');
  if (/[\u3040-\u30ff]/u.test(text)) return 'ja';
  if (/[\uac00-\ud7af]/u.test(text)) return 'ko';
  if (/[\u0600-\u06ff\u0750-\u077f]/u.test(text)) return 'ar';
  if (/[\u0900-\u097f]/u.test(text)) return 'hi';
  if (/[\u0980-\u09ff]/u.test(text)) return 'bn';
  if (/[\u0e00-\u0e7f]/u.test(text)) return 'th';
  if (/[\u4e00-\u9fff]/u.test(text)) return 'zh';
  if (/[іїєґІЇЄҐ]/u.test(text)) return 'uk';
  if (/[\u0400-\u04ff]/u.test(text)) return 'ru';
  const lower = text.toLowerCase();
  if (/[¿¡ñ]/u.test(lower) || /\b(hola|gracias|por favor|buenos días|buenas tardes|buenas noches|qué|cómo|estoy|tengo)\b/u.test(lower)) return 'es';
  if (/[àâçéèêëîïôùûüÿœ]/u.test(lower) || /\b(bonjour|merci|s'il vous plaît|je suis|pourquoi|comment)\b/u.test(lower)) return 'fr';
  if (/[äöüß]/u.test(lower) || /\b(hallo|danke|bitte|guten morgen|ich bin|warum)\b/u.test(lower)) return 'de';
  if (/[ãõ]/u.test(lower) || /\b(olá|obrigado|obrigada|por favor|bom dia|não)\b/u.test(lower)) return 'pt';
  if (/\b(ciao|grazie|buongiorno|per favore|sono|perché)\b/u.test(lower)) return 'it';
  if (/\b(bedankt|alsjeblieft|goedemorgen|waarom)\b/u.test(lower)) return 'nl';
  return fallback;
}
