import { USER_ROLES } from './user';

// Each static page type is managed through its own role-restricted API endpoint.
export const STATIC_PAGE_TYPES = {
  FAQ: 'faq',
  ABOUT_US: 'about-us'
};

export const STATIC_PAGE_TYPE_LABELS = {
  [STATIC_PAGE_TYPES.FAQ]: { key: 'static_page.type.faq', fallback: 'FAQ' },
  [STATIC_PAGE_TYPES.ABOUT_US]: { key: 'static_page.type.about_us', fallback: 'About us' }
};

const MANAGE_ROLES = {
  [STATIC_PAGE_TYPES.FAQ]: USER_ROLES.MANAGE_FAQ_STATIC_PAGE,
  [STATIC_PAGE_TYPES.ABOUT_US]: USER_ROLES.MANAGE_ABOUT_US_STATIC_PAGE
};

// Types the user can list and edit (managers of the type, or translators).
export const getViewableStaticPageTypes = (hasAnyRole) =>
  Object.values(STATIC_PAGE_TYPES).filter(type =>
    hasAnyRole([MANAGE_ROLES[type], USER_ROLES.TRANSLATE_STATIC_PAGE])
  );

// Types the user can create (managers of the type only).
export const getManageableStaticPageTypes = (hasAnyRole) =>
  Object.values(STATIC_PAGE_TYPES).filter(type => hasAnyRole([MANAGE_ROLES[type]]));
