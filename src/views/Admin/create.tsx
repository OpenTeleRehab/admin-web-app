import { useMemo } from 'react';
import { Button, Col, Form, Row } from 'react-bootstrap';
import { useKeycloak } from '@react-keycloak/web';
import { Controller, useForm } from 'react-hook-form';
import { useSelector } from 'react-redux';
import useDialog from 'components/V2/Dialog';
import DialogBody from 'components/V2/Dialog/DialogBody';
import DialogFooter from 'components/V2/Dialog/DialogFooter';
import Input from 'components/V2/Form/Input';
import Select from 'components/V2/Form/Select';
import { useAppDispatch } from 'hooks/useAppDispatch';
import { useList } from 'hooks/useList';
import { useTranslate } from 'hooks/useTranslate';
import { useUnsavedChanges } from 'hooks/useUnsavedChanges';
import { IClinic } from 'interfaces/IClinic';
import { ICountryResource } from 'interfaces/ICountry';
import { IProvinceResource } from 'interfaces/IProvince';
import { IRegion } from 'interfaces/IRegion';
import { IAdminRequest, IAdminUser } from 'interfaces/IUser';
import { createUser, updateUser } from 'store/user/actions';
import validateEmail from 'utils/validateEmail';
import settings from 'settings';
import { getPersonNameRules } from 'utils/personName';
import { END_POINTS } from 'variables/endPoint';
import { USER_GROUPS, USER_ROLES } from 'variables/user';

type CreateAdminProps = {
  admin?: IAdminUser;
  type?: string;
  setType: (type: string) => void;
};

const ADMIN_TYPES = [
  {
    id: 'formOrganizationAdmin',
    value: USER_GROUPS.ORGANIZATION_ADMIN,
    role: USER_ROLES.MANAGE_ORGANIZATION_ADMIN,
    label: 'organization_admin',
    colProps: { md: 6 }
  },
  {
    id: 'formCountryAdmin',
    value: USER_GROUPS.COUNTRY_ADMIN,
    role: USER_ROLES.MANAGE_COUNTRY_ADMIN,
    label: 'country_admin',
    colProps: { md: 6 }
  },
  {
    id: 'formClinicAdmin',
    value: USER_GROUPS.CLINIC_ADMIN,
    role: USER_ROLES.MANAGE_CLINIC_ADMIN,
    label: 'clinic_admin',
    colProps: { xs: 7, md: 8 }
  }
];

// Select options are matched strictly, so ids have to be numeric
const toId = (id?: number | string | null): number | '' => (id ? Number(id) : '');

const getHintMessage = (type: string) => {
  switch (type) {
    case USER_GROUPS.ORGANIZATION_ADMIN:
      return 'admin.hint_message_global_admin';
    case USER_GROUPS.COUNTRY_ADMIN:
      return 'admin.hint_message_country_admin';
    default:
      return 'admin.hint_message_clinic_admin';
  }
};

