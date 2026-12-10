import React, { useEffect, useState, useMemo } from 'react';
import PropTypes from 'prop-types';
import { useSelector, useDispatch } from 'react-redux';
import { withLocalize } from 'react-localize-redux';
import { Badge } from 'react-bootstrap';
import BasicTable from 'components/Table/basic';
import {
  DownloadAction,
  EditAction,
  PublishAction,
  ViewAction
} from 'components/ActionIcons';
import {
  publishSurvey,
  getPaginatedSurveys,
  exportSurvey
} from '../../../store/survey/actions';
import Dialog from 'components/Dialog';
import customColorScheme from '../../../utils/customColorScheme';
import { getOrganizationNames } from 'utils/organization';
import { getCountryNames, getLocations } from 'utils/country';
import { getClinicNames } from 'utils/clinic';
import { SURVEY_LOCATION } from 'variables/survey';
import keycloak from '../../../utils/keycloak';
import { USER_ROLES, USER_GROUPS } from '../../../variables/user';
import { STATUS_VARIANTS } from 'variables/privacyPolicy';
import settings from 'settings';
import _ from 'lodash';
import moment from 'moment';
import ViewSurvey from './viewSurvey';
import { updateDownloadPending } from 'store/downloadTracker/actions';
import { Survey as SurveyService } from 'services/survey';
import { useList } from 'hooks/useList';
import { END_POINTS } from 'variables/endPoint';

const Survey = ({ translate, handleRowEdit }) => {
  const { paginatedSurveys, totalCount } = useSelector((state) => state.survey);
  const { colorScheme } = useSelector(state => state.colorScheme);
  const countries = useSelector(state => state.country.countries);
  const { data: { data: clinics = [] } = {} } = useList(END_POINTS.CLINIC);
  const profile = useSelector(state => state.auth.profile);
  const organizations = useSelector((state) => state.organization.organizations);
  const [showPublishedDialog, setShowPublishedDialog] = useState(false);
  const [publishedId, setPublishedId] = useState(null);
  const [showViewDialog, setShowViewDialog] = useState(false);
  const [survey, setSurvey] = useState();
  const [existingPublishedSurvey, setExistingPublishedSurvey] = useState(null);
  const [pageSize, setPageSize] = useState(60);
  const [currentPage, setCurrentPage] = useState(0);
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(getPaginatedSurveys({ page: currentPage + 1, page_size: pageSize }));
  }, [dispatch, currentPage, pageSize]);

  const handlePublish = async (id, role) => {
    // Ask the server whether a survey is already published for this role (scoped to the current user).
    const data = await SurveyService.getSurveys({ role, published: 1, page_size: 1 });
    setExistingPublishedSurvey(data.success && data.total > 0 ? data.data[0].id : null);
    setPublishedId(id);
    setShowPublishedDialog(true);
  };

  const handleDownload = (id) => {
    dispatch(exportSurvey(id))
      .then(res => {
        dispatch(updateDownloadPending([res]));
      });
  };

  const handlePublishedDialogConfirm = () => {
    dispatch(publishSurvey(publishedId)).then(result => {
      if (result) {
        handlePublishedDialogClose();
      }
    });
  };

  const handlePublishedDialogClose = () => {
    setPublishedId(null);
    setShowPublishedDialog(false);
  };

  const handleViewSurvey = (survey) => {
    setShowViewDialog(true);
    setSurvey(survey);
  };

  const handleCloseViewSurvey = () => {
    setShowViewDialog(false);
  };

  const allColumns = [
    { name: 'id', title: translate('common.id') },
    { name: 'role', title: translate('survey.role') },
    { name: 'country', title: translate('common.country') },
    { name: 'region', title: translate('common.region') },
    { name: 'province', title: translate('common.province') },
    { name: 'phc_service', title: translate('survey.phc_service') },
    { name: 'clinic', title: translate('common.clinic') },
    { name: 'location', title: translate('survey.location') },
    { name: 'frequency', title: translate('survey.frequency') },
    { name: 'status', title: translate('common.status') },
    { name: 'published_date', title: translate('survey.published_date') },
    { name: 'action', title: translate('common.action') }
  ];

  const columnExtensions = [
    { columnName: 'id', width: 100 },
    { columnName: 'role', wordWrapEnabled: true, width: 200 },
    { columnName: 'region', wordWrapEnabled: true, width: 200 },
    { columnName: 'phc_service', wordWrapEnabled: true, width: 200 },
    { columnName: 'clinic', wordWrapEnabled: true, width: 200 },
    { columnName: 'location', wordWrapEnabled: true, width: 200 },
  ];

  const hiddenColumnsByRole = {
    [USER_GROUPS.COUNTRY_ADMIN]: ['country'],
    [USER_GROUPS.REGIONAL_ADMIN]: ['country'],
    [USER_GROUPS.CLINIC_ADMIN]: ['country', 'region', 'province', 'phc_service', 'clinic'],
    [USER_GROUPS.PHC_SERVICE_ADMIN]: ['country', 'region', 'province', 'phc_service', 'clinic'],
  };

  const columns = useMemo(() => {
    const hiddenColumns = hiddenColumnsByRole[profile.type] || [];
    return allColumns.filter(col => !hiddenColumns.includes(col.name));
  }, [profile.type, translate]);

  return (
    <>
      {paginatedSurveys && (
        <BasicTable
          showPagination={true}
          pageSize={pageSize}
          setPageSize={setPageSize}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          totalCount={totalCount}
          columnExtensions={columnExtensions}
          rows={paginatedSurveys.map((item, index) => {
            const action = (
              <div className="d-flex justify-content-center gap-1">
                <ViewAction onClick={() => handleViewSurvey(item)}/>
                {!item.published_date && (keycloak.hasRealmRole(USER_ROLES.MANAGE_SURVEY) || keycloak.hasRealmRole(USER_ROLES.TRANSLATE_SURVEY)) && (
                  <EditAction onClick={() => handleRowEdit(item.id)} />
                )}
                {keycloak.hasRealmRole(USER_ROLES.MANAGE_SURVEY) && (
                  <PublishAction onClick={() => handlePublish(item.id, item.role)} disabled={item.published_date} />
                )}
                {keycloak.hasRealmRole(USER_ROLES.DOWNLOAD_SURVEY) && item.published_date && (
                  <DownloadAction onClick={() => handleDownload(item.id, item.role)} />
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
              role: translate(`common.${item.role}`),
              country: getCountryNames(item.country, countries),
              region: item.regionNames.join(', '),
              province: item.provinceNames.join(', '),
              phc_service: item.phcServiceNames.join(', '),
              clinic: getClinicNames(item.clinic, clinics),
              location: getLocations(item.location, SURVEY_LOCATION, translate),
              frequency: translate(`survey.frequency.${item.frequency}`),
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
        title={translate('survey.publish_confirmation_title')}
        cancelLabel={translate('common.no')}
        onCancel={handlePublishedDialogClose}
        confirmLabel={translate('common.yes')}
        onConfirm={handlePublishedDialogConfirm}
      >
        <p>{existingPublishedSurvey ? translate('survey.publish_overwrite_confirmation_message') : translate('survey.publish_confirmation_message')}</p>
      </Dialog>
      {showViewDialog && <ViewSurvey id={survey.id} show={showViewDialog} handleClose={handleCloseViewSurvey}/>}
      { !_.isEmpty(colorScheme) && customColorScheme(colorScheme) }
    </>
  );
};

Survey.propTypes = {
  translate: PropTypes.func,
  handleRowEdit: PropTypes.func
};

export default withLocalize(Survey);
