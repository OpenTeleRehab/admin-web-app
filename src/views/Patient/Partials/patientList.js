import React, { useEffect, useState, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import PropTypes from 'prop-types';

import CustomTable from 'components/Table';
import AgeCalculation from 'utils/age';
import { deleteGlobalPatient, getGlobalPatients } from 'store/globalPatient/actions';
import { renderStatusBadge } from 'utils/treatmentPlan';
import { USER_GROUPS } from 'variables/user';
import * as ROUTES from 'variables/routes';
import { useNavigate } from 'react-router-dom';
import { DeleteAction, ViewAction } from '../../../components/ActionIcons';
import customColorScheme from '../../../utils/customColorScheme';
import Dialog from '../../../components/Dialog';
import _ from 'lodash';

const PatientList = ({ translate, setDownloadfilter }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const patients = useSelector(state => state.patient.patients);
  const { colorScheme } = useSelector(state => state.colorScheme);
  const { profile } = useSelector(state => state.auth);

  const allColumns = [
    { name: 'identity', title: translate('common.id') },
    { name: 'gender', title: translate('gender') },
    { name: 'age', title: translate('common.age') },
    { name: 'country', title: translate('common.country') },
    { name: 'region', title: translate('common.region') },
    { name: 'clinic', title: translate('common.clinic') },
    { name: 'phc_service', title: translate('common.phc_service') },
    { name: 'treatment_status', title: translate('common.ongoing_treatment_status') },
    { name: 'health_condition_groups', title: translate('common.health_condition_group') },
    { name: 'health_conditions', title: translate('common.health_condition') },
    { name: 'action', title: translate('common.action') }
  ];

  const hiddenColumnsByRole = {
    [USER_GROUPS.COUNTRY_ADMIN]: ['country'],
    [USER_GROUPS.REGIONAL_ADMIN]: ['country'],
    [USER_GROUPS.CLINIC_ADMIN]: ['country', 'region', 'phc_service', 'clinic'],
    [USER_GROUPS.PHC_SERVICE_ADMIN]: ['country', 'region', 'phc_service', 'clinic'],
  };

  const columns = useMemo(() => {
    const hiddenColumns = hiddenColumnsByRole[profile.type] || [];
    return allColumns.filter(col => !hiddenColumns.includes(col.name));
  }, [profile.type, translate]);

  const columnExtensions = [
    { columnName: 'id', wordWrapEnabled: true },
    { columnName: 'treatment_plan', wordWrapEnabled: true },
    { columnName: 'treatment_status', wordWrapEnabled: true }
  ];

  const [pageSize, setPageSize] = useState(60);
  const [currentPage, setCurrentPage] = useState(0);
  const [searchValue, setSearchValue] = useState('');
  const [filters, setFilters] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [editId, setEditId] = useState('');
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [orderBy] = useState('identity');

  useEffect(() => {
    if (profile) {
      dispatch(getGlobalPatients({
        page_size: pageSize,
        page: currentPage + 1,
        search_value: searchValue,
        order_by: orderBy,
        type: profile.type,
        country: profile.type === USER_GROUPS.CLINIC_ADMIN || profile.type === USER_GROUPS.COUNTRY_ADMIN ? profile.country_id : '',
        clinic: profile.type === USER_GROUPS.CLINIC_ADMIN ? profile.clinic_id : '',
        filters
      })).then(result => {
        if (result) {
          setTotalCount(result.total_count);
        }
      });
    }
    setDownloadfilter(prevState => ({
      ...prevState,
      search_value: searchValue,
      filters
    }));
  }, [profile, currentPage, pageSize, dispatch, filters, searchValue, orderBy]);

  useEffect(() => {
    setCurrentPage(0);
  }, [pageSize, searchValue, filters]);

  const handleRowClick = (row) => {
    navigate(ROUTES.VIEW_PATIENT_DETAIL.replace(':patientId', row.patient_id).replace(':countryId', row.country_id));
  };

  const handleDelete = (id) => {
    setEditId(id);
    setShowDeleteDialog(true);
  };

  const handleDeleteDialogClose = () => {
    setEditId(null);
    setShowDeleteDialog(false);
  };

  const handleDeleteDialogConfirm = () => {
    dispatch(deleteGlobalPatient(editId)).then(result => {
      if (result) {
        handleDeleteDialogClose();
      }
    });
  };

  return (
    <div className="mt-4">
      <CustomTable
        pageSize={pageSize}
        setPageSize={setPageSize}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        totalCount={totalCount}
        setSearchValue={setSearchValue}
        setFilters={setFilters}
        filters={filters}
        columns={columns}
        columnExtensions={columnExtensions}
        hover="hover-primary"
        rows={patients.map(patient => {
          const action = (
            <div className="d-flex justify-content-center gap-1">
              <ViewAction onClick={() => handleRowClick(patient)} />

              {[USER_GROUPS.ORGANIZATION_ADMIN, USER_GROUPS.COUNTRY_ADMIN, USER_GROUPS.CLINIC_ADMIN, USER_GROUPS.PHC_SERVICE_ADMIN, USER_GROUPS.REGIONAL_ADMIN].includes(profile.type) && (
                <DeleteAction onClick={() => handleDelete(patient.patient_id)} />
              )}
            </div>
          );

          return {
            id: patient.patient_id,
            country_id: patient.country_id,
            identity: patient.identity,
            email: patient.email,
            gender: translate(`common.${patient.gender}`),
            age: patient.date_of_birth !== null ? AgeCalculation(patient.date_of_birth, translate) : '',
            country: patient.country_name,
            clinic: patient.clinic_name,
            phc_service: patient.phc_service_name,
            region: patient.region_name,
            treatment_status: renderStatusBadge(patient.ongoingTreatmentPlan.length ? patient.ongoingTreatmentPlan[0] : patient.upcomingTreatmentPlan ? patient.upcomingTreatmentPlan : patient.lastTreatmentPlan),
            health_condition_groups: patient.healthConditionGroups,
            health_conditions: patient.healthConditions,
            action
          };
        })}
      />
      <Dialog
        show={showDeleteDialog}
        title={translate('patient.delete_confirmation_title')}
        cancelLabel={translate('common.no')}
        onCancel={handleDeleteDialogClose}
        confirmLabel={translate('common.yes')}
        onConfirm={handleDeleteDialogConfirm}
      >
        <p>{translate('common.delete_confirmation_message')}</p>
      </Dialog>
      { !_.isEmpty(colorScheme) && customColorScheme(colorScheme) }
    </div>
  );
};

PatientList.propTypes = {
  translate: PropTypes.func,
  setDownloadfilter: PropTypes.func
};

export default PatientList;
