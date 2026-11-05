import { CheckCircle2, Info, TriangleAlert, X } from 'lucide-react'
import { useApp } from '../context/AppContext'

export function Toasts() {
  const { toasts, dismissToast } = useApp()

  if (toasts.length === 0) return null

  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.map((toast) => {
        const Icon =
          toast.tone === 'success'
            ? CheckCircle2
            : toast.tone === 'error'
              ? TriangleAlert
              : Info

        return (
          <div key={toast.id} className={`toast toast--${toast.tone}`}>
            <span className="toast__icon">
              <Icon size={15} />
            </span>
            <p>{toast.message}</p>
            <button onClick={() => dismissToast(toast.id)} aria-label="Fechar aviso">
              <X size={13} />
            </button>
          </div>
        )
      })}
    </div>
  )
}
