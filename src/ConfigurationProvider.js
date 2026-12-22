import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useDispatch, useSelector } from 'react-redux';
import { getTranslations } from 'store/translation/actions';
import { getCountries } from 'store/country/actions';
import { getProfessions } from 'store/profession/actions';
import { getLanguages } from 'store/language/actions';
import { getDefaultLimitedPatients } from 'store/setting/actions';
import { getProfile } from 'store/auth/actions';
import { getOrganizations, getOrganizationTherapistAndTreatmentLimit } from './store/organization/actions';
import SplashScreen from './components/SplashScreen';
import { getColorScheme } from './store/colorScheme/actions';
import { useRole } from 'hooks/useRole';
import { USER_GROUPS, USER_ROLES } from 'variables/user';
import { getDownloadTrackers, removeDownloadPending } from 'store/downloadTracker/actions';
import { downloadFile } from 'utils/file';
import { ExportStatus } from 'variables/exportStatus';
import { useQueryClient } from '@tanstack/react-query';
import { END_POINTS } from 'variables/endPoint';
import {
  PATIENT_REFERRAL_EVENT,
  listenToPushNotifications,
  registerPushNotifications
} from 'utils/pushNotifications';

const ConfigurationProvider = ({ children }) => {
  const dispatch = useDispatch();
  const { hasAnyRole } = useRole();
  const { downloadPendings, downloadTrackers } = useSelector((state) => state.downloadTracker);
  const profile = useSelector((state) => state.auth.profile);
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(true);
  // Pages wait for the color scheme too, so they never show the default colors first
  const [colorSchemeLoaded, setColorSchemeLoaded] = useState(false);

  useEffect(() => {
    if (loading) {
      dispatch(getProfile()).then(res => {
        if (res.data) {
          dispatch(getTranslations(res.data.language_id)).then(res => {
            if (res) {
              setLoading(false);
            }
          });
        } else {
          setLoading(false);
        }
      });

      dispatch(getCountries());

      if (hasAnyRole([USER_ROLES.MANAGE_PROFESSION, USER_ROLES.VIEW_PROFESSION])) {
        dispatch(getProfessions());
      }

      dispatch(getLanguages());

      if (hasAnyRole([USER_ROLES.VIEW_DEFAULT_LIMITED_PATIENT])) {
        dispatch(getDefaultLimitedPatients());
      }

      if (hasAnyRole([USER_ROLES.MANAGE_ORGANIZATION, USER_ROLES.VIEW_MANAGE_ORGANIZATION])) {
        dispatch(getOrganizationTherapistAndTreatmentLimit(process.env.REACT_APP_NAME));
        dispatch(getOrganizations());
      }
      dispatch(getColorScheme()).finally(() => setColorSchemeLoaded(true));
    }
  }, [loading, dispatch]);

  // Only the admins the referral pushes go to (as the referral emails: clinic admins with notifications on) register
  // their browser, and are asked for the permission
  const getsPushes = profile?.type === USER_GROUPS.CLINIC_ADMIN && !!profile?.notifiable;

  useEffect(() => {
    if (!profile?.id || !getsPushes) {
      return;
    }

    registerPushNotifications();

    // The browser shows the notification (`public/firebase-messaging-sw.js`); the open tabs reload the referral list
    // and its count
    return listenToPushNotifications(data => {
      if (data.event_type === PATIENT_REFERRAL_EVENT) {
        queryClient.invalidateQueries({ queryKey: [END_POINTS.PATIENT_REFERRAL] });
        queryClient.invalidateQueries({ queryKey: [`${END_POINTS.PATIENT_REFERRAL}/count`] });
      }
    });
  }, [profile?.id, getsPushes, queryClient]);

  useEffect(() => {
    if (!hasAnyRole([USER_ROLES.MANAGE_DOWNLOAD_TRACKER])) return;

    dispatch(getDownloadTrackers());

    const interval = setInterval(() => {
      dispatch(getDownloadTrackers());
    }, 5000);

    return () => clearInterval(interval);
  }, [dispatch]);

  useEffect(() => {
    if (downloadTrackers && downloadTrackers.length && downloadPendings.length) {
      const downloadables = downloadTrackers.filter(
        downloadTracker =>
          downloadTracker.status === ExportStatus.SUCCESS &&
          downloadPendings.includes(downloadTracker.job_id)
      );
      downloadables.forEach(downloadable => {
        downloadFile(downloadable.file_path, downloadable.type);
        dispatch(removeDownloadPending(downloadable.job_id));
      });
    }
  }, [downloadTrackers, downloadPendings, dispatch]);

  return loading || !colorSchemeLoaded ? <SplashScreen /> : children;
};

ConfigurationProvider.propTypes = {
  children: PropTypes.node
};

export default ConfigurationProvider;
