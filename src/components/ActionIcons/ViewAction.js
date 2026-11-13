import React from 'react';
import { Button, OverlayTrigger, Tooltip } from 'react-bootstrap';
import { Translate } from 'react-localize-redux';
import PropTypes from 'prop-types';
import { BsFillEyeFill } from 'react-icons/bs';
import { useTranslate } from 'hooks/useTranslate';

export const ViewAction = ({ className, ...rest }) => {
  const t = useTranslate();

  return (
    <OverlayTrigger
      overlay={<Tooltip><Translate id="common.view" /></Tooltip>}
    >
      <Button aria-label={t('common.view')} variant="link" className={`p-0 ${className}`} {...rest}>
        <BsFillEyeFill size={25} />
      </Button>
    </OverlayTrigger>
  );
};

ViewAction.propTypes = {
  className: PropTypes.string,
  rest: PropTypes.any
};
