import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import moment from 'moment/moment';
import { useSelector, useDispatch } from 'react-redux';
import { withLocalize } from 'react-localize-redux';
import { Badge } from 'react-bootstrap';
import BasicTable from '../../../components/Table/basic';
import { DeleteAction, EditAction, PublishAction, ViewAction } from '../../../components/ActionIcons';
import Dialog from '../../../components/Dialog';
import customColorScheme from '../../../utils/customColorScheme';
import ViewScreeningQuestionnaire from './view';
import {
  deleteScreeningQuestionnaire,
  getPaginatedScreeningQuestionnaires,
  publishScreeningQuestionnaire
} from '../../../store/screeningQuestionnaire/actions';
import { USER_ROLES } from '../../../variables/user';
import { STATUS_VARIANTS, STATUSES } from '../../../variables/privacyPolicy';
import keycloak from '../../../utils/keycloak';
import settings from '../../../settings';
import _ from 'lodash';

const ScreeningQuestionnaire = ({ translate, handleRowEdit }) => {
  const dispatch = useDispatch();
  const { paginatedScreeningQuestionnaires: screeningQuestionnaires, totalCount } = useSelector((state) => state.screeningQuestionnaire);
  const { colorScheme } = useSelector(state => state.colorScheme);
  const [showPublishedDialog, setShowPublishedDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [publishedId, setPublishedId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [screeningQuestionnaire, setScreeningQuestionnaire] = useState();
  const [pageSize, setPageSize] = useState(60);
  const [currentPage, setCurrentPage] = useState(0);

  useEffect(() => {
    dispatch(getPaginatedScreeningQuestionnaires({ page: currentPage + 1, page_size: pageSize }));
  }, [dispatch, currentPage, pageSize]);

  const handlePublish = (id) => {
    setPublishedId(id);
    setShowPublishedDialog(true);
  };

  const handleDelete = (id) => {
    setDeleteId(id);
    setShowDeleteDialog(true);
  };

  const handlePublishedDialogConfirm = () => {
    dispatch(publishScreeningQuestionnaire(publishedId)).then(result => {
      if (result) {
        handlePublishedDialogClose();
      }
    });
  };

  const handleDeleteDialogConfirm = () => {
    dispatch(deleteScreeningQuestionnaire(deleteId)).then(result => {
      if (result) {
        handleDeleteDialogClose();
      }
    });
  };

  const handlePublishedDialogClose = () => {
    setPublishedId(null);
    setShowPublishedDialog(false);
  };

  const handleDeleteDialogClose = () => {
    setDeleteId(null);
    setShowDeleteDialog(false);
  };

  const handleViewScreeningQuestionnaire = (screeningQuestionnaire) => {
    setShowViewDialog(true);
    setScreeningQuestionnaire(screeningQuestionnaire);
  };

  const [columns] = useState([
    { name: 'id', title: translate('common.id') },
    { name: 'title', title: translate('screening_questionnaire.title') },
    { name: 'total_question', title: translate('screening_questionnaire.number_of_question') },
    { name: 'status', title: translate('common.status') },
    { name: 'published_date', title: translate('screening_questionnaire.published_date') },
    { name: 'action', title: translate('common.action') }
  ]);

  return (
    <>
      {screeningQuestionnaires && (
        <BasicTable
          showPagination={true}
          pageSize={pageSize}
          setPageSize={setPageSize}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          totalCount={totalCount}
          rows={screeningQuestionnaires.map((item, index) => {
            const action = (
              <div className="d-flex justify-content-center gap-1">
                <ViewAction onClick={() => handleViewScreeningQuestionnaire(item)} />
                {(keycloak.hasRealmRole(USER_ROLES.MANAGE_SCREENING_QUESTIONNAIRE) || keycloak.hasRealmRole(USER_ROLES.TRANSLATE_SCREENING_QUESTIONNAIRE)) && (
                  <EditAction onClick={() => handleRowEdit(item.id)} />
                )}
                {keycloak.hasRealmRole(USER_ROLES.MANAGE_SCREENING_QUESTIONNAIRE) && (
                  <>
                    <PublishAction
                      disabled={item.published_date}
                      onClick={() => handlePublish(item.id)}
                    />
                    <DeleteAction
                      disabled={item.status === STATUSES.PUBLISHED}
                      onClick={() => handleDelete(item.id)}
                    />
                  </>
                )}
              </div>
            );
            const status = item.status && (
              <Badge pill bg={STATUS_VARIANTS[item.status]}>
                {translate('term_and_condition.status_' + item.status)}
              </Badge>
            );
            return {
              id: currentPage * pageSize + index + 1,
              title: item.title,
              total_question: item.total_question,
              status: status,
              published_date: item.published_date ? moment(item.published_date).format(settings.date_format) : '',
              action
            };
          })}
          columns={columns}
        />
      )}
      <Dialog
        show={showPublishedDialog}
        title={translate('screening_questionnaire.publish_confirmation_title')}
        cancelLabel={translate('common.no')}
        onCancel={handlePublishedDialogClose}
        confirmLabel={translate('common.yes')}
        onConfirm={handlePublishedDialogConfirm}
      >
        <p>{translate('screening_questionnaire.publish_confirmation_message')}</p>
      </Dialog>
      <Dialog
        show={showDeleteDialog}
        title={translate('screening_questionnaire.delete_confirmation_title')}
        cancelLabel={translate('common.no')}
        onCancel={handleDeleteDialogClose}
        confirmLabel={translate('common.yes')}
        onConfirm={handleDeleteDialogConfirm}
      >
        <p>{translate('screening_questionnaire.delete_confirmation_message')}</p>
      </Dialog>
      <ViewScreeningQuestionnaire
        id={screeningQuestionnaire?.id}
        show={showViewDialog}
        handleClose={() => setShowViewDialog(false)}
      />
      { !_.isEmpty(colorScheme) && customColorScheme(colorScheme) }
    </>
  );
};

ScreeningQuestionnaire.propTypes = {
  translate: PropTypes.func,
  handleRowEdit: PropTypes.func,
};

export default withLocalize(ScreeningQuestionnaire);
