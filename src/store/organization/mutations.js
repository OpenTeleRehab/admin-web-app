const getOrganizationsRequest = () => ({
  type: 'GET_ORGANIZATIONS_REQUEST'
});

const getOrganizationsSuccess = (data) => ({
  type: 'GET_ORGANIZATIONS_SUCCESS',
  data
});

const getPaginatedOrganizationsSuccess = (data, totalCount, params) => ({
  type: 'GET_PAGINATED_ORGANIZATIONS_SUCCESS',
  data,
  totalCount,
  params
});

const getOrganizationsFail = () => ({
  type: 'GET_ORGANIZATIONS_FAIL'
});

const getOrganizationRequest = () => ({
  type: 'GET_ORGANIZATION_REQUEST'
});

const getOrganizationSuccess = (data) => ({
  type: 'GET_ORGANIZATION_SUCCESS',
  data
});

const getOrganizationFail = () => ({
  type: 'GET_ORGANIZATION_FAIL'
});

const createOrganizationRequest = () => ({
  type: 'CREATE_ORGANIZATION_REQUEST'
});

const createOrganizationSuccess = (data) => ({
  type: 'CREATE_ORGANIZATION_SUCCESS',
  data
});

const createOrganizationFail = () => ({
  type: 'CREATE_ORGANIZATION_FAIL'
});

const updateOrganizationRequest = () => ({
  type: 'UPDATE_ORGANIZATION_REQUEST'
});

const updateOrganizationSuccess = (data) => ({
  type: 'UPDATE_ORGANIZATION_SUCCESS',
  data
});

const updateOrganizationFail = () => ({
  type: 'UPDATE_ORGANIZATION_FAIL'
});

const deleteOrganizationRequest = () => ({
  type: 'DELETE_ORGANIZATION_REQUEST'
});

const deleteOrganizationSuccess = (data) => ({
  type: 'DELETE_ORGANIZATION_SUCCESS',
  data
});

const deleteOrganizationFail = () => ({
  type: 'DELETE_ORGANIZATION_FAIL'
});

const getOrganizationTherapistAndTreatmentLimitRequest = () => ({
  type: 'GET_ORGANIZATION_THERAPIST_AND_TREATMENT_LIMIT_REQUEST'
});

const getOrganizationTherapistAndTreatmentLimitSuccess = (data) => ({
  type: 'GET_ORGANIZATION_THERAPIST_AND_TREATMENT_LIMIT_SUCCESS',
  data
});

const getOrganizationTherapistAndTreatmentLimitFail = () => ({
  type: 'GET_ORGANIZATION_THERAPIST_AND_TREATMENT_LIMIT_FAIL'
});

export const mutation = {
  getPaginatedOrganizationsSuccess,
  getOrganizationsFail,
  getOrganizationsRequest,
  getOrganizationsSuccess,
  getOrganizationRequest,
  getOrganizationSuccess,
  getOrganizationFail,
  getOrganizationTherapistAndTreatmentLimitRequest,
  getOrganizationTherapistAndTreatmentLimitSuccess,
  getOrganizationTherapistAndTreatmentLimitFail,
  createOrganizationRequest,
  createOrganizationSuccess,
  createOrganizationFail,
  updateOrganizationRequest,
  updateOrganizationSuccess,
  updateOrganizationFail,
  deleteOrganizationRequest,
  deleteOrganizationSuccess,
  deleteOrganizationFail
};
