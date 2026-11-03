import { initialState } from './states';

export const language = (state = initialState, action) => {
  switch (action.type) {
    case 'GET_LANGUAGES_SUCCESS': {
      return Object.assign({}, state, {
        languages: action.data
      });
    }
    case 'GET_PAGINATED_LANGUAGES_SUCCESS': {
      return Object.assign({}, state, {
        paginatedLanguages: action.data,
        totalCount: action.totalCount,
        tableParams: action.params
      });
    }
    default:
      return state;
  }
};
