import { useState, useEffect } from 'react'
import { X, Check } from 'lucide-react'
import { useMeetingStore } from '@/stores/meetingStore'
import type { Meeting, ConflictInfo } from '@/stores/meetingStore'
import ConflictDialog from '@/components/ConflictDialog'

interface MeetingFormProps {
  onClose: () => void
  meeting?: Meeting
}

export default function MeetingForm({ onClose, meeting }: MeetingFormProps) {
  const { hosts, rooms, participants, createMeeting, updateMeeting, checkConflict, fetchHosts, fetchParticipants, fetchRooms } = useMeetingStore()

  const [title, setTitle] = useState(meeting?.title ?? '')
  const [startTime, setStartTime] = useState(meeting?.startTime ?? '')
  const [endTime, setEndTime] = useState(meeting?.endTime ?? '')
  const [hostId, setHostId] = useState(meeting?.hostId?.toString() ?? '')
  const [roomId, setRoomId] = useState(meeting?.roomId?.toString() ?? '')
  const [selectedParticipantIds, setSelectedParticipantIds] = useState<number[]>(meeting?.participantIds ?? [])
  const [showParticipantDropdown, setShowParticipantDropdown] = useState(false)
  const [conflicts, setConflicts] = useState<ConflictInfo[] | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchHosts()
    fetchParticipants()
    fetchRooms()
  }, [])

  const toggleParticipant = (id: number) => {
    setSelectedParticipantIds((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    const room = rooms.find((r) => r.id === Number(roomId))
    const host = hosts.find((h) => h.id === Number(hostId))
    const selectedParticipants = participants.filter((p) => selectedParticipantIds.includes(p.id))

    const data: Partial<Meeting> = {
      title,
      startTime,
      endTime,
      hostId: Number(hostId),
      hostName: host?.name ?? '',
      roomId: Number(roomId),
      roomName: room?.name ?? '',
      roomLink: room?.link ?? '',
      participantIds: selectedParticipantIds,
      participantNames: selectedParticipants.map((p) => p.name),
    }

    const conflictResult = await checkConflict(data)
    if (conflictResult.length > 0) {
      setConflicts(conflictResult)
      setSaving(false)
      return
    }

    if (meeting) {
      await updateMeeting(meeting.id, data)
    } else {
      await createMeeting(data)
    }
    setSaving(false)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div className="w-full max-w-lg rounded-xl bg-slate-800 p-6 shadow-xl border border-slate-700">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-100">
            {meeting ? '\u7f16\u8f91\u4f1a\u8bae' : '\u65b0\u5efa\u4f1a\u8bae'}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm text-slate-300">\u4f1a\u8bae\u6807\u9898</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full"
              placeholder="\u8bf7\u8f93\u5165\u4f1a\u8bae\u6807\u9898"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm text-slate-300">\u5f00\u59cb\u65f6\u95f4</label>
              <input
                type="datetime-local"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
                className="w-full"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm text-slate-300">\u7ed3\u675f\u65f6\u95f4</label>
              <input
                type="datetime-local"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                required
                className="w-full"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm text-slate-300">\u4e3b\u6301\u4eba</label>
            <select value={hostId} onChange={(e) => setHostId(e.target.value)} required className="w-full">
              <option value="">\u8bf7\u9009\u62e9\u4e3b\u6301\u4eba</option>
              {hosts.map((h) => (
                <option key={h.id} value={h.id}>{h.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm text-slate-300">\u4f1a\u8bae\u5ba4</label>
            <select value={roomId} onChange={(e) => setRoomId(e.target.value)} required className="w-full">
              <option value="">\u8bf7\u9009\u62e9\u4f1a\u8bae\u5ba4</option>
              {rooms.map((r) => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
          </div>

          <div className="relative">
            <label className="mb-1 block text-sm text-slate-300">\u53c2\u4f1a\u4eba</label>
            <button
              type="button"
              onClick={() => setShowParticipantDropdown(!showParticipantDropdown)}
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-left text-sm text-slate-100"
            >
              {selectedParticipantIds.length > 0
                ? participants
                    .filter((p) => selectedParticipantIds.includes(p.id))
                    .map((p) => p.name)
                    .join('\u3001')
                : '\u8bf7\u9009\u62e9\u53c2\u4f1a\u4eba'}
            </button>
            {showParticipantDropdown && (
              <div className="absolute z-10 mt-1 w-full rounded-lg border border-slate-700 bg-slate-800 py-2 shadow-lg max-h-48 overflow-y-auto">
                {participants.map((p) => (
                  <label
                    key={p.id}
                    className="flex cursor-pointer items-center gap-2 px-3 py-1.5 hover:bg-slate-700/50"
                  >
                    <span className={`flex h-4 w-4 items-center justify-center rounded border ${
                      selectedParticipantIds.includes(p.id)
                        ? 'border-accent-500 bg-accent-500'
                        : 'border-slate-600'
                    }`}>
                      {selectedParticipantIds.includes(p.id) && <Check className="h-3 w-3 text-slate-900" />}
                    </span>
                    <span className="text-sm text-slate-200">{p.name}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-600 px-4 py-2 text-sm text-slate-300 hover:bg-slate-700"
            >
              \u53d6\u6d88
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-accent-500 px-4 py-2 text-sm font-medium text-slate-900 hover:bg-accent-600 disabled:opacity-50"
            >
              {saving ? '\u4fdd\u5b58\u4e2d...' : '\u4fdd\u5b58'}
            </button>
          </div>
        </form>

        {conflicts && (
          <ConflictDialog conflicts={conflicts} onClose={() => setConflicts(null)} />
        )}
      </div>
    </div>
  )
}
