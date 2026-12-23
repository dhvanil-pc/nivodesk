# nivodesk brief (shared by both agents)

nivodesk is one person's task and focus app. Owner: the founder of NivoCraft, a small automation agency. Used daily on an old Android tablet (landscape, on a desk), a laptop and a phone.

## Screens
Navigation (sidebar on tablet and laptop, bottom bar on phone): **Dashboard, Tasks, Focus, Settings**.

1. **Dashboard**: current date and live clock; today's total, pending, in progress, completed; today's to-do list with priority and status; overdue tasks; today's focus time and completed sessions; quick focus timer; focus chart for this week (Mon to Sun).
2. **Tasks**: from Notion. Board (one column per Notion status) and list. Create, edit, complete. Change status, priority, due date. Filter by project, priority, status, date. Refresh button and last sync state. Any Notion property may be missing (their real database has no project property), so filters and fields appear only when the property exists.
3. **Focus**: timer with 25, 50 and custom minutes; start, pause, resume, reset; optional task; finished sessions save by themselves; history by date; today's and this week's totals; filter history by date range (Today, Last 7 days, Last 30 days, custom).
4. **Settings**: Notion connection state, which Notion property feeds each field (Status, Priority, Due date, Project), demo mode on or off, sign out.

Also: sign-in screen (one email and password, always required), setup screen (when a Notion detail is missing), demo mode banner, task form (dialog: name, status, priority, start date, due date, project), sync error, offline state, session finished state, empty states, loading.

## Real data shape
Statuses such as To Do, In Progress, Blocked, Completed (names come from Notion). Priorities High, Medium, Low. Task names are often 40 to 80 characters. 4 to 12 tasks a day.

## Live NivoCraft site, read on 23 Dec 2026 (nivocraft.com)
Navy #0B1F2A header; mint #5EEAD4 accents, dark text on mint buttons; deep teal #007568; hairline on navy #1C3A48; Manrope 700/800 headings, Inter body; pill buttons (999px), cards 16px radius with 1px border; logo ribbon in #0BD9C4 and #55FCDB. The site is light; nivodesk must be a dark version of it.

## Technical limits
Plain HTML, CSS and ES5 JavaScript. Must render in Chrome 30-era Android browsers. **No** CSS grid, flex `gap`, custom properties, clamp/min/max, aspect-ratio, inset, :focus-visible dependence, backdrop-filter, sticky dependence. Flexbox, calc, vh, border-radius, short transitions are fine. Fonts shipped: Manrope 600, 700; Inter 400, 500, 600. Icons are small inline SVG strokes.
