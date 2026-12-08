import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

interface ConfirmationOptions {
  title: string;
  message: string;
  confirmText?: string;
}

export function useConfirmation() {
  const [options, setOptions] =
    useState<ConfirmationOptions | null>(null);

  const resolver = useRef<
    ((value: boolean) => void) | null
  >(null);

  const confirm = (
    newOptions: ConfirmationOptions
  ): Promise<boolean> => {
    if (resolver.current) {
      return Promise.resolve(false);
    }

    return new Promise((resolve) => {
      resolver.current = resolve;
      setOptions(newOptions);
    });
  };

  const close = (result: boolean) => {
    const resolve = resolver.current;
    resolver.current = null;
    setOptions(null);
    resolve?.(result);
  };

  useEffect(() => {
    return () => {
      resolver.current?.(false);
      resolver.current = null;
    };
  }, []);

  const confirmationModal = options ? (
    <ConfirmationModal
      {...options}
      onCancel={() => close(false)}
      onConfirm={() => close(true)}
    />
  ) : null;

  return { confirm, confirmationModal };
}

interface ConfirmationModalProps
  extends ConfirmationOptions {
  onCancel: () => void;
  onConfirm: () => void;
}

function ConfirmationModal({
  title,
  message,
  confirmText = 'Delete',
  onCancel,
  onConfirm,
}: ConfirmationModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog?.open) dialog.close();
    };
  }, []);

  return createPortal(
    <dialog
      ref={dialogRef}
      className="tarius-confirm-modal"
      aria-labelledby="tarius-confirm-title"
      aria-describedby="tarius-confirm-message"
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
    >
      <div className="tarius-confirm-header">
        <div className="tarius-confirm-icon">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 6h18" />
            <path d="M19 6l-1 14H6L5 6" />
            <path d="M9 6V3h6v3" />
            <path d="M10 10v6M14 10v6" />
          </svg>
        </div>

        <button
          type="button"
          className="tarius-confirm-close"
          onClick={onCancel}
          aria-label="Close confirmation"
        >
          ×
        </button>
      </div>

      <h2 id="tarius-confirm-title">
        {title}
      </h2>

      <p id="tarius-confirm-message">
        {message}
      </p>

      <div className="tarius-confirm-actions">
        <button
          type="button"
          className="tarius-confirm-cancel"
          onClick={onCancel}
          autoFocus
        >
          Cancel
        </button>

        <button
          type="button"
          className="tarius-confirm-delete"
          onClick={onConfirm}
        >
          {confirmText}
        </button>
      </div>
    </dialog>,
    document.body
  );
}