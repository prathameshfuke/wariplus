'use client';

import React from 'react';
import { useTranslation } from '@wariplus/i18n';

export const Footer: React.FC = () => {
  const { t } = useTranslation();

  return (
    <footer className="bg-cream text-ink border-t border-clay py-6 px-4">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
        <p className="text-charcoal">
          <span className="font-bold text-ink">{t('footer.brand')}</span>
          <span className="mx-2 text-stone">·</span>
          <span>{t('footer.tagline')}</span>
        </p>
        <p className="text-stone flex items-center gap-3">
          <span>{t('footer.help')}</span>
          <span className="border-l border-clay pl-3 font-mono text-ember">{t('footer.version')}</span>
        </p>
      </div>
    </footer>
  );
};
