import React from 'react';
import { Navigate } from 'react-router-dom';
import { useKeycloak } from '@react-keycloak/web';
import { useSelector } from 'react-redux';
import PropTypes from 'prop-types';

import * as ROUTES from 'variables/routes';
import { USER_GROUPS } from '../variables/user';

const PrivateRoute = ({ children, path, roles }) => {
  const { keycloak } = useKeycloak();
  const { profile } = useSelector(state => state.auth);

  if (keycloak.authenticated === false) {
    keycloak.login();
    return null;
  }

  if (roles) {
    const role = roles.find(role => {
      return keycloak.hasRealmRole(role);
    });

    if (!role) {
      if (path === ROUTES.DASHBOARD) {
        if (profile.type === USER_GROUPS.TRANSLATOR) {
          return <Navigate to={ROUTES.SERVICE_SETUP} replace />;
        }

        return <Navigate to="/not_found" replace />;
      }

      return <Navigate to={ROUTES.DASHBOARD} replace />;
    }
  }

  return children;
};

PrivateRoute.propTypes = {
  children: PropTypes.node,
  path: PropTypes.string,
  roles: PropTypes.array
};

export default PrivateRoute;
