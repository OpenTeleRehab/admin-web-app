import React, { useEffect, useState } from 'react';
import { Col, Form, Row } from 'react-bootstrap';
import Dialog from 'components/Dialog';
import { useSelector, useDispatch } from 'react-redux';
import { getTranslate } from 'react-localize-redux';
import PropTypes from 'prop-types';
import { createLanguage, updateLanguage } from 'store/language/actions';
import { Language } from 'services/language';
import settings from 'settings';
import { useIsDirty } from 'hooks/useIsDirty';
import { useUnsavedChanges } from 'hooks/useUnsavedChanges';

const CreateLanguage = ({ show, editId, handleClose }) => {
  const localize = useSelector((state) => state.localize);
  const translate = getTranslate(localize);
  const dispatch = useDispatch();

  const [errorName, setErrorName] = useState(false);
  const [errorCode, setErrorCode] = useState(false);

  const [formFields, setFormFields] = useState({
    name: '',
    code: '',
    rtl: false
  });
  const { isDirty, resetDirty } = useIsDirty(formFields);
  const handleCancel = useUnsavedChanges(isDirty, handleClose);

  useEffect(() => {
    if (!editId) {
      return;
    }

    let ignore = false;
    Language.getLanguageById(editId).then(result => {
      if (!ignore && result?.success && result.data) {
        resetDirty();
        setFormFields({
          name: result.data.name ?? '',
          code: result.data.code ?? '',
          rtl: Boolean(result.data.rtl)
        });
      }
    });

    return () => {
      ignore = true;
    };
  }, [editId, resetDirty]);

  const handleChange = e => {
    const { name, value } = e.target;
    setFormFields({ ...formFields, [name]: value });
  };

  const handleCheck = e => {
    const { name, checked } = e.target;
    setFormFields({ ...formFields, [name]: checked });
  };

  const handleConfirm = () => {
    let canSave = true;

    if (formFields.name === '') {
      canSave = false;
      setErrorName(true);
    } else {
      setErrorName(false);
    }

    if (formFields.code === '' || formFields.code.length !== settings.isoCodeLength) {
      canSave = false;
      setErrorCode(true);
    } else {
      setErrorCode(false);
    }

    if (canSave) {
      if (editId) {
        dispatch(updateLanguage(editId, formFields)).then(result => {
          if (result) {
            handleClose();
          }
        });
      } else {
        dispatch(createLanguage(formFields)).then(result => {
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
      title={translate(editId ? 'language.edit' : 'language.new')}
      onCancel={handleCancel}
      onConfirm={handleConfirm}
      disabled={!isDirty}
      confirmLabel={editId ? translate('common.save') : translate('common.create')}
    >
      <Form onKeyPress={(e) => handleFormSubmit(e)}>
        <Row className="gx-2">
          <Form.Group as={Col} controlId="name" className="mb-3">
            <Form.Label>{translate('language.name')}</Form.Label>
            <span className="text-dark ms-1">*</span>
            <Form.Control
              name="name"
              onChange={handleChange}
              type="text"
              placeholder={translate('placeholder.language.name')}
              isInvalid={errorName}
              value={formFields.name}
              maxLength={settings.textMaxLength}
            />
            <Form.Control.Feedback type="invalid">
              {translate('error.language.name')}
            </Form.Control.Feedback>
          </Form.Group>
          <Form.Group as={Col} controlId="code" className="mb-3">
            <Form.Label>{translate('language.code')}</Form.Label>
            <span className="text-dark ms-1">*</span>
            <Form.Control
              name="code"
              onChange={handleChange}
              type="text"
              placeholder={translate('placeholder.language.code')}
              isInvalid={errorCode}
              value={formFields.code}
            />
            <Form.Control.Feedback type="invalid">
              { errorCode && formFields.code === '' ? translate('error.language.code') : translate('error.language.code.format') }
            </Form.Control.Feedback>
          </Form.Group>
        </Row>
        <Row className="gx-2">
          <Form.Group as={Col} controlId="rtl" className="mb-3">
            <Form.Check
              name="rtl"
              onChange={handleCheck}
              value={true}
              checked={!!formFields.rtl}
              label={translate('language.rtl')}
            />
          </Form.Group>
        </Row>
      </Form>
    </Dialog>
  );
};

CreateLanguage.propTypes = {
  show: PropTypes.bool,
  editId: PropTypes.number,
  handleClose: PropTypes.func
};

export default CreateLanguage;
