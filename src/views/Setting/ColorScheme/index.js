import React, { useEffect, useState } from 'react';
import {
  Button,
  Col,
  Form, Row
} from 'react-bootstrap';
import { useSelector, useDispatch } from 'react-redux';
import { getTranslate } from 'react-localize-redux';

import SketchPicker from '@uiw/react-color-sketch';
import { createColorScheme } from 'store/colorScheme/actions';
import ColorSchemeStyle from 'components/ColorSchemeStyle';
import { sanitizeColorScheme } from 'utils/colorScheme';
import { useUnsavedChanges } from 'hooks/useUnsavedChanges';

const ColorScheme = () => {
  const localize = useSelector((state) => state.localize);
  const translate = getTranslate(localize);
  const dispatch = useDispatch();
  // ConfigurationProvider loads the saved scheme
  const { colorScheme } = useSelector(state => state.colorScheme);

  const [formFields, setFormFields] = useState(() => sanitizeColorScheme(colorScheme));
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  // Follows the saved scheme only while there are no unsaved changes, so a late load never overwrites the user's edits
  useEffect(() => {
    if (!dirty) {
      setFormFields(sanitizeColorScheme(colorScheme));
    }
  }, [colorScheme, dirty]);

  const handleColorChange = (field) => (color) => {
    setFormFields(fields => ({ ...fields, [field]: color.hex }));
    setDirty(true);
  };

  const handleConfirm = async () => {
    if (!dirty || saving) {
      return;
    }

    setSaving(true);
    try {
      const saved = await dispatch(createColorScheme({ ...formFields }));
      if (saved) {
        setDirty(false);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = useUnsavedChanges(dirty, () => setDirty(false));

  const handleKeyDown = (e) => {
    // Enter on a button already clicks it
    if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') {
      e.preventDefault();
      handleConfirm();
    }
  };

  return (
    <>
      <Form onKeyDown={handleKeyDown}>
        <Form.Group as={Row} controlId="primaryColor" className="mb-3 col-md-6">
          <Form.Label column sm="4">{translate('common.primary_color')}</Form.Label>
          <Col sm="8">
            <SketchPicker
              disableAlpha
              onChange={handleColorChange('primary_color')}
              color={formFields.primary_color}
            />
          </Col>
        </Form.Group>
        <Form.Group as={Row} controlId="secondaryColor" className="mb-3 col-md-6">
          <Form.Label column sm="4">{translate('common.secondary_color')}</Form.Label>
          <Col sm="8">
            <SketchPicker
              disableAlpha
              onChange={handleColorChange('secondary_color')}
              color={formFields.secondary_color}
            />
          </Col>
        </Form.Group>
        <Row>
          <Col sm={12} xl={11} className="question-wrapper">
            <div className="sticky-btn d-flex justify-content-end">
              <div className="py-2 questionnaire-save-cancel-wrapper px-3">
                <Button
                  id="formSave"
                  onClick={handleConfirm}
                  className="ps-lg-5 pe-lg-5"
                  disabled={!dirty || saving}
                >
                  {translate('common.save')}
                </Button>
                <Button
                  className="ms-2"
                  variant="outline-dark"
                  onClick={handleCancel}
                  disabled={!dirty || saving}
                >
                  {translate('common.cancel')}
                </Button>
              </div>
            </div>
          </Col>
        </Row>
      </Form>
      {/* Previews the unsaved colors across the page; it renders after the app's saved scheme, so it wins */}
      {dirty && <ColorSchemeStyle scheme={formFields} />}
    </>
  );
};

export default ColorScheme;
