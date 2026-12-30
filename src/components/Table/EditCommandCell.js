import React from 'react';
import PropTypes from 'prop-types';
import { TemplateConnector } from '@devexpress/dx-react-core';
import { TableEditColumn } from '@devexpress/dx-react-grid-bootstrap4';

import { useUnsavedChanges } from 'hooks/useUnsavedChanges';

const isRowChanged = (change, row) =>
  Object.keys(change).some(name => String(change[name] ?? '') !== String(row[name] ?? ''));

const CommandCell = ({ children, change, isChanged = isRowChanged, isValid = () => true, ...props }) => {
  const isDirty = !!change && isChanged(change, props.row);
  const commands = React.Children.toArray(children);
  const cancelCommand = commands.find(command => command.props.id === 'cancel');
  const handleCancel = useUnsavedChanges(isDirty, () => cancelCommand?.props.onExecute());

  return (
    <TableEditColumn.Cell {...props}>
      {commands.map(command => {
        switch (command.props.id) {
          case 'commit':
            return React.cloneElement(command, { disabled: !isDirty || !isValid(change) });
          case 'cancel':
            return React.cloneElement(command, { onExecute: handleCancel });
          default:
            return command;
        }
      })}
    </TableEditColumn.Cell>
  );
};

CommandCell.propTypes = {
  children: PropTypes.node,
  change: PropTypes.object,
  isChanged: PropTypes.func,
  isValid: PropTypes.func,
  row: PropTypes.object
};

/**
 * Inline edit commands that track unsaved changes per row: Save stays disabled until the row
 * differs from its saved values, and Cancel asks before discarding changes.
 */
const EditCommandCell = (props) => (
  <TemplateConnector>
    {({ rowChanges }) => <CommandCell {...props} change={rowChanges[props.tableRow.rowId]} />}
  </TemplateConnector>
);

EditCommandCell.propTypes = {
  tableRow: PropTypes.object
};

export default EditCommandCell;
