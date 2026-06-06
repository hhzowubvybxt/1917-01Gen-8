import { useState, useEffect, useMemo } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useMeetingStore } from '@/stores/meetingStore'
import dayjs from 'dayjs'

const DAYS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']
const HOURS = Array.from({ length: 13 }, (_, i) => i + 8)
const ROOM_COLORS = [
  'bg-blue-500/60 border-blue-400',
  'bg-emerald-500/60 border-emerald-400',
  'bg-purple-500/60 border-purple-400',
  'bg-rose-500/60 border-rose-400',
  'bg-cyan-500/60 border-cyan-400',
  'bg-orange-500/60 border-orange-400',
]

function getWeekDates(baseDate: dayjs.Dayjs) {
  const start = baseDate.startOf('week').add(1, 'day')
  return Array.from({ length: 7 }, (_, i) => start.add(i, 'day'))
}

export default function Schedule() {
  const { meetings, rooms, hosts, fetchMeetings, fetchRooms, fetchHosts } = useMeetingStore()
  const [weekOffset, setWeekOffset] = useState(0)
  const [filterRoom, setFilterRoom] = useState('')
  const [filterHost, setFilterHost] = useState('')
  const [tooltip, setTooltip] = useState<{ x: number; y: number; meeting: typeof meetings[0] } | null>(null)

  useEffect(() => {
    fetchMeetings()
    fetchRooms()
    fetchHosts()
  }, [])

  const baseDate = dayjs().add(weekOffset, 'week')
  const weekDates = getWeekDates(baseDate)

  const roomColorMap = useMemo(() => {
    const map: Record<number, string> = {}
    rooms.forEach((r, i) => { map[r.id] = ROOM_COLORS[i % ROOM_COLORS.length] })
    return map
  }, [rooms])

  const filtered = useMemo(() => {
    return meetings.filter((m) => {
      if (filterRoom && m.roomId !== Number(filterRoom)) return false
      if (filterHost && m.hostId !== Number(filterHost)) return false
      return true
    })
  }, [meetings, filterRoom, filterHost])

  const getMeetingsForSlot = (date: dayjs.Dayjs) => {
    const dateStr = date.format('YYYY-MM-DD')
    return filtered.filter((m) => dayjs(m.startTime).format('YYYY-MM-DD') === dateStr)
  }

  const getBlockStyle = (m: typeof meetings[0]) => {
    const start = dayjs(m.startTime)
    const end = dayjs(m.endTime)
    const startHour = start.hour() + start.minute() / 60
    const endHour = end.hour() + end.minute() / 60
    const top = (startHour - 8) * 60
    const height = (endHour - startHour) * 60
    return { top: `${top}px`, height: `${Math.max(height, 20)}px` }
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-100">排班总览</h1>
        <div className="flex items-center gap-3">
          <select value={filterRoom} onChange={(e) => setFilterRoom(e.target.value)} className="text-sm">
            <option value="">全部会议室</option>
            {rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
          <select value={filterHost} onChange={(e) => setFilterHost(e.target.value)} className="text-sm">
            <option value="">全部主持人</option>
            {hosts.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
          </select>
        </div>
      </div>

      <div className="mb-4 flex items-center gap-4">
        <button
          onClick={() => setWeekOffset((w) => w - 1)}
          className="rounded-lg border border-slate-700 p-1.5 text-slate-400 hover:bg-slate-800"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="text-sm text-slate-300">
          {weekDates[0].format('YYYY/MM/DD')} - {weekDates[6].format('YYYY/MM/DD')}
        </span>
        <button
          onClick={() => setWeekOffset((w) => w + 1)}
          className="rounded-lg border border-slate-700 p-1.5 text-slate-400 hover:bg-slate-800"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
        <button
          onClick={() => setWeekOffset(0)}
          className="rounded-lg border border-slate-700 px-3 py-1 text-xs text-slate-400 hover:bg-slate-800"
        >
          本周
        </button>
      </div>

      <div className="mb-3 flex flex-wrap gap-3">
        {rooms.map((r, i) => (
          <div key={r.id} className="flex items-center gap-1.5">
            <span className={`h-3 w-3 rounded-sm ${ROOM_COLORS[i % ROOM_COLORS.length].split(' ')[0]}`} />
            <span className="text-xs text-slate-400">{r.name}</span>
          </div>
        ))}
      </div>

      <div className="overflow-auto rounded-xl border border-slate-800 bg-slate-900">
        <div className="flex min-w-[900px]">
          <div className="w-16 flex-shrink-0 border-r border-slate-800">
            <div className="h-10 border-b border-slate-800" />
            {HOURS.map((h) => (
              <div key={h} className="h-[60px] border-b border-slate-800/50 px-1 pt-0.5 text-xs text-slate-500">
                {h}:00
              </div>
            ))}
          </div>
          {weekDates.map((date, di) => (
            <div key={di} className="flex-1 border-r border-slate-800 last:border-r-0">
              <div className="h-10 border-b border-slate-800 px-2 py-1 text-center">
                <div className="text-xs text-slate-400">{DAYS[di]}</div>
                <div className={`text-sm ${date.isSame(dayjs(), 'day') ? 'text-accent-500 font-bold' : 'text-slate-300'}`}>
                  {date.format('MM/DD')}
                </div>
              </div>
              <div className="relative">
                {HOURS.map((h) => (
                  <div key={h} className="h-[60px] border-b border-slate-800/30" />
                ))}
                {getMeetingsForSlot(date).map((m) => (
                  <div
                    key={m.id}
                    className={`absolute left-0.5 right-0.5 cursor-pointer rounded border px-1.5 py-0.5 text-xs text-white overflow-hidden ${roomColorMap[m.roomId] ?? 'bg-slate-600 border-slate-500'}`}
                    style={getBlockStyle(m)}
                    onMouseEnter={(e) => setTooltip({ x: e.clientX, y: e.clientY, meeting: m })}
                    onMouseLeave={() => setTooltip(null)}
                  >
                    <div className="font-medium truncate">{m.title}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {tooltip && (
        <div
          className="fixed z-50 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 shadow-xl pointer-events-none"
          style={{ left: tooltip.x + 12, top: tooltip.y + 12 }}
        >
          <p className="text-sm font-medium text-slate-100">{tooltip.meeting.title}</p>
          <p className="text-xs text-slate-400">
            {dayjs(tooltip.meeting.startTime).format('HH:mm')} - {dayjs(tooltip.meeting.endTime).format('HH:mm')}
          </p>
          <p className="text-xs text-slate-400">主持人：{tooltip.meeting.hostName}</p>
          <p className="text-xs text-slate-400">会议室：{tooltip.meeting.roomName}</p>
        </div>
      )}
    </div>
  )
}
