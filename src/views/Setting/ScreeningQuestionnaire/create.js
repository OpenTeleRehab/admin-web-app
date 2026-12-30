import 'react-datetime/css/react-datetime.css';
import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useForm } from 'react-hook-form';
import Select from 'react-select';
import { Col, Form, Row } from 'react-bootstrap';
import { useSelector, useDispatch } from 'react-redux';
import { getTranslate } from 'react-localize-redux';
import { useEditableLanguage } from 'hooks/useEditableLanguage';
import { useUnsavedChanges } from 'hooks/useUnsavedChanges';
import { useAlertDialog } from 'components/V2/AlertDialog';
import SectionRepeater from './Partials/SectionRepeater';
import Dialog from '../../../components/Dialog';
import Input from '../../../components/V2/Form/Input';
import { DEFAULT_SCREENING_QUESTIONNAIRE_VALUES, SCREENING_QUESTION_TYPE } from '../../../variables/questionnaire';
import {
  createScreeningQuestionnaire,
  getScreeningQuestionnaire,
  updateScreeningQuestionnaire,
} from '../../../store/screeningQuestionnaire/actions';
import _ from 'lodash';
import { USER_GROUPS } from 'variables/user';
import { SCREENING_QUESTIONNAIRE_STATUSES } from '../../../variables/screeningQuestionnaire';

const defaultValues = DEFAULT_SCREENING_QUESTIONNAIRE_VALUES;
const defaultQuestionOptionValues = defaultValues.sections[0].questions[0].options;

