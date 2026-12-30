import React, { useEffect, useState } from 'react';
import { Col, Form, InputGroup, Row } from 'react-bootstrap';
import Dialog from 'components/Dialog';
import { useSelector, useDispatch } from 'react-redux';
import { getTranslate } from 'react-localize-redux';
import PropTypes from 'prop-types';
import settings from 'settings';
import {
  createOrganization,
  getOrganization,
  updateOrganization
} from 'store/organization/actions';
import validateEmail from '../../../utils/validateEmail';
import { useIsDirty } from 'hooks/useIsDirty';
import { useUnsavedChanges } from 'hooks/useUnsavedChanges';

const CreateOrganization = ({ show, editId, handleClose }) => {
  const localize = useSelector((state) => state.localize);
  const translate = getTranslate(localize);
  const dispatch = useDispatch();

  const { organization } = useSelector(state => state.organization);
  const [errorName, setErrorName] = useState(false);
  const [errorEmail, setErrorEmail] = useState(false);
  const [errorSubDomainName, setErrorSubDomainName] = useState(false);
  const [errorMaxNumberOfTherapist, setErrorMaxNumberOfTherapist] = useState(null);
  const [errorMaxNumberOfPhcWorker, setErrorMaxNumberOfPhcWorker] = useState(null);
  const [errorMaxOngoingTreatmentPlan, setErrorMaxOngoingTreatmentPlan] = useState(false);
  const [errorMaxPhcOngoingTreatmentPlan, setErrorMaxPhcOngoingTreatmentPlan] = useState(false);
  const [errorMaxSmsPerWeek, setErrorMaxSmsPerWeek] = useState(false);
  const [errorPhcWorkerMaxSmsPerWeek, setErrorPhcWorkerMaxSmsPerWeek] = useState(false);

  const [formFields, setFormFields] = useState({
    organization_name: '',
    type: '',
    admin_email: '',
    sub_domain_name: '',
    max_number_of_therapist: '',
    max_number_of_phc_worker: '',
    max_ongoing_treatment_plan: 0,
    max_phc_ongoing_treatment_plan: 0,
    max_sms_per_week: 0,
    max_phc_sms_per_week: 0,
  });
  const { isDirty, resetDirty } = useIsDirty(formFields);
  const handleCancel = useUnsavedChanges(isDirty, handleClose);

  useEffect(() => {
    if (editId) {
      dispatch(getOrganization(editId));
    }
  }, [editId, dispatch]);

  useEffect(() => {
    if (editId && organization.id) {
      resetDirty();
      setFormFields({
        organization_name: organization.name ?? '',
        type: organization.type,
        admin_email: organization.admin_email ?? '',
        sub_domain_name: organization.sub_domain_name ?? '',
        max_number_of_therapist: organization.max_number_of_therapist ?? '',
        max_number_of_phc_worker: organization.max_number_of_phc_worker ?? '',
        max_ongoing_treatment_plan: organization.max_ongoing_treatment_plan ?? '',
        max_phc_ongoing_treatment_plan: organization.max_phc_ongoing_treatment_plan ?? '',
        max_sms_per_week: organization.max_sms_per_week ?? '',
        max_phc_sms_per_week: organization.max_phc_sms_per_week ?? ''
      });
    }
    // eslint-disable-next-line
  }, [editId, organization]);

  useEffect(() => {
    if (formFields.name && !editId) {
      setFormFields({
        ...formFields,
        sub_domain_name: formFields.name.replace(/\s+/g, '').toLowerCase()
      });
    }
  }, [formFields, editId]);

  const handleChange = e => {
    const { name, value } = e.target;
    setFormFields({ ...formFields, [name]: value });
  };

  const handleNumberKeyDown = e => {
    if (e.key === '-' || e.key === 'e') {
      e.preventDefault();
    }
  };

  const handleConfirm = () => {
    let canSave = true;

    if (formFields.organization_name === '') {
      canSave = false;
      setErrorName(true);
    } else {
      setErrorName(false);
    }

    if (formFields.admin_email === '' || !validateEmail(formFields.admin_email)) {
      canSave = false;
      setErrorEmail(true);
    } else {
      setErrorEmail(false);
    }

    if (formFields.sub_domain_name === '') {
      canSave = false;
      setErrorSubDomainName(true);
    } else {
      setErrorSubDomainName(false);
    }

    if (formFields.max_number_of_therapist === '') {
      canSave = false;
      setErrorMaxNumberOfTherapist('error.organization.max_number_of_therapist');
    } else if (Number(formFields.max_number_of_therapist) <= 0) {
      canSave = false;
      setErrorMaxNumberOfTherapist('error.organization.max_number_of_therapist.equal_to.zero');
    } else {
      setErrorMaxNumberOfTherapist(null);
    }

    if (formFields.max_number_of_phc_worker === '') {
      canSave = false;
      setErrorMaxNumberOfPhcWorker('error.organization.max_number_of_phc_worker');
    } else if (Number(formFields.max_number_of_phc_worker) <= 0) {
      canSave = false;
      setErrorMaxNumberOfPhcWorker('error.organization.max_number_of_phc_worker.equal_to.zero');
    } else {
      setErrorMaxNumberOfPhcWorker(null);
    }

    if (!formFields.max_ongoing_treatment_plan) {
      canSave = false;
      setErrorMaxOngoingTreatmentPlan(true);
    } else {
      setErrorMaxOngoingTreatmentPlan(false);
    }

    if (formFields.max_phc_ongoing_treatment_plan === '') {
      canSave = false;
      setErrorMaxPhcOngoingTreatmentPlan(true);
    } else {
      setErrorMaxPhcOngoingTreatmentPlan(false);
    }

    if (formFields.max_sms_per_week === '') {
      canSave = false;
      setErrorMaxSmsPerWeek(true);
    } else {
      setErrorMaxSmsPerWeek(false);
    }

    if (formFields.max_phc_sms_per_week === '') {
      canSave = false;
      setErrorPhcWorkerMaxSmsPerWeek(true);
    } else {
      setErrorPhcWorkerMaxSmsPerWeek(false);
    }

    if (canSave) {
      const { organization_name: orgName, ...rest } = formFields;

      const payload = {
        ...rest,
        name: orgName
      };

      if (editId) {
        dispatch(updateOrganization(editId, payload)).then(result => {
          if (result) {
            handleClose();
          }
        });
      } else {
        dispatch(createOrganization(payload)).then(result => {
          if (result) {
            handleClose();
          }
        });
      }
    }
  };
  const handleFormSubmit = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (isDirty) {
        handleConfirm();
      }
    }
  };

  return (
    <Dialog
      show={show}
      title={translate(editId ? 'organization.edit' : 'organization.new')}
      onCancel={handleCancel}
      onConfirm={handleConfirm}
      disabled={!isDirty}
      confirmLabel={editId ? translate('common.save') : translate('common.create')}
    >
      <Form onKeyPress={(e) => handleFormSubmit(e)}>
        <Row className="gx-2">
          <Form.Group as={Col} controlId="formName" className="mb-3">
            <Form.Label>{translate('organization.name')}</Form.Label>
            <span className="text-dark ms-1">*</span>
            <Form.Control
              name="organization_name"
              onChange={handleChange}
              type="text"
              placeholder={translate('placeholder.organization.name')}
              value={formFields.organization_name}
              maxLength={settings.textMaxLength}
              isInvalid={errorName}
            />
            <Form.Control.Feedback type="invalid">
              {translate('error.organization.name')}
            </Form.Control.Feedback>
          </Form.Group>
        </Row>
        <Row className="gx-2">
          <Form.Group as={Col} controlId="formEmail" className="mb-3">
            <Form.Label>{translate('organization.admin_email')}</Form.Label>
            <span className="text-dark ms-1">*</span>
            <Form.Control
              name="admin_email"
              onChange={handleChange}
              type="email"
              placeholder={translate('placeholder.email')}
              value={formFields.admin_email}
              isInvalid={errorEmail}
              disabled={!!editId}
            />
            <Form.Control.Feedback type="invalid">
              {translate('error.email')}
            </Form.Control.Feedback>
          </Form.Group>
        </Row>
        <Row className="gx-2">
          <Form.Group as={Col} controlId="subDomainName" className="mb-3">
            <Form.Label>{translate('organization.sub_domain_name')}</Form.Label>
            <span className="text-dark ms-1">*</span>
            <InputGroup className="mb-3">
              <Form.Control
                name="sub_domain_name"
                onChange={handleChange}
                type="text"
                placeholder={translate('placeholder.organization.sub_domain_name')}
                isInvalid={errorSubDomainName}
                value={formFields.sub_domain_name}
                maxLength={settings.textMaxLength}
                disabled={!!editId}
              />
              <InputGroup.Text id="basic-addon1">.opentelerehab.com</InputGroup.Text>
              <Form.Control.Feedback type="invalid">
                {translate('error.organization.sub_domain_name')}
              </Form.Control.Feedback>
            </InputGroup>
          </Form.Group>
        </Row>
        <Row className="gx-2">
          <Form.Group as={Col} controlId="maxNumberOfTherapist" className="mb-3">
            <Form.Label>{translate('organization.max_number_of_therapist')}</Form.Label>
            <span className="text-dark ms-1">*</span>
            <Form.Control
              name="max_number_of_therapist"
              onChange={handleChange}
              onKeyDown={handleNumberKeyDown}
              type="number"
              min={0}
              placeholder={translate('placeholder.organization.max_number_of_therapist')}
              isInvalid={errorMaxNumberOfTherapist}
              value={formFields.max_number_of_therapist}
            />
            <Form.Control.Feedback type="invalid">
              {translate(errorMaxNumberOfTherapist || '')}
            </Form.Control.Feedback>
          </Form.Group>
        </Row>
        <Row className="gx-2">
          <Form.Group as={Col} controlId="maxNumberOfPhcWorker" className="mb-3">
            <Form.Label>{translate('organization.max_number_of_phc_worker')}</Form.Label>
            <span className="text-dark ms-1">*</span>
            <Form.Control
              name="max_number_of_phc_worker"
              onChange={handleChange}
              onKeyDown={handleNumberKeyDown}
              type="number"
              min={0}
              placeholder={translate('placeholder.organization.max_number_of_phc_worker')}
              isInvalid={errorMaxNumberOfPhcWorker}
              value={formFields.max_number_of_phc_worker}
            />
            <Form.Control.Feedback type="invalid">
              {translate(errorMaxNumberOfPhcWorker || '')}
            </Form.Control.Feedback>
          </Form.Group>
        </Row>
        <Row className="gx-2">
          <Form.Group as={Col} controlId="maxOngoingTreatmentPlan" className="mb-3">
            <Form.Label>{translate('organization.max_ongoing_treatment_plan')}</Form.Label>
            <span className="text-dark ms-1">*</span>
            <Form.Control
              name="max_ongoing_treatment_plan"
              onChange={handleChange}
              onKeyDown={handleNumberKeyDown}
              type="number"
              min={0}
              placeholder={translate('placeholder.organization.max_ongoing_treatment_plan')}
              isInvalid={errorMaxOngoingTreatmentPlan}
              value={formFields.max_ongoing_treatment_plan}
            />
            <Form.Control.Feedback type="invalid">
              {translate('error.organization.max_ongoing_treatment_plan')}
            </Form.Control.Feedback>
          </Form.Group>
        </Row>
        <Row className="gx-2">
          <Form.Group as={Col} controlId="maxPhcOngoingTreatmentPlan" className="mb-3">
            <Form.Label>{translate('organization.max_phc_ongoing_treatment_plan')}</Form.Label>
            <span className="text-dark ms-1">*</span>
            <Form.Control
              name="max_phc_ongoing_treatment_plan"
              onChange={handleChange}
              onKeyDown={handleNumberKeyDown}
              type="number"
              min={0}
              placeholder={translate('placeholder.organization.max_phc_ongoing_treatment_plan')}
              isInvalid={errorMaxPhcOngoingTreatmentPlan}
              value={formFields.max_phc_ongoing_treatment_plan}
            />
            <Form.Control.Feedback type="invalid">
              {translate('error.organization.max_phc_ongoing_treatment_plan')}
            </Form.Control.Feedback>
          </Form.Group>
        </Row>
        <Row className="gx-2">
          <Form.Group as={Col} controlId="maxSmsPerWeek" className="mb-3">
            <Form.Label>{translate('organization.max_sms_per_week')}</Form.Label>
            <span className="text-dark ms-1">*</span>
            <Form.Control
              name="max_sms_per_week"
              onChange={handleChange}
              onKeyDown={handleNumberKeyDown}
              type="number"
              min={0}
              placeholder={translate('placeholder.organization.max_sms_per_week')}
              isInvalid={errorMaxSmsPerWeek}
              value={formFields.max_sms_per_week}
            />
            <Form.Control.Feedback type="invalid">
              {translate('error.organization.max_sms_per_week')}
            </Form.Control.Feedback>
          </Form.Group>
        </Row>
        <Row className="gx-2">
          <Form.Group as={Col} controlId="phcWorkerMaxSmsPerWeek" className="mb-3">
            <Form.Label>{translate('organization.max_phc_sms_per_week')}</Form.Label>
            <span className="text-dark ms-1">*</span>
            <Form.Control
              name="max_phc_sms_per_week"
              onChange={handleChange}
              onKeyDown={handleNumberKeyDown}
              type="number"
              min={0}
              placeholder={translate('placeholder.organization.phc_worker_max_sms_per_week')}
              isInvalid={errorPhcWorkerMaxSmsPerWeek}
              value={formFields.max_phc_sms_per_week}
            />
            <Form.Control.Feedback type="invalid">
              {translate('error.organization.phc_worker_max_sms_per_week')}
            </Form.Control.Feedback>
          </Form.Group>
        </Row>
      </Form>
    </Dialog>
  );
};

CreateOrganization.propTypes = {
  show: PropTypes.bool,
  editId: PropTypes.number,
  handleClose: PropTypes.func
};

export default CreateOrganization;
