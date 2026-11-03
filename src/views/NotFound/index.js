import React from 'react';
import { useTranslate } from 'hooks/useTranslate';

const NotFound = () => {
  const t = useTranslate();
  return (
    <>
      {t('not_found_page')}
    </>
  );
};

export default NotFound;
