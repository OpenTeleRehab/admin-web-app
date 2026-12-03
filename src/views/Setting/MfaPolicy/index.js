import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import PropTypes from 'prop-types';
import { Translate } from 'react-localize-redux';
import { Badge, Spinner } from 'react-bootstrap';
import BasicTable from 'components/Table/basic';
import { JOB_STATUS } from 'variables/jobStatus';
import { mutation } from 'store/mfaSetting/mutations';
import CreateMfaPolicy from './create';
import { EditAction, DeleteAction } from 'components/ActionIcons';
import { getPaginatedMfaSettings, refreshPaginatedMfaSettings } from 'store/mfaSetting/actions';
import { USER_GROUPS } from 'variables/user';
import customColorScheme from 'utils/customColorScheme';
import { useDelete } from 'hooks/useDelete';
import { useAlertDialog } from 'components/V2/AlertDialog';
import { showSpinner } from 'store/spinnerOverlay/actions';
import useToast from 'components/V2/Toast';
import useDialog from 'components/V2/Dialog';
import { END_POINTS } from 'variables/endPoint';
import pusher from 'utils/pusher';
import _ from 'lodash';

const MfaPolicy = ({ translate }) => {
  const dispatch = useDispatch();
  const { profile } = useSelector(state => state.auth);
  const { paginatedMfaSettings: mfaSettings, totalCount } = useSelector(state => state.mfaSetting);
  const { colorScheme } = useSelector(state => state.colorScheme);
  const [showEdit, setShowEdit] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [pageSize, setPageSize] = useState(60);
  const [currentPage, setCurrentPage] = useState(0);
  const { mutate: deleteMfa } = useDelete(END_POINTS.MFA_SETTING);
  const { showAlert } = useAlertDialog();
  const { showToast } = useToast();
  const { closeDialog } = useDialog();

  useEffect(() => {
    dispatch(getPaginatedMfaSettings({ page: currentPage + 1, page_size: pageSize }));
  }, [dispatch, currentPage, pageSize]);

  useEffect(() => {
    const channel = pusher.subscribe(`user.${profile.id}.mfa`);

    channel.bind('progress', (data) => {
      dispatch(mutation.setMfaSettings(data));

      if (data.isDeleting && data.status === JOB_STATUS.COMPLETED) {
        dispatch(refreshPaginatedMfaSettings());
      }
    });

    return () => {
      channel.unbind('progress');
      channel.unsubscribe(`user.${profile.id}.mfa`);
    };
  }, [profile]);

  const columns = useMemo(() => [
    { name: 'role', title: translate('mfa.user_type') },
    ...(![USER_GROUPS.COUNTRY_ADMIN, USER_GROUPS.REGIONAL_ADMIN, USER_GROUPS.CLINIC_ADMIN, USER_GROUPS.PHC_SERVICE_ADMIN].includes(profile.type)
      ? [{ name: 'organizations', title: translate('mfa.organizations') }]
      : []),

    ...(![USER_GROUPS.SUPER_ADMIN, USER_GROUPS.COUNTRY_ADMIN, USER_GROUPS.REGIONAL_ADMIN, USER_GROUPS.CLINIC_ADMIN, USER_GROUPS.PHC_SERVICE_ADMIN].includes(profile.type)
      ? [{ name: 'countries', title: translate('mfa.countries') }]
      : []),

    ...(![USER_GROUPS.SUPER_ADMIN, USER_GROUPS.ORGANIZATION_ADMIN, USER_GROUPS.CLINIC_ADMIN, USER_GROUPS.PHC_SERVICE_ADMIN].includes(profile.type)
      ? [{ name: 'regions', title: translate('mfa.regions') }]
      : []),

    ...(![USER_GROUPS.SUPER_ADMIN, USER_GROUPS.ORGANIZATION_ADMIN, USER_GROUPS.COUNTRY_ADMIN, USER_GROUPS.CLINIC_ADMIN, USER_GROUPS.PHC_SERVICE_ADMIN].includes(profile.type))
      ? [{ name: 'clinics', title: translate('mfa.services') }]
      : [],

    ...(![USER_GROUPS.SUPER_ADMIN, USER_GROUPS.ORGANIZATION_ADMIN, USER_GROUPS.COUNTRY_ADMIN, USER_GROUPS.CLINIC_ADMIN, USER_GROUPS.PHC_SERVICE_ADMIN].includes(profile.type)
      ? [{ name: 'phc_services', title: translate('mfa.phc_services') }]
      : []),

    { name: 'attributes', title: translate('mfa.configs') },
    { name: 'progress_status', title: translate('mfa.status') },
    { name: 'action', title: translate('common.action') }
  ], [translate]);

  const handleEdit = (id) => {
    setEditingId(id);
    setShowEdit(true);
  };

  const handleDelete = (id) => {
    showAlert({
      title: translate('mfa.delete_confirmation.title'),
      message: translate('mfa.delete_confirmation.message'),
      closeOnConfirm: false,
      onConfirm: () => {
        dispatch(showSpinner(true));
        deleteMfa(id, {
          onSuccess: (res) => {
            dispatch(refreshPaginatedMfaSettings());
            dispatch(showSpinner(false));
            closeDialog();
            showToast({
              title: translate('mfa.toast_title.delete'),
              message: translate(res?.message),
              color: 'success'
            });
          },
          onError: () => {
            dispatch(showSpinner(false));
          }
        });
      }
    });
  };

  return (
    <>
      <BasicTable
        showPagination={true}
        pageSize={pageSize}
        setPageSize={setPageSize}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        totalCount={totalCount}
        rows={mfaSettings.map((mfaSetting) => {
          const action = (
            <div className="d-flex justify-content-center gap-1">
              <EditAction onClick={() => handleEdit(mfaSetting.id)} disabled={[JOB_STATUS.RUNNING, JOB_STATUS.QUEUED].includes(mfaSetting.progress_status)} />
              <DeleteAction onClick={() => handleDelete(mfaSetting.id)} disabled={[JOB_STATUS.RUNNING, JOB_STATUS.QUEUED].includes(mfaSetting.progress_status)} />
            </div>
          );

          return {
            role: <Translate id={`common.${mfaSetting.role}`} />,
            organizations: mfaSetting.organizations_name.join(', '),
            countries: mfaSetting.countries.join(', '),
            regions: mfaSetting.regions?.join(', '),
            clinics: mfaSetting.clinics.join(', '),
            phc_services: mfaSetting.phc_services?.join(', '),
            attributes: (
              <ul style={{ paddingLeft: '1rem', marginTop: 0, marginBottom: 0 }}>
                <li>
                  <strong>{translate('mfa.mfa_enforcement')}</strong>:{' '}
                  <Translate id={`mfa.enforcement.${mfaSetting.mfa_enforcement}`} />
                </li>
                {mfaSetting && mfaSetting.mfa_expiration_duration && (
                  <li>
                    <strong>{translate('mfa.mfa_expiration_duration')}</strong>: {mfaSetting.mfa_expiration_duration} {mfaSetting.mfa_expiration_unit}
                  </li>
                )}
                {mfaSetting && mfaSetting.skip_mfa_setup_duration && (
                  <li>
                    <strong>{translate('mfa.skip_mfa_setup_duration')}</strong>: {mfaSetting.skip_mfa_setup_duration} {mfaSetting.skip_mfa_setup_unit}
                  </li>
                )}
              </ul>
            ),
            progress_status: mfaSetting.progress_status === JOB_STATUS.COMPLETED ? (
              <Badge pill bg="success">
                {translate('mfa.progress.status.completed')}
              </Badge>
            ) : mfaSetting.progress_status === JOB_STATUS.FAILED ? (
              <Badge pill bg="danger">
                {translate('mfa.progress.status.failed')}
              </Badge>
            ) : (
              <Spinner animation="border" size="sm" variant="primary" />
            ),
            action
          };
        })}
        columns={columns}
      />

      {showEdit && editingId && (
        <CreateMfaPolicy
          show={showEdit}
          handleClose={() => setShowEdit(false)}
          editId={editingId}
        />
      )}
      { !_.isEmpty(colorScheme) && customColorScheme(colorScheme) }
    </>
  );
};

MfaPolicy.propTypes = {
  translate: PropTypes.func
};

export default MfaPolicy;
