import { useEffect, useState } from 'react';
import { Button, Col, Form, Row } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { useSelector } from 'react-redux';
import useDialog from 'components/V2/Dialog';
import DialogBody from 'components/V2/Dialog/DialogBody';
import DialogFooter from 'components/V2/Dialog/DialogFooter';
import Input from 'components/V2/Form/Input';
import PhoneInput from 'components/V2/Form/PhoneInput';
import Select, { OptionType } from 'components/V2/Form/Select';
import { useAppDispatch } from 'hooks/useAppDispatch';
import { useList } from 'hooks/useList';
import { useTranslate } from 'hooks/useTranslate';
import { useUnsavedChanges } from 'hooks/useUnsavedChanges';
import { IClinic } from 'interfaces/IClinic';
import { ILanguageResource } from 'interfaces/ILanguage';
import { ITherapist, ITherapistForm } from 'interfaces/ITherapist';
import { Therapist as therapistService } from 'services/therapist';
import settings from 'settings';
import { getProfessions } from 'store/profession/actions';
import { createTherapist, updateTherapist } from 'store/therapist/actions';
import { getClinicIdentity, getClinicName, getProvinceName } from 'utils/clinic';
import { getCountryIdentity, getCountryName } from 'utils/country';
import { getTotalOnGoingTreatment } from 'utils/patient';
import { getPersonNameRules } from 'utils/personName';
import validateEmail from 'utils/validateEmail';
import { END_POINTS } from 'variables/endPoint';

type CreateTherapistProps = {
  therapist?: ITherapist;
};

// Drops the leading 0 of the local number: 855012345678 -> 85512345678
const normalizePhone = (phone: string, dialCode?: string) =>
  dialCode && phone.startsWith(`${dialCode}0`)
    ? dialCode + phone.slice(dialCode.length + 1)
    : phone;

