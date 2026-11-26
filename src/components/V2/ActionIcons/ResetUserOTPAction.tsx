import { Button, OverlayTrigger, Tooltip } from 'react-bootstrap';
import { Translate } from 'react-localize-redux';
import { IoKey } from 'react-icons/io5';
import { useTranslate } from 'hooks/useTranslate';

export const ResetUserOTPAction = ({ className, ...rest }: any) => {
  const t = useTranslate();

  return (
    <OverlayTrigger overlay={<Tooltip id="reset-user-otp-tooltip"><Translate id="common.reset_user_otp" /></Tooltip>}>
      <Button aria-label={t('common.reset_user_otp')} variant="link" className={`p-0 ${className}`} {...rest}>
        <IoKey size={25} />
      </Button>
    </OverlayTrigger>
  );
};
