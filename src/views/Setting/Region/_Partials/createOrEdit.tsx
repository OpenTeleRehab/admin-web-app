import useDialog from 'components/V2/Dialog';
import DialogBody from 'components/V2/Dialog/DialogBody';
import DialogFooter from 'components/V2/Dialog/DialogFooter';
import Input from 'components/V2/Form/Input';
import Select from 'components/V2/Form/Select';
import useToast from 'components/V2/Toast';
import { useCreate } from 'hooks/useCreate';
import { useInvalidate } from 'hooks/useInvalidate';
import { useList } from 'hooks/useList';
import { useOne } from 'hooks/useOne';
import { useTranslate } from 'hooks/useTranslate';
import { useUnsavedChanges } from 'hooks/useUnsavedChanges';
import { useUpdate } from 'hooks/useUpdate';
import { ICountryResource } from 'interfaces/ICountry';
import { ILimitation } from 'interfaces/ILimitation';
import { IRegionResource } from 'interfaces/IRegion';
import { useEffect, useMemo } from 'react';
import { Button, Col, Form, Row, Spinner } from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import { useSelector } from 'react-redux';
import { useAppDispatch } from 'hooks/useAppDispatch';
import { showSpinner } from 'store/spinnerOverlay/actions';
import { END_POINTS } from 'variables/endPoint';
import { USER_GROUPS } from 'variables/user';

type CreateOrEditRegionProps = {
  regionId?: number;
}