const CreateTherapist = ({ therapist }: CreateTherapistProps) => {
  const dispatch = useAppDispatch();
  const t = useTranslate();
  const { closeDialog } = useDialog();
  const { profile } = useSelector((state: any) => state.auth);
  const { orgOngoingTreatmentLimit } = useSelector((state: any) => state.organization);
  const countries = useSelector((state: any) => state.country.countries);
  const professions: { id: number; name: string }[] = useSelector((state: any) => state.profession.professions);
  const languages: ILanguageResource[] = useSelector((state: any) => state.language.languages);
  const { data: clinics } = useList<IClinic>(END_POINTS.CLINIC);
  const [patients, setPatients] = useState<any[]>([]);
  const onGoingPatients = therapist ? getTotalOnGoingTreatment(therapist.id, patients) : 0;

  const { control, handleSubmit, setValue, formState: { isDirty, isSubmitting } } = useForm<ITherapistForm>({
    defaultValues: {
      email: therapist?.email || '',
      phone: therapist?.phone || '',
      dial_code: therapist?.dial_code,
      first_name: therapist?.first_name || '',
      last_name: therapist?.last_name || '',
      limit_patient: String((therapist ? therapist.limit_patient : orgOngoingTreatmentLimit) ?? ''),
      language_id: therapist?.language_id || '',
      profession: therapist?.profession_id || ''
    }
  });

  const handleCancel = useUnsavedChanges(isDirty);

  useEffect(() => {
    dispatch(getProfessions());
  }, [dispatch]);

  useEffect(() => {
    if (!therapist) return;

    therapistService.getPatientByTherapistId(therapist.id).then((res: any) => {
      if (res.data) {
        setPatients(res.data);
      }
    });
  }, [therapist]);

  const professionOptions: OptionType<number | ''>[] = [
    { label: t('placeholder.profession'), value: '' },
    ...professions.map(({ id, name }) => ({ label: name, value: id }))
  ];

  const languageOptions: OptionType<number | ''>[] = [
    { label: t('placeholder.language'), value: '' },
    ...languages.map(({ id, name }) => ({ label: name, value: id }))
  ];

  const validateLimitPatient = (value: unknown) => {
    const limit = Number(value);

    if (onGoingPatients > 0 && limit < onGoingPatients) {
      return t('error.limit_patient.lessthan');
    }

    return limit <= orgOngoingTreatmentLimit || t('error.over_default_limit_patient');
  };

  const onSubmit = handleSubmit(async (data) => {
    const payload = {
      ...data,
      phone: normalizePhone(data.phone, data.dial_code),
      limit_patient: Number(data.limit_patient),
      language_code: languages.find(({ id }) => id === data.language_id)?.code ?? null,
      user_id: profile.id,
      user_name: `${profile.last_name} ${profile.first_name}`,
      group: profile.type
    };

    const isSaved = await dispatch(therapist
      ? updateTherapist(therapist.id, payload)
      : createTherapist({
        ...payload,
        country_identity: getCountryIdentity(profile.country_id, countries),
        clinic_identity: getClinicIdentity(profile.clinic_id, clinics?.data)
      }));

    if (isSaved) {
      closeDialog();
    }
  });

  return (
    <Form onSubmit={onSubmit} noValidate>
      <DialogBody>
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
          disabled={!!therapist}
        />
        <PhoneInput
          control={control}
          name="phone"
          label={t('common.phone')}
          setValue={setValue as (name: string, value: any) => void}
        />
        <Row className="gx-2">
          <Form.Group as={Col} controlId="country" className="mb-3">
            <Form.Label>{t('common.country')}</Form.Label>
            <Form.Control value={getCountryName(profile?.country_id, countries)} disabled />
          </Form.Group>
          <Form.Group controlId="region" className="mb-3 col-auto">
            <Form.Label>{t('common.region')}</Form.Label>
            <Form.Control value={profile?.region_name || ''} disabled />
          </Form.Group>
          <Form.Group controlId="province" className="mb-3 col-auto">
            <Form.Label>{t('common.province')}</Form.Label>
            <Form.Control value={getProvinceName(profile?.clinic_id, clinics?.data)} disabled />
          </Form.Group>
          <Col>
            <Input
              control={control}
              name="limit_patient"
              type="number"
              min={0}
              label={t('common.limit_treatment', { defaultLimitedPatients: orgOngoingTreatmentLimit })}
              placeholder={t('placeholder.limit_patient')}
              rules={{
                required: t('error.limit_patient'),
                validate: validateLimitPatient
              }}
            />
            <p>{t('common.on_going.treatment', { onGoingPatients })}</p>
          </Col>
        </Row>
        <Row className="gx-2">
          <Input
            as={Col}
            control={control}
            name="last_name"
            label={t('common.last_name')}
            placeholder={t('placeholder.last_name')}
            rules={getPersonNameRules('last_name', t)}
            maxLength={settings.textMaxLength}
          />
          <Input
            as={Col}
            control={control}
            name="first_name"
            label={t('common.first_name')}
            placeholder={t('placeholder.first_name')}
            rules={getPersonNameRules('first_name', t)}
            maxLength={settings.textMaxLength}
          />
        </Row>
        <Row className="gx-2">
          <Select
            as={Col}
            control={control}
            name="profession"
            options={professionOptions}
            label={t('common.profession')}
            placeholder={t('placeholder.profession')}
          />
          <Form.Group as={Col} controlId="clinic" className="mb-3">
            <Form.Label>{t('common.clinic')}</Form.Label>
            <Form.Control value={getClinicName(profile?.clinic_id, clinics?.data)} disabled />
          </Form.Group>
        </Row>
        <Select
          control={control}
          name="language_id"
          options={languageOptions}
          label={t('common.language')}
          placeholder={t('placeholder.language')}
        />
      </DialogBody>
      <DialogFooter>
        <Button variant="primary" type="submit" disabled={!isDirty || isSubmitting}>
          {therapist ? t('common.save') : t('common.create')}
        </Button>
        <Button variant="outline-dark" onClick={handleCancel}>
          {t('common.cancel')}
        </Button>
      </DialogFooter>
    </Form>
  );
};

export default CreateTherapist;
