import React, { useEffect } from 'react';
import { X } from 'lucide-react';

const Modal = ({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
  footer
}) => {
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') onClose();
    };

    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-sand-900/45 backdrop-blur-sm">
      <div
        className={`w-full ${sizeClasses[size]} bg-white rounded-2xl overflow-hidden shadow-2xl border border-sand-200 flex flex-col max-h-[90vh] animate-fade-up`}
      >
        <div className="flex items-center justify-between border-b border-sand-200 px-6 py-4 bg-sand-50/70">
          <h3 className="text-lg font-bold text-sand-900 font-display">{title}</h3>
          <button
            onClick={onClose}
            className="text-sand-400 hover:text-sand-800 hover:bg-sand-100 p-1.5 rounded-lg transition-colors"
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1">{children}</div>

        {footer && (
          <div className="border-t border-sand-200 px-6 py-4 bg-sand-50/70 flex justify-end space-x-2.5">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export default Modal;
