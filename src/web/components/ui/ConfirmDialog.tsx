import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

type Confirmation = {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
};

function ConfirmDialog({ request, onFinish }: {
  request: Confirmation;
  onFinish: (confirmed: boolean) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const messageId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    cancelRef.current?.focus();
    return () => dialog.close();
  }, []);

  function finish(confirmed: boolean) {
    dialogRef.current?.close();
    onFinish(confirmed);
  }

  return createPortal(
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={messageId}
      onCancel={(event) => {
        event.preventDefault();
        finish(false);
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-card border border-linha bg-white p-6 text-primary shadow-xl backdrop:bg-primary/60 sm:p-8"
    >
      <h2 id={titleId} className="m-0 font-serif text-3xl leading-tight">
        {request.title}
      </h2>
      <p id={messageId} className="mb-0 mt-3 break-words text-sm leading-relaxed text-texto">
        {request.message}
      </p>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <button
          ref={cancelRef}
          type="button"
          className="btn border border-linha bg-white text-primary hover:bg-background"
          onClick={() => finish(false)}
        >
          {request.cancelLabel ?? "Cancelar"}
        </button>
        <button
          type="button"
          className={request.destructive ? "btn bg-danger text-white hover:bg-danger/90" : "btn btn-gold"}
          onClick={() => finish(true)}
        >
          {request.confirmLabel}
        </button>
      </div>
    </dialog>,
    document.body,
  );
}

export function useConfirmation() {
  const [request, setRequest] = useState<Confirmation | null>(null);
  const pending = useRef<((confirmed: boolean) => void) | null>(null);

  useEffect(() => () => {
    pending.current?.(false);
    pending.current = null;
  }, []);

  function confirmAction(next: Confirmation) {
    if (pending.current) return Promise.resolve(false);
    return new Promise<boolean>((resolve) => {
      pending.current = resolve;
      setRequest(next);
    });
  }

  function finish(confirmed: boolean) {
    const resolve = pending.current;
    pending.current = null;
    setRequest(null);
    resolve?.(confirmed);
  }

  return {
    confirmAction,
    confirmationDialog: request && <ConfirmDialog request={request} onFinish={finish} />,
  };
}
