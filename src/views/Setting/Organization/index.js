import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useSelector, useDispatch } from 'react-redux';
import { withLocalize } from 'react-localize-redux';

import BasicTable from 'components/Table/basic';
import { EditAction } from 'components/ActionIcons';
import Dialog from 'components/Dialog';
import { deleteOrganization, getPaginatedOrganizations } from 'store/organization/actions';
import { renderStatusBadge } from '../../../utils/organization';
import customColorScheme from '../../../utils/customColorScheme';
import _ from 'lodash';

const Organization = ({ translate, handleRowEdit }) => {
  const { paginatedOrganizations: organizations, totalCount } = useSelector((state) => state.organization);
  const [pageSize, setPageSize] = useState(60);
  const [currentPage, setCurrentPage] = useState(0);
  const { colorScheme } = useSelector(state => state.colorScheme);
  const [deleteId, setDeleteId] = useState('');
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(getPaginatedOrganizations({ page: currentPage + 1, page_size: pageSize }));
  }, [dispatch, currentPage, pageSize]);

  const handleDeleteDialogClose = () => {
    setDeleteId(null);
    setShowDeleteDialog(false);
  };

  const handleDeleteDialogConfirm = () => {
    dispatch(deleteOrganization(deleteId)).then(result => {
      if (result) {
        handleDeleteDialogClose();
      }
    });
  };

  const [columns] = useState([
    { name: 'id', title: translate('common.id') },
    { name: 'name', title: translate('common.name') },
    { name: 'admin_email', title: translate('organization.admin_email') },
    { name: 'max_number_of_therapist', title: translate('organization.max_number_of_therapist') },
    { name: 'max_number_of_phc_worker', title: translate('organization.max_number_of_phc_worker') },
    { name: 'max_ongoing_treatment_plan', title: translate('organization.max_ongoing_treatment_plan') },
    { name: 'max_phc_ongoing_treatment_plan', title: translate('organization.max_phc_ongoing_treatment_plan') },
    { name: 'max_sms_per_week', title: translate('organization.max_sms_per_week') },
    { name: 'max_phc_sms_per_week', title: translate('organization.max_phc_sms_per_week') },
    { name: 'status', title: translate('common.status') },
    { name: 'action', title: translate('common.action') }
  ]);

  return (
    <>
      <BasicTable
        showPagination={true}
        pageSize={pageSize}
        setPageSize={setPageSize}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        totalCount={totalCount}
        rows={organizations.map((organization, index) => {
          const action = (
            <EditAction onClick={() => handleRowEdit(organization.id)}/>
          );
          return {
            id: currentPage * pageSize + index + 1,
            name: organization.name,
            admin_email: organization.admin_email,
            max_number_of_therapist: organization.max_number_of_therapist,
            max_number_of_phc_worker: organization.max_number_of_phc_worker,
            max_ongoing_treatment_plan: organization.max_ongoing_treatment_plan,
            max_phc_ongoing_treatment_plan: organization.max_phc_ongoing_treatment_plan,
            max_sms_per_week: organization.max_sms_per_week,
            max_phc_sms_per_week: organization.max_phc_sms_per_week,
            status: renderStatusBadge(organization.status),
            action
          };
        })}
        columns={columns}
      />
      <Dialog
        show={showDeleteDialog}
        title={translate('organization.delete_confirmation_title')}
        cancelLabel={translate('common.no')}
        onCancel={handleDeleteDialogClose}
        confirmLabel={translate('common.yes')}
        onConfirm={handleDeleteDialogConfirm}
      >
        <p>{translate('common.delete_confirmation_message')}</p>
      </Dialog>
      { !_.isEmpty(colorScheme) && customColorScheme(colorScheme) }
    </>
  );
};

Organization.propTypes = {
  translate: PropTypes.func,
  handleRowEdit: PropTypes.func
};

export default withLocalize(Organization);
