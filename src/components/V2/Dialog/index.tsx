import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Modal, ModalProps } from 'react-bootstrap';

type CloseHandler = () => void;

interface IDialogConfig {
  title?: string;
  content: React.ReactNode;
  props?: ModalProps;
}

interface IDialogContext {
  openDialog: (config: IDialogConfig) => void;
  closeDialog: () => void;
  setCloseHandler: (level: number, handler?: CloseHandler) => void;
}

interface DialogProviderProps {
  children: React.ReactNode;
}

const DialogContext = createContext<IDialogContext | undefined>(undefined);
// Position in the dialog stack of the dialog the content is rendered in
const DialogLevelContext = createContext<number | undefined>(undefined);

export const DialogProvider = ({ children }: DialogProviderProps) => {
  const [dialogs, setDialogs] = useState<IDialogConfig[]>([]);
  const closeHandlers = useRef(new Map<number, CloseHandler>());

  const openDialog = (config: IDialogConfig) => {
    setDialogs((prev) => [...prev, config]);
  };

  const closeDialog = () => {
    setDialogs((prev) => prev.slice(0, -1));
  };

  const setCloseHandler = (level: number, handler?: CloseHandler) => {
    if (handler) {
      closeHandlers.current.set(level, handler);
    } else {
      closeHandlers.current.delete(level);
    }
  };

  const handleHide = (level: number) => {
    const closeHandler = closeHandlers.current.get(level) ?? closeDialog;
    closeHandler();
  };

  return (
    <DialogContext.Provider value={{ openDialog, closeDialog, setCloseHandler }}>
      {children}

      {dialogs.map((dialog, index) => (
        <Modal
          key={index}
          show
          onHide={() => handleHide(index)}
          backdrop="static"
          {...dialog.props}
        >
          {dialog.title && (
            <Modal.Header closeButton>
              <Modal.Title className="text-break">{dialog.title}</Modal.Title>
            </Modal.Header>
          )}
          <DialogLevelContext.Provider value={index}>
            {dialog.content}
          </DialogLevelContext.Provider>
        </Modal>
      ))}
    </DialogContext.Provider>
  );
};

const useDialog = () => {
  const context = useContext(DialogContext);

  if (!context) {
    throw new Error('useDialog must be used within a DialogProvider');
  }

  return context;
};

// Replaces what the close button and Esc do for the dialog this is called in
export const useDialogCloseHandler = (handler: CloseHandler) => {
  const { setCloseHandler } = useDialog();
  const level = useContext(DialogLevelContext);

  useEffect(() => {
    if (level === undefined) return;

    setCloseHandler(level, handler);
    return () => setCloseHandler(level);
  });
};

export default useDialog;
