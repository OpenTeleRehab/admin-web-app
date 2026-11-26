const getStaticPagesRequest = () => ({
  type: 'GET_STATIC_PAGES_REQUEST'
});

const getStaticPagesSuccess = (data, filters) => ({
  type: 'GET_STATIC_PAGES_SUCCESS',
  data,
  filters
});

const getPaginatedStaticPagesSuccess = (data, totalCount, params) => ({
  type: 'GET_PAGINATED_STATIC_PAGES_SUCCESS',
  data,
  totalCount,
  params
});

const getStaticPagesFail = () => ({
  type: 'GET_STATIC_PAGES_FAIL'
});

const getStaticPageRequest = () => ({
  type: 'GET_STATIC_PAGE_REQUEST'
});

const getStaticPageSuccess = (data) => ({
  type: 'GET_STATIC_PAGE_SUCCESS',
  data
});

const getStaticPageFail = () => ({
  type: 'GET_STATIC_PAGE_FAIL'
});

const createStaticPageRequest = () => ({
  type: 'CREATE_STATIC_PAGE_REQUEST'
});

const createStaticPageSuccess = () => ({
  type: 'CREATE_STATIC_PAGE_SUCCESS'
});

const createStaticPagesFail = () => ({
  type: 'CREATE_STATIC_PAGE_FAIL'
});

const updateStaticPageRequest = () => ({
  type: 'UPDATE_STATIC_PAGE_REQUEST'
});

const updateStaticPageSuccess = () => ({
  type: 'UPDATE_STATIC_PAGE_SUCCESS'
});

const updateStaticPagesFail = () => ({
  type: 'UPDATE_STATIC_PAGE_FAIL'
});

const getFaqPageRequest = () => ({
  type: 'GET_FAQ_PAGE_REQUEST'
});

const getFaqPageSuccess = (data) => ({
  type: 'GET_FAQ_PAGE_SUCCESS',
  data
});

const getFaqPageFail = () => ({
  type: 'GET_FAQ_PAGE_FAIL'
});

const setStaticPageType = (pageType) => ({
  type: 'SET_STATIC_PAGE_TYPE',
  pageType
});

export const mutation = {
  setStaticPageType,
  getStaticPagesRequest,
  getStaticPagesSuccess,
  getPaginatedStaticPagesSuccess,
  getStaticPagesFail,
  createStaticPageRequest,
  createStaticPageSuccess,
  createStaticPagesFail,
  getStaticPageRequest,
  getStaticPageSuccess,
  getStaticPageFail,
  updateStaticPageRequest,
  updateStaticPageSuccess,
  updateStaticPagesFail,
  getFaqPageFail,
  getFaqPageSuccess,
  getFaqPageRequest
};
