import { create } from 'zustand'

export interface Meeting {
  id: number
  title: string
  startTime: string
  endTime: string
  hostId: number
  hostName: string
  roomId: number
  roomName: string
  roomLink: string
  status: string
  participantIds: number[]
  participantNames: string[]
}

export interface Host {
  id: number
  name: string
  email: string
}

export interface Participant {
  id: number
  name: string
  email: string
}

export interface Room {
  id: number
  name: string
  link: string
}

export interface ConflictInfo {
  type: 'host' | 'room' | 'participant'
  message: string
  conflictEntityName: string
  conflictingMeeting: {
    id: number
    title: string
    startTime: string
    endTime: string
  }
}

export interface Reminder {
  meetingId: number
  title: string
  startTime: string
  roomLink: string
  hostName: string
  minutesBeforeStart: number
}

interface MeetingState {
  meetings: Meeting[]
  hosts: Host[]
  participants: Participant[]
  rooms: Room[]
  reminders: Reminder[]
  conflicts: ConflictInfo[]
  loading: boolean
  fetchMeetings: () => Promise<void>
  createMeeting: (data: Partial<Meeting>) => Promise<void>
  updateMeeting: (id: number, data: Partial<Meeting>) => Promise<void>
  deleteMeeting: (id: number) => Promise<void>
  checkConflict: (data: Partial<Meeting>) => Promise<ConflictInfo[]>
  fetchHosts: () => Promise<void>
  fetchParticipants: () => Promise<void>
  fetchRooms: () => Promise<void>
  fetchReminders: () => Promise<void>
}

export const useMeetingStore = create<MeetingState>((set) => ({
  meetings: [],
  hosts: [],
  participants: [],
  rooms: [],
  reminders: [],
  conflicts: [],
  loading: false,

  fetchMeetings: async () => {
    set({ loading: true })
    try {
      const res = await fetch('/api/meetings')
      const data = await res.json()
      set({ meetings: data, loading: false })
    } catch {
      set({ loading: false })
    }
  },

  createMeeting: async (data) => {
    set({ loading: true })
    try {
      const res = await fetch('/api/meetings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const meeting = await res.json()
      set((state) => ({ meetings: [...state.meetings, meeting], loading: false }))
    } catch {
      set({ loading: false })
    }
  },

  updateMeeting: async (id, data) => {
    set({ loading: true })
    try {
      const res = await fetch(`/api/meetings/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const updated = await res.json()
      set((state) => ({
        meetings: state.meetings.map((m) => (m.id === id ? updated : m)),
        loading: false,
      }))
    } catch {
      set({ loading: false })
    }
  },

  deleteMeeting: async (id) => {
    set({ loading: true })
    try {
      await fetch(`/api/meetings/${id}`, { method: 'DELETE' })
      set((state) => ({
        meetings: state.meetings.filter((m) => m.id !== id),
        loading: false,
      }))
    } catch {
      set({ loading: false })
    }
  },

  checkConflict: async (data) => {
    try {
      const res = await fetch('/api/meetings/check-conflict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const conflicts = await res.json()
      set({ conflicts })
      return conflicts
    } catch {
      return []
    }
  },

  fetchHosts: async () => {
    try {
      const res = await fetch('/api/hosts')
      const data = await res.json()
      set({ hosts: data })
    } catch {}
  },

  fetchParticipants: async () => {
    try {
      const res = await fetch('/api/participants')
      const data = await res.json()
      set({ participants: data })
    } catch {}
  },

  fetchRooms: async () => {
    try {
      const res = await fetch('/api/rooms')
      const data = await res.json()
      set({ rooms: data })
    } catch {}
  },

  fetchReminders: async () => {
    try {
      const res = await fetch('/api/reminders')
      const data = await res.json()
      set({ reminders: data })
    } catch {}
  },
}))
