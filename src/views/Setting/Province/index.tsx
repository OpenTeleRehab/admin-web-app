import { EditAction, DeleteAction } from 'components/V2/ActionIcons';
import useDialog from 'components/V2/Dialog';
import { useTranslate } from 'hooks/useTranslate';
import EditProvince from './_Partials/createOrEdit';
import { useList } from 'hooks/useList';
import { useDelete } from 'hooks/useDelete';
import { useSelector } from 'react-redux';
import { useAppDispatch } from 'hooks/useAppDispatch';
import useToast from 'components/V2/Toast';
import { showSpinner } from 'store/spinnerOverlay/actions';
import { useAlertDialog } from 'components/V2/AlertDialog';
import { useInvalidate } from 'hooks/useInvalidate';
import { END_POINTS } from 'variables/endPoint';
import { IProvinceResource } from 'interfaces/IProvince';
import { useEffect, useMemo, useState } from 'react';
import BasicTable from 'components/Table/basic';
import DeleteProvinceConfirmation from './_Partials/deleteConfirmation';
import customColorScheme from 'utils/customColorScheme';
import { getClinics } from 'store/clinic/actions';
import _ from 'lodash';

const Province = () => {
  const dispatch = useAppDispatch();
  const t = useTranslate();
  const { colorScheme } = useSelector((state: any) => state.colorScheme);
  const { showToast } = useToast();
  const { openDialog, closeDialog } = useDialog();
  const { showAlert } = useAlertDialog();
  const [pageSize, setPageSize] = useState(60);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [searchValue, setSearchValue] = useState('');
  const { data: provinces } = useList<IProvinceResource>(END_POINTS.PROVINCE, { page: currentPage + 1, page_size: pageSize, search_value: searchValue });
  const { mutate: deleteProvince } = useDelete(END_POINTS.PROVINCE);
  const invalidate = useInvalidate();

  useEffect(() => {
    if (provinces) {
      setTotalCount(provinces.total);
    }
  }, [provinces, pageSize, currentPage, searchValue]);

  const columns = useMemo(() => [
    { name: 'identity', title: t('common.id') },
    { name: 'name', title: t('common.name') },
    { name: 'region_id', title: t('common.region') },
    { name: 'therapist_limit', title: t('common.therapist_limit') },
    { name: 'phc_worker_limit', title: t('common.phc_worker_limit') },
    { name: 'action', title: t('common.action') }
  ], [t]);

  const handleEdit = (provinceId: number) => {
    openDialog({
      title: t('province.edit'),
      content: <EditProvince provinceId={provinceId} />,
      props: { size: 'lg' }
    });
  };

  const handleDelete = async (provinceId: number) => {
    if (provinceId) {
      dispatch(showSpinner(true));
      deleteProvince(
        provinceId,
        {
          onSuccess: async (res) => {
            dispatch(showSpinner(false));
            invalidate(END_POINTS.REGION_LIMITATION);
            invalidate(END_POINTS.PHC_SERVICES);
            invalidate(END_POINTS.ADMIN);
            invalidate(END_POINTS.PHC_WORKERS);
            invalidate(END_POINTS.CLINIC);
            invalidate(END_POINTS.CLINIC_BY_PROVINCE);
            dispatch(getClinics());
            closeDialog();
            closeDialog();
            showToast({
              title: t('province.toast_title.delete'),
              message: t(res?.message),
              color: 'success'
            });
          },
          onError: () => {
            dispatch(showSpinner(false));
          }
        }
      );
    }
  };

  const showConfirmDelete = (provinceId: number) => {
    showAlert({
      title: t('province.delete_confirmation.title'),
      message: t('province.delete_confirmation.message'),
      closeOnConfirm: false,
      onConfirm: () => {
        openDialog({
          title: t('province.delete_confirmation.title'),
          content: (
            <DeleteProvinceConfirmation
              provinceId={provinceId}
              onConfirm={() => handleDelete(provinceId)}
            />
          ),
          props: { size: 'lg' }
        });
      }
    });
  };

  const rows = useMemo(() =>
    (provinces?.data || []).map((province) => {
      const action = (
        <div className="d-flex justify-content-center gap-1">
          <EditAction onClick={() => handleEdit(province.id)} />
          <DeleteAction onClick={() => showConfirmDelete(province.id)} />
        </div>
      );

      return {
        identity: province.identity,
        name: province.name,
        region_id: province.region_name,
        therapist_limit: province.therapist_limit,
        phc_worker_limit: province.phc_worker_limit,
        action
      };
    }),
    [provinces, handleEdit, showConfirmDelete]
  );

  return (
    <>
      <BasicTable
        showSearch={true}
        showPagination={true}
        pageSize={pageSize}
        setPageSize={setPageSize}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        totalCount={totalCount}
        setSearchValue={setSearchValue}
        columns={columns}
        rows={rows}
      />
      { !_.isEmpty(colorScheme) && customColorScheme(colorScheme) }
    </>
  );
};

export default Province;
