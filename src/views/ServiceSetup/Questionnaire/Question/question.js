import React from 'react';
import PropTypes from 'prop-types';
import { withLocalize } from 'react-localize-redux';
import {
  Button,
  Card,
  Col,
  Form,
  Row
} from 'react-bootstrap';
import { BsPlus, BsUpload, BsX, BsArrowsMove } from 'react-icons/bs';
import { useSelector } from 'react-redux';
import { FaCopy, FaTrashAlt } from 'react-icons/fa';
import settings from '../../../../settings';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import _ from 'lodash';
import Select from 'react-select';
import keycloak from '../../../../utils/keycloak';
import { USER_ROLES } from '../../../../variables/user';
import FallbackText from '../../../../components/Form/FallbackText';
import { useEditableLanguage } from '../../../../hooks/useEditableLanguage';

const reorderQuestion = (questions, startIndex, endIndex) => {
  const result = Array.from(questions);
  const [removed] = result.splice(startIndex, 1);
  result.splice(endIndex, 0, removed);
  return result;
};

const Question = ({ translate, questions, setQuestions, language, questionTitleError, answerFieldError, answerValueError, answerThresholdError, questionnaire, showFallbackText, modifiable }) => {
  const { languages } = useSelector(state => state.language);
  const isTranslating = keycloak.hasRealmRole(USER_ROLES.TRANSLATE_QUESTIONNAIRE);
  const isEditableLanguage = useEditableLanguage(language);

  const handleFileChange = (e, index) => {
    const { name, files } = e.target;
    const values = [...questions];
    values[index][name] = files[0];
    setQuestions(values);
    // Clear the input so picking the same file again (e.g. after removing it) fires onChange.
    e.target.value = '';
  };

  const readImage = (file) => {
    if (file) {
      if (file.id) {
        return `${process.env.REACT_APP_API_BASE_URL}/file/${file.id}`;
      }

      return window.URL.createObjectURL(file);
    }

    return '';
  };

  const handleFileRemove = (index) => {
    const values = [...questions];
    values[index].file = null;
    setQuestions(values);
  };

  const handleAddAnswer = (index) => {
    const newAnswer = questions[index].answers;
    if (questions[index].mark_as_countable) {
      newAnswer.push({ description: '', value: '' });
    } else {
      newAnswer.push({ description: '' });
    }
    const questionData = [...questions];
    questionData[index] = { ...questionData[index], answers: newAnswer };
    setQuestions(questionData);
  };

  const handleAnswerChange = (questionIndex, answerIndex, e) => {
    const answers = questions[questionIndex].answers;
    answers[answerIndex][e.target.name] = e.target.value;
    const questionData = [...questions];
    questionData[questionIndex] = { ...questionData[questionIndex], answers: answers };
    setQuestions(questionData);
  };

  const handleAnswerRemove = (questionIndex, answerIndex) => {
    const answers = questions[questionIndex].answers;
    if (answerIndex !== -1) {
      answers.splice(answerIndex, 1);
    }
    const questionData = [...questions];
    questionData[questionIndex] = { ...questionData[questionIndex], answer: answers };
    setQuestions(questionData);
  };

  const handleQuestionTitleChange = (index, e) => {
    const values = [...questions];
    values[index][e.target.name] = e.target.value;
    setQuestions(values);
  };

  const handleMarkAsCountable = (index, e) => {
    const values = [...questions];
    values[index][e.target.name] = e.target.checked;
    if (e.target.checked) {
      values[index] = {
        ...values[index],
        answers: (values[index].type === 'checkbox' || values[index].type === 'multiple')
          ? values[index].answers.map(answer => ({
            ...answer,
            value: ''
          }))
          : [{ value: '', threshold: '' }]
      };
    } else {
      values[index] = {
        ...values[index],
        answers: (values[index].type === 'checkbox' || values[index].type === 'multiple')
          ? values[index].answers.map(answer => ({
            description: answer.description
          })) : []
      };
    }
    setQuestions(values);
  };

  const handleSelectChange = (index, option) => {
    const values = [...questions];
    values[index].type = option.value;
    values[index] = { ...values[index], answers: values[index].type === 'checkbox' || values[index].type === 'multiple' ? [{ description: '', value: '' }, { description: '', value: '' }] : values[index].type === 'open-number' ? [{ value: '', threshold: '' }] : [] };
    setQuestions(values);
  };

  const questionTypeOptions = [
    { value: 'checkbox', label: translate('question.type.checkbox') },
    { value: 'multiple', label: translate('question.type.multiple_choice') },
    { value: 'open-text', label: translate('question.type.open_ended_free_text') },
    { value: 'open-number', label: translate('question.type.open_ended_numbers_only') }
  ];

  const handleRemoveQuestion = (index) => {
    questions.splice(index, 1);
    setQuestions([...questions]);
  };

  const enableButtons = (question, isEnabled) => {
    const languageObj = languages.find(item => item.id === parseInt(language, 10));
    return languageObj && languageObj.code === languageObj.fallback && (modifiable || !question.id || isEnabled) && !isTranslating;
  };

  const disabledEditAnswerValueThreshold = () => {
    const languageObj = languages.find(item => item.id === parseInt(language, 10));
    return (languageObj && languageObj.code !== languageObj.fallback) || isTranslating;
  };

  const handleCloneQuestion = (index) => {
    const { title, type } = questions[index];
    const answers = _.cloneDeep(questions[index].answers).map(answer =>
      _.omit(answer, ['id'])
    );
    setQuestions([...questions, { title, type, mark_as_countable: questions[index].mark_as_countable, answers }]);
    setTimeout(() => {
      window.scrollTo({ left: 0, top: document.body.scrollHeight, behavior: 'smooth' });
    }, 300);
  };

  const onDragEnd = (e) => {
    // dropped outside the list
    if (!e.destination) {
      return;
    }

    const updatedQuestions = reorderQuestion(
      questions,
      e.source.index,
      e.destination.index
    );

    setQuestions(updatedQuestions);
  };

  const handleFileUpload = (e, index) => {
    if (e.key === 'Enter') {
      document.getElementById('file' + index).click();
      e.stopPropagation();
    }
  };

  const handleEnterKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.stopPropagation();
    }
  };

  const validateNumberInput = (e) => {
    if (!/[0-9]/.test(e.key) && !['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
    }
  };

  return (
    <>
      <DragDropContext onDragEnd={(e) => onDragEnd(e)}>
        <Droppable droppableId="droppable">
          {(provided, snapshot) => (
            <div
              {...provided.droppableProps}
              ref={provided.innerRef}
            >
              {questions.map((question, index) => (
                <Draggable key={index} draggableId={`question${index}`} index={index} isDragDisabled={!enableButtons(question, true)}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                    >
                      <Card className="question-card mb-3">
                        <Card.Header className="card-header">
                          <Card.Title className="d-flex justify-content-between">
                            <h5>{translate('questionnaire.question_number', { number: index + 1 })}</h5>
                            <>
                              {enableButtons(question, true) &&
                                <div
                                  {...provided.dragHandleProps}
                                >
                                  <Button
                                    aria-label={translate('question.move')}
                                    variant="link"
                                    size="sm"
                                    className="text-dark p-0 me-5 mb-3 drag-button justify-center"
                                  >
                                    <BsArrowsMove size={20}/>
                                  </Button>
                                </div>
                              }
                              <div>
                                {enableButtons(question) &&
                                  <>
                                    <Button
                                      aria-label={translate('question.clone')}
                                      variant="link"
                                      size="sm"
                                      className="text-primary p-0 me-1"
                                      onClick={() => handleCloneQuestion(index)}
                                    >
                                      <FaCopy size={20}/>
                                    </Button>
                                    <Button
                                      aria-label={translate('question.remove')}
                                      variant="link"
                                      size="sm"
                                      className="text-danger p-0"
                                      onClick={() => handleRemoveQuestion(
                                        index)}
                                      disabled={questions.length === 1}
                                    >
                                      <FaTrashAlt size={20}/>
                                    </Button>
                                  </>
                                }
                              </div>
                            </>
                          </Card.Title>
                          <Row>
                            <Col sm={8} xl={7}>
                              <Form.Group controlId={`formTitle${index}`} className="mb-3">
                                {showFallbackText && question.fallback &&
                                    <FallbackText translate={translate} text={questionnaire.questions[index].fallback.title} />
                                }
                                <Form.Control
                                  name="title"
                                  onChange={e => handleQuestionTitleChange(index, e)}
                                  value={question.title ?? ''}
                                  placeholder={translate('questionnaire.title.placeholder')}
                                  isInvalid={questionTitleError[index]}
                                  maxLength={settings.textMaxLength}
                                  aria-label={translate('common.title')}
                                  disabled={!isEditableLanguage}
                                />
                                <Form.Control.Feedback type="invalid">
                                  {translate('question.title.required')}
                                </Form.Control.Feedback>
                              </Form.Group>
                              { question.file &&
                                <div className="question-image mb-2 position-relative">
                                  <img src={readImage(question.file)} alt={translate('question.image')} className="img-thumbnail"/>
                                  {enableButtons(question) &&
                                    <div className="position-absolute remove-btn-wrapper">
                                      <Button
                                        aria-label={translate('common.remove_file')}
                                        variant="outline-danger"
                                        className="remove-btn"
                                        onClick={() => handleFileRemove(index)}
                                        onKeyPress={(e) => handleEnterKeyPress(e)}
                                      >
                                        <BsX size={15} />
                                      </Button>
                                    </div>
                                  }
                                </div>
                              }
                              {enableButtons(question) &&
                                <div className="btn btn-sm text-primary position-relative overflow-hidden" tabIndex="0" role="button" onKeyPress={(event) => handleFileUpload(event, index)}>
                                  <BsUpload size={15}/> {translate('question.media_upload')}
                                  <input
                                    type="file"
                                    id={`file${index}`}
                                    name="file"
                                    className="position-absolute upload-btn"
                                    onChange={e => handleFileChange(e, index)}
                                    accept={settings.question.acceptImageTypes}
                                    aria-label={translate('common.upload')}/>
                                </div>
                              }
                            </Col>
                            <Col sm={5} xl={4}>
                              <Form.Group controlId={`formType${index}`} className="mb-3">
                                <Select
                                  name="type"
                                  inputId={`formType${index}`}
                                  classNamePrefix="select"
                                  options={questionTypeOptions}
                                  value={questionTypeOptions.find(option => option.value === question.type)}
                                  onChange={option => handleSelectChange(index, option)}
                                  isDisabled={!enableButtons(question)}
                                  isSearchable={false}
                                />
                              </Form.Group>
                            </Col>
                          </Row>
                        </Card.Header>
                        <Card.Body>
                          {(question.type === 'multiple' || question.type === 'checkbox' || question.type === 'open-number') && (
                            <Row key={index}>
                              <Col sm={4} xs={4}>
                                <Form.Group controlId="formMarkAsCountable" className="mb-3">
                                  <Form.Check
                                    id={`mark_as_countable_${index}`}
                                    name="mark_as_countable"
                                    onChange={e => handleMarkAsCountable(index, e)}
                                    value={true}
                                    checked={!!question.mark_as_countable}
                                    label={translate('question.mark_as_countable')}
                                    disabled={!keycloak.hasRealmRole(USER_ROLES.SETUP_QUESTIONNAIRE)}
                                  />
                                </Form.Group>
                              </Col>
                            </Row>
                          )}
                          <div className="mb-3">
                            {
                              question.type === 'checkbox' && (
                                question.answers.map((answer, answerIndex) => (
                                  <Row key={answerIndex}>
                                    <Col sm={4} xs={4}>
                                      <Form.Check type='checkbox'>
                                        {showFallbackText && answer.fallback &&
                                            <FallbackText translate={translate} text={questionnaire.questions[index].answers[answerIndex].fallback.description} />
                                        }
                                        <Form.Check.Input type="checkbox" className="mt-3" disabled aria-label={translate('question.type.checkbox')} />
                                        <Form.Check.Label className="w-100">
                                          <Form.Group controlId={`formValue${answerIndex}`} className="mb-3">
                                            <Form.Control
                                              name="description"
                                              value={answer.description ?? ''}
                                              placeholder={translate('question.answer.description.placeholder')}
                                              onChange={(e) => handleAnswerChange(index, answerIndex, e)}
                                              isInvalid={answerFieldError[index] ? answerFieldError[index][answerIndex] : false}
                                              aria-label={translate('question.answer_value')}
                                              disabled={!isEditableLanguage}
                                            />
                                            <Form.Control.Feedback type="invalid">
                                              {translate('question.answer.description.required')}
                                            </Form.Control.Feedback>
                                          </Form.Group>
                                        </Form.Check.Label>
                                      </Form.Check>
                                    </Col>
                                    {Boolean(question.mark_as_countable) && (
                                      <>
                                        <Col sm={3} xs={3}>
                                          <Form.Group controlId={`formAnswerValue${answerIndex}`} className="mb-3">
                                            <Form.Control
                                              type="number"
                                              name="value"
                                              value={answer.value ?? ''}
                                              placeholder={translate('question.answer_value')}
                                              onKeyDown={(e) => validateNumberInput(e)}
                                              onChange={(e) => handleAnswerChange(index, answerIndex, e)}
                                              isInvalid={answerValueError[index] ? answerValueError[index][answerIndex] : false}
                                              aria-label={translate('question.answer_value')}
                                              disabled={disabledEditAnswerValueThreshold()}
                                              min={0}
                                            />
                                            <Form.Control.Feedback type="invalid">
                                              {translate('question.answer.value.required')}
                                            </Form.Control.Feedback>
                                          </Form.Group>
                                        </Col>
                                      </>
                                    )}
                                    {enableButtons(question, !answer.id) &&
                                      <Col sm={2} xl={2} className="mt-1">
                                        <Button
                                          aria-label={translate('question.answer.remove')}
                                          variant="outline-danger"
                                          className="remove-btn"
                                          onClick={() => handleAnswerRemove(index, answerIndex)}
                                          disabled={question.answers.length <= 2}
                                          onKeyPress={(e) => handleEnterKeyPress(e)}
                                        >
                                          <BsX size={15} />
                                        </Button>
                                      </Col>
                                    }
                                  </Row>
                                ))
                              )
                            }
                            {
                              question.type === 'multiple' && (
                                question.answers.map((answer, answerIndex) => (
                                  <Row key={answerIndex}>
                                    <Col sm={4} xl={3}>
                                      <Form.Check type='radio'>
                                        {showFallbackText && answer.fallback &&
                                            <FallbackText translate={translate} text={questionnaire.questions[index].answers[answerIndex].fallback.description} />
                                        }
                                        <Form.Check.Input type='radio' className="mt-3" disabled aria-label={translate('question.type.multiple_choice')}/>
                                        <Form.Check.Label className="w-100">
                                          <Form.Group controlId={`formValue${answerIndex}`} className="mb-3">
                                            <Form.Control
                                              name="description"
                                              value={answer.description ?? ''}
                                              placeholder={translate('question.answer.description.placeholder')}
                                              onChange={(e) => handleAnswerChange(index, answerIndex, e)}
                                              isInvalid={answerFieldError[index] ? answerFieldError[index][answerIndex] : false}
                                              aria-label={translate('question.answer_value')}
                                              disabled={!isEditableLanguage}
                                            />
                                            <Form.Control.Feedback type="invalid">
                                              {translate('question.answer.description.required')}
                                            </Form.Control.Feedback>
                                          </Form.Group>
                                        </Form.Check.Label>
                                      </Form.Check>
                                    </Col>
                                    {Boolean(question.mark_as_countable) && (
                                      <>
                                        <Col sm={3} xs={3}>
                                          <Form.Group controlId={`formAnswerValue${answerIndex}`} className="mb-3">
                                            <Form.Control
                                              type="number"
                                              name="value"
                                              value={answer.value ?? ''}
                                              placeholder={translate('question.answer_value')}
                                              onKeyDown={(e) => validateNumberInput(e)}
                                              onChange={(e) => handleAnswerChange(index, answerIndex, e)}
                                              isInvalid={answerValueError[index] ? answerValueError[index][answerIndex] : false}
                                              aria-label={translate('question.answer_value')}
                                              disabled={disabledEditAnswerValueThreshold()}
                                              min={0}
                                            />
                                            <Form.Control.Feedback type="invalid">
                                              {translate('question.answer.value.required')}
                                            </Form.Control.Feedback>
                                          </Form.Group>
                                        </Col>
                                      </>
                                    )}
                                    {enableButtons(question, !answer.id) &&
                                      <Col sm={2} xl={2} className="mt-1">
                                        <Button
                                          variant="outline-danger"
                                          className="remove-btn"
                                          onClick={() => handleAnswerRemove(index, answerIndex)}
                                          disabled={question.answers.length <= 2}
                                          onKeyPress={(e) => handleEnterKeyPress(e)}
                                        >
                                          <BsX size={15} />
                                        </Button>
                                      </Col>
                                    }
                                  </Row>
                                ))
                              )
                            }
                            {
                              question.type === 'open-text' && (
                                <Form.Group controlId='formValue' className="mb-3">
                                  <Form.Control
                                    disabled
                                    name="description"
                                    aria-label={translate('question.type.open_ended_free_text')}
                                  />
                                </Form.Group>
                              )
                            }
                            {
                              question.type === 'open-number' && (
                                <Row>
                                  <Col sm={4} xs={4}>
                                    <Form.Group controlId='formValue' className="mb-3">
                                      <Form.Control
                                        disabled
                                        type="number"
                                        name="description"
                                        aria-label={translate('question.type.open_ended_numbers_only')}
                                      />
                                    </Form.Group>
                                  </Col>
                                  {Boolean(question.mark_as_countable) && (
                                    <>
                                      <Col sm={3} xs={3}>
                                        <Form.Group controlId={'formAnswerValue'} className="mb-3">
                                          <Form.Control
                                            type="number"
                                            name="value"
                                            value={question.answers[0] ? question.answers[0].value : ''}
                                            placeholder={translate('question.answer_value')}
                                            onKeyDown={(e) => validateNumberInput(e)}
                                            onChange={(e) => handleAnswerChange(index, 0, e)}
                                            isInvalid={answerValueError[index] ? answerValueError[index][0] : false}
                                            aria-label={translate('question.answer_value')}
                                            disabled={disabledEditAnswerValueThreshold()}
                                            min={0}
                                          />
                                          <Form.Control.Feedback type="invalid">
                                            {translate('question.answer.value.required')}
                                          </Form.Control.Feedback>
                                        </Form.Group>
                                      </Col>
                                      <Col sm={3} xs={3}>
                                        <Form.Group controlId={'formAnswerThreshold'} className="mb-3">
                                          <Form.Control
                                            type="number"
                                            name="threshold"
                                            value={question.answers[0] ? question.answers[0].threshold : ''}
                                            placeholder={translate('question.answer_threshold')}
                                            onKeyDown={(e) => validateNumberInput(e)}
                                            onChange={(e) => handleAnswerChange(index, 0, e)}
                                            isInvalid={answerThresholdError[index] ? answerThresholdError[index][0] : false}
                                            aria-label={translate('question.answer_threshold')}
                                            disabled={disabledEditAnswerValueThreshold()}
                                            min={0}
                                          />
                                          <Form.Control.Feedback type="invalid">
                                            {translate('question.answer.threshold.required')}
                                          </Form.Control.Feedback>
                                        </Form.Group>
                                      </Col>
                                    </>
                                  )}
                                </Row>
                              )
                            }
                            {
                              (enableButtons(question, true) && (question.type === 'checkbox' || question.type === 'multiple')) &&
                              <Form.Group className="mb-3 ms-3">
                                <Button
                                  variant="link"
                                  onClick={() => handleAddAnswer(index)}
                                  className="p-0"
                                  onKeyPress={(event) => handleEnterKeyPress(event)}
                                >
                                  <BsPlus size={15} /> {translate('question.add.more.answer')}
                                </Button>
                              </Form.Group>
                            }
                          </div>
                        </Card.Body>
                      </Card>
                    </div>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>
    </>
  );
};

Question.propTypes = {
  translate: PropTypes.func,
  questions: PropTypes.array,
  setQuestions: PropTypes.func,
  language: PropTypes.string,
  questionTitleError: PropTypes.array,
  answerFieldError: PropTypes.array,
  modifiable: PropTypes.bool,
  questionnaire: PropTypes.object,
  showFallbackText: PropTypes.bool,
  answerValueError: PropTypes.array,
  answerThresholdError: PropTypes.array
};

export default withLocalize(Question);
