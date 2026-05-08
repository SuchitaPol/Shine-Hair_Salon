import React from 'react';
import { useTranslation } from 'react-i18next';
import { Languages } from 'lucide-react';

const LanguageSelector = () => {
  const { i18n } = useTranslation();

  const languages = [
    { code: 'en', label: 'English' },
    { code: 'hi', label: 'हिन्दी' },
    { code: 'mr', label: 'मराठी' },
  ];

  const changeLanguage = (e) => {
    i18n.changeLanguage(e.target.value);
  };

  return (
    <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-gray-100/50 hover:bg-gray-100 transition-colors">
      <Languages size={18} className="text-gray-600" />
      <select
        onChange={changeLanguage}
        value={i18n.language}
        className="bg-transparent border-none text-sm font-medium focus:ring-0 cursor-pointer text-gray-700"
      >
        {languages.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.label}
          </option>
        ))}
      </select>
    </div>
  );
};

export default LanguageSelector;
