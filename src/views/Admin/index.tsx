import { useEffect, useState } from 'react';
import { Button, Tabs, Tab } from 'react-bootstrap';
import { BsPlus } from 'react-icons/bs';
import { useKeycloak } from '@react-keycloak/web';
import { useAppDispatch } from 'hooks/useAppDispatch';
import { useTranslate } from 'hooks/useTranslate';
import { IAdminUser } from 'interfaces/IUser';
import { deleteUser, updateUserStatus } from 'store/user/actions';

import OrganizationAdmin from './TabContents/organizationAdmin';
import CountryAdmin from './TabContents/countryAdmin';
import ClinicAdmin from './TabContents/clinicAdmin';
import RegionalAdmin from './TabContents/regionalAdmin';

import CreateAdmin from './create';
import { USER_GROUPS, USER_ROLES } from 'variables/user';
import Dialog from 'components/Dialog';
import PhcServiceAdmin from './TabContents/phcServiceAdmin';
import CreatePhcServiceAdmin from './_Partials/PhcServiceAdminForm';
import CreateOrEditRegionalAdmin from './_Partials/RegionalAdminForm';
import useDialog from 'components/V2/Dialog';

const Admin = () => {
  const t = useTranslate();
  const { keycloak } = useKeycloak();
  const [type, setType] = useState<string>();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showSwitchStatusDialog, setShowSwitchStatusDialog] = useState(false);
  const [id, setId] = useState<number | null>(null);
  const [formFields, setFormFields] = useState<{ enabled: number; type?: string }>({
    enabled: 0,
    type: undefined
  });
  const { openDialog } = useDialog();
  const dispatch = useAppDispatch();

  useEffect(() => {
    removeTabIndexAttr();
  });

  useEffect(() => {
    if (keycloak.hasRealmRole(USER_ROLES.MANAGE_ORGANIZATION_ADMIN)) {
      setType(USER_GROUPS.ORGANIZATION_ADMIN);
    } else if (keycloak.hasRealmRole(USER_ROLES.MANAGE_COUNTRY_ADMIN)) {
      setType(USER_GROUPS.COUNTRY_ADMIN);
    } else if (keycloak.hasRealmRole(USER_ROLES.MANAGE_REGIONAL_ADMIN)) {
      setType(USER_GROUPS.REGIONAL_ADMIN);
    } else if (keycloak.hasRealmRole(USER_ROLES.MANAGE_CLINIC_ADMIN)) {
      setType(USER_GROUPS.CLINIC_ADMIN);
    }
  }, [keycloak]);

  const removeTabIndexAttr = () => {
    setTimeout(() => {
      if (keycloak.hasRealmRole(USER_ROLES.MANAGE_ORGANIZATION_ADMIN)) {
        document.getElementById('amg-tab-tab-' + USER_ROLES.ORGANIZATION_ADMIN)?.removeAttribute('tabindex');
      }
      if (keycloak.hasRealmRole(USER_ROLES.MANAGE_COUNTRY_ADMIN)) {
        document.getElementById('amg-tab-tab-' + USER_ROLES.COUNTRY_ADMIN)?.removeAttribute('tabindex');
      }
      if (keycloak.hasRealmRole(USER_ROLES.MANAGE_CLINIC_ADMIN)) {
        document.getElementById('amg-tab-tab-' + USER_ROLES.CLINIC_ADMIN)?.removeAttribute('tabindex');
      }
    }, 100);
  };

  const handleEdit = (admin: IAdminUser) => {
    openDialog({
      title: t('admin.edit'),
      content: <CreateAdmin admin={admin} setType={setType} />
    });
  };

  const handleShow = () => {
    if (type !== USER_GROUPS.PHC_SERVICE_ADMIN && type !== USER_GROUPS.REGIONAL_ADMIN) {
      openDialog({
        title: t('admin.new'),
        content: <CreateAdmin type={type} setType={setType} />
      });
    } else if (type === USER_GROUPS.REGIONAL_ADMIN) {
      openDialog({
        title: t('regional_admin.new'),
        content: <CreateOrEditRegionalAdmin />
      });
    } else {
      openDialog({
        title: t('phc_service_admin.new'),
        content: <CreatePhcServiceAdmin />
      });
    }
  };

  const handleDelete = (id: number) => {
    setId(id);
    setShowDeleteDialog(true);
  };

  const handleDeleteDialogClose = () => {
    setId(null);
    setShowDeleteDialog(false);
  };

  const handleDeleteDialogConfirm = () => {
    dispatch(deleteUser(id, type)).then(result => {
      if (result) {
        handleDeleteDialogClose();
      }
    });
  };

  const handleSwitchStatus = (id: number, enabled: number) => {
    setId(id);
    setFormFields({ enabled, type });
    setShowSwitchStatusDialog(true);
  };

  const handleSwitchStatusDialogClose = () => {
    setId(null);
    setShowSwitchStatusDialog(false);
  };

  const handleSwitchStatusDialogConfirm = () => {
    dispatch(updateUserStatus(id, formFields)).then(result => {
      if (result) {
        handleSwitchStatusDialogClose();
      }
    });
  };

  const handleSelectTab = (key: string | null) => {
    setType(key ?? undefined);
    removeTabIndexAttr();
  };

  return (
    <>
      <div className="d-flex justify-content-between flex-wrap flex-md-nowrap align-items-center">
        <h1>{t('admin.management')}</h1>
        <div className="btn-toolbar mb-2 mb-md-0">
          <Button variant="primary" onClick={handleShow}>
            <BsPlus size={20} className="me-1" />
            {t('admin.new')}
          </Button>
        </div>
      </div>

      <Tabs id="amg-tab" activeKey={type} onSelect={(key) => handleSelectTab(key)} transition={false} mountOnEnter unmountOnExit>
        { keycloak.hasRealmRole(USER_ROLES.MANAGE_ORGANIZATION_ADMIN) && (
          <Tab eventKey={USER_GROUPS.ORGANIZATION_ADMIN} title={t('organization_admin')}>
            <OrganizationAdmin type={type} handleSwitchStatus={handleSwitchStatus} handleEdit={handleEdit} handleDelete={handleDelete} />
          </Tab>
        )}
        { keycloak.hasRealmRole(USER_ROLES.MANAGE_COUNTRY_ADMIN) && (
          <Tab eventKey={USER_GROUPS.COUNTRY_ADMIN} title={t('country_admin')}>
            <CountryAdmin type={type} handleSwitchStatus={handleSwitchStatus} handleEdit={handleEdit} handleDelete={handleDelete} />
          </Tab>
        )}
        { keycloak.hasRealmRole(USER_ROLES.MANAGE_CLINIC_ADMIN) && (
          <Tab eventKey={USER_GROUPS.CLINIC_ADMIN} title={t('clinic_admin')}>
            <ClinicAdmin type={type} handleSwitchStatus={handleSwitchStatus} handleEdit={handleEdit} handleDelete={handleDelete} />
          </Tab>
        )}
        { keycloak.hasRealmRole(USER_ROLES.MANAGE_PHC_SERVICE_ADMIN) && (
          <Tab eventKey={USER_GROUPS.PHC_SERVICE_ADMIN} title={t('common.phc_service_admin')} onSelect={() => setType(USER_GROUPS.PHC_SERVICE_ADMIN)}>
            <PhcServiceAdmin />
          </Tab>
        )}
        { keycloak.hasRealmRole(USER_ROLES.MANAGE_REGIONAL_ADMIN) && (
          <Tab eventKey={USER_GROUPS.REGIONAL_ADMIN} title={t('common.regional_admin')} onSelect={() => setType(USER_GROUPS.REGIONAL_ADMIN)}>
            <RegionalAdmin />
          </Tab>
        )}
      </Tabs>

      <Dialog
        show={showDeleteDialog}
        title={t('user.delete_confirmation_title')}
        cancelLabel={t('common.no')}
        onCancel={handleDeleteDialogClose}
        confirmLabel={t('common.yes')}
        onConfirm={handleDeleteDialogConfirm}
      >
        <p>{t('common.delete_confirmation_message')}</p>
      </Dialog>
      <Dialog
        show={showSwitchStatusDialog}
        title={t('user.switchStatus_confirmation_title')}
        cancelLabel={t('common.no')}
        onCancel={handleSwitchStatusDialogClose}
        confirmLabel={t('common.yes')}
        onConfirm={handleSwitchStatusDialogConfirm}
      >
        <p>{t('common.switchStatus_confirmation_message')}</p>
      </Dialog>
    </>
  );
};

export default Admin;
