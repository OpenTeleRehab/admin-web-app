import { Button, OverlayTrigger, Tooltip } from 'react-bootstrap';
import { Translate } from 'react-localize-redux';
import { BiEdit } from 'react-icons/bi';
import { useTranslate } from 'hooks/useTranslate';

export const EditAction = ({ className, ...rest }: any) => {
  const t = useTranslate();

  return (
    <OverlayTrigger overlay={<Tooltip id="edit-tooltip"><Translate id="common.edit" /></Tooltip>}>
      <Button aria-label={t('common.edit')} variant="link" className={`p-0 ${className}`} {...rest}>
        <BiEdit size={25} />
      </Button>
    </OverlayTrigger>
  );
};
