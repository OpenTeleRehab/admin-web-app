import React from 'react';
import { Style } from 'react-style-tag';

const yiqContrast = (hex, fallback = '#ffffff') => {
  let value = (hex || '').replace('#', '');
  if (value.length === 3) {
    value = value.split('').map(c => c + c).join('');
  }
  if (!/^[0-9a-f]{6}$/i.test(value)) {
    return fallback;
  }

  const [r, g, b] = [0, 2, 4].map(i => parseInt(value.substr(i, 2), 16));
  const yiq = (r * 299 + g * 587 + b * 114) / 1000;
  return yiq >= 150 ? '#212529' : '#ffffff';
};

const ColorScheme = (color) => {
  return (
    <Style>
      {`
            .bg-primary {
              background-color: ${color.primary_color} !important;
            }
            .navbar-nav .nav-link.active {
              background-color: ${color.secondary_color} !important;
              &:hover {
                color: #ffffff !important;
              }
            }
            .navbar-dark .navbar-nav .nav-link:hover {
              color: ${color.secondary_color};
            }
            .btn-primary {
              background-color: ${color.primary_color} !important;
              border-color: ${color.primary_color} !important;
              &:hover {
                background-color: ${color.secondary_color} !important;
                border-color: ${color.secondary_color} !important;
              }
              &:focus {
                box-shadow: 0 0 0 0.2rem ${color.primary_color};
              }
            }
            .nav-link {
              color: ${color.primary_color};
              &:hover {
                color: ${color.secondary_color};
              }
            }
            .btn-link {
              color: ${color.primary_color};
              &:hover {
                color: ${color.secondary_color};
              }
              &:active {
                color: ${color.secondary_color} !important;
              }
              &:focus {
                box-shadow: 0 0 0 0.2rem ${color.primary_color};
              }
            }
            a {
              color: ${color.primary_color};
              &:hover {
                color: ${color.secondary_color};
              }
            }
            .dropdown-item.active, .dropdown-item:active {
              background-color: ${color.primary_color};
            }
            .page-item.active .page-link {
              background-color: ${color.primary_color};
              border-color: ${color.primary_color};
            }
            .page-item.disabled .page-link {
              background-color: #fff;
              border-color: #dee2e6;
            }
            .table .hover-primary:hover {
              background-color: ${color.secondary_color};
            }
            .exercise-pagination .active-paginate {
              background-color: ${color.primary_color};
              border-top-color: ${color.primary_color};
            }
            .text-primary {
              color: ${color.primary_color} !important;
            }
            .btn-outline-primary {
              border-color: ${color.primary_color};
              color: ${color.primary_color};
              &:hover {
                background-color: ${color.primary_color} !important;
                border-color: ${color.primary_color} !important;
                color: ${yiqContrast(color.primary_color)} !important;
              }
              &:focus {
                box-shadow: 0 0 0 0.2rem ${color.primary_color};
              }
            }
            .page-link {
              color: ${color.primary_color};
              &:hover {
                color: ${color.secondary_color};
              }
            }
            .dashboard-top-card .card-number {
              color: ${color.primary_color};
            } 
            .questionnaire-title .title {
              color: ${color.primary_color};
            }
      `}
    </Style>
  );
};

export default ColorScheme;
