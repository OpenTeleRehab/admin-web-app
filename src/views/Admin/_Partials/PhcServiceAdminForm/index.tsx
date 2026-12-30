import useDialog from 'components/V2/Dialog';
import DialogBody from 'components/V2/Dialog/DialogBody';
import DialogFooter from 'components/V2/Dialog/DialogFooter';
import Input from 'components/V2/Form/Input';
import Select from 'components/V2/Form/Select';
import useToast from 'components/V2/Toast';
import { useCreate } from 'hooks/useCreate';
import { useUpdate } from 'hooks/useUpdate';
import { useList } from 'hooks/useList';
import { useTranslate } from 'hooks/useTranslate';
import { useUnsavedChanges } from 'hooks/useUnsavedChanges';
import { useEffect, useMemo } from 'react';
import { Button, Form, Row, Col } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { useSelector } from 'react-redux';
import { useAppDispatch } from 'hooks/useAppDispatch';
import { showSpinner } from 'store/spinnerOverlay/actions';
import { USER_GROUPS } from 'variables/user';
import settings from 'settings';
import { getPersonNameRules } from 'utils/personName';
import { END_POINTS } from 'variables/endPoint';
import { IUser } from 'interfaces/IUser';
import { IProvinceResource } from 'interfaces/IProvince';
import { IRegion } from 'interfaces/IRegion';

const createEditPhcServiceAdmin = ({ phcServiceAdmin } : { phcServiceAdmin?: IUser }) => {
  const dispatch = useAppDispatch();
  const { closeDialog } = useDialog();
  const { showToast } = useToast();
  const t = useTranslate();
  const { profile } = useSelector((state: any) => state.auth);
  const { control, setValue, resetField, handleSubmit, watch, formState: { isDirty } } = useForm<any>({
    defaultValues: phcServiceAdmin
      ? {
          ...phcServiceAdmin,
          region_id: null,
          province_id: phcServiceAdmin.phc_service?.province_id,
          phc_service_id: phcServiceAdmin.phc_service?.id
        }
      : {
          type: USER_GROUPS.PHC_SERVICE_ADMIN,
          email: '',
          first_name: '',
          last_name: '',
          country_id: profile?.country_id,
          region_id: profile?.region_id,
          province_id: null,
          phc_service_id: null
        }
  });
  const { mutate: createUserMutation } = useCreate(END_POINTS.ADMIN);
  const { mutate: updateUserMutation } = useUpdate(END_POINTS.ADMIN);
  const { data: phcServices } = useList(END_POINTS.PHC_SERVICES_BY_PROVINCE, { province_id: watch('province_id') }, { enabled: !!watch('province_id') });
  const { data: provinces } = useList(END_POINTS.PROVINCE_BY_REGION);
  const handleCancel = useUnsavedChanges(isDirty);

  const regionOptions = useMemo(() => {
    if (profile?.regions?.length > 0) {
      return profile.regions.map((region: IRegion) => ({
        label: region.name,
        value: region.id,
      }));
    }

    if (profile?.region_id) {
      return [
        {
          label: profile.region_name,
          value: profile.region_id,
        },
      ];
    }

    return [];
  }, [profile]);

  const provinceOptions = useMemo(() => {
    const provinceData = provinces?.data || [];
    const selectedRegionId = watch('region_id');
    if (selectedRegionId) {
      return provinceData
        .filter((province: IProvinceResource) => province.region_id === parseInt(selectedRegionId))
        .map((province: IProvinceResource) => ({
          label: province.name,
          value: province.id,
        }));
    }
    return provinceData.map((province: IProvinceResource) => ({
      label: province.name,
      value: province.id,
    }));
  }, [provinces, watch('region_id')]);

  // The region is only known through the province, so it is filled in once the provinces are loaded
  useEffect(() => {
    const province = provinces?.data.find((province) => province.id === phcServiceAdmin?.phc_service?.province_id);

    if (province) {
      resetField('region_id', { defaultValue: province.region_id });
    }
  }, [phcServiceAdmin, provinces, resetField]);

  const onSubmit = handleSubmit(async (data) => {
    dispatch(showSpinner(true));

    if (phcServiceAdmin) {
      updateUserMutation({ id: phcServiceAdmin.id, payload: data }, {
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
        }
      });

      return;
    }

    createUserMutation(data, {
      onSuccess: async (res) => {
        dispatch(showSpinner(false));
        showToast({
          title: t('toast_title.new_admin_account'),
          message: t(res?.message),
          color: 'success'
        });
        closeDialog();
      },
      onError: () => {
        dispatch(showSpinner(false));
      }
    });
  });

  return (
    <Form onSubmit={onSubmit}>
      <DialogBody>
        <Input
          control={control}
          name='email'
          type='email'
          label={t('common.email')}
          placeholder={t('placeholder.email')}
          rules={{ required: t('error.email') }}
          disabled={!!phcServiceAdmin}
        />
        <Select
          control={control}
          name='region_id'
          options={regionOptions}
          label={t('common.region')}
          placeholder={t('placeholder.region')}
          rules={{
            required: t('region.required'),
            onChange: () => {
              setValue('province_id', null);
              setValue('phc_service_id', null);
            }
          }}
        />
        <Select
          control={control}
          name='province_id'
          options={provinceOptions}
          label={t('common.province')}
          placeholder={t('common.province.placeholder')}
          rules={{
            required: t('province.required'),
            onChange: () => setValue('phc_service_id', null)
          }}
          isDisabled={!watch('region_id')}
        />
        <Select
          control={control}
          name='phc_service_id'
          options={(phcServices?.data || []).map((phcService) => ({
            label: phcService.name,
            value: phcService.id
          }))}
          label={t('common.phc_service')}
          placeholder={t('phc_service.placeholder')}
          rules={{ required: t('phc_service.required') }}
          isDisabled={!watch('province_id')}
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
          {phcServiceAdmin ? t('common.save') : t('common.create')}
        </Button>
        <Button variant="outline-dark" onClick={handleCancel}>
          {t('common.cancel')}
        </Button>
      </DialogFooter>
    </Form>
  );
};

export default createEditPhcServiceAdmin;
