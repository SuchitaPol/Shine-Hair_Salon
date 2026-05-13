/**
 * Translation Service
 * Handles real-time translation for missing keys or dynamic data
 * using a free-tier Google Translate API endpoint.
 */

const CACHE_KEY = 'salon_dynamic_translations';

// Load cache from localStorage
const getCache = () => {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    return cached ? JSON.parse(cached) : {};
  } catch (e) {
    return {};
  }
};

// Save cache to localStorage
const saveToCache = (lang, original, translated) => {
  try {
    const cache = getCache();
    if (!cache[lang]) cache[lang] = {};
    cache[lang][original] = translated;
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch (e) {
    console.error('Failed to save translation to cache', e);
  }
};

/**
 * Translates a single string
 * @param {string} text - The text to translate
 * @param {string} targetLang - The target language code (hi, mr, etc)
 * @returns {Promise<string>}
 */
export const translateText = async (text, targetLang) => {
  if (!text || !targetLang || targetLang === 'en') return text;

  // Check cache first
  const cache = getCache();
  if (cache[targetLang] && cache[targetLang][text]) {
    return cache[targetLang][text];
  }

  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;
    const response = await fetch(url);
    const data = await response.json();
    
    // Google Translate returns a nested array: [[[translatedText, originalText, ...]]]
    const translatedText = data[0][0][0];
    
    if (translatedText) {
      saveToCache(targetLang, text, translatedText);
      return translatedText;
    }
  } catch (error) {
    console.error('Translation API error:', error);
  }

  return text; // Fallback to original text
};

/**
 * Translates an array of objects based on a specific property
 * @param {Array} items - The list of objects
 * @param {string} property - The property name to translate
 * @param {string} targetLang - Target language
 * @returns {Promise<Array>}
 */
export const translateItems = async (items, property, targetLang) => {
  if (!items || items.length === 0 || targetLang === 'en') return items;

  const translatedItems = await Promise.all(
    items.map(async (item) => {
      const translatedValue = await translateText(item[property], targetLang);
      return { ...item, [property]: translatedValue };
    })
  );

  return translatedItems;
};
