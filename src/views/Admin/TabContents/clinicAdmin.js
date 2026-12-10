import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import PropTypes from 'prop-types';
import CustomTable from 'components/Table';
import EnabledStatus from 'components/EnabledStatus';
import { EditAction, DeleteAction, EnabledAction, DisabledAction, MailSendAction } from 'components/ActionIcons';
import { useAlertDialog } from 'components/V2/AlertDialog';
import { USER_GROUPS } from 'variables/user';
import { getUsers, resendEmail } from 'store/user/actions';
import { getClinicName } from 'utils/clinic';
import * as moment from 'moment';
import settings from 'settings';
import { getTranslate } from 'react-localize-redux';
import { checkFederatedUser } from 'utils/user';
import { resetUserOTP } from '../../../store/mfaSetting/actions';
import { ResetUserOTPAction } from 'components/V2/ActionIcons';
import { useList } from 'hooks/useList';
import { END_POINTS } from 'variables/endPoint';

let timer = null;
const ClinicAdmin = ({ handleEdit, handleDelete, handleSwitchStatus, type }) => {
  const dispatch = useDispatch();
  const users = useSelector(state => state.user.users);
  const { data: { data: clinics = [] } = {} } = useList(END_POINTS.CLINIC);
  const localize = useSelector((state) => state.localize);
  const translate = getTranslate(localize);
  const { showAlert } = useAlertDialog();

  const columns = [
    { name: 'last_name', title: translate('common.last_name') },
    { name: 'first_name', title: translate('common.first_name') },
    { name: 'email', title: translate('common.email') },
    { name: 'clinic', title: translate('common.clinic') },
    { name: 'region', title: translate('common.region') },
    { name: 'status', title: translate('common.status') },
    { name: 'last_login', title: translate('common.last_login') },
    { name: 'action', title: translate('common.action') }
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

  const handleSendMail = (id) => {
    dispatch(resendEmail(id, type));
  };

  const handleResetUserOTP = (id) => {
    showAlert({
      title: translate('common.reset_user_otp'),
      message: translate('common.reset_user_otp_confirmation_message'),
      onConfirm: () => {
        handleResetUserOTPConfirm(id);
      }
    });
  };

  const handleResetUserOTPConfirm = async (id) => {
    if (id) {
      dispatch(resetUserOTP(id, { type: USER_GROUPS.CLINIC_ADMIN }));
    }
  };

  return (
    <div className="mt-3">
      <p>
        {translate('common.clinic_admin.management')}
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
              <EditAction onClick={() => handleEdit(user.id)} />
              <DeleteAction onClick={() => handleDelete(user.id)} disabled={user.enabled} />
              {!isFederatedUser && <MailSendAction onClick={() => handleSendMail(user.id)} disabled={user.last_login} />}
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

ClinicAdmin.propTypes = {
  handleEdit: PropTypes.func,
  type: PropTypes.string,
  handleDelete: PropTypes.func,
  handleSwitchStatus: PropTypes.func
};

export default ClinicAdmin;
