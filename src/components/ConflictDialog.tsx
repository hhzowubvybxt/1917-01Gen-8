import { AlertTriangle, X } from 'lucide-react'
import type { ConflictInfo } from '@/stores/meetingStore'
import dayjs from 'dayjs'

interface ConflictDialogProps {
  conflicts: ConflictInfo[]
  onClose: () => void
}

const typeLabels: Record<string, string> = {
  host: '\u4e3b\u6301\u4eba',
  room: '\u623f\u95f4',
  participant: '\u53c2\u4f1a\u4eba',
}

const typeColors: Record<string, string> = {
  host: 'bg-red-500/20 text-red-400',
  room: 'bg-amber-500/20 text-amber-400',
  participant: 'bg-blue-500/20 text-blue-400',
}

export default function ConflictDialog({ conflicts, onClose }: ConflictDialogProps) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60">
      <div className="w-full max-w-md rounded-xl bg-slate-800 p-6 shadow-xl border border-red-500/30">
        <div className="mb-4 flex items-center gap-3">
          <AlertTriangle className="h-6 w-6 text-red-400" />
          <h3 className="text-lg font-semibold text-red-400">\u51b2\u7a81\u68c0\u6d4b</h3>
          <button onClick={onClose} className="ml-auto text-slate-400 hover:text-slate-200">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3">
          {conflicts.map((c, i) => (
            <div key={i} className="rounded-lg border border-red-500/20 bg-red-500/5 p-3">
              <div className="mb-2 flex items-center gap-2">
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${typeColors[c.type]}`}>
                  {typeLabels[c.type]}
                </span>
                <span className="text-sm font-medium text-slate-200">{c.conflictEntityName}</span>
              </div>
              <p className="text-sm text-slate-400">{c.message}</p>
              <div className="mt-2 rounded bg-slate-900/50 px-3 py-2 text-xs text-slate-400">
                <span className="text-slate-300">\u51b2\u7a81\u4f1a\u8bae\uff1a</span>
                {c.conflictingMeeting.title}
                <span className="mx-1">\u00b7</span>
                {dayjs(c.conflictingMeeting.startTime).format('HH:mm')} - {dayjs(c.conflictingMeeting.endTime).format('HH:mm')}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 flex justify-end">
          <button
            onClick={onClose}
            className="rounded-lg border border-slate-600 px-4 py-2 text-sm text-slate-300 hover:bg-slate-700"
          >
            \u5173\u95ed
          </button>
        </div>
      </div>
    </div>
  )
}
