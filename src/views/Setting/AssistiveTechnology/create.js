import React, { useEffect, useState } from 'react';
import { Col, Form, Row } from 'react-bootstrap';
import FileInput from 'components/Form/FileInput';
import Dialog from 'components/Dialog';
import { useSelector, useDispatch } from 'react-redux';
import { getTranslate } from 'react-localize-redux';
import PropTypes from 'prop-types';
import { useForm } from 'react-hook-form';
import Select from 'components/V2/Form/Select';
import {
  createAssistiveTechnology,
  updateAssistiveTechnology
} from 'store/assistiveTechnology/actions';
import { formatFileSize } from '../../../utils/file';
import settings from 'settings';
import { useEditableLanguage } from 'hooks/useEditableLanguage';
import { useIsDirty } from 'hooks/useIsDirty';
import { useUnsavedChanges } from 'hooks/useUnsavedChanges';
import { USER_ROLES } from 'variables/user';
import keycloak from '../../../utils/keycloak';
import { useOne } from 'hooks/useOne';
import { useInvalidate } from 'hooks/useInvalidate';
import { END_POINTS } from 'variables/endPoint';

const CreateAssistiveTechnology = ({ show, editId, handleClose }) => {
  const localize = useSelector((state) => state.localize);
  const translate = getTranslate(localize);
  const dispatch = useDispatch();
  const invalidate = useInvalidate();
  const { profile } = useSelector((state) => state.auth);
  const { languages } = useSelector(state => state.language);
  const defaultLanguage = editId && profile?.language_id ? profile.language_id : languages[0]?.id;
  const { control, watch } = useForm({ values: { language: defaultLanguage } });
  const language = watch('language');
  const { data: assistiveTechnology } = useOne(END_POINTS.ASSISTIVE_TECHNOLOGY, editId, { enabled: !!editId && !!language, params: { lang: language } });
  const [file, setFile] = useState(undefined);
  const [errorCode, setErrorCode] = useState(false);
  const [errorName, setErrorName] = useState(false);
  const isEditableLanguage = useEditableLanguage(language);
  const languageObj = languages.find(item => item.id === parseInt(language, 10));
  const isDefaultLanguage = !!languageObj && languageObj.code === languageObj.fallback;

  const [formFields, setFormFields] = useState({
    code: '',
    name: '',
    description: '',
    file: undefined
  });
  const { isDirty, resetDirty } = useIsDirty(formFields);
  const handleCancel = useUnsavedChanges(isDirty, handleClose);

  useEffect(() => {
    if (editId && assistiveTechnology) {
      resetDirty();
      setFormFields({
        code: assistiveTechnology.code ?? '',
        name: assistiveTechnology.name ?? '',
        description: assistiveTechnology.description ?? ''
      });
      setFile(assistiveTechnology.file);
    }
  }, [editId, assistiveTechnology, resetDirty]);

  const renderUploadFileName = () => {
    const file = formFields.file;

    if (file) {
      return `${file.name} (${formatFileSize(file.size)})`;
    }

    return translate('assistive_technology.upload_file.placeholder');
  };

  const handleChange = e => {
    const { name, value } = e.target;
    setFormFields({ ...formFields, [name]: value });
  };

  const handleConfirm = () => {
    let canSave = true;

    if (formFields.code === '') {
      canSave = false;
      setErrorCode(true);
    } else {
      setErrorCode(false);
    }

    if (formFields.name === '') {
      canSave = false;
      setErrorName(true);
    } else {
      setErrorName(false);
    }

    if (canSave) {
      if (editId) {
        dispatch(updateAssistiveTechnology(editId, { ...formFields, lang: language })).then(result => {
          if (result) {
            invalidate(END_POINTS.ASSISTIVE_TECHNOLOGY, editId);
            handleClose();
          }
        });
      } else {
        dispatch(createAssistiveTechnology({ ...formFields, lang: language })).then(result => {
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

  const handleFileChange = (e) => {
    const { name, files } = e.target;
    setFormFields({ ...formFields, [name]: files[0] });
  };

  const handleFileUpload = (e) => {
    if (e.key === 'Enter') {
      document.getElementById('file').click();
      e.stopPropagation();
    }
  };

  return (
    <Dialog
      show={show}
      title={translate(editId ? 'assistive_technology.edit' : 'assistive_technology.new')}
      onCancel={handleCancel}
      onConfirm={handleConfirm}
      confirmLabel={editId ? translate('common.save') : translate('common.create')}
      disabled={!isEditableLanguage || !isDirty}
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
          <Form.Group as={Col} controlId="code" className="mb-3">
            <Form.Label>{translate('assistive_technology.code')}</Form.Label>
            <span className="text-dark ms-1">*</span>
            <Form.Control
              name="code"
              onChange={handleChange}
              type="text"
              placeholder={translate('placeholder.assistive_technology.code')}
              isInvalid={errorCode}
              value={formFields.code}
              maxLength={settings.textMaxLength}
              disabled={!keycloak.hasRealmRole(USER_ROLES.MANAGE_ASSISTIVE_TECHNOLOGY) || !isDefaultLanguage}
            />
            <Form.Control.Feedback type="invalid">
              {translate('error.assistive_technology.code')}
            </Form.Control.Feedback>
          </Form.Group>
          <Form.Group as={Col} controlId="name" className="mb-3">
            <Form.Label>{translate('assistive_technology.name')}</Form.Label>
            <span className="text-dark ms-1">*</span>
            <Form.Control
              name="name"
              onChange={handleChange}
              type="text"
              placeholder={translate('placeholder.assistive_technology.name')}
              isInvalid={errorName}
              value={formFields.name}
              maxLength={settings.textMaxLength}
              disabled={!isEditableLanguage}
            />
            <Form.Control.Feedback type="invalid">
              {translate('error.assistive_technology.name')}
            </Form.Control.Feedback>
          </Form.Group>
        </Row>
        <Row className="gx-2">
          <Form.Group as={Col} className="mb-3">
            <Form.Label>{translate('assistive_technology.upload_file')}</Form.Label>
            <FileInput
              label={renderUploadFileName()}
              name="file"
              onChange={handleFileChange}
              accept="image/*"
              aria-label={translate('assistive_technology.upload_file')}
              id="file"
              onKeyPress={(event) => handleFileUpload(event)}
              disabled={!keycloak.hasRealmRole(USER_ROLES.MANAGE_ASSISTIVE_TECHNOLOGY)}
            >
              {formFields.file === undefined &&
                <Form.Control.Feedback type="invalid">
                  {translate('education_material.upload_file.required')}
                </Form.Control.Feedback>
              }
              {file &&
                <Form.Text className="text-muted">
                  <a
                    className="ps-2"
                    href={`${process.env.REACT_APP_API_BASE_URL}/file/${file.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {file.fileName}
                  </a>
                </Form.Text>
              }
            </FileInput>
          </Form.Group>
        </Row>
        <Row className="gx-2">
          <Form.Group as={Col} controlId="description" className="mb-3">
            <Form.Label>{translate('assistive_technology.description')}</Form.Label>
            <Form.Control
              name="description"
              value={formFields.description}
              onChange={handleChange}
              as="textarea"
              rows={3}
              disabled={!isEditableLanguage}
            />
          </Form.Group>
        </Row>
      </Form>
    </Dialog>
  );
};

CreateAssistiveTechnology.propTypes = {
  show: PropTypes.bool,
  editId: PropTypes.number,
  handleClose: PropTypes.func
};

export default CreateAssistiveTechnology;