const CreateScreeningQuestionnaire = ({ show, editId, handleClose }) => {
  const dispatch = useDispatch();
  const localize = useSelector((state) => state.localize);
  const profile = useSelector((state) => state.auth.profile);
  const translate = getTranslate(localize);
  const { screeningQuestionnaire } = useSelector(state => state.screeningQuestionnaire);
  const { languages } = useSelector(state => state.language);
  const [language, setLanguage] = useState(languages.length ? languages[0].id : null);
  const [isLoading, setIsLoading] = useState(false);

  const languageObj = languages.find(item => item.id === parseInt(language, 10));
  const untranslatable = languageObj && (languageObj.code !== languageObj.fallback || profile.type === USER_GROUPS.TRANSLATOR);
  const isEditableLanguage = useEditableLanguage(language);

  const {
    control,
    setValue,
    reset,
    watch,
    handleSubmit,
    formState: { isDirty }
  } = useForm({
    defaultValues: {
      ...defaultValues,
      lang: language,
    }
  });

  useEffect(() => {
    const subscription = watch((value, { name, type }) => {
      // TODO: Reset question logic when question option removed
      // Reset question logic when question removed
      if (name?.endsWith('.questions')) {
        const questionIds = value?.sections?.flatMap(section => section?.questions?.map(question => question?.id));

        value?.sections?.forEach((section, sectionIndex) => {
          section?.questions?.forEach((question, questionIndex) => {
            const logics = question?.logics?.filter(logic => questionIds.includes(logic.target_question_id));
            setValue(`sections.${sectionIndex}.questions.${questionIndex}.logics`, logics ?? []);
          });
        });
      }

      // Reset question logic when question type changed
      if (name?.endsWith('.question_type') && type === 'change') {
        const question = watch(name.replace('.question_type', ''));

        if ([SCREENING_QUESTION_TYPE.CHECKBOX, SCREENING_QUESTION_TYPE.RADIO].includes(question.question_type)) {
          setValue(name.replace('.question_type', '.options'), [
            {
              ...defaultQuestionOptionValues[0],
              id: crypto.randomUUID(),
            },
            {
              ...defaultQuestionOptionValues[0],
              id: crypto.randomUUID(),
            }
          ]);
        } else {
          setValue(name.replace('.question_type', '.options'), [
            {
              ...defaultQuestionOptionValues[0],
              id: crypto.randomUUID(),
            },
          ]);
        }

        if ([SCREENING_QUESTION_TYPE.OPEN_TEXT, SCREENING_QUESTION_TYPE.OPEN_NUMBER, SCREENING_QUESTION_TYPE.RATING].includes(question.question_type)) {
          value.sections.forEach((sectionItem, sectionIndex) => {
            sectionItem.questions?.forEach((questionItem, questionIndex) => {
              const updatedLogics = questionItem.logics?.map((logicItem) => {
                if (logicItem.target_question_id === question.id) {
                  return {
                    ...logicItem,
                    condition_rule: null,
                    target_option_id: null,
                  };
                }
                return logicItem;
              });
              setValue(
                `sections.${sectionIndex}.questions.${questionIndex}.logics`,
                updatedLogics ?? []
              );
            });
          });
        }

        if (question.question_type === SCREENING_QUESTION_TYPE.NOTE) {
          value.sections.forEach((sectionItem, sectionIndex) => {
            sectionItem.questions?.forEach((questionItem, questionIndex) => {
              const logics = questionItem.logics.filter(logic => logic.target_question_id !== question.id);

              setValue(`sections.${sectionIndex}.questions.${questionIndex}.logics`, logics ?? []);
            });
          });
        }
      }

      if (name?.endsWith('.target_question_id') && type === 'change') {
        const logic = watch(name.replace('.target_question_id', ''));

        setValue(name.replace('.target_question_id', ''), {
          ...logic,
          target_option_id: null,
          target_option_value: null,
          condition_type: 'skip',
          condition_rule: null,
        });
      }
    });
    return () => subscription.unsubscribe();
  }, [watch]);

  useEffect(() => {
    if (editId) {
      dispatch(getScreeningQuestionnaire(editId, language));
    }
  }, [dispatch, editId, language]);

  useEffect(() => {
    if (editId && !_.isEmpty(screeningQuestionnaire)) {
      reset({ ...screeningQuestionnaire, lang: language }, { keepDirtyValues: false });
    }
  }, [editId, screeningQuestionnaire]);

  const handleCancel = useUnsavedChanges(isDirty, handleClose);
  const { showAlert } = useAlertDialog();

  const handleLanguageChange = ({ value }) => {
    if (value === language) return;

    // The questionnaire is loaded again in the new language, which drops the edits
    const switchLanguage = () => {
      reset({ ...screeningQuestionnaire, lang: value });
      setLanguage(value);
    };

    if (!isDirty) {
      switchLanguage();
      return;
    }

    showAlert({
      title: translate('common.unsaved_changes'),
      message: translate('common.unsaved_changes_confirmation_message'),
      onConfirm: switchLanguage
    });
  };

  const onSubmit = (data) => {
    // Enter submits the form even when the button is disabled
    if (!isDirty || isLoading) return;

    setIsLoading(true);

    // TODO: Show used questionnaire confirm dialog
    const request = editId
      ? updateScreeningQuestionnaire(editId, data)
      : createScreeningQuestionnaire(data);

    dispatch(request)
      .then((response) => {
        if (response) {
          handleClose();
        }
      })
      // Also after a failed save, so it can be tried again
      .finally(() => setIsLoading(false));
  };

  const languageOptions = languages.map(({ id, name }) => ({ label: name, value: id }));

  return (
    <Dialog
      show={show}
      title={translate(editId ? 'questionnaire.edit' : 'questionnaire.new')}
      confirmLabel={editId ? translate('common.save') : translate('common.create')}
      size="xl"
      scrollable
      onConfirm={handleSubmit(onSubmit)}
      onCancel={handleCancel}
      disabled={!isDirty || isLoading}
    >
      <Form onSubmit={handleSubmit(onSubmit)}>
        <Row>
          <Col lg={6}>
            <Input
              control={control}
              name="title"
              label={translate('questionnaire.title')}
              placeholder={translate('questionnaire.title.placeholder')}
              disabled={!isEditableLanguage}
              rules={{ required: translate('questionnaire.title.required') }}
            />
          </Col>
          <Col lg={6}>
            <Form.Group controlId="lang" className="mb-3">
              <Form.Label>{translate('common.language')}</Form.Label>
              <Select
                inputId="lang"
                isDisabled={!editId}
                placeholder={translate('placeholder.language')}
                classNamePrefix="select"
                styles={{ menu: base => ({ ...base, zIndex: 1000 }) }}
                options={languageOptions}
                value={languageOptions.find(option => option.value === language) || null}
                onChange={handleLanguageChange}
              />
            </Form.Group>
          </Col>
          <Col lg={12}>
            <Input
              control={control}
              name="description"
              label={translate('questionnaire.description')}
              placeholder={translate('questionnaire.description.placeholder')}
              disabled={!isEditableLanguage}
            />
          </Col>
        </Row>
        <SectionRepeater
          control={control}
          setValue={setValue}
          watch={watch}
          untranslatable={untranslatable}
          isDraft={screeningQuestionnaire.status === SCREENING_QUESTIONNAIRE_STATUSES.DRAFT}
        />
      </Form>
    </Dialog>
  );
};

CreateScreeningQuestionnaire.propTypes = {
  show: PropTypes.bool,
  editId: PropTypes.number,
  handleClose: PropTypes.func
};

export default CreateScreeningQuestionnaire;
