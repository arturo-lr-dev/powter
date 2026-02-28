# Track 07 — Notifications

> **Dependencies:** Track 02 (Rust Backend), Track 04 (Frontend Shell)
> **PRD Phase:** Phase 2, Weeks 8-9
> **Owners:** Agent G

---

## 1. Notification Data Model

- [ ] Define types in `types/notifications.ts`:
  ```typescript
  type NotificationPriority = 'critical' | 'high' | 'medium' | 'low';
  type NotificationCategory =
    | 'permission_required'
    | 'task_complete'
    | 'error'
    | 'progress_update'
    | 'informational';

  interface AppNotification {
    id: string;
    workspaceId: string | null;
    sessionId: string | null;
    agentName: string | null;
    category: NotificationCategory;
    priority: NotificationPriority;
    title: string;
    body: string | null;
    isRead: boolean;
    createdAt: number;
    action: NotificationAction | null;
  }

  type NotificationAction =
    | { type: 'approve_permission'; requestId: string }
    | { type: 'jump_to_block'; blockId: string; sessionId: string }
    | { type: 'retry_command'; command: string }
    | { type: 'open_workspace'; workspaceId: string };
  ```

## 2. Notification Store

- [ ] Implement `stores/notificationStore.ts`:
  - [ ] `notifications: AppNotification[]`
  - [ ] `unreadCount: number` (derived)
  - [ ] `unreadByWorkspace: Map<string, number>` (derived)
  - [ ] `addNotification(notification)`
  - [ ] `markRead(id)` / `markAllRead()`
  - [ ] `clearAll()` / `clearByWorkspace(workspaceId)`
  - [ ] `getByPriority(priority)` — filter
  - [ ] `getByCategory(category)` — filter
  - [ ] `dndEnabled: boolean`
  - [ ] `toggleDnd()`
- [ ] Subscribe to Tauri events:
  - [ ] `agent:permission-request` → critical notification
  - [ ] `agent:status-change` (complete) → high notification
  - [ ] `agent:error` → high notification
  - [ ] `agent:token-update` (threshold) → medium notification
- [ ] Persist notifications to backend SQLite
- [ ] Load recent notifications on startup (last 100)

## 3. OS Native Notifications

### 3.1 Rust Backend

- [ ] Implement `notification/os_notify.rs`:
  - [ ] Use `tauri-plugin-notification` for OS-native notifications
  - [ ] `send_os_notification(title, body, icon, actions?)`:
    - [ ] macOS: uses NSUserNotificationCenter (rich notifications with buttons)
    - [ ] Windows: Windows notification API (toast notifications)
    - [ ] Linux: D-Bus notification (libnotify)
  - [ ] Handle notification click callback (bring app to foreground, navigate to context)
  - [ ] Handle notification action button callbacks (approve/deny from OS notification)
  - [ ] Set app badge count (unread notifications) on macOS dock icon

### 3.2 Notification Rules

- [ ] Implement `notification/rules.rs` — determine which notifications get OS alert:
  - [ ] **Critical (permission_required):** Always send OS notification + sound
  - [ ] **High (task_complete, error):** Send OS notification, no sound. Auto-dismiss after 10s
  - [ ] **Medium (progress_update):** In-app only (unless user opted in)
  - [ ] **Low (informational):** In-app log only, never OS notification
- [ ] Respect DND mode: only Critical breaks through
- [ ] Rate limiting: max 1 OS notification per 2 seconds (queue excess)
- [ ] Grouping: collapse similar notifications within 5-second window

### 3.3 IPC Commands

- [ ] `#[tauri::command] get_notifications` — paginated list
- [ ] `#[tauri::command] mark_notification_read`
- [ ] `#[tauri::command] mark_all_notifications_read`
- [ ] `#[tauri::command] clear_notifications`
- [ ] `#[tauri::command] get_notification_settings`
- [ ] `#[tauri::command] set_notification_settings`

## 4. Smart Grouping

- [ ] Implement `notification/grouping.rs`:
  - [ ] Group notifications by category + workspace within a time window
  - [ ] Example: 3 agents complete within 5s → single "3 agents completed" notification
  - [ ] Example: 5 permission requests → "5 permissions pending" with batch action
  - [ ] Grouped notification expands to show individual items
- [ ] Implement grouping on frontend:
  - [ ] `hooks/useGroupedNotifications.ts`
  - [ ] Group by: time proximity (5s) + same category + same workspace
  - [ ] Display grouped count badge
  - [ ] Expand group to see individual notifications

## 5. In-App Notification Center

- [ ] Implement `notifications/NotificationCenter.tsx` (in right panel "Notifications" tab):
  - [ ] Header: "Notifications" title + unread count badge + "Mark all read" button
  - [ ] Filter bar: All / Critical / High / Medium / Low (tabs or dropdown)
  - [ ] Notification list (virtualized scroll):
    - [ ] Each item: priority icon + title + body preview + timestamp + action button
    - [ ] Unread indicator (dot or bold text)
    - [ ] Click to mark read + execute action (navigate to block, open workspace)
    - [ ] Swipe to dismiss (or dismiss button)
  - [ ] Empty state: "No notifications" with icon
  - [ ] Grouped notifications: expandable accordion
  - [ ] DND toggle button with indicator

## 6. Toast Notifications (In-App)

- [ ] Implement `notifications/ToastContainer.tsx`:
  - [ ] Fixed position bottom-right of main panel
  - [ ] Stack up to 3 toasts, queue excess
  - [ ] Auto-dismiss: 5s for high, 10s for critical (until actioned)
  - [ ] Hover pauses auto-dismiss timer
  - [ ] Close button on each toast
  - [ ] Action button on toast (approve/deny for permissions)
  - [ ] Slide-in animation from right
  - [ ] Toast variants matching priority colors:
    - [ ] Critical: red accent
    - [ ] High: amber accent
    - [ ] Medium: blue accent
    - [ ] Low: gray accent
- [ ] Implement `hooks/useToast.ts`:
  - [ ] `showToast(notification)` — display toast
  - [ ] `dismissToast(id)` — remove toast
  - [ ] Auto-show toast for new high/critical notifications

## 7. Notification Preferences

- [ ] Implement notification settings (part of Track 09 settings panel):
  - [ ] Enable/disable OS notifications (per category)
  - [ ] Enable/disable sound (per category)
  - [ ] Auto-dismiss timeout (configurable)
  - [ ] DND schedule (e.g., "silent between 22:00 - 08:00")
  - [ ] Per-workspace notification override
- [ ] Store preferences via settings IPC (namespace: `notifications`)

## Acceptance Criteria

- [ ] Permission requests trigger OS notification + in-app toast simultaneously
- [ ] Task completion shows OS notification when app is not focused
- [ ] DND mode suppresses all non-critical notifications
- [ ] Smart grouping collapses 3+ similar notifications into one
- [ ] Notification center shows all notifications with correct filtering
- [ ] Clicking a notification navigates to the relevant block/workspace
- [ ] Approve/deny actions work from both toast and notification center
- [ ] Unread count badge shows on workspace icons in sidebar
- [ ] OS notification click brings Powter to foreground
- [ ] Notifications persist across app restarts
- [ ] Rate limiting prevents notification spam (max 1 OS notif per 2s)
- [ ] All notification states render correctly in both themes
