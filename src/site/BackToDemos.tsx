import { Link } from 'react-router-dom'
import { LayoutGrid } from 'lucide-react'

/**
 * Unobtrusive floating pill that returns to the demo showcase.
 * Kept out of the way so each demo reads like a standalone website.
 */
export default function BackToDemos({ label = 'Tüm Demolar' }: { label?: string }) {
  return (
    <Link
      to="/"
      className="fixed bottom-4 left-4 z-[90] flex items-center gap-2 rounded-full border border-slate-200 bg-white/90 px-4 py-2 text-sm font-semibold text-slate-700 shadow-lg backdrop-blur transition hover:bg-white hover:shadow-xl"
    >
      <LayoutGrid size={15} />
      {label}
    </Link>
  )
}
