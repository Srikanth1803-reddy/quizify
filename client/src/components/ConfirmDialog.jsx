import React from 'react';
import Button from './Button';
import { AlertTriangle } from 'lucide-react';

const ConfirmDialog = ({
  isOpen,
  title = 'Are you sure?',
  message = 'This action cannot be undone.',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  onConfirm,
  onCancel,
  variant = 'danger'
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-sand-900/45 backdrop-blur-sm">
      <div className="w-full max-w-md bg-white rounded-2xl overflow-hidden shadow-2xl border border-sand-200 p-6 animate-fade-up">
        <div className="flex items-start space-x-3.5 mb-4">
          <div
            className={`p-2.5 rounded-xl shrink-0 ${
              variant === 'success' || variant === 'emerald'
                ? 'bg-emerald-50 text-emerald-600'
                : 'bg-rose-50 text-rose-600'
            }`}
          >
            <AlertTriangle size={22} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-sand-900 font-display">{title}</h3>
            <p className="text-sm text-sand-600 mt-1.5 leading-relaxed">{message}</p>
          </div>
        </div>
        <div className="flex justify-end space-x-2.5 pt-2">
          <Button variant="outline" onClick={onCancel} size="sm">
            {cancelText}
          </Button>
          <Button variant={variant} onClick={onConfirm} size="sm">
            {confirmText}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
