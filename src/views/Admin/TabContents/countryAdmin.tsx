import { useEffect, useState } from 'react';

import { useSelector } from 'react-redux';
import { useAppDispatch } from 'hooks/useAppDispatch';
import { useTranslate } from 'hooks/useTranslate';
import { IAdminUser } from 'interfaces/IUser';
import Table from 'components/Table';
import EnabledStatus from 'components/EnabledStatus';
import { USER_GROUPS } from 'variables/user';
import { getUsers, resendEmail } from 'store/user/actions';
import { getCountryName } from 'utils/country';
import moment from 'moment';
import settings from 'settings';
import { DeleteAction, EditAction, EnabledAction, DisabledAction, MailSendAction, ResetUserOTPAction } from 'components/V2/ActionIcons';
import { checkFederatedUser } from 'utils/user';
import { useAlertDialog } from 'components/V2/AlertDialog';
import { resetUserOTP } from 'store/mfaSetting/actions';

type CountryAdminProps = {
  type?: string;
  handleEdit: (admin: IAdminUser) => void;
  handleDelete: (id: number) => void;
  handleSwitchStatus: (id: number, enabled: number) => void;
};

const CustomTable: any = Table;

let timer: ReturnType<typeof setTimeout> | undefined;

const CountryAdmin = ({ handleEdit, handleDelete, handleSwitchStatus, type }: CountryAdminProps) => {
  const dispatch = useAppDispatch();
  const { showAlert } = useAlertDialog();
  const users: IAdminUser[] = useSelector((state: any) => state.user.users);
  const countries = useSelector((state: any) => state.country.countries);
  const t = useTranslate();

  const columns = [
    { name: 'last_name', title: t('common.last_name') },
    { name: 'first_name', title: t('common.first_name') },
    { name: 'email', title: t('common.email') },
    { name: 'country', title: t('common.country') },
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

  const handleSendMail = (id: number) => {
    dispatch(resendEmail(id, type));
  };

  useEffect(() => {
    if (type === USER_GROUPS.COUNTRY_ADMIN) {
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
      dispatch(resetUserOTP(id, { type: USER_GROUPS.COUNTRY_ADMIN }));
    }
  };

  return (
    <div className="mt-3">
      <p>
        {t('common.country_admin.management')}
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
              <EditAction onClick={() => handleEdit(user)} />
              <DeleteAction onClick={() => handleDelete(user.id)} disabled={!!user.enabled} />
              {!isFederatedUser &&
                <ResetUserOTPAction onClick={() => handleResetUserOTP(user.id)} />
              }
              {!isFederatedUser && <MailSendAction onClick={() => handleSendMail(user.id)} disabled={!!user.last_login} />}
            </div>
          );

          return {
            last_name: user.last_name,
            first_name: user.first_name,
            email: user.email,
            country: getCountryName(user.country_id, countries),
            status: <EnabledStatus enabled={!!user.enabled} />,
            last_login: user.last_login ? moment.utc(user.last_login).local().format(settings.datetime_format) : '',
            action
          };
        })}
      />
    </div>
  );
};

export default CountryAdmin;
