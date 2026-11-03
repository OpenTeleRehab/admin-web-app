import { useEffect, useMemo, useState } from 'react';
import { useAppDispatch } from 'hooks/useAppDispatch';
import EnabledStatus from 'components/EnabledStatus';
import {
  EditAction,
  DeleteAction,
  EnabledAction,
  DisabledAction,
  MailSendAction,
  ResetUserOTPAction,
} from 'components/V2/ActionIcons';
import * as moment from 'moment';
import settings from 'settings';
import { useList } from 'hooks/useList';
import EditPhcServiceAdmin from '../_Partials/PhcServiceAdminForm';
import useToast from 'components/V2/Toast';
import useDialog from 'components/V2/Dialog';
import { useAlertDialog } from 'components/V2/AlertDialog';
import { useDelete } from 'hooks/useDelete';
import { useMutationAction } from 'hooks/useMutationAction';
import { showSpinner } from 'store/spinnerOverlay/actions';
import { useTranslate } from 'hooks/useTranslate';
import { END_POINTS } from 'variables/endPoint';
import { IUser } from 'interfaces/IUser';
import BasicTable from 'components/Table/basic';
import { USER_GROUPS } from 'variables/user';
import { checkFederatedUser } from 'utils/user';
import { resetUserOTP } from 'store/mfaSetting/actions';