const CreateAdmin = ({ admin, type = USER_GROUPS.ORGANIZATION_ADMIN, setType }: CreateAdminProps) => {
  const dispatch = useAppDispatch();
  const t = useTranslate();
  const { closeDialog } = useDialog();
  const { keycloak } = useKeycloak();
  const { profile } = useSelector((state: any) => state.auth);
  const users: IAdminUser[] = useSelector((state: any) => state.user.users);

  const getEmptyValues = (adminType: string): IAdminRequest => ({
    type: adminType,
    email: '',
    first_name: '',
    last_name: '',
    country_id: toId(profile?.country_id),
    clinic_id: '',
    region_id: '',
    province_id: ''
  });

  const { control, handleSubmit, reset, setValue, watch, formState: { isDirty, isSubmitting } } = useForm<IAdminRequest>({
    defaultValues: admin
      ? {
          type: admin.type || USER_GROUPS.ORGANIZATION_ADMIN,
          email: admin.email || '',
          first_name: admin.first_name || '',
          last_name: admin.last_name || '',
          country_id: toId(admin.country_id),
          clinic_id: toId(admin.clinic_id),
          region_id: toId(admin.region_id),
          province_id: toId(admin.province_id)
        }
      : getEmptyValues(type)
  });

  const handleCancel = useUnsavedChanges(isDirty);

  const adminType = watch('type');
  const regionId = watch('region_id');
  const provinceId = watch('province_id');
  const isCountryAdmin = adminType === USER_GROUPS.COUNTRY_ADMIN;
  const isClinicAdmin = adminType === USER_GROUPS.CLINIC_ADMIN;

  const { data: countries } = useList<ICountryResource>(END_POINTS.COUNTRY);
  const { data: provinces } = useList<IProvinceResource>(END_POINTS.PROVINCE_BY_REGION);
  const { data: clinics } = useList<IClinic>(
    END_POINTS.CLINIC_BY_PROVINCE,
    { province_id: provinceId },
    { enabled: !!provinceId && isClinicAdmin }
  );

  const countryOptions = useMemo(
    () => (countries?.data || []).map((country) => ({ label: country.name, value: Number(country.id) })),
    [countries]
  );

  const regionOptions = useMemo(() => {
    if (profile?.regions?.length > 0) {
      return profile.regions.map((region: IRegion) => ({ label: region.name, value: region.id }));
    }

    if (profile?.region_id) {
      return [{ label: profile.region_name, value: profile.region_id }];
    }

    return [];
  }, [profile]);

  const provinceOptions = useMemo(
    () => (provinces?.data || [])
      .filter((province) => !regionId || province.region_id === regionId)
      .map((province) => ({ label: province.name, value: province.id })),
    [provinces, regionId]
  );

  const clinicOptions = useMemo(
    () => (clinics?.data || []).map((clinic) => ({ label: clinic.name, value: clinic.id })),
    [clinics]
  );

  const validateCountryInUse = (countryId: unknown) => {
    const user = users.find((user) => toId(user.country_id) === countryId);
    const isInUse = user && user.id !== admin?.id &&
      (user.enabled === 1 || (user.enabled === 0 && !user.last_login));

    return !isInUse || t('error.country.in_used');
  };

  const onSubmit = handleSubmit(async (data) => {
    const isSaved = await dispatch(admin ? updateUser(admin.id, data) : createUser(data));

    if (isSaved) {
      setType(data.type);
      closeDialog();
    }
  });

  return (
    <Form onSubmit={onSubmit} noValidate>
      <DialogBody>
        <fieldset>
          <legend className="d-none">{t('common.admin_type')}</legend>
          <Controller
            name="type"
            control={control}
            render={({ field }) => (
              <Form.Group as={Row} className="mb-3">
                {ADMIN_TYPES.filter(({ role }) => keycloak.hasRealmRole(role)).map(({ id, value, label, colProps }) => (
                  <Col key={id} {...colProps}>
                    <Form.Check
                      id={id}
                      type="radio"
                      name={field.name}
                      label={t(label)}
                      value={value}
                      checked={field.value === value}
                      onChange={() => reset(getEmptyValues(value))}
                      disabled={!!admin}
                    />
                  </Col>
                ))}
              </Form.Group>
            )}
          />
        </fieldset>
        <p className="text-muted fst-italic">
          {t(getHintMessage(adminType))}
        </p>
        <Input
          control={control}
          name="email"
          type="email"
          label={t('common.email')}
          placeholder={t('placeholder.email')}
          rules={{
            required: t('error.email'),
            validate: (value) => validateEmail(value) || t('error.email')
          }}
          disabled={!!admin}
        />
        {isCountryAdmin && (
          <Select
            control={control}
            name="country_id"
            options={countryOptions}
            label={t('common.country')}
            placeholder={t('placeholder.country')}
            rules={{
              required: t('error.country'),
              validate: validateCountryInUse
            }}
          />
        )}
        {isClinicAdmin && (
          <>
            <Select
              control={control}
              name="region_id"
              options={regionOptions}
              label={t('common.region')}
              placeholder={t('placeholder.region')}
              rules={{
                required: t('error.region'),
                onChange: () => {
                  setValue('province_id', '');
                  setValue('clinic_id', '');
                }
              }}
            />
            <Select
              control={control}
              name="province_id"
              options={provinceOptions}
              label={t('common.province')}
              placeholder={t('placeholder.province')}
              rules={{
                required: t('province.required'),
                onChange: () => setValue('clinic_id', '')
              }}
              isDisabled={!regionId}
            />
            <Select
              control={control}
              name="clinic_id"
              options={clinicOptions}
              label={t('common.clinic')}
              placeholder={t('placeholder.clinic')}
              rules={{ required: t('error.clinic') }}
              isDisabled={!provinceId}
            />
          </>
        )}
        <Row className="gx-2">
          <Col>
            <Input
              control={control}
              name="last_name"
              label={t('common.last_name')}
              placeholder={t('placeholder.last_name')}
              rules={getPersonNameRules('last_name', t)}
              maxLength={settings.textMaxLength}
            />
          </Col>
          <Col>
            <Input
              control={control}
              name="first_name"
              label={t('common.first_name')}
              placeholder={t('placeholder.first_name')}
              rules={getPersonNameRules('first_name', t)}
              maxLength={settings.textMaxLength}
            />
          </Col>
        </Row>
      </DialogBody>
      <DialogFooter>
        <Button variant="primary" type="submit" disabled={!isDirty || isSubmitting}>
          {admin ? t('common.save') : t('common.create')}
        </Button>
        <Button variant="outline-dark" onClick={handleCancel}>
          {t('common.cancel')}
        </Button>
      </DialogFooter>
    </Form>
  );
};

export default CreateAdmin;
