'use client';

import { WarningCircle, X } from '@phosphor-icons/react';

export interface ModalState {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'primary' | 'alert';
  onConfirm?: () => void | Promise<void>;
}

interface ConfirmModalProps {
  modal: ModalState;
  loading?: boolean;
  onClose: () => void;
}

export function ConfirmModal({ modal, loading = false, onClose }: ConfirmModalProps) {
  if (!modal.open) return null;

  const isAlert = modal.variant === 'alert' || !modal.onConfirm;

  const handleConfirm = async () => {
    if (modal.onConfirm) {
      await modal.onConfirm();
    } else {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 bg-slate-900/45 backdrop-blur-xs flex items-start sm:items-center justify-center p-4 py-6 z-50 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl p-6 max-w-md w-full shadow-lg space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <WarningCircle
              className={`w-5 h-5 shrink-0 ${
                modal.variant === 'danger' || modal.variant === 'alert'
                  ? 'text-red-600'
                  : 'text-slate-900'
              }`}
            />
            <h3 id="confirm-modal-title" className="text-base font-bold text-slate-900">
              {modal.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="p-1 text-slate-400 hover:text-slate-700 rounded cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed">{modal.message}</p>

        <div className="flex justify-end gap-2 pt-2">
          {!isAlert && (
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-medium rounded-md text-xs cursor-pointer disabled:opacity-50"
            >
              {modal.cancelLabel || 'Cancel'}
            </button>
          )}
          <button
            type="button"
            onClick={handleConfirm}
            disabled={loading}
            className={`px-4 py-2 text-white font-medium rounded-md text-xs cursor-pointer disabled:opacity-50 ${
              modal.variant === 'danger'
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {loading ? 'Please wait...' : modal.confirmLabel || (isAlert ? 'OK' : 'Confirm')}
          </button>
        </div>
      </div>
    </div>
  );
}
