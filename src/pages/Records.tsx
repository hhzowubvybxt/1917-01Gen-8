import { useState, useEffect } from 'react'
import { Check, Building2 } from 'lucide-react'
import { useMeetingStore } from '@/stores/meetingStore'
import dayjs from 'dayjs'

interface MeetingRecord {
  meetingId: number
  meetingTitle: string
  roomName: string
  plannedStart: string
  actualStart: string
  lateParticipants: string[]
  cancelReason: string
}

export default function Records() {
  const { meetings, participants, fetchMeetings, fetchParticipants } = useMeetingStore()
  const [records, setRecords] = useState<MeetingRecord[]>([])
  const [selectedMeetingId, setSelectedMeetingId] = useState('')
  const [actualStart, setActualStart] = useState('')
  const [lateParticipantIds, setLateParticipantIds] = useState<number[]>([])
  const [cancelReason, setCancelReason] = useState('')
  const [expandedId, setExpandedId] = useState<number | null>(null)

  useEffect(() => {
    fetchMeetings()
    fetchParticipants()
  }, [])

  const completedMeetings = meetings.filter(
    (m) => m.status === 'completed' && !records.some((r) => r.meetingId === m.id)
  )

  const selectedMeeting = meetings.find((m) => m.id === Number(selectedMeetingId))

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedMeeting) return

    const lateNames = participants
      .filter((p) => lateParticipantIds.includes(p.id))
      .map((p) => p.name)

    const record: MeetingRecord = {
      meetingId: selectedMeeting.id,
      meetingTitle: selectedMeeting.title,
      roomName: selectedMeeting.roomName,
      plannedStart: selectedMeeting.startTime,
      actualStart,
      lateParticipants: lateNames,
      cancelReason,
    }

    setRecords((prev) => [record, ...prev])
    setSelectedMeetingId('')
    setActualStart('')
    setLateParticipantIds([])
    setCancelReason('')
  }

  const toggleLate = (id: number) => {
    setLateParticipantIds((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    )
  }

  const recordsByRoom = records.reduce<Record<string, MeetingRecord[]>>((acc, r) => {
    const key = r.roomName
    if (!acc[key]) acc[key] = []
    acc[key].push(r)
    return acc
  }, {})

  return (
    <div className="p-6">
      <h1 className="mb-6 text-2xl font-bold text-slate-100">会后记录</h1>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <h2 className="mb-4 text-lg font-semibold text-slate-100">填写记录</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm text-slate-300">选择会议</label>
              <select
                value={selectedMeetingId}
                onChange={(e) => setSelectedMeetingId(e.target.value)}
                required
                className="w-full"
              >
                <option value="">请选择已结束会议</option>
                {completedMeetings.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title} ({dayjs(m.startTime).format('MM-DD HH:mm')})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm text-slate-300">实际开始时间</label>
              <input
                type="datetime-local"
                value={actualStart}
                onChange={(e) => setActualStart(e.target.value)}
                required
                className="w-full"
              />
            </div>

            {selectedMeeting && (
              <div>
                <label className="mb-1 block text-sm text-slate-300">迟到参会人</label>
                <div className="flex flex-wrap gap-2">
                  {selectedMeeting.participantIds?.map((pid) => {
                    const p = participants.find((pp) => pp.id === pid)
                    if (!p) return null
                    const isLate = lateParticipantIds.includes(p.id)
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => toggleLate(p.id)}
                        className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                          isLate
                            ? 'border-red-500 bg-red-500/20 text-red-400'
                            : 'border-slate-600 text-slate-400 hover:border-slate-500'
                        }`}
                      >
                        {p.name}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            <div>
              <label className="mb-1 block text-sm text-slate-300">取消原因（如有）</label>
              <textarea
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                rows={3}
                className="w-full"
                placeholder="如会议被取消，请填写原因"
              />
            </div>

            <button
              type="submit"
              className="flex items-center gap-2 rounded-lg bg-accent-500 px-4 py-2 text-sm font-medium text-slate-900 hover:bg-accent-600"
            >
              <Check className="h-4 w-4" />
              提交记录
            </button>
          </form>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <h2 className="mb-4 text-lg font-semibold text-slate-100">历史记录</h2>
          {Object.keys(recordsByRoom).length === 0 ? (
            <p className="text-sm text-slate-500">暂无记录</p>
          ) : (
            <div className="space-y-4">
              {Object.entries(recordsByRoom).map(([room, recs]) => (
                <div key={room}>
                  <div className="mb-2 flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-accent-500" />
                    <span className="text-sm font-medium text-slate-300">{room}</span>
                  </div>
                  <div className="space-y-2 pl-6">
                    {recs.map((r) => (
                      <div
                        key={r.meetingId}
                        className="cursor-pointer rounded-lg border border-slate-800 bg-slate-800/50 p-3 hover:border-slate-700"
                        onClick={() => setExpandedId(expandedId === r.meetingId ? null : r.meetingId)}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-slate-100">{r.meetingTitle}</span>
                          <span className="text-xs text-slate-500">
                            {dayjs(r.plannedStart).format('MM-DD')}
                          </span>
                        </div>
                        {expandedId === r.meetingId && (
                          <div className="mt-2 space-y-1 text-xs text-slate-400">
                            <p>计划开始：{dayjs(r.plannedStart).format('YYYY-MM-DD HH:mm')}</p>
                            <p>实际开始：{dayjs(r.actualStart).format('YYYY-MM-DD HH:mm')}</p>
                            {r.lateParticipants.length > 0 && (
                              <p>迟到人员：<span className="text-red-400">{r.lateParticipants.join('、')}</span></p>
                            )}
                            {r.cancelReason && (
                              <p>取消原因：<span className="text-amber-400">{r.cancelReason}</span></p>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