const CreateOrEditRegion = ({ regionId }: CreateOrEditRegionProps) => {
  const { data: regionData } = useOne<IRegionResource>(END_POINTS.REGION, regionId ?? null, { enabled: !!regionId });
  const dispatch = useAppDispatch();
  const invalidate = useInvalidate();
  const { closeDialog } = useDialog();
  const { showToast } = useToast();
  const { control, reset, handleSubmit, formState: { isDirty } } = useForm<any>({
    // Every field is listed, even when empty: a key missing from the default values counts as a change
    defaultValues: {
      name: '',
      country_id: undefined,
      therapist_limit: '',
      phc_worker_limit: ''
    }
  });
  const handleCancel = useUnsavedChanges(isDirty);
  const t = useTranslate();
  const { profile } = useSelector((state: any) => state.auth);
  const countries = useSelector((state: any) => state.country.countries);
  const { mutate: createRegionMutation } = useCreate(END_POINTS.REGION);
  const { mutate: updateRegionMutation } = useUpdate(END_POINTS.REGION);
  const { data: countryLimitation } = useOne<ILimitation>(END_POINTS.COUNTRY_LIMITATION, null, { enabled: true });
  const { data: regionLimitations } = useList(END_POINTS.REGION_LIMITATIONS);
  const regionLimitation = useMemo(() => {
    return regionLimitations?.data?.find((region) => region.id === regionData?.id);
  }, [regionLimitations, regionData?.id]);

  useEffect(() => {
    if (regionData) {
      reset({
        ...regionData,
        country_id: regionData.country_id,
        // Strings, as that is what the inputs return: retyping the same number is not a change
        therapist_limit: String(regionData.therapist_limit ?? ''),
        phc_worker_limit: String(regionData.phc_worker_limit ?? '')
      });
    }
  }, [reset, regionData]);

  const onSubmit = handleSubmit(async (data) => {
    dispatch(showSpinner(true));
    const payload = {
      ...data,
      therapist_limit: Number(data.therapist_limit),
      phc_worker_limit: Number(data.phc_worker_limit)
    };

    if (regionData) {
      updateRegionMutation({ id: regionData.id, payload }, {
        onSuccess: async (res) => {
          dispatch(showSpinner(false));
          invalidate(END_POINTS.COUNTRY_LIMITATION);
          showToast({
            title: t('region.toast_title.edit'),
            message: t(res.message),
            color: 'success'
          });
          closeDialog();
        },
        onError: () => {
          invalidate(END_POINTS.COUNTRY_LIMITATION);
          dispatch(showSpinner(false));
        }
      });

      return;
    }

    createRegionMutation(payload, {
      onSuccess: async (res) => {
        dispatch(showSpinner(false));
        invalidate(END_POINTS.COUNTRY_LIMITATION);
        showToast({
          title: t('region.toast_title.new'),
          message: t(res?.message),
          color: 'success'
        });
        closeDialog();
      },
      onError: () => {
        invalidate(END_POINTS.COUNTRY_LIMITATION);
        dispatch(showSpinner(false));
      }
    });
  });

  if (regionId && !regionData) {
    return (
      <DialogBody>
        <div className="text-center py-4">
          <Spinner animation="border" />
        </div>
      </DialogBody>
    );
  }

  return (
    <Form onSubmit={onSubmit}>
      <DialogBody>
        {[USER_GROUPS.SUPER_ADMIN, USER_GROUPS.ORGANIZATION_ADMIN].includes(profile.type) && (
          <Select
            control={control}
            name='country_id'
            options={countries.map((country: ICountryResource) => ({
              label: country.name,
              value: country.id
            }))}
            label={t('common.country')}
            placeholder={t('placeholder.country')}
            rules={{ required: t('error.country') }}
          />
        )}
        <Input
          control={control}
          name='name'
          label={t('common.name')}
          placeholder={t('region.name')}
          rules={{ required: t('region.name.error') }}
        />
        <Row>
          <Col sm={12} md={6}>
            <Input
              control={control}
              name='therapist_limit'
              label={t('common.therapist_limit')}
              placeholder={t('common.therapist_limit.placeholder')}
              type='number'
              min={0}
              rules={{
                required: t('common.therapist_limit.error'),
                validate: (value) => {
                  const numValue = Number(value);
                  const remainingTherapistLimit = countryLimitation ? countryLimitation.remaining_therapist_limit : 0;
                  const usedTherapistLimit = countryLimitation ? countryLimitation.therapist_limit_used : 0;
                  const exceedremainingTherapistLimit = regionData ? numValue > remainingTherapistLimit + regionData.therapist_limit : numValue > remainingTherapistLimit;
                  const translateParams = {
                    allocated_therapist_limit: countryLimitation?.allocated_therapist_limit,
                    remaining_therapist_limit: remainingTherapistLimit + (regionData?.therapist_limit ?? 0),
                    therapist_limit_used: usedTherapistLimit - (regionData?.therapist_limit ?? 0),
                  };

                  if (value <= 0) {
                    return t('error.region.therapist_limit.less_than_equal_to.zero');
                  }

                  if (value < (regionLimitation?.therapist_limit_used ?? 0)) {
                    return t('error.region.therapist_limit.less_than.provinces.total.therapist_limit', { therapist_limit_used: regionLimitation?.therapist_limit_used ?? 0 });
                  }

                  if (exceedremainingTherapistLimit) {
                    return t('error.region.therapist_limit.greater_than.country.therapist_limit', { ...translateParams });
                  }

                  return true;
                }
              }}
            />
          </Col>
          <Col sm={12} md={6}>
            <Input
              control={control}
              name='phc_worker_limit'
              label={t('common.phc_worker_limit')}
              placeholder={t('common.phc_worker_limit.placeholder')}
              type='number'
              min={0}
              rules={{
                required: t('common.phc_worker_limit.error'),
                validate: (value) => {
                  const numValue = Number(value);
                  const remainingPhcWorkerLimit = countryLimitation ? countryLimitation.remaining_phc_worker_limit : 0;
                  const usedPhcWorkerLimit = countryLimitation ? countryLimitation.phc_worker_limit_used : 0;
                  const exceedremainingPhcWorkerLimit = regionData ? numValue > remainingPhcWorkerLimit + regionData.phc_worker_limit : numValue > remainingPhcWorkerLimit;
                  const translateParams = {
                    allocated_phc_worker_limit: countryLimitation?.allocated_phc_worker_limit,
                    remaining_phc_worker_limit: remainingPhcWorkerLimit + (regionData?.phc_worker_limit ?? 0),
                    phc_worker_limit_used: usedPhcWorkerLimit - (regionData?.phc_worker_limit ?? 0),
                  };

                  if (value <= 0) {
                    return t('error.region.phc_worker_limit.less_than_equal_to.zero');
                  }

                  if (value < (regionLimitation?.phc_worker_limit_used ?? 0)) {
                    return t('error.region.phc_worker_limit.less_than.provinces.total.phc_worker_limit', { phc_worker_limit_used: regionLimitation?.phc_worker_limit_used ?? 0 });
                  }

                  if (exceedremainingPhcWorkerLimit) {
                    return t('error.region.phc_worker_limit.greater_than.country.phc_worker_limit', { ...translateParams });
                  }

                  return true;
                }
              }}
            />
          </Col>
        </Row>
      </DialogBody>
      <DialogFooter>
        <Button variant="primary" type='submit' disabled={!isDirty}>
          {regionData ? t('common.save') : t('common.create')}
        </Button>
        <Button variant="outline-dark" onClick={handleCancel}>
          {t('common.cancel')}
        </Button>
      </DialogFooter>
    </Form>
  );
};

export default CreateOrEditRegion;
