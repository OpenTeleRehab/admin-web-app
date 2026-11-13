import React from 'react';
import { useTranslate } from 'hooks/useTranslate';
const GoogleTranslationAttribute = () => {
  const t = useTranslate();

  return (
    <div className="d-flex justify-content-end">
      <img src="/images/google-translation.png" alt={t('common.text_attribution')} />
    </div>
  );
};
export default GoogleTranslationAttribute;
