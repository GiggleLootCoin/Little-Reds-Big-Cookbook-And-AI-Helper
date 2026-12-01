import test from 'node:test';
import assert from 'node:assert/strict';
import { SUPPORTED_LANGUAGES, getInitialLanguage, getLanguageName, detectLanguageFromText } from '../src/language-utils.js';

test('offers thirty supported reply languages', () => {
  assert.equal(SUPPORTED_LANGUAGES.length, 30);
  assert.ok(SUPPORTED_LANGUAGES.some(item => item.code === 'en-GB'));
  assert.ok(SUPPORTED_LANGUAGES.some(item => item.code === 'ar'));
  assert.ok(SUPPORTED_LANGUAGES.some(item => item.code === 'ja'));
});

test('saved language takes priority over browser locale', () => {
  assert.equal(getInitialLanguage('fr', ['en-US']), 'fr');
});

test('uses device locale when no saved language exists', () => {
  assert.equal(getInitialLanguage('', ['es-MX', 'en-US']), 'es');
  assert.equal(getInitialLanguage('', ['en-AU']), 'en-AU');
  assert.equal(getInitialLanguage('', ['xx-YY']), 'en-GB');
});

test('maps selected locale to a clear AI language name', () => {
  assert.equal(getLanguageName('pt'), 'Portuguese');
  assert.equal(getLanguageName('en-AU'), 'English (Australia)');
});

test('detects common non-Latin writing systems', () => {
  assert.equal(detectLanguageFromText('こんにちは', 'en-GB'), 'ja');
  assert.equal(detectLanguageFromText('안녕하세요', 'en-GB'), 'ko');
  assert.equal(detectLanguageFromText('مرحبا', 'en-GB'), 'ar');
  assert.equal(detectLanguageFromText('नमस्ते', 'en-GB'), 'hi');
  assert.equal(detectLanguageFromText('Привет', 'en-GB'), 'ru');
  assert.equal(detectLanguageFromText('Привіт', 'en-GB'), 'uk');
  assert.equal(detectLanguageFromText('你好', 'en-GB'), 'zh');
});

test('detects common Latin-script language cues and preserves manual selection otherwise', () => {
  assert.equal(detectLanguageFromText('Hola, ¿cómo estás?', 'en-GB'), 'es');
  assert.equal(detectLanguageFromText('Bonjour, merci beaucoup', 'en-GB'), 'fr');
  assert.equal(detectLanguageFromText('Guten Morgen, danke', 'en-GB'), 'de');
  assert.equal(detectLanguageFromText('Ciao, grazie', 'en-GB'), 'it');
  assert.equal(detectLanguageFromText('Please help me cook dinner', 'fr'), 'fr');
});
