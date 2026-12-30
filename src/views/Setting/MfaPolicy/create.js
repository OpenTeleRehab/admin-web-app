import React, { useEffect, useMemo } from 'react';
import Dialog from 'components/Dialog';
import { getTranslate } from 'react-localize-redux';
import PropTypes from 'prop-types';

import 'react-datetime/css/react-datetime.css';
import { useDispatch, useSelector } from 'react-redux';
import { USER_GROUPS } from 'variables/user';
import { Row, Col, Form } from 'react-bootstrap';
import CustomSelect from 'components/Form/Select';
import { MFA_ROLES } from 'variables/mfa';
import { useForm } from 'react-hook-form';
import Radio from 'components/Form/Radio';
import Input from 'components/Form/Input';
import { MFA_ENFORCEMENT } from 'variables/mfaEnforcement';
import { createMfaSetting, updateMfaSetting, getMfaEnforcementValidation } from 'store/mfaSetting/actions';
import { mutation } from 'store/mfaSetting/mutations';
import { useList } from 'hooks/useList';
import { END_POINTS } from 'variables/endPoint';
import { useQuery } from '@tanstack/react-query';
import axiosInstance from 'utils/axios';
import { useUnsavedChanges } from 'hooks/useUnsavedChanges';

const CreateMfaPolicy = ({ show, handleClose, editId }) => {
  const { profile } = useSelector((state) => state.auth);
  const localize = useSelector((state) => state.localize);
  const translate = getTranslate(localize);
  const mfaEnforcementValidation = useSelector(state => state.mfaSetting.mfaEnforcementValidation);
  const organizations = useSelector((state) => state.organization.organizations);
  const countries = useSelector(state => state.country.countries);
  const { data: { data: clinics = [] } = {} } = useList(END_POINTS.CLINIC);
  const { data: regions } = useList(END_POINTS.REGION_BY_AUTH_COUNTRY, null, { enabled: profile.type === USER_GROUPS.COUNTRY_ADMIN });
  const { data: phcServices } = useList(END_POINTS.PHC_SERVICES_OPTION_LIST, null, { enabled: profile.type === USER_GROUPS.REGIONAL_ADMIN });
  const { data: regionalAdminRegions } = useList(END_POINTS.REGION_BY_REGIONAL_ADMIN, null, { enabled: profile.type === USER_GROUPS.REGIONAL_ADMIN });
  const dispatch = useDispatch();
  const { control, watch, handleSubmit, reset, formState: { isDirty } } = useForm();
  const handleCancel = useUnsavedChanges(isDirty, handleClose);
  const role = watch('role');
  const regionId = watch('region_id');

  // gcTime 0: create/update/delete don't go through react-query, so never reuse a cached copy.
  const { data: initialData } = useQuery({
    queryKey: [END_POINTS.MFA_SETTING, 'detail', editId],
    queryFn: async () => (await axiosInstance.get(`/${END_POINTS.MFA_SETTING}/${editId}`)).data.data,
    enabled: !!editId,
    gcTime: 0
  });
  // IDs already covered by other MFA policies of the selected role (excluding the one being edited).
  const { data: usedEntities } = useQuery({
    queryKey: [END_POINTS.MFA_SETTING, 'used-entities', role, editId],
    queryFn: async () => (await axiosInstance.get(`/${END_POINTS.MFA_SETTING}/used-entities`, { params: { role, exclude_id: editId } })).data.data,
    enabled: !!role,
    gcTime: 0
  });

  const durationUnits = [
    { label: 'Seconds', value: 'seconds' },
    { label: 'Minutes', value: 'minutes' },
    { label: 'Hours', value: 'hours' },
    { label: 'Days', value: 'days' },
    { label: 'Weeks', value: 'weeks' }
  ];

  const EXCLUDED_ROLES_BY_PROFILE = {
    [USER_GROUPS.ORGANIZATION_ADMIN]: [
      USER_GROUPS.ORGANIZATION_ADMIN,
      USER_GROUPS.TRANSLATOR,
    ],
    [USER_GROUPS.COUNTRY_ADMIN]: [
      USER_GROUPS.ORGANIZATION_ADMIN,
      USER_GROUPS.COUNTRY_ADMIN,
      USER_GROUPS.TRANSLATOR,
    ],
    [USER_GROUPS.REGIONAL_ADMIN]: [
      USER_GROUPS.ORGANIZATION_ADMIN,
      USER_GROUPS.COUNTRY_ADMIN,
      USER_GROUPS.REGIONAL_ADMIN,
      USER_GROUPS.TRANSLATOR,
    ],
    [USER_GROUPS.PHC_SERVICE_ADMIN]: [
      USER_GROUPS.REGIONAL_ADMIN,
      USER_GROUPS.PHC_SERVICE_ADMIN,
      USER_GROUPS.CLINIC_ADMIN,
      USER_GROUPS.TRANSLATOR,
      USER_GROUPS.THERAPIST,
      USER_GROUPS.COUNTRY_ADMIN,
      USER_GROUPS.ORGANIZATION_ADMIN,
    ],
    [USER_GROUPS.CLINIC_ADMIN]: [
      USER_GROUPS.REGIONAL_ADMIN,
      USER_GROUPS.PHC_SERVICE_ADMIN,
      USER_GROUPS.ORGANIZATION_ADMIN,
      USER_GROUPS.COUNTRY_ADMIN,
      USER_GROUPS.CLINIC_ADMIN,
      USER_GROUPS.PHC_WORKER,
      USER_GROUPS.TRANSLATOR,
    ],
  };

  const roleOptions = useMemo(() => {
    const excluded = EXCLUDED_ROLES_BY_PROFILE[profile.type];

    if (!excluded) return MFA_ROLES;

    return MFA_ROLES.filter(
      (option) => !excluded.includes(option.value)
    );
  }, [profile.type]);

  useEffect(() => {
    reset({
      role: initialData ? initialData.role : '',
      organizations: initialData ? initialData.organizations : [],
      country_ids: initialData ? initialData.country_ids : [],
      region_ids: initialData ? initialData.region_ids : [],
      region_id: profile.type === USER_GROUPS.REGIONAL_ADMIN ? initialData?.region_ids?.[0] : undefined,
      clinic_ids: initialData ? initialData.clinic_ids : [],
      phc_service_ids: initialData ? initialData.phc_service_ids : [],
      mfa_enforcement: initialData ? initialData.mfa_enforcement : null,
      mfa_expiration_duration: initialData ? initialData.mfa_expiration_duration : '',
      skip_mfa_setup_duration: initialData ? initialData.skip_mfa_setup_duration : '',
      mfa_expiration_unit: initialData ? initialData.mfa_expiration_unit : 'seconds',
      skip_mfa_setup_unit: initialData ? initialData.skip_mfa_setup_unit : 'seconds'
    });
  }, [initialData, reset]);

  useEffect(() => {
    if (profile.type === USER_GROUPS.REGIONAL_ADMIN && role && regionId) {
      dispatch(getMfaEnforcementValidation(role, regionId));
    } else if (profile.type !== USER_GROUPS.REGIONAL_ADMIN && role) {
      dispatch(getMfaEnforcementValidation(role));
    }

    return () => dispatch(mutation.clearMfaEnforcementValidation());
  }, [dispatch, role, regionId]);

  const organizationOptions = useMemo(() => {
    const usedOrganizationIds = new Set(usedEntities?.organizations ?? []);

    return organizations?.filter(organization => !usedOrganizationIds.has(organization.id) || initialData?.organizations?.includes(organization.id));
  }, [usedEntities, organizations, initialData, role]);

  const countryOptions = useMemo(() => {
    const usedCountryIds = new Set(usedEntities?.country_ids ?? []);

    return countries?.filter(country => !usedCountryIds.has(country.id) || initialData?.country_ids?.includes(country.id));
  }, [usedEntities, countries, role, initialData]);

  const regionOptions = useMemo(() => {
    const usedRegionIds = new Set(usedEntities?.region_ids ?? []);

    return regions?.data?.filter(region => !usedRegionIds.has(region.id) || initialData?.region_ids?.includes(region.id));
  }, [usedEntities, regions, role, initialData]);

  const phcServiceOptions = useMemo(() => {
    const usedPhcServiceIds = new Set(usedEntities?.phc_service_ids ?? []);

    return phcServices?.data?.filter(phcService => phcService.province.region_id === regionId).filter(phcService => !usedPhcServiceIds.has(phcService.id) || initialData?.phc_service_ids?.includes(phcService.id));
  }, [usedEntities, phcServices, role, initialData, regionId]);

  const clinicOptions = useMemo(() => {
    const usedClinicIds = new Set(usedEntities?.clinic_ids ?? []);

    return clinics?.filter(clinic => clinic?.region?.id === regionId).filter(clinic => !usedClinicIds.has(clinic.id) || initialData?.clinic_ids?.includes(clinic.id));
  }, [usedEntities, clinics, role, initialData, regionId]);

  const onConfirm = handleSubmit(async (data) => {
    if (data.role) {
      if (data.role === USER_GROUPS.COUNTRY_ADMIN) {
        data.clinic_ids = undefined;
      } else if (data.role === USER_GROUPS.ORGANIZATION_ADMIN) {
        data.country_ids = undefined;
        data.clinic_ids = undefined;
      }
    }

    data = Object.fromEntries(
      Object.entries(data).filter(([_, value]) => value != null)
    );

    if (profile.type === USER_GROUPS.REGIONAL_ADMIN) {
      data.region_ids = [data.region_id];
    }

    if (editId) {
      dispatch(updateMfaSetting(editId, data));
    } else {
      dispatch(createMfaSetting(data));
    }
    handleClose();
  });

  const handleFormSubmit = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (isDirty) {
        onConfirm();
      }
    }
  };

  return (
    <Dialog
      show={show}
      title={translate('mfa_policy.new')}
      onCancel={handleCancel}
      onConfirm={onConfirm}
      disabled={!isDirty}
      confirmLabel={editId ? translate('common.save') : translate('common.create')}
      size="xl"
    >
      <Form onKeyDown={(e) => handleFormSubmit(e)}>
        <CustomSelect
          aria-label={translate('survey.role')}
          control={control}
          name="role"
          getOptionLabel={option => translate('common.' + option.value)}
          rules={{ required: translate('survey.error.role') }}
          label={translate('survey.role')}
          options={roleOptions}
          placeholder={translate('survey.placeholder.role')}
          isClearable
        />
        {profile.type === USER_GROUPS.REGIONAL_ADMIN && (
          <CustomSelect
            aria-label={translate('common.region')}
            control={control}
            name="region_id"
            label={translate('common.region')}
            options={(regionalAdminRegions?.data ?? []).map(region => ({
              value: region.id,
              label: region.name
            }))}
            rules={{ required: translate('error.region') }}
            placeholder={translate('placeholder.region')}
            isClearable
          />
        )}
        {profile.type === USER_GROUPS.SUPER_ADMIN && (
          <CustomSelect
            control={control}
            name="organizations"
            options={organizationOptions?.map(item => ({
              value: item.id,
              label: item.name
            }))}
            rules={{ required: translate('survey.error.oranization') }}
            isMulti
            label={translate('survey.organization')}
            placeholder={translate('survey.placeholder.organization')}
            isClearable
            aria-label={translate('setting.organization')}
          />
        )}
        {profile.type === USER_GROUPS.ORGANIZATION_ADMIN && (
          <CustomSelect
            control={control}
            name="country_ids"
            options={countryOptions?.map(item => ({
              value: item.id,
              label: item.name
            }))}
            rules={{ required: translate('error.country') }}
            isMulti
            isClearable
            aria-label={translate('common.country')}
            label={translate('common.country')}
            placeholder={translate('placeholder.country')}
          />
        )}
        {profile.type === USER_GROUPS.COUNTRY_ADMIN && (
          <CustomSelect
            control={control}
            name="region_ids"
            options={regionOptions?.map(item => ({
              value: item.id,
              label: item.name
            }))}
            rules={{ required: translate('error.region') }}
            isMulti
            isClearable
            aria-label={translate('common.region')}
            label={translate('common.region')}
            placeholder={translate('placeholder.region')}
          />
        )}
        {profile.type === USER_GROUPS.REGIONAL_ADMIN && (role === USER_GROUPS.CLINIC_ADMIN || role === USER_GROUPS.THERAPIST) && regionId && (
          <CustomSelect
            control={control}
            name="clinic_ids"
            options={clinicOptions?.map(item => ({
              value: item.id,
              label: item.name
            }))}
            rules={{ required: translate('error.clinic') }}
            isMulti
            isClearable
            aria-label={translate('common.clinic')}
            label={translate('common.clinic')}
            placeholder={translate('placeholder.clinic')}
          />
        )}
        {profile.type === USER_GROUPS.REGIONAL_ADMIN && (role === USER_GROUPS.PHC_SERVICE_ADMIN || role === USER_GROUPS.PHC_WORKER) && regionId && (
          <CustomSelect
            control={control}
            name="phc_service_ids"
            options={phcServiceOptions?.map(item => ({
              value: item.id,
              label: item.name
            }))}
            rules={{ required: translate('mfa.error.phc_service') }}
            isMulti
            isClearable
            aria-label={translate('common.phc_service')}
            label={translate('common.phc_service')}
            placeholder={translate('placeholder.phc_service')}
          />
        )}
        <Radio
          control={control}
          label={translate('mfa.mfa_enforcement.label')}
          name="mfa_enforcement"
          rules={{ required: true }}
          options={[
            {
              label: translate('mfa.enforcement.disable'),
              value: MFA_ENFORCEMENT.DISABLE,
              disabled: ['recommend', 'force'].includes(mfaEnforcementValidation),
              ...(['recommend', 'force'].includes(mfaEnforcementValidation) && {
                title: translate('mfa.enforcement.disable.description', {
                  mfaEnforcementValidation: mfaEnforcementValidation
                })
              })
            },
            {
              label: translate('mfa.enforcement.recommend'),
              value: MFA_ENFORCEMENT.RECOMMEND,
              disabled: ['force'].includes(mfaEnforcementValidation),
              ...(['force'].includes(mfaEnforcementValidation) && {
                title: translate('mfa.enforcement.disable.description', {
                  mfaEnforcementValidation: mfaEnforcementValidation
                })
              })
            },
            {
              label: translate('mfa.enforcement.force'),
              value: MFA_ENFORCEMENT.ENFORCE
            }
          ]}
        />
        {watch('mfa_enforcement') && watch('mfa_enforcement') !== MFA_ENFORCEMENT.DISABLE && (profile && profile.type === USER_GROUPS.ORGANIZATION_ADMIN) && (
          <Row>
            <Col md={6}>
              <Form.Group className="mb-3">
                <Form.Label className='mb-0'>{translate('mfa.mfa_expiration_duration.label')}</Form.Label>
                <Form.Text className="text-muted mb-1">
                  {translate('mfa.expiration.duration.description')}
                </Form.Text>
                <Row>
                  <Col md={6} className="pe-0">
                    <Input
                      control={control}
                      type="number"
                      name="mfa_expiration_duration"
                      rules={{ required: translate('error.field.required') }}
                      onKeyDown={(e) => {
                        if (e.key === '-' || e.key === 'e') {
                          e.preventDefault();
                        }
                      }}
                      placeholder={translate('mfa.expiration.duration.placeholder')}
                      min={0}
                    />
                  </Col>
                  <Col md={6} className="ps-0">
                    <CustomSelect
                      control={control}
                      rules={{ required: translate('error.mfa_expiration_unit') }}
                      name="mfa_expiration_unit"
                      options={durationUnits}
                      placeholder={translate('mfa.mfa_expiration_unit.placeholder')}
                    />
                  </Col>
                </Row>
              </Form.Group>
            </Col>
            {watch('mfa_enforcement') === MFA_ENFORCEMENT.RECOMMEND && (
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label className='mb-0'>{translate('mfa.skip_mfa_setup_duration.label')}</Form.Label>
                  <Form.Text className="text-muted mb-1">
                    {translate('mfa.skip.setup.duration.description')}
                  </Form.Text>
                  <Row>
                    <Col md={6} className="pe-0">
                      <Input
                        control={control}
                        type="number"
                        name="skip_mfa_setup_duration"
                        rules={{ required: translate('error.field.required') }}
                        onKeyDown={(e) => {
                          if (e.key === '-' || e.key === 'e') {
                            e.preventDefault();
                          }
                        }}
                        placeholder={translate('mfa.skip.setup.duration.placeholder')}
                        min={0}
                      />
                    </Col>
                    <Col md={6} className="ps-0">
                      <CustomSelect
                        control={control}
                        rules={{ required: translate('error.skip_mfa_setup_unit') }}
                        name="skip_mfa_setup_unit"
                        options={durationUnits}
                        placeholder={translate('mfa.skip_mfa_setup_unit.placeholder')}
                      />
                    </Col>
                  </Row>
                </Form.Group>
              </Col>
            )}
          </Row>
        )}
      </Form>
    </Dialog>
  );
};

CreateMfaPolicy.propTypes = {
  show: PropTypes.bool,
  handleClose: PropTypes.func,
  editId: PropTypes.number
};

export default CreateMfaPolicy;
