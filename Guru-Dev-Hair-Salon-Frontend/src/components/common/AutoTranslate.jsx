import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { translateText } from '../../api/translationService';

/**
 * AutoTranslate Component
 * A smart wrapper that tries to translate via i18next first,
 * and if missing, falls back to real-time Google Translation.
 */
export const AutoTranslate = ({ text, i18nKey, className }) => {
  const { t, i18n } = useTranslation();
  const [translatedText, setTranslatedText] = useState(text);
  const currentLang = i18n.language;

  useEffect(() => {
    const performTranslation = async () => {
      // 1. Try i18next translation
      let result = i18nKey ? t(i18nKey) : t(text);

      // 2. If result is the same as key (meaning missing in JSON)
      if (result === i18nKey || result === text) {
        // If it's not English, try real-time translation
        if (currentLang !== 'en') {
          const autoTranslated = await translateText(text, currentLang);
          setTranslatedText(autoTranslated);
        } else {
          // In English, if key is missing, just show original text
          setTranslatedText(text);
        }
      } else {
        setTranslatedText(result);
      }
    };

    performTranslation();
  }, [text, i18nKey, currentLang, t]);

  return <span className={className}>{translatedText}</span>;
};

/**
 * Custom Hook for Auto Translation
 * Returns a function that can be used to translate strings on the fly.
 * Note: Since it's async, it's best used with state or the AutoTranslate component.
 */
export const useAutoTranslate = () => {
  const { i18n } = useTranslation();
  return (text) => translateText(text, i18n.language);
};
