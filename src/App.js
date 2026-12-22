import React from 'react';
import { Provider, useSelector } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { LocalizeProvider } from 'react-localize-redux';
import { ReactKeycloakProvider } from '@react-keycloak/web';
import Survey from 'components/Survey';

import RouteSwitch from 'routes';
import store from 'store';
import keycloak from 'utils/keycloak';

import 'scss/app.scss';
import SplashScreen from 'components/SplashScreen';
import ConfigurationProvider from './ConfigurationProvider';
import { DialogProvider } from 'components/V2/Dialog';
import ReactQueryProvider from 'ReactQueryProvider';
import { ToastProvider } from 'components/V2/Toast';
import ColorSchemeStyle from 'components/ColorSchemeStyle';

// The app's only theme stylesheet
const AppColorScheme = () => {
  const { colorScheme } = useSelector((state) => state.colorScheme);
  return <ColorSchemeStyle scheme={colorScheme} />;
};

const App = () => {
  // The store and the theme come first, so even Keycloak's splash screen has the saved colors from the first frame,
  // and the color scheme setting's preview of unsaved colors comes after this stylesheet
  return (
    <Provider store={store}>
      <AppColorScheme />
      <ReactKeycloakProvider
        authClient={keycloak}
        initOptions={{
          onLoad: process.env.REACT_APP_KEYCLOAK_OPTION_ON_LOAD,
          checkLoginIframe: process.env.REACT_APP_KEYCLOAK_OPTION_CHECK_LOGIN_IFRAME === 'true'
        }}
        LoadingComponent={<SplashScreen />}
      >
        <LocalizeProvider store={store}>
          <ToastProvider>
            <ReactQueryProvider>
              <ConfigurationProvider>
                <DialogProvider>
                  <BrowserRouter>
                    <RouteSwitch />
                    <Survey />
                  </BrowserRouter>
                </DialogProvider>
              </ConfigurationProvider>
            </ReactQueryProvider>
          </ToastProvider>
        </LocalizeProvider>
      </ReactKeycloakProvider>
    </Provider>
  );
};

export default App;
