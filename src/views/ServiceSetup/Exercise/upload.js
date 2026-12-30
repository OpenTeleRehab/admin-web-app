import React, { useState } from 'react';
import { withLocalize } from 'react-localize-redux';
import { Button, Col, Form, Row } from 'react-bootstrap';
import FileInput from 'components/Form/FileInput';
import { formatFileSize, toMB } from '../../../utils/file';
import settings from '../../../settings';
import { useNavigate } from 'react-router-dom';
import * as ROUTES from '../../../variables/routes';
import { BsDownload } from 'react-icons/bs';
import { TEMPLATE_URL } from 'variables/exercises';
import { uploadExercises } from 'store/exercise/actions';
import { useDispatch } from 'react-redux';
import PropTypes from 'prop-types';
import UploadInfoDialog from './uploadInfo';
import Spinner from 'react-bootstrap/Spinner';
import { useUnsavedChanges } from 'hooks/useUnsavedChanges';

const UploadExercise = ({ translate, isFormDirty }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { maxFileSize } = settings.educationMaterial;
  const [file, setFile] = useState(undefined);
  const [isLoading, setIsLoading] = useState(false);
  const [fileError, setFileError] = useState(false);
  const [show, setShow] = useState(false);
  const [success, setSuccess] = useState(false);
  const [info, setInfo] = useState([]);
  // Cancel also leaves the single upload form, which keeps its values while this tab is shown
  const handleCancel = useUnsavedChanges(!!file || isFormDirty, () => navigate(ROUTES.SERVICE_SETUP));

  const handleFileChange = (e) => {
    const { files } = e.target;
    setFile(files[0]);
    // Clear the input so picking the same file again (e.g. after uploading it) fires onChange.
    e.target.value = '';
  };

  const renderUploadFileName = () => {
    if (file) {
      return `${file.name} (${formatFileSize(file.size)})`;
    }
    return translate('exercise.bulk_upload.file.placeholder');
  };

  const handleUpload = () => {
    let canSave = true;

    if ((file === undefined || toMB(file.size) > maxFileSize)) {
      canSave = false;
      setFileError(true);
    } else {
      setFileError(false);
    }

    if (canSave) {
      setIsLoading(true);
      dispatch(uploadExercises({
        file
      }))
        .then(result => {
          setShow(true);
          setSuccess(result.success);
          setInfo(result.info);
          setIsLoading(false);
          if (result.success) {
            setFile(undefined);
          }
        });
    }
  };

  const handleClose = () => {
    setShow(false);
    setSuccess(false);
    setInfo([]);
  };

  return (
    <>
      { isLoading && <Spinner className="loading-icon" animation="border" variant="primary" /> }
      {show &&
        <UploadInfoDialog
          show={show}
          handleClose={handleClose}
          success={success}
          info={info}
        />
      }
      <Row>
        <Col>
          <Form.Group controlId="formFile" className="mb-3">
            <Form.Label>{translate('exercise.bulk_upload.instruction')}</Form.Label>
            <span className="text-dark ms-1">*</span>
            <Row>
              <Col sm={6} xl={5}>
                <FileInput
                  label={renderUploadFileName()}
                  name='file'
                  onChange={handleFileChange}
                  isInvalid={fileError}
                  accept="application/vnd.ms-excel, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                >
                  <Form.Control.Feedback type="invalid">
                    {file === undefined
                      ? translate('exercise.bulk_upload.file.required')
                      : translate('exercise.bulk_upload.file.max_size', { size: maxFileSize })
                    }
                  </Form.Control.Feedback>
                </FileInput>
              </Col>
              <Col sm={6} xl={5}>
                <Button
                  variant="link"
                  download
                  href={TEMPLATE_URL.EXERCISE}
                >
                  <BsDownload className="me-3" size={30} />
                  {translate('exercise.bulk_upload.download_template')}
                </Button>
              </Col>
            </Row>
          </Form.Group>
        </Col>
      </Row>
      <Row>
        <Col sm={5}>
          <Form.Group className="mb-3">
            <Button
              onClick={handleUpload}
              disabled={!file || isLoading}
            >
              {translate('common.save')}
            </Button>
            <Button
              className="ms-2"
              variant="outline-dark"
              onClick={handleCancel}
              disabled={isLoading}
            >
              {translate('common.cancel')}
            </Button>
          </Form.Group>
        </Col>
      </Row>
    </>
  );
};

UploadExercise.propTypes = {
  translate: PropTypes.func,
  isFormDirty: PropTypes.bool
};

export default withLocalize(UploadExercise);
