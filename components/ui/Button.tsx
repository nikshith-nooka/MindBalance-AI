import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'quiet' | 'danger';
  isLoading?: boolean;
}

const VARIANT = { primary: 'btn-primary', secondary: 'btn-secondary', quiet: 'btn-quiet', danger: 'btn-danger' };

const Button: React.FC<ButtonProps> = ({ children, variant = 'primary', isLoading = false, className = '', disabled, type = 'button', ...props }) => (
  <button type={type} className={`${VARIANT[variant]} ${className}`} disabled={disabled || isLoading} aria-busy={isLoading || undefined} {...props}>
    {isLoading && <span className="w-4 h-4 rounded-full border-2 border-current border-r-transparent animate-spin" aria-hidden="true" />}
    {children}
  </button>
);

export default Button;
