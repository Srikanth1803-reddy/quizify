import React from 'react';
import { Database } from 'lucide-react';
import Button from './Button';

const EmptyState = ({
  title = 'No records found',
  description = 'Try adjusting your search filters or create a new entry.',
  actionText,
  onAction,
  icon: Icon = Database,
}) => {
  return (
    <div className="flex flex-col items-center justify-center text-center p-10 bg-white rounded-2xl border border-dashed border-sand-300">
      <div className="p-4 bg-brand-50 rounded-2xl text-brand-600 mb-4 border border-brand-100">
        <Icon size={28} />
      </div>
      <h3 className="text-lg font-bold text-sand-900 font-display mb-1">{title}</h3>
      <p className="text-sm text-sand-500 max-w-sm mb-6 leading-relaxed">
        {description}
      </p>
      {actionText && onAction && (
        <Button onClick={onAction} size="sm">
          {actionText}
        </Button>
      )}
    </div>
  );
};

export default EmptyState;
