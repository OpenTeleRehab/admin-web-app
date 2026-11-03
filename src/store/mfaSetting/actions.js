import { mutation } from './mutations';

import {
  showErrorNotification,
  showSuccessNotification
} from 'store/notification/actions';

import {
  showSpinner
} from 'store/spinnerOverlay/actions';
import { MfaSetting } from 'services/mfaSetting';

// Actions
export const getPaginatedMfaSettings = (params) => async (dispatch) => {
  const res = await MfaSetting.getMfaSettings(params);
  if (res.success) {
    dispatch(mutation.getPaginatedMfaSettingsSuccess(res.data, res.total, params));
  } else if (res.message) {
    dispatch(showErrorNotification('toast_title.error_message', res.message));
  }
};

// Re-fetch the settings table page currently displayed, if any.
export const refreshPaginatedMfaSettings = () => (dispatch, getState) => {
  const { tableParams } = getState().mfaSetting;
  if (tableParams) {
    dispatch(getPaginatedMfaSettings(tableParams));
  }
};

export const createMfaSetting = (payload) => async (dispatch) => {
  dispatch(showSpinner(true));
  const res = await MfaSetting.createMfaSetting(payload);
  if (res.success) {
    dispatch(showSpinner(false));
    dispatch(refreshPaginatedMfaSettings());
    dispatch(showSuccessNotification('toast_title.edit_mfa_setting', res.message));
    return res.data;
  } else {
    dispatch(showSpinner(false));
    dispatch(showErrorNotification('toast_title.edit_mfa_setting', res.message));
    return false;
  }
};

export const updateMfaSetting = (id, payload) => async (dispatch) => {
  dispatch(showSpinner(true));
  const res = await MfaSetting.updateMfaSetting(id, payload);
  if (res.success) {
    dispatch(showSpinner(false));
    dispatch(refreshPaginatedMfaSettings());
    dispatch(showSuccessNotification('toast_title.edit_mfa_setting', res.message));
    return res.data;
  } else {
    dispatch(showSpinner(false));
    dispatch(showErrorNotification('toast_title.edit_mfa_setting', res.message));
    return false;
  }
};

export const getMfaEnforcementValidation = (role, regionId) => async (dispatch) => {
  const res = await MfaSetting.getMfaEnforcementValidation(role, regionId);
  if (res.success) {
    dispatch(mutation.getMfaEnforcementValidationSuccess(res.data));
    return res.data;
  } else {
    if (res.message) {
      dispatch(showErrorNotification('toast_title.error_message', res.message));
    }
  }
};

export const resetUserOTP = (id, payload) => async (dispatch) => {
  dispatch(showSpinner(true));
  const res = await MfaSetting.resetUserOTP(id, payload);
  if (res.success) {
    dispatch(showSpinner(false));
    dispatch(refreshPaginatedMfaSettings());
    dispatch(showSuccessNotification('toast_title.reset_user_otp', res.message));
    return res.data;
  } else {
    dispatch(showSpinner(false));
    dispatch(showErrorNotification('toast_title.reset_user_otp', res.message));
    return false;
  }
};
