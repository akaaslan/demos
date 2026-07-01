import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from 'react'
import { CheckCircle2, Info, XCircle, Bell } from 'lucide-react'

type ToastKind = 'success' | 'error' | 'info' | 'bell'
type Toast = { id: number; kind: ToastKind; title: string; desc?: string }

type Ctx = (t: { kind?: ToastKind; title: string; desc?: string }) => void

const ToastCtx = createContext<Ctx>(() => {})

export const useToast = () => useContext(ToastCtx)

const icons: Record<ToastKind, ReactNode> = {
  success: <CheckCircle2 size={18} className="text-emerald-600" />,
  error: <XCircle size={18} className="text-rose-600" />,
  info: <Info size={18} className="text-sky-600" />,
  bell: <Bell size={18} className="text-amber-600" />,
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const push = useCallback<Ctx>(({ kind = 'success', title, desc }) => {
    const id = Date.now() + Math.random()
    setToasts((t) => [...t, { id, kind, title, desc }])
    setTimeout(() => {
      setToasts((t) => t.filter((x) => x.id !== id))
    }, 3500)
  }, [])

  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-full max-w-xs flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="animate-pop pointer-events-auto flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-lg"
          >
            <div className="mt-0.5 shrink-0">{icons[t.kind]}</div>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-slate-900">
                {t.title}
              </div>
              {t.desc && (
                <div className="mt-0.5 text-xs text-slate-500">{t.desc}</div>
              )}
            </div>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  )
}
