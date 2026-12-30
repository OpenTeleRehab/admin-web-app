import React, { useEffect, useState } from 'react';
import Editor from 'components/V2/Form/ContentEditor';
import { Form } from 'react-bootstrap';
import Dialog from 'components/Dialog';
import { useSelector, useDispatch } from 'react-redux';
import { getTranslate } from 'react-localize-redux';
import PropTypes from 'prop-types';
import settings from 'settings';
import {
  createPrivacyPolicy,
  getPrivacyPolicy,
  updatePrivacyPolicy
} from 'store/privacyPolicy/actions';
import Select from 'react-select';
import { File } from '../../../services/file';
import GoogleTranslationAttribute from '../../../components/GoogleTranslationAttribute';
import { useEditableLanguage } from 'hooks/useEditableLanguage';
import { useIsDirty } from 'hooks/useIsDirty';
import { useUnsavedChanges } from 'hooks/useUnsavedChanges';

const CreatePrivacyPolicy = ({ show, editId = null, handleClose }) => {
  const localize = useSelector((state) => state.localize);
  const translate = getTranslate(localize);
  const dispatch = useDispatch();

  const [errorContent, setErrorContent] = useState(false);
  const [errorContentMessage, setErrorContentMessage] = useState('');
  const [errorClass, setErrorClass] = useState('');
  const [errorVersion, setVersion] = useState(false);
  const { languages } = useSelector(state => state.language);
  const { privacyPolicy } = useSelector(state => state.privacyPolicy);
  const { profile } = useSelector(state => state.auth);

  const [language, setLanguage] = useState('');
  const isEditableLanguage = useEditableLanguage(language);
  const [formFields, setFormFields] = useState({
    version: ''
  });

  const [content, setContent] = useState('');
  const { isDirty, resetDirty } = useIsDirty({ formFields, content });
  const handleCancel = useUnsavedChanges(isDirty, handleClose);

  useEffect(() => {
    if (languages.length) {
      if (editId) {
        if (profile && profile.language_id) {
          setLanguage(profile.language_id);
        } else {
          setLanguage(languages[0].id);
        }
      } else {
        setLanguage(languages[0].id);
      }
    }
  }, [languages, profile, editId]);

  useEffect(() => {
    if (editId && language) {
      dispatch(getPrivacyPolicy(editId, language));
    }
  }, [editId, language, dispatch]);

  useEffect(() => {
    if (editId && privacyPolicy.id) {
      resetDirty();
      setFormFields({
        version: privacyPolicy.version ?? ''
      });
      setContent(privacyPolicy.content);
    }
  }, [editId, privacyPolicy, resetDirty]);

  const handleChange = e => {
    const { name, value } = e.target;
    setFormFields({ ...formFields, [name]: value });
  };

  const handleConfirm = () => {
    let canSave = true;

    if (formFields.version === '') {
      canSave = false;
      setVersion(true);
    } else {
      setVersion(false);
    }

    if (content === '') {
      canSave = false;
      setErrorContent(true);
      setErrorContentMessage(translate('error.privacy_policy.content'));
      setErrorClass('error-feedback');
    } else {
      setErrorContent(false);
    }

    if (canSave) {
      if (editId) {
        dispatch(updatePrivacyPolicy(editId, { ...formFields, content, lang: language }))
          .then(result => {
            if (result) {
              handleClose();
            }
          });
      } else {
        dispatch(createPrivacyPolicy({ ...formFields, content, lang: language }))
          .then(result => {
            if (result) {
              handleClose();
            }
          });
      }
    }
  };

  const handleEditorChange = (value, editor) => {
    setContent(value);
  };

  const customSelectStyles = {
    option: (provided) => ({
      ...provided,
      color: 'black',
      backgroundColor: 'white',
      '&:hover': {
        backgroundColor: 'var(--app-primary-hover)'
      }
    })
  };

  const handleFormSubmit = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (isDirty) {
        handleConfirm();
      }
    }
  };

  const isPublished = privacyPolicy !== null && privacyPolicy.published_date !== null;
  const isAutoTranslated = privacyPolicy !== null && privacyPolicy.auto_translated;

  return (
    <Dialog
      enforceFocus={false}
      size="lg"
      show={show}
      title={translate(editId ? 'privacy_policy.edit' : 'privacy_policy.new')}
      onCancel={handleCancel}
      onConfirm={handleConfirm}
      confirmLabel={editId ? translate('common.save') : translate('common.create')}
      disabled={!isDirty || (editId && isPublished && !isAutoTranslated && !isEditableLanguage)}
    >
      <Form onKeyPress={(e) => handleFormSubmit(e)}>
        <Form.Group controlId="formLanguage" className="mb-3">
          <Form.Label>{translate('common.show_language.version')}</Form.Label>
          <Select
            isDisabled={!editId}
            classNamePrefix="filter"
            value={languages.filter(option => option.id === language)}
            getOptionValue={option => option.id}
            getOptionLabel={option => `${option.name} ${option.code === option.fallback ? translate('common.default') : ''}`}
            options={languages}
            onChange={(e) => setLanguage(e.id)}
            styles={customSelectStyles}
            aria-label={translate('common.language')}
          />
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label>{translate('privacy_policy.version')}</Form.Label>
          <span className="text-dark ms-1">*</span>
          <Form.Control
            aria-label={translate('privacy_policy.version')}
            name="version"
            onChange={handleChange}
            type="text"
            placeholder={translate('placeholder.privacy_policy.version')}
            isInvalid={errorVersion}
            value={formFields.version}
            maxLength={settings.textMaxLength}
            disabled={editId && isPublished}
          />
          <Form.Control.Feedback type="invalid">
            {translate('error.privacy_policy.version')}
          </Form.Control.Feedback>
        </Form.Group>
        <Form.Group controlId="version" className="mb-3">
          <Form.Label>{translate('privacy_policy.content')}</Form.Label>
          <span className="text-dark ms-1">*</span>
          <Editor
            key={language}
            apiKey={process.env.REACT_APP_TYNIMCE_API_KEY}
            name="content"
            value={content}
            isInvalid={errorContent}
            initialValue="<p>This is the initial content of the editor</p>"
            init={{
              image_title: true,
              automatic_uploads: true,
              file_picker_types: 'image',
              file_picker_callback: (cb, value, meta) => {
                var input = document.createElement('input');
                input.setAttribute('type', 'file');
                input.setAttribute('accept', 'image/*');
                input.onchange = function () {
                  var file = this.files[0];
                  var reader = new FileReader();
                  reader.onload = async () => {
                    const base64 = reader.result;
                    const fileUpload = {
                      url: base64,
                      fileName: file.name,
                      fileSize: file.size,
                      fileType: file.type
                    };
                    const data = await File.upload(fileUpload);
                    if (data.success) {
                      const file = data.data;
                      const path = process.env.REACT_APP_API_BASE_URL + '/file/' + file.id;
                      cb(path, { title: file.filename });
                    }
                  };
                  reader.readAsDataURL(file);
                };
                input.click();
              },
              height: settings.tinymce.height,
              plugins: settings.tinymce.plugins,
              content_style: settings.tinymce.contentStyle,
              toolbar: settings.tinymce.toolbar,
              relative_urls: settings.tinymce.relativeUrls,
              remove_script_host: settings.tinymce.removeScriptHost,
              promotion: false
            }}
            disabled={!isEditableLanguage}
            onEditorChange={handleEditorChange}
          />
          <span className={errorClass}>{ errorContentMessage }</span>
        </Form.Group>
      </Form>
      { editId && isAutoTranslated && (
        <GoogleTranslationAttribute />
      )}
    </Dialog>
  );
};

CreatePrivacyPolicy.propTypes = {
  show: PropTypes.bool,
  editId: PropTypes.number,
  handleClose: PropTypes.func
};

export default CreatePrivacyPolicy;
