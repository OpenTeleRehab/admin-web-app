import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { withLocalize } from 'react-localize-redux';
import { useDispatch, useSelector } from 'react-redux';
import _ from 'lodash';

import { getPaginatedStaticPages } from 'store/staticPage/actions';
import { EditAction } from 'components/ActionIcons';
import { USER_GROUPS, USER_ROLES } from '../../../variables/user';
import BasicTable from 'components/Table/basic';
import customColorScheme from '../../../utils/customColorScheme';
import keycloak from '../../../utils/keycloak';
import { useRole } from 'hooks/useRole';

const StaticPage = ({ translate, handleRowEdit }) => {
  const dispatch = useDispatch();
  const { hasAnyRole } = useRole();
  const { paginatedStaticPages: staticPages, totalCount } = useSelector(state => state.staticPage);
  const { colorScheme } = useSelector(state => state.colorScheme);
  const [pages, setPages] = useState(staticPages);
  const [pageSize, setPageSize] = useState(60);
  const [currentPage, setCurrentPage] = useState(0);
  const columns = [
    { name: 'title', title: translate('static_page.title') },
    { name: 'platform', title: translate('setting.translations.platform') },
    { name: 'action', title: translate('common.action') }
  ];

  useEffect(() => {
    dispatch(getPaginatedStaticPages({
      url: hasAnyRole([USER_ROLES.MANAGE_FAQ_STATIC_PAGE, USER_ROLES.TRANSLATE_STATIC_PAGE]) ? 'faq' : 'about-us',
      page: currentPage + 1,
      page_size: pageSize
    }));
  }, [currentPage, pageSize]);

  useEffect(() => {
    setPages(staticPages);
  }, [staticPages]);

  return (
    <>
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
