import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useAppDispatch } from 'hooks/useAppDispatch';
import { useTranslate } from 'hooks/useTranslate';
import { IClinic } from 'interfaces/IClinic';
import { IAdminUser } from 'interfaces/IUser';
import Table from 'components/Table';
import EnabledStatus from 'components/EnabledStatus';
import { DeleteAction, EditAction, EnabledAction, DisabledAction, MailSendAction, ResetUserOTPAction } from 'components/V2/ActionIcons';
import { useAlertDialog } from 'components/V2/AlertDialog';
import { USER_GROUPS } from 'variables/user';
import { getUsers, resendEmail } from 'store/user/actions';
import { getClinicName } from 'utils/clinic';
import moment from 'moment';
import settings from 'settings';
import { checkFederatedUser } from 'utils/user';
import { resetUserOTP } from 'store/mfaSetting/actions';
import { useList } from 'hooks/useList';
import { END_POINTS } from 'variables/endPoint';

type ClinicAdminProps = {
  type?: string;
  handleEdit: (admin: IAdminUser) => void;
  handleDelete: (id: number) => void;
  handleSwitchStatus: (id: number, enabled: number) => void;
};

const CustomTable: any = Table;

let timer: ReturnType<typeof setTimeout> | undefined;

const ClinicAdmin = ({ handleEdit, handleDelete, handleSwitchStatus, type }: ClinicAdminProps) => {
  const dispatch = useAppDispatch();
  const users: IAdminUser[] = useSelector((state: any) => state.user.users);
  const { data: { data: clinics = [] } = {} } = useList<IClinic>(END_POINTS.CLINIC);
  const t = useTranslate();
  const { showAlert } = useAlertDialog();

  const columns = [
    { name: 'last_name', title: t('common.last_name') },
    { name: 'first_name', title: t('common.first_name') },
    { name: 'email', title: t('common.email') },
    { name: 'clinic', title: t('common.clinic') },
    { name: 'region', title: t('common.region') },
    { name: 'status', title: t('common.status') },
    { name: 'last_login', title: t('common.last_login') },
    { name: 'action', title: t('common.action') }
  ];

  const [pageSize, setPageSize] = useState(60);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [searchValue, setSearchValue] = useState('');
  const [filters, setFilters] = useState([]);

  useEffect(() => {
    setCurrentPage(0);
  }, [pageSize, searchValue, filters]);

  useEffect(() => {
    if (type === USER_GROUPS.CLINIC_ADMIN) {
      clearTimeout(timer);
      timer = setTimeout(() => {
        dispatch(getUsers({
          search_value: searchValue,
          filters: filters,
          admin_type: type,
          page_size: pageSize,
          page: currentPage + 1
        })).then(result => {
          if (result) {
            setTotalCount(result.total_count);
          }
        });
      }, 500);
    }
  }, [currentPage, type, pageSize, searchValue, filters, dispatch]);

  const columnExtensions = [
    { columnName: 'last_name', wordWrapEnabled: true },
    { columnName: 'first_name', wordWrapEnabled: true },
    { columnName: 'last_login', wordWrapEnabled: true, width: 250 },
    { columnName: 'action', wordWrapEnabled: true, width: 160 }
  ];

  const handleSendMail = (id: number) => {
    dispatch(resendEmail(id, type));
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
    if (id) {
      dispatch(resetUserOTP(id, { type: USER_GROUPS.CLINIC_ADMIN }));
    }
  };

  return (
    <div className="mt-3">
      <p>
        {t('common.clinic_admin.management')}
      </p>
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
        rows={users.map(user => {
          const isFederatedUser = checkFederatedUser(user.email);
          const action = (
            <div className="d-flex gap-1">
              {user.enabled
                ? <EnabledAction onClick={() => handleSwitchStatus(user.id, 0)} />
                : <DisabledAction onClick={() => handleSwitchStatus(user.id, 1)} disabled={!user.last_login} />
              }
              {!isFederatedUser && (
                <ResetUserOTPAction onClick={() => handleResetUserOTP(user.id)} />
              )}
              <EditAction onClick={() => handleEdit(user)} />
              <DeleteAction onClick={() => handleDelete(user.id)} disabled={!!user.enabled} />
              {!isFederatedUser && <MailSendAction onClick={() => handleSendMail(user.id)} disabled={!!user.last_login} />}
            </div>
          );

          return {
            last_name: user.last_name,
            first_name: user.first_name,
            email: user.email,
            clinic: getClinicName(user.clinic_id, clinics),
            region: user.region_name,
            status: <EnabledStatus enabled={!!user.enabled} />,
            last_login: user.last_login ? moment.utc(user.last_login).local().format(settings.datetime_format) : '',
            action
          };
        })}
      />
    </div>
  );
};

export default ClinicAdmin;