const PhcServiceAdmin = () => {
  const dispatch = useAppDispatch();
  const t = useTranslate();
  const { showToast } = useToast();
  const { openDialog, closeDialog } = useDialog();
  const { showAlert } = useAlertDialog();
  const [pageSize, setPageSize] = useState(60);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [searchValue, setSearchValue] = useState('');
  const [filters, setFilters] = useState([]);
  const { data: phcServiceAdmins } = useList<IUser>(END_POINTS.ADMIN, {
    admin_type: USER_GROUPS.PHC_SERVICE_ADMIN,
    search_value: searchValue,
    filters: filters,
    page_size: pageSize,
    page: currentPage + 1
  });
  const { mutate: deletePhcServiceAdmin } = useDelete(END_POINTS.ADMIN);
  const { mutate: updatePhcServiceAdminStatus } = useMutationAction(
    END_POINTS.ADMIN_UPDATE_STATUS
  );
  const { mutate: resendEmail } = useMutationAction(
    END_POINTS.ADMIN_RESEND_EMAIL
  );

  const columns = useMemo(
    () => [
      { name: 'last_name', title: t('common.last_name') },
      { name: 'first_name', title: t('common.first_name') },
      { name: 'email', title: t('common.email') },
      { name: 'phc_service', title: t('common.phc_service') },
      { name: 'region', title: t('common.region') },
      { name: 'status', title: t('common.status') },
      { name: 'last_login', title: t('common.last_login') },
      { name: 'action', title: t('common.action') },
    ],
    [t]
  );

  useEffect(() => {
    if (phcServiceAdmins) {
      setTotalCount(phcServiceAdmins.info.total_count);
    }
  }, [phcServiceAdmins]);

  const handleSendMail = (id: number) => {
    resendEmail(
      { id, invalidateKeys: [END_POINTS.ADMIN] },
      {
        onSuccess: async (res) => {
          showToast({
            title: t('toast_title.resend_admin_account'),
            message: t(res?.message),
            color: 'success'
          });
        },
      }
    );
  };

  const handleEdit = (phcServiceAdmin: IUser) => {
    openDialog({
      title: t('phc_service_admin.edit'),
      content: <EditPhcServiceAdmin phcServiceAdmin={phcServiceAdmin} />
    });
  };

  const handleDelete = (id: number) => {
    showAlert({
      title: t('phc_service_admin.delete'),
      message: t('common.delete_confirmation_message'),
      onConfirm: () => {
        handleDeleteConfirm(id);
      },
    });
  };

  const handleDeleteConfirm = async (id: number) => {
    if (id) {
      dispatch(showSpinner(true));
      deletePhcServiceAdmin(id, {
        onSuccess: async (res) => {
          dispatch(showSpinner(false));
          showToast({
            title: t('toast_title.delete_admin_account'),
            message: t(res?.message),
            color: 'success'
          });
          closeDialog();
        },
        onError: () => {
          dispatch(showSpinner(false));
        },
      });
    }
  };

  const handleSwitchStatus = (phcServiceAdmin: IUser) => {
    showAlert({
      title: t('user.switchStatus_confirmation_title'),
      message: t('common.switchStatus_confirmation_message'),
      onConfirm: () => {
        handleSwitchStatusConfirm(phcServiceAdmin.id, !phcServiceAdmin.enabled);
      },
    });
  };

  const handleSwitchStatusConfirm = async (id: number, enabled: boolean) => {
    if (id) {
      dispatch(showSpinner(true));
      updatePhcServiceAdminStatus(
        { id, payload: { enabled }, invalidateKeys: [END_POINTS.ADMIN] },
        {
          onSuccess: async (res) => {
            dispatch(showSpinner(false));
            showToast({
              title: t('toast_title.rensend_admin_account'),
              message: t(res?.message),
              color: 'success'
            });
            closeDialog();
          },
          onError: () => {
            dispatch(showSpinner(false));
          }
        }
      );
    }
  };

  const handleResetUserOTP = (id: number) => {
    showAlert({
      title: t('common.reset_user_otp'),
      message: t('common.reset_user_otp_confirmation_message'),
      onConfirm: () => {
        handleResetUserOTPConfirm(id);
      }
    });
  };

  const handleResetUserOTPConfirm = async (id: number) => {
    dispatch(resetUserOTP(id, { type: USER_GROUPS.PHC_SERVICE_ADMIN }));
  };

  const rows = useMemo(
    () =>
      (phcServiceAdmins?.data || []).map((phcServiceAdmin) => {
        const isFederatedUser = checkFederatedUser(phcServiceAdmin.email);
        const action = (
          <div className="d-flex gap-1">
            {phcServiceAdmin.enabled ? (
              <EnabledAction
                onClick={() => handleSwitchStatus(phcServiceAdmin)}
              />
            ) : (
              <DisabledAction
                onClick={() => handleSwitchStatus(phcServiceAdmin)}
                disabled={!phcServiceAdmin.last_login}
              />
            )}
            <EditAction onClick={() => handleEdit(phcServiceAdmin)} />
            <DeleteAction
              onClick={() => handleDelete(phcServiceAdmin.id)}
              disabled={phcServiceAdmin.enabled}
            />
            {!isFederatedUser && (
              <ResetUserOTPAction
                onClick={() => handleResetUserOTP(phcServiceAdmin.id)}
              />
            )}
            {!isFederatedUser && (
              <MailSendAction
                onClick={() => handleSendMail(phcServiceAdmin.id)}
                disabled={phcServiceAdmin.last_login}
              />
            )}
          </div>
        );

        return {
          last_name: phcServiceAdmin.last_name,
          first_name: phcServiceAdmin.first_name,
          email: phcServiceAdmin.email,
          phc_service: phcServiceAdmin.phc_service
            ? phcServiceAdmin.phc_service.name
            : '',
          region: phcServiceAdmin.region_name,
          status: <EnabledStatus enabled={!!phcServiceAdmin.enabled} />,
          last_login: phcServiceAdmin.last_login
            ? moment
                .utc(phcServiceAdmin.last_login)
                .local()
                .format(settings.datetime_format)
            : '',
          action,
        };
      }),
    [phcServiceAdmins, handleEdit, handleDelete, handleResetUserOTP]
  );

  return (
    <div className="mt-3">
      <p>{t('common.phc_service_admin.management')}</p>
      <BasicTable
        showSearch={true}
        showPagination={true}
        showColumnChooser={true}
        showFilter={true}
        pageSize={pageSize}
        setPageSize={setPageSize}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        totalCount={totalCount}
        setSearchValue={setSearchValue}
        setFilters={setFilters}
        filters={filters}
        columns={columns}
        columnExtensions={[{ columnName: 'action', align: 'left' }]}
        rows={rows}
      />
    </div>
  );
};

export default PhcServiceAdmin;
