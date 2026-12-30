import useDialog from 'components/V2/Dialog';
import DialogBody from 'components/V2/Dialog/DialogBody';
import DialogFooter from 'components/V2/Dialog/DialogFooter';
import Input from 'components/V2/Form/Input';
import Select from 'components/V2/Form/Select';
import useToast from 'components/V2/Toast';
import { useCreate } from 'hooks/useCreate';
import { useInvalidate } from 'hooks/useInvalidate';
import { useList } from 'hooks/useList';
import { useTranslate } from 'hooks/useTranslate';
import { useUnsavedChanges } from 'hooks/useUnsavedChanges';
import { useUpdate } from 'hooks/useUpdate';
import { IRegionResource } from 'interfaces/IRegion';
import { IRegionalAdminRequest, IUser } from 'interfaces/IUser';
import { useEffect, useMemo } from 'react';
import { Button, Col, Form, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { useSelector } from 'react-redux';
import { useAppDispatch } from 'hooks/useAppDispatch';
import { showSpinner } from 'store/spinnerOverlay/actions';
import settings from 'settings';
import { getPersonNameRules } from 'utils/personName';
import { END_POINTS } from 'variables/endPoint';
import { USER_GROUPS } from 'variables/user';

type CreateOrEditProps = {
  regionalAdmin?: IUser;
};

const CreateOrEdit = ({ regionalAdmin }: CreateOrEditProps) => {
  const t = useTranslate();
  const dispatch = useAppDispatch();
  const invalidate = useInvalidate();
  const { closeDialog } = useDialog();
  const { showToast } = useToast();
  const profile = useSelector((state: any) => state.auth.profile);
  const { control, handleSubmit, reset, formState: { isDirty } } =
    useForm<IRegionalAdminRequest>({
      defaultValues: {
        email: '',
        first_name: '',
        last_name: '',
        type: USER_GROUPS.REGIONAL_ADMIN,
        region_ids: [],
        country_name: profile?.country_name || '',
      },
    });
  const handleCancel = useUnsavedChanges(isDirty);
  const { data: regions } = useList<IRegionResource>(END_POINTS.REGION);
  const { mutate: createRegionalAdmin } = useCreate<IRegionalAdminRequest>(
    END_POINTS.ADMIN
  );
  const { mutate: updateRegionalAdmin } = useUpdate<IRegionalAdminRequest>(
    END_POINTS.ADMIN
  );

  const regionOptions = useMemo(
    () =>
      (regions?.data || []).map((opt) => ({ label: opt.name, value: opt.id })),
    [regions]
  );

  useEffect(() => {
    if (regionalAdmin) {
      reset({
        email: regionalAdmin.email,
        first_name: regionalAdmin.first_name,
        last_name: regionalAdmin.last_name,
        type: USER_GROUPS.REGIONAL_ADMIN,
        region_ids: regionalAdmin.regions?.map((r) => r.id) || [],
        country_name: regionalAdmin.country_name,
      });
    }
  }, [regionalAdmin, reset]);

  const onSubmit = handleSubmit(async (data) => {
    if (regionalAdmin) {
      updateRegionalAdmin(
        { id: regionalAdmin.id, payload: data },
        {
          onSuccess: async (res) => {
            invalidate(END_POINTS.REGION);
            dispatch(showSpinner(false));
            showToast({
              title: t('toast_title.edit_admin_account'),
              message: t(res?.message),
              color: 'success'
            });
            closeDialog();
          },
          onError: () => {
            dispatch(showSpinner(false));
          }
        }
      );

      return;
    }

    dispatch(showSpinner(true));
    createRegionalAdmin(data, {
      onSuccess: async (res) => {
        dispatch(showSpinner(false));
        showToast({
          title: t('toast_title.edit_admin_account'),
          message: t(res?.message),
          color: 'success'
        });
        closeDialog();
      },
      onError: () => {
        dispatch(showSpinner(false));
      },
    });
  });

  return (
    <Form onSubmit={onSubmit}>
      <DialogBody>
        <Form.Group as={Row} className="mb-3">
          <Col md={6}>
            <Form.Check
              name="type"
              value={USER_GROUPS.ORGANIZATION_ADMIN}
              defaultChecked
              type="radio"
              label={t('common.regional_admin')}
              id="formRegionalAdmin"
              disabled={!!regionalAdmin}
            />
          </Col>
        </Form.Group>
        <p className="text-muted fst-italic">
          {t('admin.hint_message_regional_admin')}
        </p>
        <Input
          control={control}
          name='email'
          type='email'
          label={t('common.email')}
          placeholder={t('placeholder.email')}
          rules={{ required: t('error.email') }}
          disabled={!!regionalAdmin}
        />
        <Input
          control={control}
          name='country_name'
          label={t('common.country')}
          disabled
        />
        <Select
          isMulti
          control={control}
          name='region_ids'
          options={regionOptions}
          label={t('common.region')}
          placeholder={t('placeholder.region')}
          rules={{
            validate: (value) => (Array.isArray(value) && value.length > 0) || t('region.required'),
          }}
        />
        <Row>
          <Col>
            <Input
              control={control}
              name='last_name'
              label={t('common.last_name')}
              placeholder={t('placeholder.last_name')}
              rules={getPersonNameRules('last_name', t)}
              maxLength={settings.textMaxLength}
            />
          </Col>
          <Col>
            <Input
              control={control}
              name='first_name'
              label={t('common.first_name')}
              placeholder={t('placeholder.first_name')}
              rules={getPersonNameRules('first_name', t)}
              maxLength={settings.textMaxLength}
            />
          </Col>
        </Row>
      </DialogBody>
      <DialogFooter>
        <Button variant="primary" type='submit' disabled={!isDirty}>
          {regionalAdmin ? t('common.save') : t('common.create')}
        </Button>
        <Button variant="outline-dark" onClick={handleCancel}>
          {t('common.cancel')}
        </Button>
      </DialogFooter>
    </Form>
  );
};

export default CreateOrEdit;
