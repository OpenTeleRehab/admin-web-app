import React, { useEffect, useState } from 'react';
import {
  Form,
  InputGroup,
  FormControl,
  Row
} from 'react-bootstrap';
import Dialog from 'components/Dialog';
import { useSelector, useDispatch } from 'react-redux';
import { getTranslate } from 'react-localize-redux';
import PropTypes from 'prop-types';
import settings from 'settings';
import { createStaticPage, getStaticPage, updateStaticPage } from 'store/staticPage/actions';
import { toMB } from '../../../utils/file';
import { BsUpload, BsXCircle } from 'react-icons/bs';
import Editor from 'components/V2/Form/ContentEditor';

import SketchPicker from '@uiw/react-color-sketch';
import Select from 'react-select';
import { File } from '../../../services/file';
import { USER_ROLES } from '../../../variables/user';
import GoogleTranslationAttribute from '../../../components/GoogleTranslationAttribute';
import { useEditableLanguage } from 'hooks/useEditableLanguage';
import { useIsDirty } from 'hooks/useIsDirty';
import { useUnsavedChanges } from 'hooks/useUnsavedChanges';
import keycloak from '../../../utils/keycloak';
import { useRole } from 'hooks/useRole';
import { getManageableStaticPageTypes } from 'variables/staticPage';
import { isRichTextEmpty } from 'utils/richText';

