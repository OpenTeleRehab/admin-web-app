import React, { useEffect, useState } from 'react';
import { Col, Form, Row } from 'react-bootstrap';
import Dialog from 'components/Dialog';
import { useSelector, useDispatch } from 'react-redux';
import { getTranslate } from 'react-localize-redux';
import PropTypes from 'prop-types';
import { useForm } from 'react-hook-form';
import Select from 'components/V2/Form/Select';
import { createDisease, updateDisease, getDisease } from 'store/disease/actions';
import settings from 'settings';
import { useIsDirty } from 'hooks/useIsDirty';
import { useUnsavedChanges } from 'hooks/useUnsavedChanges';

const CreateDisease = ({ show, editId, handleClose }) => {
  const localize = useSelector((state) => state.localize);
  const translate = getTranslate(localize);
  const dispatch = useDispatch();
  const { profile } = useSelector((state) => state.auth);

  const { disease, filters } = useSelector(state => state.disease);
  const { languages } = useSelector(state => state.language);
  const [errorName, setErrorName] = useState(false);
  const defaultLanguage = editId ? (filters?.lang || profile?.language_id || languages[0]?.id) : languages[0]?.id;
  const { control, watch } = useForm({ values: { language: defaultLanguage } });
  const language = watch('language');

  const [formFields, setFormFields] = useState({
    name: ''
  });
  const { isDirty, resetDirty } = useIsDirty(formFields);
  const handleCancel = useUnsavedChanges(isDirty, handleClose);

  useEffect(() => {
    if (editId && language) {
      dispatch(getDisease(editId, language));
    }
  }, [editId, language, dispatch]);

  useEffect(() => {
    if (editId && disease.id) {
      resetDirty();
      setFormFields({
        name: disease.name ?? ''
      });
    } else {
      setFormFields({
        ...formFields
      });
    }
    // eslint-disable-next-line
  }, [editId, disease, profile]);

  const handleChange = e => {
    const { name, value } = e.target;
    setFormFields({ ...formFields, [name]: value });
  };

  const handleConfirm = () => {
    let canSave = true;

    if (formFields.name === '') {
      canSave = false;
      setErrorName(true);
    } else {
      setErrorName(false);
    }

    if (canSave) {
      if (editId) {
        dispatch(updateDisease(editId, { ...formFields, lang: language })).then(result => {
          if (result) {
            handleClose();
          }
        });
      } else {
        dispatch(createDisease({ ...formFields, lang: language })).then(result => {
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
      title={translate(editId ? 'disease.edit' : 'disease.new')}
      onCancel={handleCancel}
      onConfirm={handleConfirm}
      disabled={!isDirty}
      confirmLabel={editId ? translate('common.save') : translate('common.create')}
    >
      <Form onKeyPress={(e) => handleFormSubmit(e)}>
        <Select
          control={control}
          name="language"
          label={translate('common.show_language.version')}
          options={languages.map(language => ({
            value: language.id,
            label: language.code === language.fallback ? `${language.name} (${translate('common.default')})` : language.name
          }))}
          isDisabled={!editId}
        />
        <Row className="gx-2">
          <Form.Group as={Col} controlId="name" className="mb-3">
            <Form.Label>{translate('disease.name')}</Form.Label>
            <span className="text-dark ms-1">*</span>
            <Form.Control
              name="name"
              onChange={handleChange}
              type="text"
              placeholder={translate('placeholder.disease.name')}
              isInvalid={errorName}
              value={formFields.name}
              maxLength={settings.textMaxLength}
            />
            <Form.Control.Feedback type="invalid">
              {translate('error.disease.name')}
            </Form.Control.Feedback>
          </Form.Group>
        </Row>
      </Form>
    </Dialog>
  );
};

CreateDisease.propTypes = {
  show: PropTypes.bool,
  editId: PropTypes.number,
  handleClose: PropTypes.func
};

export default CreateDisease;
