import React, { useMemo } from 'react';
import PropTypes from 'prop-types';
import { Style } from 'react-style-tag';
import _ from 'lodash';
import { contrastTextColor, hexToRgbChannels, shadeColor, tintColor } from '../../utils/color';
import { sanitizeColorScheme } from '../../utils/colorScheme';

// Bootstrap 5 reads its colors from CSS variables: the theme sets those, so each component keeps its own states
// (hover, pressed, disabled, focus). Bootstrap compiles the primary color into the variables of most components rather
// than referring to `--bs-primary`, so those get theirs set one by one; custom.scss makes the ones without variables
// (form controls, focus rings, progress bars) refer to it. The `--app-*` variables are the app's own, with their
// defaults in _theme.scss. Only app SCSS that compiles its colors into plain properties is themed with selectors.
export const buildColorSchemeCss = (scheme) => {
  const { primary_color: primary, secondary_color: secondary } = sanitizeColorScheme(scheme);
  const primaryRgb = hexToRgbChannels(primary);
  const secondaryRgb = hexToRgbChannels(secondary);
  const onPrimary = contrastTextColor(primary);
  const onSecondary = contrastTextColor(secondary);
  // Pressed is a shade darker than the hover color, as in Bootstrap
  const pressed = shadeColor(secondary, 0.2);
  const onPressed = contrastTextColor(pressed);
  // The app's info color (#99C9E9) is its default primary (#0077C8) tinted 60%: the filter cards of the library pages
  // and the info status badges. Always light, so the dark body text on it stays readable.
  const info = tintColor(primary, 0.6);

  return `
    :root {
      --bs-primary: ${primary};
      --bs-primary-rgb: ${primaryRgb};
      --bs-secondary: ${secondary};
      --bs-secondary-rgb: ${secondaryRgb};
      --bs-link-color: ${primary};
      --bs-link-color-rgb: ${primaryRgb};
      --bs-link-hover-color: ${secondary};
      --bs-link-hover-color-rgb: ${secondaryRgb};
      --bs-info: ${info};
      --bs-info-rgb: ${hexToRgbChannels(info)};
      --app-on-primary: ${onPrimary};
      --app-on-secondary: ${onSecondary};
      --app-primary-surface: ${tintColor(primary, 0.94)};
      --app-primary-soft: ${tintColor(primary, 0.9)};
      --app-primary-hover: ${tintColor(primary, 0.85)};
      --app-primary-active: ${tintColor(primary, 0.7)};
      --app-primary-focus: ${tintColor(primary, 0.5)};
    }
    .btn-primary {
      --bs-btn-color: ${onPrimary};
      --bs-btn-bg: ${primary};
      --bs-btn-border-color: ${primary};
      --bs-btn-hover-color: ${onSecondary};
      --bs-btn-hover-bg: ${secondary};
      --bs-btn-hover-border-color: ${secondary};
      --bs-btn-focus-shadow-rgb: ${primaryRgb};
      --bs-btn-active-color: ${onPressed};
      --bs-btn-active-bg: ${pressed};
      --bs-btn-active-border-color: ${pressed};
      --bs-btn-disabled-color: ${onPrimary};
      --bs-btn-disabled-bg: ${primary};
      --bs-btn-disabled-border-color: ${primary};
    }
    .btn-outline-primary {
      --bs-btn-color: ${primary};
      --bs-btn-border-color: ${primary};
      --bs-btn-hover-color: ${onPrimary};
      --bs-btn-hover-bg: ${primary};
      --bs-btn-hover-border-color: ${primary};
      --bs-btn-focus-shadow-rgb: ${primaryRgb};
      --bs-btn-active-color: ${onPrimary};
      --bs-btn-active-bg: ${primary};
      --bs-btn-active-border-color: ${primary};
      --bs-btn-disabled-color: ${primary};
      --bs-btn-disabled-border-color: ${primary};
    }
    .btn-outline-secondary {
      --bs-btn-color: ${secondary};
      --bs-btn-border-color: ${secondary};
      --bs-btn-hover-color: ${onSecondary};
      --bs-btn-hover-bg: ${secondary};
      --bs-btn-hover-border-color: ${secondary};
      --bs-btn-focus-shadow-rgb: ${secondaryRgb};
      --bs-btn-active-color: ${onSecondary};
      --bs-btn-active-bg: ${secondary};
      --bs-btn-active-border-color: ${secondary};
      --bs-btn-disabled-color: ${secondary};
      --bs-btn-disabled-border-color: ${secondary};
    }
    .btn-link {
      --bs-btn-focus-shadow-rgb: ${primaryRgb};
    }
    .pagination {
      --bs-pagination-focus-box-shadow: 0 0 0 0.25rem rgba(${primaryRgb}, 0.25);
      --bs-pagination-active-color: ${onPrimary};
      --bs-pagination-active-bg: ${primary};
      --bs-pagination-active-border-color: ${primary};
      --bs-pagination-disabled-bg: #fff;
      --bs-pagination-disabled-border-color: #dee2e6;
    }
    /* The table's column chooser lists its items in a .popover-inner, which gets the dropdown variables in _dx_table.scss */
    .dropdown-menu,
    .popover-inner {
      --bs-dropdown-link-active-color: ${onPrimary};
      --bs-dropdown-link-active-bg: ${primary};
    }
    .nav-pills:not(.navbar-nav) {
      --bs-nav-pills-link-active-color: ${onPrimary};
      --bs-nav-pills-link-active-bg: ${primary};
      .nav-link:hover {
        background-color: ${secondary};
        color: ${onSecondary};
      }
    }
    /* Text on the primary background (Bootstrap's .bg-primary sets no text color) */
    .bg-primary {
      color: ${onPrimary} !important;
    }

    /* The app's SCSS (_navbar.scss, _table.scss, _pagination.scss, ...) */
    .main-nav .portal-name,
    .main-nav .navbar-nav .nav-link,
    .main-nav .btn-link {
      color: ${onPrimary};
    }
    .main-nav .navbar-nav .nav-link:hover,
    .main-nav .btn-link:hover {
      color: ${secondary};
    }
    .main-nav .navbar-nav .nav-link.active {
      background-color: ${secondary};
      color: ${onSecondary};
      &:hover {
        color: ${onSecondary};
      }
    }
    .table .hover-primary:hover {
      background-color: ${secondary};
      color: ${onSecondary};
    }
    .exercise-pagination .active-paginate {
      background-color: ${primary};
      border-top-color: ${primary};
      color: ${onPrimary};
    }
    .dashboard-top-card .card-number {
      color: ${primary};
    }
    .questionnaire-title .title {
      color: ${primary};
    }
  `;
};

const ColorSchemeStyle = ({ scheme }) => {
  const css = useMemo(() => (_.isEmpty(scheme) ? '' : buildColorSchemeCss(scheme)), [scheme]);

  // Always rendered, even empty, so the stylesheet keeps the place in <head> where it first mounted: a preview mounted
  // later then always comes after it and wins. Without a source map react-style-tag uses a <style> in every
  // environment, instead of a new blob <link> on each change outside production.
  return <Style hasSourceMap={false}>{css}</Style>;
};

ColorSchemeStyle.propTypes = {
  scheme: PropTypes.shape({
    primary_color: PropTypes.string,
    secondary_color: PropTypes.string
  })
};

export default ColorSchemeStyle;
