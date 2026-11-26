import axios from '../utils/axios';
import { STATIC_PAGE_TYPES } from '../variables/staticPage';
import _ from 'lodash';

// FAQ and About us pages are managed through separate, role-restricted endpoints.
const STATIC_PAGE_ENDPOINTS = {
  [STATIC_PAGE_TYPES.FAQ]: '/faq-page',
  [STATIC_PAGE_TYPES.ABOUT_US]: '/about-us-page'
};

const MULTIPART_CONFIG = { headers: { 'Content-Type': 'multipart/form-data' } };

const getEndpoint = (type) => {
  const endpoint = STATIC_PAGE_ENDPOINTS[type];
  if (!endpoint) {
    throw new Error(`Unknown static page type: ${type}`);
  }
  return endpoint;
};

// Normalise failures (HTTP errors, network errors, unknown type) to the API's error shape.
const toErrorResult = (e) => (e.response && e.response.data) || { success: false, message: e.message };

const toFormData = (payload) => {
  const formData = new FormData();
  _.forIn(payload, (value, key) => {
    formData.append(key, value);
  });
  return formData;
};

const getStaticPage = async (id, language, type) => {
  try {
    const langParam = language ? `?lang=${encodeURIComponent(language)}` : '';
    const res = await axios.get(`${getEndpoint(type)}/${encodeURIComponent(id)}${langParam}`);
    return res.data;
  } catch (e) {
    return toErrorResult(e);
  }
};

const getStaticPages = async (payload = {}) => {
  try {
    const { url: type, ...params } = payload;
    const res = await axios.get(getEndpoint(type), { params });
    return res.data;
  } catch (e) {
    return toErrorResult(e);
  }
};

const createStaticPage = async (payload) => {
  try {
    const res = await axios.post(getEndpoint(payload.url), toFormData(payload), MULTIPART_CONFIG);
    return res.data;
  } catch (e) {
    return toErrorResult(e);
  }
};

const updateStaticPage = async (id, payload) => {
  try {
    const res = await axios.post(
      `${getEndpoint(payload.url)}/${encodeURIComponent(id)}?_method=PUT`,
      toFormData(payload),
      MULTIPART_CONFIG
    );
    return res.data;
  } catch (e) {
    return toErrorResult(e);
  }
};

const getFaqPage = async (payload) => {
  try {
    const res = await axios.get('/page/static-page-data', { params: payload });
    return res.data;
  } catch (e) {
    return toErrorResult(e);
  }
};

export const staticPage = {
  getStaticPages,
  createStaticPage,
  updateStaticPage,
  getStaticPage,
  getFaqPage
};
