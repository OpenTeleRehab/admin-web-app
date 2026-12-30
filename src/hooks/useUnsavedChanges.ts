import { useEffect } from 'react';
import { useAlertDialog } from 'components/V2/AlertDialog';
import useDialog, { useDialogCloseHandler } from 'components/V2/Dialog';
import { useTranslate } from 'hooks/useTranslate';

/**
 * Asks for confirmation before a form with unsaved changes is left.
 * In a dialog this covers its close button and Esc; use the returned function for the cancel button.
 * A form on a page passes `onLeave`, e.g. to navigate back to the list, as there is no dialog to close.
 */
export const useUnsavedChanges = (isDirty: boolean, onLeave?: () => void) => {
  const t = useTranslate();
  const { closeDialog } = useDialog();
  const leave = onLeave ?? closeDialog;
  const { showAlert } = useAlertDialog();

  const handleCancel = () => {
    if (!isDirty) {
      leave();
      return;
    }

    showAlert({
      title: t('common.unsaved_changes'),
      message: t('common.unsaved_changes_confirmation_message'),
      // The alert closes itself, this leaves the form underneath
      onConfirm: leave
    });
  };

  useDialogCloseHandler(handleCancel);

  // Reloading or closing the tab: browsers only allow their own message here
  useEffect(() => {
    if (!isDirty) return;

    const handleBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  return handleCancel;
};
