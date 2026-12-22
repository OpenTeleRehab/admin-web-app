import { initialState } from './states';

export const colorScheme = (state = initialState, action) => {
  switch (action.type) {
    case 'GET_COLOR_SCHEME_SUCCESS': {
      return Object.assign({}, state, {
        // The API may answer with no scheme when none has been saved yet
        colorScheme: action.data || {}
      });
    }
    default:
      return state;
  }
};
