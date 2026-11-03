import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { withLocalize } from 'react-localize-redux';
import { useDispatch, useSelector } from 'react-redux';

import BasicTable from 'components/Table/basic';
import { EditAction, DeleteAction, TranslateAction } from 'components/ActionIcons';
import Dialog from 'components/Dialog';
import {
  autoTranslateLanguage,
  deleteLanguage,
  getPaginatedLanguages
} from 'store/language/actions';
import customColorScheme from '../../../utils/customColorScheme';
import _ from 'lodash';
import settings from '../../../settings';

const Language = ({ translate, handleRowEdit }) => {
  const dispatch = useDispatch();
  const { paginatedLanguages: languages, totalCount } = useSelector(state => state.language);
  const [pageSize, setPageSize] = useState(60);
  const [currentPage, setCurrentPage] = useState(0);
  const { colorScheme } = useSelector(state => state.colorScheme);

  const [columns] = useState([
    { name: 'id', title: translate('common.id') },
    { name: 'name', title: translate('common.name') },
    { name: 'code', title: translate('common.code') },
    { name: 'action', title: translate('common.action') }
  ]);

  const [deleteId, setDeleteId] = useState(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [autoTranslateId, setAutoTranslateId] = useState(null);
  const [showAutoTranslateDialog, setShowAutoTranslateDialog] = useState(false);

  useEffect(() => {
    dispatch(getPaginatedLanguages({ page: currentPage + 1, page_size: pageSize }));
  }, [dispatch, currentPage, pageSize]);

  const handleDelete = (id) => {
    setDeleteId(id);
    setShowDeleteDialog(true);
  };

  const handleDeleteDialogClose = () => {
    setDeleteId(null);
    setShowDeleteDialog(false);
  };

  const handleDeleteDialogConfirm = () => {
    dispatch(deleteLanguage(deleteId)).then(result => {
      if (result) {
        handleDeleteDialogClose();
      }
    });
  };

  const handleAutoTranslate = (id) => {
    setAutoTranslateId(id);
    setShowAutoTranslateDialog(true);
  };

  const handleAutoTranslateDialogClose = () => {
    setAutoTranslateId(null);
    setShowAutoTranslateDialog(false);
  };

  const handleAutoTranslateDialogConfirm = () => {
    dispatch(autoTranslateLanguage(autoTranslateId)).then(result => {
      if (result) {
        handleAutoTranslateDialogClose();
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
        rows={languages.map(language => {
          const action = (
            <div className="d-flex justify-content-center gap-1">
              <TranslateAction
                onClick={() => handleAutoTranslate(language.id)}
                disabled={language.auto_translated || settings.autoTranslationExceptions.includes(language.code)}
              />
              <EditAction onClick={() => handleRowEdit(language.id)} />
              <DeleteAction
                onClick={() => handleDelete(language.id)}
                disabled={language.is_used}
              />
            </div>
          );
          return {
            id: language.id,
            name: language.name,
            code: language.code,
            action
          };
        })}
        columns={columns}
      />
      <Dialog
        show={showDeleteDialog}
        title={translate('language.delete_confirmation_title')}
        cancelLabel={translate('common.no')}
        onCancel={handleDeleteDialogClose}
        confirmLabel={translate('common.yes')}
        onConfirm={handleDeleteDialogConfirm}
      >
        <p>{translate('common.delete_confirmation_message')}</p>
      </Dialog>
      <Dialog
        show={showAutoTranslateDialog}
        title={translate('language.auto_translate_confirmation_title')}
        cancelLabel={translate('common.no')}
        onCancel={handleAutoTranslateDialogClose}
        confirmLabel={translate('common.yes')}
        onConfirm={handleAutoTranslateDialogConfirm}
      >
        <p>{translate('common.auto_translate_confirmation_message')}</p>
      </Dialog>
      { !_.isEmpty(colorScheme) && customColorScheme(colorScheme) }
    </>
  );
};

Language.propTypes = {
  translate: PropTypes.func,
  handleRowEdit: PropTypes.func
};

export default withLocalize(Language);
