import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { withLocalize } from 'react-localize-redux';
import { useDispatch, useSelector } from 'react-redux';
import _ from 'lodash';
import { Nav } from 'react-bootstrap';

import { getPaginatedStaticPages, setStaticPageType } from 'store/staticPage/actions';
import { EditAction } from 'components/ActionIcons';
import { USER_GROUPS, USER_ROLES } from '../../../variables/user';
import BasicTable from 'components/Table/basic';
import customColorScheme from '../../../utils/customColorScheme';
import keycloak from '../../../utils/keycloak';
import { useRole } from 'hooks/useRole';
import { getViewableStaticPageTypes, STATIC_PAGE_TYPE_LABELS } from 'variables/staticPage';

const StaticPage = ({ translate, handleRowEdit }) => {
  const dispatch = useDispatch();
  const { hasAnyRole } = useRole();
  const { paginatedStaticPages: staticPages, totalCount, pageType } = useSelector(state => state.staticPage);
  const { colorScheme } = useSelector(state => state.colorScheme);
  const [pages, setPages] = useState(staticPages);
  const [pageSize, setPageSize] = useState(60);
  const [currentPage, setCurrentPage] = useState(0);
  const columns = [
    { name: 'title', title: translate('static_page.title') },
    { name: 'platform', title: translate('setting.translations.platform') },
    { name: 'action', title: translate('common.action') }
  ];

  const viewableTypes = getViewableStaticPageTypes(hasAnyRole);
  const activeType = viewableTypes.includes(pageType) ? pageType : viewableTypes[0];

  // Keep the selected type in the store so the create/edit dialog uses the same endpoint.
  useEffect(() => {
    if (activeType && activeType !== pageType) {
      dispatch(setStaticPageType(activeType));
    }
  }, [activeType, pageType, dispatch]);

  useEffect(() => {
    if (!activeType) {
      return;
    }
    dispatch(getPaginatedStaticPages({
      url: activeType,
      page: currentPage + 1,
      page_size: pageSize
    }));
  }, [activeType, currentPage, pageSize, dispatch]);

  const handleTypeChange = (type) => {
    if (type && type !== activeType) {
      setCurrentPage(0);
      dispatch(setStaticPageType(type));
    }
  };

  useEffect(() => {
    setPages(staticPages);
  }, [staticPages]);

  return (
    <>
      {viewableTypes.length > 1 && (
        <Nav variant="tabs" className="mb-3" activeKey={activeType} onSelect={handleTypeChange}>
          {viewableTypes.map(type => (
            <Nav.Item key={type}>
              <Nav.Link eventKey={type}>
                {translate(STATIC_PAGE_TYPE_LABELS[type].key, null, {
                  onMissingTranslation: () => STATIC_PAGE_TYPE_LABELS[type].fallback
                })}
              </Nav.Link>
            </Nav.Item>
          ))}
        </Nav>
      )}
      <>
        <BasicTable
          showPagination={true}
          pageSize={pageSize}
          setPageSize={setPageSize}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          totalCount={totalCount}
          rows={pages.map(staticPage => {
            const action = (
              <>
                {(keycloak.hasRealmRole(USER_ROLES.MANAGE_FAQ_STATIC_PAGE) || keycloak.hasRealmRole(USER_ROLES.MANAGE_ABOUT_US_STATIC_PAGE) || keycloak.hasRealmRole(USER_ROLES.TRANSLATE_STATIC_PAGE)) && (
                  <EditAction className="ms-1" onClick={() => handleRowEdit(staticPage.id)} />
                )}
              </>
            );

            return {
              title: staticPage.title,
              platform: staticPage.platform,
              action
            };
          })}
          columns={columns}
        />
      </>
      { !_.isEmpty(colorScheme) && customColorScheme(colorScheme) }
    </>
  );
};

StaticPage.propTypes = {
  translate: PropTypes.func,
  handleRowEdit: PropTypes.func
};

export default withLocalize(StaticPage);
