import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLElement> {
  as?: 'section' | 'div' | 'article';
  title?: string;
  description?: React.ReactNode;
  action?: React.ReactNode;
}

/** The one container: a frosted card with an optional heading row. Sections get a labelled heading for screen readers. */
const Card: React.FC<CardProps> = ({ as: Tag = 'section', title, description, action, className = '', children, ...props }) => {
  const id = React.useId();
  return (
    <Tag className={`card ${className}`} aria-labelledby={title ? id : undefined} {...props}>
      {(title || action) && (
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            {title && <h2 id={id} className="text-lg font-semibold text-ink">{title}</h2>}
            {description && <p className="hint mt-0.5">{description}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </Tag>
  );
};

export default Card;
