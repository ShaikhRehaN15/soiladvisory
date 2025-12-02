'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Globe, ChevronDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import useStore from '@/store/useStore';
import { LANGUAGES } from '@/utils/languages';
import { cn } from '@/lib/utils';

const LanguageSelector: React.FC = () => {
  const { i18n } = useTranslation();
  const { language, setLanguage } = useStore();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const changeLanguage = (lang: string) => {
    i18n.changeLanguage(lang);
    setLanguage(lang);
    setIsOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <Button
        onClick={() => setIsOpen(!isOpen)}
        variant="ghost"
        className="flex items-center gap-1 sm:gap-2 text-white hover:bg-white/20 px-2 sm:px-3"
        aria-label="Select Language"
      >
        <Globe className="w-4 h-4 sm:w-5 sm:h-5" />
        <span className="hidden sm:inline text-sm font-semibold">{LANGUAGES[language]?.split(' ')[0] || 'Language'}</span>
        <ChevronDown 
          className={cn(
            "w-3 h-3 sm:w-4 sm:h-4 transition-transform",
            isOpen && "rotate-180"
          )}
        />
      </Button>

      {isOpen && (
        <div className="absolute top-full right-0 mt-2 w-48 max-h-60 overflow-y-auto bg-white rounded-md shadow-lg z-50 border">
          <ul className="py-1">
            {Object.entries(LANGUAGES).map(([code, name]) => (
              <li key={code}>
                <Button
                  onClick={() => changeLanguage(code)}
                  variant={language === code ? 'secondary' : 'ghost'}
                  className="w-full justify-start text-left text-sm h-auto px-3 py-2"
                >
                  {name}
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default LanguageSelector;

