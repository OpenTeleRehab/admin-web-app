import { initialState } from './states';
import { JOB_STATUS } from 'variables/jobStatus';

const withProgressStatus = (mfaSettings) => mfaSettings.map((mfa) => ({
  ...mfa,
  progress_status: mfa.job_status?.status || JOB_STATUS.RUNNING
}));

const applyProgress = (mfaSettings, data) => mfaSettings.map((mfa) =>
  mfa.id === data.rowId
    ? { ...mfa, progress_status: data.status }
    : mfa
).filter((mfa) => !data.isDeleting || mfa.id !== data.rowId);

export const mfaSetting = (state = initialState, action) => {
  switch (action.type) {
    case 'SET_MFA_SETTINGS':
      return Object.assign({}, state, {
        ...state,
        paginatedMfaSettings: applyProgress(state.paginatedMfaSettings, action.data)
      });
    case 'GET_PAGINATED_MFA_SETTINGS_SUCCESS':
      return Object.assign({}, state, {
        paginatedMfaSettings: withProgressStatus(action.data),
        totalCount: action.totalCount,
        tableParams: action.params
      });
    case 'GET_MFA_ENFORCEMENT_VALIDATION_SUCCESS':
      return Object.assign({}, state, {
        mfaEnforcementValidation: action.data,
        loading: false
      });
    case 'GET_REGIONAL_ADMIN_MFA_VALIDATION_SUCCESS':
      return Object.assign({}, state, {
        mfaEnforcementValidation: action.data,
        loading: false
      });
    case 'CLEAR_MFA_ENFORCEMENT_VALIDATION':
      return Object.assign({}, state, {
        mfaEnforcementValidation: null,
        loading: false
      });
    default:
      return state;
  }
};
