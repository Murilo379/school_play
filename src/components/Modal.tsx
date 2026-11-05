import { useEffect, type ReactNode } from 'react'
import { X } from 'lucide-react'

type ModalProps = {
  open: boolean
  onClose: () => void
  children: ReactNode
  wide?: boolean
  titleId?: string
}

export function Modal({ open, onClose, children, wide, titleId }: ModalProps) {
  useEffect(() => {
    if (!open) return

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', onKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        className={`modal ${wide ? 'modal--wide' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        {children}
        <button className="modal__close" style={{ position: 'absolute', top: 20, right: 20 }} onClick={onClose} aria-label="Fechar">
          <X size={16} />
        </button>
      </div>
    </div>
  )
}

type ModalHeadProps = {
  eyebrow?: ReactNode
  title: string
  sub?: string
  titleId?: string
}

export function ModalHead({ eyebrow, title, sub, titleId }: ModalHeadProps) {
  return (
    <div className="modal__head">
      <div className="modal__head-content">
        {eyebrow ? <div className="modal__eyebrow">{eyebrow}</div> : null}
        <h3 className="modal__title" id={titleId}>
          {title}
        </h3>
        {sub ? <p className="modal__sub">{sub}</p> : null}
      </div>
    </div>
  )
}
