## 1. 架构设计

```mermaid
graph TB
    subgraph "前端层"
        "React SPA" --> "API Client"
    end
    subgraph "后端层"
        "Express API" --> "会议服务"
        "Express API" --> "人员服务"
        "Express API" --> "房间服务"
        "Express API" --> "提醒服务"
        "Express API" --> "会后记录服务"
    end
    subgraph "数据层"
        "SQLite" --> "meetings"
        "SQLite" --> "hosts"
        "SQLite" --> "participants"
        "SQLite" --> "rooms"
        "SQLite" --> "post_meeting_records"
    end
    "API Client" --> "Express API"
    "会议服务" --> "SQLite"
    "人员服务" --> "SQLite"
    "房间服务" --> "SQLite"
    "提醒服务" --> "SQLite"
    "会后记录服务" --> "SQLite"
```

## 2. 技术说明

- **前端**：React@18 + Tailwind CSS@3 + Vite
- **初始化工具**：Vite
- **后端**：Express@4
- **数据库**：SQLite（better-sqlite3），无需外部数据库服务
- **提醒机制**：前端轮询 + 后端定时任务（node-cron）
- **日期处理**：dayjs

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 重定向到会议管理页 |
| /meetings | 会议管理页 - 会议列表与创建 |
| /schedule | 排班总览页 - 日历视图 |
| /records | 会后记录页 - 记录表单与列表 |

## 4. API 定义

### 4.1 会议相关

```typescript
// 创建会议
POST /api/meetings
Request: {
  title: string
  startTime: string        // ISO 8601
  endTime: string          // ISO 8601
  hostId: number
  participantIds: number[]
  roomLink: string
  roomId: number
}
Response: {
  success: boolean
  data?: Meeting
  conflicts?: ConflictInfo[]  // 冲突时返回
}

// 获取会议列表
GET /api/meetings?status=upcoming&date=2024-01-15
Response: {
  success: boolean
  data: Meeting[]
}

// 更新会议
PUT /api/meetings/:id
Request: Partial<Meeting>
Response: {
  success: boolean
  data?: Meeting
  conflicts?: ConflictInfo[]
}

// 删除会议
DELETE /api/meetings/:id
Response: {
  success: boolean
}

// 冲突检测
POST /api/meetings/check-conflict
Request: {
  startTime: string
  endTime: string
  hostId: number
  roomId: number
  participantIds: number[]
  excludeMeetingId?: number  // 编辑时排除自身
}
Response: {
  hasConflict: boolean
  conflicts: ConflictInfo[]
}

interface ConflictInfo {
  type: 'host' | 'room' | 'participant'
  message: string
  conflictingMeeting: {
    id: number
    title: string
    startTime: string
    endTime: string
  }
  conflictEntityName: string
}
```

### 4.2 人员相关

```typescript
// 获取所有主持人
GET /api/hosts
Response: {
  success: boolean
  data: Host[]
}

// 创建主持人
POST /api/hosts
Request: { name: string; email: string }
Response: { success: boolean; data: Host }

// 获取所有参会人
GET /api/participants
Response: {
  success: boolean
  data: Participant[]
}

// 创建参会人
POST /api/participants
Request: { name: string; email: string }
Response: { success: boolean; data: Participant }
```

### 4.3 房间相关

```typescript
// 获取所有房间
GET /api/rooms
Response: {
  success: boolean
  data: Room[]
}

// 创建房间
POST /api/rooms
Request: { name: string; link: string }
Response: { success: boolean; data: Room }
```

### 4.4 提醒相关

```typescript
// 获取即将开始的会议提醒
GET /api/reminders
Response: {
  success: boolean
  data: Reminder[]
}

interface Reminder {
  meetingId: number
  title: string
  startTime: string
  roomLink: string
  hostName: string
  minutesBeforeStart: number
}
```

### 4.5 会后记录相关

```typescript
// 创建会后记录
POST /api/records
Request: {
  meetingId: number
  actualStartTime: string
  lateParticipantIds: number[]
  cancelReason?: string
}
Response: { success: boolean; data: PostMeetingRecord }

// 获取会后记录列表
GET /api/records?roomId=1&date=2024-01-15
Response: {
  success: boolean
  data: PostMeetingRecord[]
}

// 更新会后记录
PUT /api/records/:id
Request: Partial<PostMeetingRecord>
Response: { success: boolean; data: PostMeetingRecord }

interface PostMeetingRecord {
  id: number
  meetingId: number
  actualStartTime: string | null
  lateParticipantIds: number[]
  cancelReason: string | null
  createdAt: string
}
```

## 5. 服务端架构图

```mermaid
graph LR
    "Controller" --> "Service"
    "Service" --> "Repository"
    "Repository" --> "SQLite"
```

- **Controller**：处理 HTTP 请求/响应，参数校验
- **Service**：业务逻辑（冲突检测算法、提醒调度）
- **Repository**：数据访问层，SQL 查询封装

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    "hosts" ||--o{ "meetings" : "hosts"
    "rooms" ||--o{ "meetings" : "rooms"
    "meetings" ||--o{ "meeting_participants" : "has"
    "participants" ||--o{ "meeting_participants" : "joins"
    "meetings" ||--o| "post_meeting_records" : "has"

    hosts {
        int id PK
        string name
        string email
        datetime created_at
    }

    rooms {
        int id PK
        string name
        string link
        datetime created_at
    }

    participants {
        int id PK
        string name
        string email
        datetime created_at
    }

    meetings {
        int id PK
        string title
        datetime start_time
        datetime end_time
        int host_id FK
        int room_id FK
        string room_link
        string status
        datetime created_at
        datetime updated_at
    }

    meeting_participants {
        int id PK
        int meeting_id FK
        int participant_id FK
    }

    post_meeting_records {
        int id PK
        int meeting_id FK
        datetime actual_start_time
        string late_participant_ids
        string cancel_reason
        datetime created_at
    }
```

### 6.2 数据定义语言

```sql
CREATE TABLE hosts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE rooms (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    link TEXT NOT NULL DEFAULT '',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE participants (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE meetings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    start_time DATETIME NOT NULL,
    end_time DATETIME NOT NULL,
    host_id INTEGER NOT NULL,
    room_id INTEGER NOT NULL,
    room_link TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'upcoming' CHECK(status IN ('upcoming','ongoing','completed','cancelled')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (host_id) REFERENCES hosts(id),
    FOREIGN KEY (room_id) REFERENCES rooms(id)
);

CREATE TABLE meeting_participants (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    meeting_id INTEGER NOT NULL,
    participant_id INTEGER NOT NULL,
    FOREIGN KEY (meeting_id) REFERENCES meetings(id) ON DELETE CASCADE,
    FOREIGN KEY (participant_id) REFERENCES participants(id),
    UNIQUE(meeting_id, participant_id)
);

CREATE TABLE post_meeting_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    meeting_id INTEGER NOT NULL UNIQUE,
    actual_start_time DATETIME,
    late_participant_ids TEXT DEFAULT '[]',
    cancel_reason TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (meeting_id) REFERENCES meetings(id) ON DELETE CASCADE
);

CREATE INDEX idx_meetings_start_time ON meetings(start_time);
CREATE INDEX idx_meetings_host_id ON meetings(host_id);
CREATE INDEX idx_meetings_room_id ON meetings(room_id);
CREATE INDEX idx_meetings_status ON meetings(status);
CREATE INDEX idx_meeting_participants_meeting ON meeting_participants(meeting_id);
CREATE INDEX idx_meeting_participants_participant ON meeting_participants(participant_id);
```
