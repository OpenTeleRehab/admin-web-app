import React from 'react';
import { Button, OverlayTrigger, Tooltip } from 'react-bootstrap';
import { Translate } from 'react-localize-redux';
import PropTypes from 'prop-types';
import { FaTrashAlt } from 'react-icons/fa';
import { useTranslate } from 'hooks/useTranslate';

export const DeleteAction = ({ className, ...rest }) => {
  const t = useTranslate();

  return (
    <OverlayTrigger
      overlay={<Tooltip><Translate id="common.delete" /></Tooltip>}
    >
      <Button aria-label={t('common.delete')} variant="link" className={`text-danger p-0 ${className}`} {...rest}>
        <FaTrashAlt size={20} />
      </Button>
    </OverlayTrigger>
  );
};

DeleteAction.propTypes = {
  className: PropTypes.string,
  rest: PropTypes.any
};
