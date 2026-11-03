import React from 'react';
import { Button, OverlayTrigger, Tooltip } from 'react-bootstrap';
import { Translate } from 'react-localize-redux';
import PropTypes from 'prop-types';
import { BiEdit } from 'react-icons/bi';
import { useTranslate } from 'hooks/useTranslate';

export const EditAction = ({ className, ...rest }) => {
  const t = useTranslate();

  return (
    <OverlayTrigger
      overlay={<Tooltip><Translate id="common.edit" /></Tooltip>}
    >
      <Button aria-label={t('common.edit')} variant="link" className={`p-0 ${className}`} {...rest}>
        <BiEdit size={25} />
      </Button>
    </OverlayTrigger>
  );
};

EditAction.propTypes = {
  className: PropTypes.string,
  rest: PropTypes.any
};
