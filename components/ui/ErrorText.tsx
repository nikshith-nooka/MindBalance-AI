import React from 'react';
import Icon from './Icon';

/** Every error shows a warning icon with its words, never colour alone. */
const ErrorText: React.FC<{ id?: string; className?: string; children: React.ReactNode }> = ({ id, className = '', children }) => (
  <p id={id} role="alert" className={`flex items-start gap-2 text-sm text-danger ${className}`}>
    <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
    <span>{children}</span>
  </p>
);

export default ErrorText;
