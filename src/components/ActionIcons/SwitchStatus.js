import React from 'react';
import { Button, OverlayTrigger, Tooltip } from 'react-bootstrap';
import { Translate } from 'react-localize-redux';
import PropTypes from 'prop-types';
import { FaToggleOff, FaToggleOn } from 'react-icons/fa';
import { useTranslate } from 'hooks/useTranslate';

export const DisabledAction = ({ className, ...rest }) => {
  const t = useTranslate();

  return (
    <OverlayTrigger
      overlay={<Tooltip><Translate id="common.enabled" /></Tooltip>}
    >
      <Button aria-label={t('common.enabled')} variant="link" className={`text-success p-0 ${className}`} {...rest}>
        <FaToggleOff size={25} />
      </Button>
    </OverlayTrigger>
  );
};

DisabledAction.propTypes = {
  className: PropTypes.string,
  rest: PropTypes.any
};

export const EnabledAction = ({ className, ...rest }) => {
  const t = useTranslate();

  return (
    <OverlayTrigger
      overlay={<Tooltip><Translate id="common.disabled" /></Tooltip>}
    >
      <Button aria-label={t('common.disabled')} variant="link" className={`text-success p-0 ${className}`} {...rest}>
        <FaToggleOn size={25} />
      </Button>
    </OverlayTrigger>
  );
};

EnabledAction.propTypes = {
  className: PropTypes.string,
  rest: PropTypes.any
};
