import { useState, useEffect } from 'react'
import { Bell, X, ExternalLink } from 'lucide-react'
import { useMeetingStore } from '@/stores/meetingStore'
import dayjs from 'dayjs'

export default function ReminderToast() {
  const { reminders, fetchReminders } = useMeetingStore()
  const [visibleReminders, setVisibleReminders] = useState<number[]>([])

  useEffect(() => {
    fetchReminders()
    const interval = setInterval(fetchReminders, 60000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const newIds = reminders
      .filter((r) => r.minutesBeforeStart <= 30)
      .map((r) => r.meetingId)
      .filter((id) => !visibleReminders.includes(id))

    if (newIds.length > 0) {
      setVisibleReminders((prev) => [...prev, ...newIds])
      newIds.forEach((id) => {
        setTimeout(() => {
          setVisibleReminders((prev) => prev.filter((rId) => rId !== id))
        }, 30000)
      })
    }
  }, [reminders])

  const dismiss = (id: number) => {
    setVisibleReminders((prev) => prev.filter((rId) => rId !== id))
  }

  const activeReminders = reminders.filter(
    (r) => r.minutesBeforeStart <= 30 && visibleReminders.includes(r.meetingId)
  )

  if (activeReminders.length === 0) return null

  return (
    <div className="fixed bottom-4 right-4 z-50 space-y-3">
      {activeReminders.map((r) => (
        <div
          key={r.meetingId}
          className="w-80 rounded-lg border border-accent-500/30 bg-slate-800 p-4 shadow-xl"
        >
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-accent-500" />
              <span className="text-xs font-medium text-accent-500">
                {r.minutesBeforeStart}分钟后开始
              </span>
            </div>
            <button onClick={() => dismiss(r.meetingId)} className="text-slate-400 hover:text-slate-200">
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="text-sm font-medium text-slate-100">{r.title}</p>
          <p className="mt-1 text-xs text-slate-400">
            {dayjs(r.startTime).format('YYYY-MM-DD HH:mm')} · 主持人：{r.hostName}
          </p>
          {r.roomLink && (
            <a
              href={r.roomLink}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1 rounded bg-accent-500/10 px-2 py-1 text-xs text-accent-500 hover:bg-accent-500/20"
            >
              <ExternalLink className="h-3 w-3" />
              进入会议室
            </a>
          )}
        </div>
      ))}
    </div>
  )
}
