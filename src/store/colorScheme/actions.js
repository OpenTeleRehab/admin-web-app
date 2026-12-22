import { colorScheme } from 'services/colorScheme';
import { mutation } from './mutations';
import {
  showErrorNotification,
  showSuccessNotification
} from 'store/notification/actions';
import { showSpinner } from '../spinnerOverlay/actions';
import { cacheColorScheme } from 'utils/colorScheme';

// Resolves whether the scheme was loaded
export const getColorScheme = () => async dispatch => {
  dispatch(showSpinner(true));
  try {
    const data = await colorScheme.getColorScheme();
    if (data.success) {
      dispatch(mutation.getColorSchemeSuccess(data.data));
      cacheColorScheme(data.data);
      return true;
    }

    dispatch(showErrorNotification('toast_title.error_message', data.message));
    return false;
  } finally {
    dispatch(showSpinner(false));
  }
};

// Resolves true once the scheme is saved and the store holds it
export const createColorScheme = (payload) => async (dispatch) => {
  const data = await colorScheme.createColorScheme(payload);
  if (!data.success) {
    dispatch(showErrorNotification('toast_title.add_color_scheme', data.message));
    return false;
  }

  // When the reload fails its error toast stays up, and the caller keeps the edited colors rather than showing the
  // old ones from the store
  if (!await dispatch(getColorScheme())) {
    return false;
  }

  dispatch(showSuccessNotification('toast_title.add_color_scheme', data.message));
  return true;
};
