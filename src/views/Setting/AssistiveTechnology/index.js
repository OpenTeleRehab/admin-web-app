import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useSelector, useDispatch } from 'react-redux';
import { withLocalize } from 'react-localize-redux';

import BasicTable from 'components/Table/basic';
import { EditAction, DeleteAction } from 'components/ActionIcons';
import {
  deleteAssistiveTechnology,
  getPaginatedAssistiveTechnologies
} from '../../../store/assistiveTechnology/actions';
import Dialog from 'components/Dialog';
import customColorScheme from '../../../utils/customColorScheme';
import _ from 'lodash';
import { useKeycloak } from '@react-keycloak/web';
import { USER_ROLES } from '../../../variables/user';

const AssistiveTechnology = ({ translate, handleRowEdit }) => {
  const { paginatedAssistiveTechnologies: assistiveTechnologies, totalCount } = useSelector((state) => state.assistiveTechnology);
  const [pageSize, setPageSize] = useState(60);
  const [currentPage, setCurrentPage] = useState(0);
  const { colorScheme } = useSelector(state => state.colorScheme);
  const [deleteId, setDeleteId] = useState('');
  const [isUsed, setIsUsed] = useState('');
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const dispatch = useDispatch();
  const { keycloak } = useKeycloak();

  useEffect(() => {
    dispatch(getPaginatedAssistiveTechnologies({ page: currentPage + 1, page_size: pageSize }));
  }, [dispatch, currentPage, pageSize]);

  const handleDelete = (id, isUsed) => {
    setDeleteId(id);
    setIsUsed(isUsed);
    setShowDeleteDialog(true);
  };

  const handleDeleteDialogClose = () => {
    setDeleteId(null);
    setShowDeleteDialog(false);
  };

  const handleDeleteDialogConfirm = () => {
    dispatch(deleteAssistiveTechnology(deleteId)).then(result => {
      if (result) {
        handleDeleteDialogClose();
      }
    });
  };

  const [columns] = useState([
    { name: 'id', title: translate('common.id') },
    { name: 'code', title: translate('common.code') },
    { name: 'name', title: translate('common.name') },
    { name: 'description', title: translate('common.description') },
    { name: 'action', title: translate('common.action') }
  ]);

  return (
    <>
      {assistiveTechnologies && (
        <BasicTable
          showPagination={true}
          pageSize={pageSize}
          setPageSize={setPageSize}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          totalCount={totalCount}
          rows={assistiveTechnologies.map((item, index) => {
            const action = (
              <div className="d-flex justify-content-center gap-1">
                <EditAction onClick={() => handleRowEdit(item.id)} />
                {keycloak.hasRealmRole(USER_ROLES.MANAGE_ASSISTIVE_TECHNOLOGY) && <DeleteAction onClick={() => handleDelete(item.id, item.isUsed)} />}
              </div>
            );
            return {
              id: currentPage * pageSize + index + 1,
              code: item.code,
              name: item.name,
              description: item.description,
              action
            };
          })}
          columns={columns}
        />
      )}
      <Dialog
        show={showDeleteDialog}
        title={translate('assistive_technology.delete_confirmation_title')}
        cancelLabel={translate('common.no')}
        onCancel={handleDeleteDialogClose}
        confirmLabel={translate('common.yes')}
        onConfirm={handleDeleteDialogConfirm}
      >
        <p>{isUsed ? translate('assistive_technology.delete_used_assistive_confirmation_message') : translate('common.delete_confirmation_message')}</p>
      </Dialog>
      { !_.isEmpty(colorScheme) && customColorScheme(colorScheme) }
    </>
  );
};

AssistiveTechnology.propTypes = {
  translate: PropTypes.func,
  handleRowEdit: PropTypes.func
};

export default withLocalize(AssistiveTechnology);
