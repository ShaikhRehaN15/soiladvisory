'use client';

import React, { useEffect, useState } from 'react';
import { I18nextProvider as I18nProvider } from 'react-i18next';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from '@/i18n/en.json';
import hi from '@/i18n/hi.json';
import as from '@/i18n/as.json';
import bn from '@/i18n/bn.json';
import br from '@/i18n/br.json';
import doi from '@/i18n/doi.json';
import gu from '@/i18n/gu.json';
import kn from '@/i18n/kn.json';
import ks from '@/i18n/ks.json';
import kok from '@/i18n/kok.json';
import mai from '@/i18n/mai.json';
import ml from '@/i18n/ml.json';
import mni from '@/i18n/mni.json';
import mr from '@/i18n/mr.json';
import ne from '@/i18n/ne.json';
import or from '@/i18n/or.json';
import pa from '@/i18n/pa.json';
import sa from '@/i18n/sa.json';
import sat from '@/i18n/sat.json';
import sd from '@/i18n/sd.json';
import ta from '@/i18n/ta.json';
import te from '@/i18n/te.json';
import ur from '@/i18n/ur.json';
import useStore from '@/store/useStore';

// Initialize i18n once outside the component
if (!i18n.isInitialized) {
  i18n
    .use(initReactI18next)
    .init({
      compatibilityJSON: 'v3',
      resources: {
        en: { translation: en },
        hi: { translation: hi },
        as: { translation: as },
        bn: { translation: bn },
        br: { translation: br },
        doi: { translation: doi },
        gu: { translation: gu },
        kn: { translation: kn },
        ks: { translation: ks },
        kok: { translation: kok },
        mai: { translation: mai },
        ml: { translation: ml },
        mni: { translation: mni },
        mr: { translation: mr },
        ne: { translation: ne },
        or: { translation: or },
        pa: { translation: pa },
        sa: { translation: sa },
        sat: { translation: sat },
        sd: { translation: sd },
        ta: { translation: ta },
        te: { translation: te },
        ur: { translation: ur },
      },
      lng: 'en', // Default language initially
      fallbackLng: 'en',
      interpolation: {
        escapeValue: false,
      },
    });
}

export function I18nextProvider({ children }: { children: React.ReactNode }) {
  const { language } = useStore();
  const [isReady, setIsReady] = useState(i18n.isInitialized);

  useEffect(() => {
    // Only set ready state if i18n is initialized
    if (!isReady && i18n.isInitialized) {
      setIsReady(true);
    }
    // Update i18n language when the store's language changes
    if (i18n.language !== language) {
      i18n.changeLanguage(language);
    }
  }, [language, isReady]);

  // Ensure that the ready state is updated if i18n becomes initialized
  useEffect(() => {
    const onInitialized = () => setIsReady(true);
    i18n.on('initialized', onInitialized);
    return () => {
      i18n.off('initialized', onInitialized);
    };
  }, []);
  
  if (!isReady) {
    return null; // Or a loading spinner
  }

  return <I18nProvider i18n={i18n}>{children}</I18nProvider>;
}
