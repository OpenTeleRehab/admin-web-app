import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { withLocalize } from 'react-localize-redux';
import { useDispatch, useSelector } from 'react-redux';
import { Form } from 'react-bootstrap';
import { DataTypeProvider } from '@devexpress/dx-react-grid';

import CustomTable from 'components/Table';
import EditCommandCell from 'components/Table/EditCommandCell';
import { getSystemLimits, updateSystemLimit } from 'store/systemLimit/actions';
import { USER_GROUPS, USER_ROLES } from '../../../variables/user';
import keycloak from '../../../utils/keycloak';

// The API stores limits in a signed 32-bit integer column; nine digits always fit.
const VALUE_MAX_LENGTH = 9;
const VALUE_COLUMNS = ['value'];

const ValueEditor = ({ value, onValueChange, disabled, column }) => (
  <Form.Control
    type="text"
    inputMode="numeric"
    maxLength={VALUE_MAX_LENGTH}
    value={value ?? ''}
    readOnly={disabled}
    onChange={e => onValueChange(e.target.value.replace(/\D/g, ''))}
    aria-label={column.title}
  />
);

ValueEditor.propTypes = {
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onValueChange: PropTypes.func,
  disabled: PropTypes.bool,
  column: PropTypes.object
};

const isChanged = (change, row) => change.value === '' || Number(change.value) !== Number(row.value);
const isValid = (change) => change.value !== '';

const LimitCommandCell = (props) => <EditCommandCell {...props} isChanged={isChanged} isValid={isValid} />;

const SystemLimit = ({ translate }) => {
  const dispatch = useDispatch();
  const { systemLimits } = useSelector(state => state.systemLimit);
  const { orgOngoingTreatmentLimit } = useSelector(state => state.organization);
  const { profile } = useSelector((state) => state.auth);
  const [showInlineEdited] = useState(keycloak.hasRealmRole(USER_ROLES.MANAGE_SYSTEM_LIMIT));
  const [editingStateColumnExtensions] = useState([
    { columnName: 'content_type', editingEnabled: false }
  ]);
  const [editingRowIds, setEditingRowIds] = useState([]);
  const [rows, setRows] = useState([]);

  useEffect(() => {
    dispatch(getSystemLimits());
  }, [dispatch]);

  useEffect(() => {
    if (systemLimits.length) {
      const data = systemLimits.map(systemLimit => ({
        content_type: translate(systemLimit.content_type),
        value: systemLimit.value
      }));
      setRows(data);
    }
  }, [systemLimits, translate]);

  const commitChanges = ({ changed }) => {
    if (!changed) {
      return;
    }

    Object.entries(changed).forEach(([index, change]) => {
      const systemLimit = systemLimits[index];
      if (change && isValid(change) && isChanged(change, systemLimit)) {
        dispatch(updateSystemLimit(systemLimit.id, { value: Number(change.value) }));
      }
    });
  };

  const columns = [
    { name: 'content_type', title: translate('system_limit.content_type') },
    { name: 'value', title: translate('system_limit.value') }
  ];

  return (
    <>
      <CustomTable
        columns={columns}
        showInlineEdited={showInlineEdited}
        editingStateColumnExtensions={editingStateColumnExtensions}
        commitChanges={commitChanges}
        editingRowIds={editingRowIds}
        setEditingRowIds={setEditingRowIds}
        editCommandCellComponent={LimitCommandCell}
        hideSearchFilter={true}
        hidePagination={true}
        rows={rows}
      >
        <DataTypeProvider for={VALUE_COLUMNS} editorComponent={ValueEditor} />
      </CustomTable>
    </>
  );
};

SystemLimit.propTypes = {
  translate: PropTypes.func,
  handleRowEdit: PropTypes.func
};

export default withLocalize(SystemLimit);
