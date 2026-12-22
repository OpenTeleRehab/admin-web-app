import _ from 'lodash';
import { isHexColor } from 'utils/color';
import { DEFAULT_COLOR_SCHEME } from 'variables/colorScheme';

const CACHE_KEY = 'color_scheme';

// Keeps only hex colors, so a stored value can never inject CSS into the page
export const sanitizeColorScheme = (scheme) => ({
  primary_color: isHexColor(scheme?.primary_color) ? scheme.primary_color : DEFAULT_COLOR_SCHEME.primary_color,
  secondary_color: isHexColor(scheme?.secondary_color) ? scheme.secondary_color : DEFAULT_COLOR_SCHEME.secondary_color
});

// The scheme last loaded in this browser, so the next visit is themed before the API answers. It is sanitized again
// where it is used, like the API's.
export const getCachedColorScheme = () => {
  try {
    const scheme = JSON.parse(localStorage.getItem(CACHE_KEY));
    return _.isPlainObject(scheme) ? scheme : {};
  } catch (e) {
    return {};
  }
};

export const cacheColorScheme = (scheme) => {
  try {
    if (_.isEmpty(scheme)) {
      localStorage.removeItem(CACHE_KEY);
    } else {
      localStorage.setItem(CACHE_KEY, JSON.stringify(scheme));
    }
  } catch (e) {
    // Storage can be full or blocked: the next visit then waits for the API, as without the cache
  }
};