const CreateStaticPage = ({ show, editId, handleClose }) => {
  const localize = useSelector((state) => state.localize);
  const translate = getTranslate(localize);
  const dispatch = useDispatch();
  const { hasAnyRole } = useRole();
  const { maxFileSize } = settings.educationMaterial;

  const [errorContent, setErrorContent] = useState(false);
  const [errorTitle, setErrorTitle] = useState(false);
  const [errorPlatform, setErrorPlatform] = useState(false);
  const [errorUrl, setErrorUrl] = useState(false);
  const [materialFile, setMaterialFile] = useState(undefined);
  const { languages } = useSelector(state => state.language);
  const { profile } = useSelector((state) => state.auth);

  const { staticPage, filters, pageType } = useSelector(state => state.staticPage);

  // New pages use the type selected in the list, if the user is allowed to manage it.
  const manageableTypes = getManageableStaticPageTypes(hasAnyRole);
  const createType = manageableTypes.includes(pageType) ? pageType : (manageableTypes[0] || '');

  const [language, setLanguage] = useState('');
  const isEditableLanguage = useEditableLanguage(language);
  const [formFields, setFormFields] = useState({
    platform: '',
    url: createType,
    private: false,
    title: '',
    background_color: '#fff',
    text_color: '#000',
    file: undefined
  });
  const [content, setContent] = useState('');
  const { isDirty, resetDirty } = useIsDirty({ formFields, materialFile, content });
  const handleCancel = useUnsavedChanges(isDirty, handleClose);

  useEffect(() => {
    if (languages.length) {
      if (editId) {
        if (filters && filters.lang) {
          setLanguage(filters.lang);
        } else if (profile && profile.language_id) {
          setLanguage(profile.language_id);
        } else {
          setLanguage(languages[0].id);
        }
      } else {
        setLanguage(languages[0].id);
      }
    }
  }, [languages, filters, editId, profile]);

  useEffect(() => {
    if (editId && language) {
      dispatch(getStaticPage(editId, language, pageType));
    }
  }, [editId, language, pageType, dispatch]);

  useEffect(() => {
    // Only fill the form from the record being edited, never a stale one left in the store.
    if (editId && staticPage && String(staticPage.id) === String(editId)) {
      resetDirty();
      setFormFields({
        title: staticPage.title || '',
        platform: staticPage.platform || '',
        url: staticPage.url || '',
        private: staticPage.private || '',
        background_color: staticPage.background_color || '',
        text_color: staticPage.text_color || ''
      });
      setMaterialFile(staticPage.file);
      setContent(staticPage.content || '');
    }
  }, [editId, staticPage, resetDirty]);

  const handleLanguageChange = (value) => {
    setLanguage(value);
  };

  const handleChange = e => {
    const { name, value } = e.target;
    setFormFields({ ...formFields, [name]: value });
  };

  const handleSingleSelectChange = (key, value) => {
    setFormFields({ ...formFields, [key]: value });
  };

  const handleCheck = e => {
    const { name, checked } = e.target;
    setFormFields({ ...formFields, [name]: checked });
  };

  const handleFileChange = (e) => {
    const { name, files } = e.target;
    setFormFields({ ...formFields, [name]: files[0] });

    const file = files[0];
    if (file) {
      const fileName = file.name;
      const fileSize = (file.size / 1024).toFixed(2);
      const fileType = file.type;
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onloadend = () => {
        setMaterialFile({ url: reader.result, fileName, fileSize, fileType, file });
      };
    }
  };

  const handleUrlChange = (e) => {
    const { name, value } = e.target;
    const val = value.replace(/\s+/g, '-').toLowerCase();
    setFormFields({ ...formFields, [name]: val });
  };

  const handleFileRemove = (e) => {
    setMaterialFile(null);
    setFormFields({ ...formFields, file: undefined });
  };

  const handleEditorChange = (value, editor) => {
    setContent(value);
  };

  const handleBackgroundColorChange = (color, editor) => {
    setFormFields({ ...formFields, background_color: color.hex });
  };

  const handleTextColorChange = (color, editor) => {
    setFormFields({ ...formFields, text_color: color.hex });
  };

  const handleConfirm = () => {
    let canSave = true;

    if (formFields.title === '') {
      canSave = false;
      setErrorTitle(true);
    } else {
      setErrorTitle(false);
    }

    if (formFields.platform === '') {
      canSave = false;
      setErrorPlatform(true);
    } else {
      setErrorPlatform(false);
    }

    if (formFields.url === '') {
      canSave = false;
      setErrorUrl(true);
    } else {
      setErrorUrl(false);
    }

    if (isRichTextEmpty(content)) {
      canSave = false;
      setErrorContent(true);
    } else {
      setErrorContent(false);
    }

    if (formFields.file !== undefined && toMB(formFields.file.size) > maxFileSize) {
      canSave = false;
    }

    if (canSave) {
      if (editId) {
        dispatch(updateStaticPage(editId, { ...formFields, content, lang: language }))
          .then(result => {
            if (result) {
              handleClose();
            }
          });
      } else {
        dispatch(createStaticPage({ ...formFields, content, lang: language }))
          .then(result => {
            if (result) {
              handleClose();
            }
          });
      }
    }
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

  return (
    <Dialog
      enforceFocus={false}
      size="lg"
      show={show}
      title={translate(editId ? 'static_page.edit' : 'static_page.new')}
      onCancel={handleCancel}
      onConfirm={handleConfirm}
      disabled={!isDirty || (!isEditableLanguage && !hasAnyRole([USER_ROLES.MANAGE_FAQ_STATIC_PAGE, USER_ROLES.MANAGE_ABOUT_US_STATIC_PAGE]))}
      confirmLabel={editId ? translate('common.save') : translate('common.create')}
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
            onChange={(e) => handleLanguageChange(e.id)}
            styles={customSelectStyles}
            aria-label={translate('common.language')}
          />
        </Form.Group>
        <Form.Group controlId="formPrivate" className="mb-3">
          <Form.Check
            name="private"
            onChange={handleCheck}
            value={true}
            checked={!!formFields.private}
            label={translate('static_page.private')}
            disabled={!hasAnyRole([USER_ROLES.MANAGE_FAQ_STATIC_PAGE, USER_ROLES.MANAGE_ABOUT_US_STATIC_PAGE])}
          />
        </Form.Group>
        <Form.Group controlId="formPlateForm" className="mb-3">
          <Form.Label>{translate('setting.translations.platform')}</Form.Label>
          <span className="text-dark ms-1">*</span>
          <Select
            isDisabled={!keycloak.hasRealmRole(USER_ROLES.MANAGE_FAQ_STATIC_PAGE) && !keycloak.hasRealmRole(USER_ROLES.MANAGE_ABOUT_US_STATIC_PAGE)}
            placeholder={translate('placeholder.platform')}
            classNamePrefix="filter"
            className={errorPlatform ? 'is-invalid' : ''}
            value={settings.platforms.options.filter(option => option.value === formFields.platform)}
            getOptionLabel={option => translate(option.text)}
            options={settings.platforms.options}
            onChange={(e) => handleSingleSelectChange('platform', e.value)}
            styles={customSelectStyles}
            aria-label={translate('setting.translations.platform')}
          />
          <Form.Control.Feedback type="invalid">
            {translate('error.static_page.platform')}
          </Form.Control.Feedback>
        </Form.Group>
        <Form.Group controlId="url" className="mb-3">
          <Form.Label>{translate('static_page.url')}</Form.Label>
          <span className="text-dark ms-1">*</span>
          <InputGroup className="mb-3">
            <InputGroup.Text id="basic-addon1">/</InputGroup.Text>
            <FormControl
              name="url"
              placeholder={translate('placeholder.static_page.url')}
              onChange={handleUrlChange}
              value={formFields.url}
              maxLength={settings.textMaxLength}
              isInvalid={errorUrl}
              disabled
            />

            <Form.Control.Feedback type="invalid">
              {translate('error.static_page.url')}
            </Form.Control.Feedback>
          </InputGroup>
        </Form.Group>
        <Form.Group controlId="formFile" className="mb-3">
          <Form.Label>{translate('static_page.image')}</Form.Label>
          <Form.Control.Feedback type="invalid">
            {formFields.file !== undefined
              ? translate('education_material.upload_file.max_size', { size: maxFileSize }) : ''
            }
          </Form.Control.Feedback>

          <div className="w-50">
            {materialFile && (
              <div className="exercise-media">
                <div className="mb-2 position-relative">
                  {hasAnyRole([USER_ROLES.MANAGE_FAQ_STATIC_PAGE, USER_ROLES.MANAGE_ABOUT_US_STATIC_PAGE]) && (
                    <div className="position-absolute remove-btn-wrapper">
                      <BsXCircle size={20} onClick={handleFileRemove}/>
                    </div>
                  )}
                  <img src={materialFile.url || `${process.env.REACT_APP_API_BASE_URL}/file/${materialFile.id}`} alt="..." className="w-100 img-thumbnail"/>
                  <div>{materialFile.fileName} {materialFile.fileSize ? ('(' + materialFile.fileSize + 'kB )') : ''}</div>
                </div>
              </div>
            )}
            {hasAnyRole([USER_ROLES.MANAGE_FAQ_STATIC_PAGE, USER_ROLES.MANAGE_ABOUT_US_STATIC_PAGE]) && (
              <div className="btn btn-sm bg-white btn-outline-primary text-primary position-relative overflow-hidden" >
                <BsUpload size={15}/> {translate('static_page.media_upload')}
                <input type="file" name="file" className="position-absolute upload-btn" onChange={handleFileChange} accept="image/*" aria-label={translate('common.upload')} />
              </div>
            )}
          </div>
        </Form.Group>
        <Form.Group controlId="title" className="mb-3">
          <Form.Label>{translate('static_page.title')}</Form.Label>
          <span className="text-dark ms-1">*</span>
          <Form.Control
            name="title"
            onChange={handleChange}
            type="text"
            placeholder={translate('placeholder.static_page.title')}
            value={formFields.title}
            maxLength={settings.textMaxLength}
            isInvalid={errorTitle}
            disabled={!isEditableLanguage && !hasAnyRole([USER_ROLES.MANAGE_FAQ_STATIC_PAGE, USER_ROLES.MANAGE_ABOUT_US_STATIC_PAGE])}
          />
          <Form.Control.Feedback type="invalid">
            {translate('error.static_page.title')}
          </Form.Control.Feedback>
        </Form.Group>
        {hasAnyRole([USER_ROLES.MANAGE_FAQ_STATIC_PAGE, USER_ROLES.MANAGE_ABOUT_US_STATIC_PAGE]) && (
          <Row className="gx-2">
            <Form.Group controlId="background-color" className="mb-3 col-md-6">
              <Form.Label>{translate('static_page.background_color')}</Form.Label>
              <SketchPicker
                onChange={handleBackgroundColorChange}
                color={formFields.background_color}
              />
            </Form.Group>
            <Form.Group controlId="text-color" className="mb-3 col-md-6">
              <Form.Label>{translate('static_page.text_color')}</Form.Label>
              <SketchPicker
                onChange={handleTextColorChange}
                color={formFields.text_color}
              />
            </Form.Group>
          </Row>
        )}
        <Form.Group controlId="content" className="mb-3">
          <Form.Label>{translate('term_and_condition.content')}</Form.Label>
          <span className="text-dark ms-1">*</span>
          <Editor
            key={language}
            apiKey={process.env.REACT_APP_TYNIMCE_API_KEY}
            name="content"
            isInvalid={errorContent}
            value={content}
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
            onEditorChange={handleEditorChange}
            disabled={!isEditableLanguage && !hasAnyRole([USER_ROLES.MANAGE_FAQ_STATIC_PAGE, USER_ROLES.MANAGE_ABOUT_US_STATIC_PAGE])}
          />
          {errorContent &&
            <div className="invalid-feedback d-block">{translate('error.term_and_condition.content')}</div>
          }
        </Form.Group>
        { editId && staticPage.auto_translated === true && (
          <GoogleTranslationAttribute />
        )}
      </Form>
    </Dialog>
  );
};

CreateStaticPage.propTypes = {
  show: PropTypes.bool,
  editId: PropTypes.number,
  handleClose: PropTypes.func
};

export default CreateStaticPage;
