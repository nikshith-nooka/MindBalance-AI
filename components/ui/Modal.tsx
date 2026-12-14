import React, { useEffect, useRef } from 'react';
import Icon from './Icon';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

/** A native <dialog>: the browser traps focus, Escape closes it, and focus returns to where it was. */
const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, footer }) => {
  const ref = useRef<HTMLDialogElement>(null);
  const id = React.useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (isOpen && !d.open) {
      if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
    }
    if (!isOpen && d.open) {
      if (typeof d.close === 'function') d.close(); else d.removeAttribute('open');
    }
  }, [isOpen]);

  return (
    <dialog ref={ref} className="sheet" aria-labelledby={id} onClose={onClose} onCancel={onClose}
      onClick={e => { if (e.target === ref.current) onClose(); }}>
      {isOpen && (
        <div className="p-6 sm:p-7">
          <div className="flex items-start justify-between gap-4 mb-3">
            <h2 id={id} className="text-xl font-semibold text-ink">{title}</h2>
            <button type="button" onClick={onClose} className="icon-btn -mr-2 -mt-2" aria-label="Close">
              <Icon name="close" />
            </button>
          </div>
          <div className="text-ink-2">{children}</div>
          {footer && <div className="mt-6 flex flex-wrap justify-end gap-2">{footer}</div>}
        </div>
      )}
    </dialog>
  );
};

export default Modal;
