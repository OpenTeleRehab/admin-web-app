import React from 'react';
import { Button, OverlayTrigger, Tooltip } from 'react-bootstrap';
import { Translate } from 'react-localize-redux';
import { FaTrashAlt } from 'react-icons/fa';
import { useTranslate } from 'hooks/useTranslate';

export const DeleteAction = ({ className, ...rest }: any) => {
  const t = useTranslate();

  return (
    <OverlayTrigger
      overlay={<Tooltip id="delete-tooltip"><Translate id="common.delete" /></Tooltip>}
    >
      <Button aria-label={t('common.delete')} variant="link" className={`text-danger p-0 ${className}`} {...rest}>
        <FaTrashAlt size={20} />
      </Button>
    </OverlayTrigger>
  );
};
