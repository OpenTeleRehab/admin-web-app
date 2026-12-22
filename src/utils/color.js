const HEX_COLOR = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

const DARK_TEXT = '#212529';
const LIGHT_TEXT = '#ffffff';

export const isHexColor = (value) => typeof value === 'string' && HEX_COLOR.test(value);

const toRgb = (hex) => {
  let value = hex.slice(1);
  if (value.length === 3) {
    value = value.split('').map(c => c + c).join('');
  }
  return [0, 2, 4].map(i => parseInt(value.slice(i, i + 2), 16));
};

// Readable text color on the given background, by its YIQ brightness
export const contrastTextColor = (hex, fallback = LIGHT_TEXT) => {
  if (!isHexColor(hex)) {
    return fallback;
  }

  const [r, g, b] = toRgb(hex);
  const yiq = (r * 299 + g * 587 + b * 114) / 1000;
  return yiq >= 150 ? DARK_TEXT : LIGHT_TEXT;
};

export const hexToRgba = (hex, alpha) => {
  if (!isHexColor(hex)) {
    return null;
  }

  const [r, g, b] = toRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

// "r, g, b", the form of Bootstrap's `--bs-*-rgb` variables
export const hexToRgbChannels = (hex) => (isHexColor(hex) ? toRgb(hex).join(', ') : null);

const mixColor = (hex, target, weight) => {
  if (!isHexColor(hex)) {
    return null;
  }

  return `#${toRgb(hex)
    .map(channel => Math.round(channel + (target - channel) * weight).toString(16).padStart(2, '0'))
    .join('')}`;
};

// Mixes the color with black by the given weight, from 0 to 1, like Bootstrap's `shade-color()`
export const shadeColor = (hex, weight) => mixColor(hex, 0, weight);

// Mixes the color with white by the given weight, from 0 to 1, like Bootstrap's `tint-color()`
export const tintColor = (hex, weight) => mixColor(hex, 255, weight);
