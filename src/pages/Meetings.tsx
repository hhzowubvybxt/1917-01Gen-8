import { useState, useEffect } from 'react'
import { Plus, Edit, Trash2 } from 'lucide-react'
import { useMeetingStore } from '@/stores/meetingStore'
import type { Meeting } from '@/stores/meetingStore'
import MeetingForm from '@/components/MeetingForm'
import ReminderToast from '@/components/ReminderToast'
import dayjs from 'dayjs'

const statusConfig: Record<string, { label: string; color: string }> = {
  upcoming: { label: '待开始', color: 'bg-amber-500/20 text-amber-400' },
  ongoing: { label: '进行中', color: 'bg-green-500/20 text-green-400' },
  completed: { label: '已结束', color: 'bg-blue-500/20 text-blue-400' },
  cancelled: { label: '已取消', color: 'bg-slate-500/20 text-slate-400' },
}

const filterTabs = [
  { key: 'all', label: '全部' },
  { key: 'upcoming', label: '待开始' },
  { key: 'ongoing', label: '进行中' },
  { key: 'completed', label: '已结束' },
  { key: 'cancelled', label: '已取消' },
]

export default function Meetings() {
  const { meetings, fetchMeetings, deleteMeeting, loading } = useMeetingStore()
  const [activeTab, setActiveTab] = useState('all')
  const [showForm, setShowForm] = useState(false)
  const [editingMeeting, setEditingMeeting] = useState<Meeting | undefined>()

  useEffect(() => {
    fetchMeetings()
  }, [])

  const filteredMeetings = activeTab === 'all'
    ? meetings
    : meetings.filter((m) => m.status === activeTab)

  const handleDelete = async (id: number) => {
    if (window.confirm('确定要删除此会议吗？')) {
      await deleteMeeting(id)
    }
  }

  const handleEdit = (meeting: Meeting) => {
    setEditingMeeting(meeting)
    setShowForm(true)
  }

  const handleCreate = () => {
    setEditingMeeting(undefined)
    setShowForm(true)
  }

  const handleCloseForm = () => {
    setShowForm(false)
    setEditingMeeting(undefined)
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-100">会议管理</h1>
        <button
          onClick={handleCreate}
          className="flex items-center gap-2 rounded-lg bg-accent-500 px-4 py-2 text-sm font-medium text-slate-900 hover:bg-accent-600"
        >
          <Plus className="h-4 w-4" />
          新建会议
        </button>
      </div>

      <div className="mb-4 flex gap-1 rounded-lg bg-slate-900 p-1">
        {filterTabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              activeTab === tab.key
                ? 'bg-slate-800 text-accent-500'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-800 text-left text-xs text-slate-400 uppercase">
              <th className="px-4 py-3">会议标题</th>
              <th className="px-4 py-3">时间</th>
              <th className="px-4 py-3">主持人</th>
              <th className="px-4 py-3">会议室</th>
              <th className="px-4 py-3">参会人</th>
              <th className="px-4 py-3">状态</th>
              <th className="px-4 py-3">操作</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">加载中...</td></tr>
            ) : filteredMeetings.length === 0 ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">暂无会议</td></tr>
            ) : (
              filteredMeetings.map((m) => {
                const sc = statusConfig[m.status] ?? statusConfig.upcoming
                return (
                  <tr key={m.id} className="border-b border-slate-800/50 hover:bg-slate-800/30">
                    <td className="px-4 py-3 text-sm font-medium text-slate-100">{m.title}</td>
                    <td className="px-4 py-3 text-sm text-slate-300">
                      {dayjs(m.startTime).format('MM-DD HH:mm')} - {dayjs(m.endTime).format('HH:mm')}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-300">{m.hostName}</td>
                    <td className="px-4 py-3 text-sm text-slate-300">{m.roomName}</td>
                    <td className="px-4 py-3 text-sm text-slate-300">
                      {m.participantNames?.join('、') ?? '-'}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${sc.color}`}>
                        {sc.label}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEdit(m)}
                          className="text-slate-400 hover:text-accent-500"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(m.id)}
                          className="text-slate-400 hover:text-red-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {showForm && <MeetingForm onClose={handleCloseForm} meeting={editingMeeting} />}
      <ReminderToast />
    </div>
  )
}
