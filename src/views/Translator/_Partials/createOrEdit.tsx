import DialogBody from 'components/V2/Dialog/DialogBody';
import DialogFooter from 'components/V2/Dialog/DialogFooter';
import Input from 'components/V2/Form/Input';
import Select from 'components/V2/Form/Select';
import { useTranslate } from 'hooks/useTranslate';
import { ILanguageResource } from 'interfaces/ILanguage';
import { ITranslatorRequest, ITranslatorResource } from 'interfaces/ITranslator';
import { useEffect, useMemo } from 'react';
import { Button, Col, Form, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { useSelector } from 'react-redux';
import useDialog from 'components/V2/Dialog';
import { useCreate } from 'hooks/useCreate';
import { useUpdate } from 'hooks/useUpdate';
import { useUnsavedChanges } from 'hooks/useUnsavedChanges';
import useToast from 'components/V2/Toast';
import settings from 'settings';
import { getPersonNameRules } from 'utils/personName';

type CreateOrEditTranslatorProps = {
  translator: ITranslatorResource;
}

const CreateOrEditTranslator = ({ translator }: CreateOrEditTranslatorProps) => {
  const t: any = useTranslate();
  const { closeDialog } = useDialog();
  const { showToast } = useToast();
  const languages = useSelector((state: any) => state.language.languages);
  const { mutate: createTranslator } = useCreate('translator');
  const { mutate: updateTranslator } = useUpdate('translator');

  const { control, handleSubmit, reset, formState: { isDirty } } = useForm<ITranslatorRequest>({
    defaultValues: {
      email: '',
      first_name: '',
      last_name: '',
      edit_language_ids: [],
    },
  });

  const handleCancel = useUnsavedChanges(isDirty);

  useEffect(() => {
    if (translator) {
      reset({ ...translator, edit_language_ids: (translator.edit_languages ?? []).map((editLang) => editLang.id) });
    }
  }, [translator]);

  const languageOptions = useMemo(() => {
    return (languages ?? []).map((lang: ILanguageResource) => ({
      label: lang.name,
      value: lang.id,
    }));
  }, [languages]);

  const onSubmit = handleSubmit(async (data) => {
    if (translator) {
      updateTranslator({ id: translator.id, payload: data }, {
        onSuccess: (res) => {
          showToast({
            title: t('toast_title.edit_translator_account'),
            message: t(res.message),
          });
          closeDialog();
        }
      });
    } else {
      createTranslator(data, {
        onSuccess: (res) => {
          showToast({
            title: t('toast_title.new_translator_account'),
            message: t(res.message),
          });
          closeDialog();
        }
      });
    }
  });

  return (
    <Form onSubmit={onSubmit}>
      <DialogBody>
        <Input
          control={control}
          label={t('common.email')}
          name='email'
          placeholder={t('placeholder.email')}
          disabled={!!translator}
          rules={{ required: t('error.email') }}
        />
        <Select
          control={control}
          name='edit_language_ids'
          label={t('translator.edit_languages')}
          options={languageOptions}
          isMulti
          placeholder={t('placeholder.edit_languages')}
          rules={{ required: t('error.edit_language') }}
        />
        <Row className="gx-2">
          <Input
            as={Col}
            control={control}
            label={t('common.last_name')}
            name='last_name'
            placeholder={t('placeholder.last_name')}
            rules={getPersonNameRules('last_name', t)}
            maxLength={settings.textMaxLength}
          />
          <Input
            as={Col}
            control={control}
            label={t('common.first_name')}
            name='first_name'
            placeholder={t('placeholder.first_name')}
            rules={getPersonNameRules('first_name', t)}
            maxLength={settings.textMaxLength}
          />
        </Row>
      </DialogBody>
      <DialogFooter>
        <Button variant="primary" type='submit' disabled={!isDirty}>
          {translator ? t('common.save') : t('common.create')}
        </Button>
        <Button variant="outline-dark" onClick={handleCancel}>
          {t('common.cancel')}
        </Button>
      </DialogFooter>
    </Form>
  );
};

export default CreateOrEditTranslator;
