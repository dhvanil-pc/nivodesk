# nivodesk copy deck

This is the text in the app. When you change one, change the other. `{name}` marks a value the app fills in. Where a line has a singular and a plural, use the singular for exactly 1.

## House style

| Item | Use |
|---|---|
| Names | task, focus session, Notion, due date, demo mode, status, priority, project |
| Case | Sentence case. Status, priority and property names stay exactly as Notion has them |
| Messages | End with a full stop. Labels, buttons and headings do not |
| Time worked | `0 min`, `25 min`, `1 h`, `1 h 25 min`. Above chart bars: `25m`, `1h25` |
| Dates | `Today`, `Tomorrow`, `Yesterday`, otherwise `Wed, 23 Dec`. Add the year only if it is not this year: `Wed, 23 Dec 2025` |
| Dashboard date | `Wednesday, 23 December`. On a phone: `Wed, 23 December` |
| Clock | `10:42 AM` |
| Date range | `17 Dec to 23 Dec` |
| Short days | Mon, Tue, Wed, Thu, Fri, Sat, Sun |

## Everywhere

| Key | Text |
|---|---|
| app.name | nivodesk |
| nav.dashboard | Dashboard |
| nav.tasks | Tasks |
| nav.focus | Focus |
| nav.settings | Settings |
| nav.label (screen reader) | Main menu |
| title.pattern (browser tab) | {page} \| nivodesk |
| title.timer (browser tab, timer on) | {mm:ss} \| nivodesk |
| title.signin | Sign in |
| title.setup | Setup |
| common.loading | Loading |
| common.cancel | Cancel |
| common.close | Close |
| common.retry | Try again |
| common.undo | Undo |
| common.dismiss | Dismiss |
| common.from | From |
| common.to | To |

No page needs a description under its title. The dashboard shows the date there.

## Demo mode banner

| Key | Text |
|---|---|
| demo.badge (sidebar) | Demo |
| demo.banner | Demo mode. These are sample tasks. Nothing is sent to Notion. |
| demo.banner.button | Connect Notion |
| demo.banner.exit (Notion is already set up) | Turn off demo mode |

## Dashboard

| Key | Text |
|---|---|
| dash.title (screen reader, browser tab) | Dashboard |
| dash.scope | Today / All tasks |
| dash.progress.title | Today's progress / All progress |
| dash.progress.say | {done} of {total} done |
| dash.progress.none | Nothing due today / No tasks yet |
| dash.pending | Pending |
| dash.progress | In progress |
| dash.completed | Completed |
| dash.list | To do today / To do |
| dash.list.pick (after tapping a number) | Pending today / In progress today / Completed today / Still to do today / Overdue. Without "today" when All tasks is on |
| dash.list.open | Open in Tasks |
| dash.list.back (screen reader) | Back to all tasks to do |
| dash.list.pick.empty | No tasks here for today. / No tasks here. / Nothing is overdue. / Nothing left to do. / Completed tasks will show here. / Nothing else to do. |
| dash.list.empty | Nothing due today. |
| dash.list.empty.button | New task |
| dash.list.done | All of today's tasks are done. |
| dash.nodate | No due date property is matched, so tasks for today cannot be shown. Check Field matching in Settings. |
| dash.overdue | Overdue |
| dash.overdue.days | 1 day late / {n} days late |
| dash.more | Show {n} more |
| dash.focus | Focus time today |
| dash.sessions | 1 session / {n} sessions |
| dash.goal | of {time}, {sessions} / Goal reached, {sessions}. On a phone: of {time}, and the label becomes Focus goal reached |
| dash.next | Do this next / Working on now (timer running or paused) |
| dash.next.button | Start focus |
| dash.today.button | Today (title: Move to today. Screen reader: Move to today: {task}) |
| dash.today.done | Moved to today. (button: Undo) |
| dash.today.undone | Due date is back to {date}. |
| focus.goal | Daily goal: 1 hour / {n} hours |
| focus.goal.saved | Daily goal saved. |
| focus.goal.failed | Could not save your daily goal. {error} |
| check.goal | Choose a daily goal from 1 to 8 hours. |
| dash.timer (screen reader) | Focus timer |
| dash.chart | This week |
| dash.chart.total | {time} |
| dash.chart.empty | Your focus time will show here after your first focus session this week. |
| dash.chart.bar (screen reader) | {day}: {time} |

Pending, In progress and Completed follow the status groups in Notion: To-do, In progress and Complete. A Blocked status counts wherever Notion keeps it. In the owner's database and in demo mode that is In progress. The three numbers always add up to the total.

## Tasks

### Header, views and sync

| Key | Text |
|---|---|
| tasks.title | Tasks |
| tasks.board | Board |
| tasks.list | List |
| tasks.new | New task |
| tasks.refresh | Refresh |
| sync.busy | Syncing (first load) / Updating (tasks already shown) |
| sync.now | Synced just now |
| sync.min | Synced 1 min ago / Synced {n} min ago |
| sync.hour | Synced 1 h ago / Synced {n} h ago |
| sync.old | Synced on {date} |
| sync.never | Not synced yet |
| sync.demo | Sample tasks |
| sync.failed.short | Sync failed |
| sync.failed (banner) | {error} Showing tasks saved {time}. |
| sync.failed.none | {error} |
| sync.failed.button | Try again |
| sync.offline.short | Offline |
| tasks.partial | Showing the {n} tasks changed most recently. |

### Filters

| Key | Text |
|---|---|
| filter.button (phone) | Filters |
| filter.button.on (phone) | Filters ({n}) |
| filter.project | Project |
| filter.priority | Priority |
| filter.status | Status |
| filter.date (screen reader) | Due date |
| filter.search | Search tasks |
| filter.project.any | Any project |
| filter.priority.any | Any priority |
| filter.status.any | Any status |
| filter.status.group | Pending (all) / In progress (all) / Completed (all) |
| filter.date.any | All |
| filter.date.today | Today |
| filter.date.overdue | Overdue |
| filter.date.week | This week |
| filter.date.none | No date |
| filter.date.custom | Pick dates |
| filter.project.none | No project |
| filter.priority.none | No priority |
| filter.clear | Clear filters |
| filter.count | 1 task / {n} tasks |
| filter.range.error | The first date must be on or before the last date. |

### Board and list

| Key | Text |
|---|---|
| list.group | Overdue / Today / Later / No date / Completed. With no due dates: To do / Completed |
| list.name | Task |
| list.status | Status |
| list.priority | Priority |
| list.due | Due date |
| list.project | Project |
| board.nostatus | No status |
| board.column.empty | No tasks |
| board.more | Show more completed |
| list.more | Show more |
| tasks.untitled | Untitled task |
| tasks.empty | No tasks yet. New tasks will show here and in Notion. |
| tasks.empty.demo | No tasks yet. |
| tasks.empty.filter | No tasks match these filters. |
| task.complete (screen reader) | Complete {task} |
| task.reopen (screen reader) | Reopen {task} |
| task.status.change (screen reader) | Change status of {task} |
| task.status.hint (on hover) | Change status |

### Task form

| Key | Text |
|---|---|
| form.new | New task |
| form.edit | Edit task |
| form.name | Task name |
| form.name.hint | What needs to be done? |
| form.status | Status |
| form.status.none | No status |
| form.priority | Priority |
| form.priority.none | No priority |
| form.start | Start date |
| form.due | Due date |
| form.project | Project |
| form.project.none | No project |
| form.date.clear | Clear start date / Clear due date |
| form.add | Add task |
| form.save | Save task |
| form.saving | Saving |
| form.cancel | Cancel |
| form.notion | Open in Notion |
| form.leave | Close without saving your changes? |
| form.leave.yes | Close |
| form.leave.no | Keep editing |

### Form checks

| Key | Text |
|---|---|
| check.name | Enter a task name. |
| check.name.long | Keep the name under 200 characters. |
| check.date | Enter a valid date. |
| check.dates | The start date must be on or before the due date. |
| check.start.only | Add a due date too, or clear the start date. |

### Short messages after an action

| Key | Text |
|---|---|
| toast.added | Task added. |
| toast.saved | Task saved. |
| toast.completed | Task completed. |
| toast.completed.button | Undo |
| toast.reopened | Task is open again. |
| toast.status | Moved to {status}. |
| toast.hidden | Task saved. Your filters are hiding it. |
| toast.synced | Tasks are up to date. |
| toast.failed | Could not save the task. {error} |

### Missing Notion properties

These show in Settings. On the Tasks page, the field or filter is left out.

| Key | Text |
|---|---|
| missing.status | Your Notion database has no status property. Add one to use the board and complete tasks. |
| missing.status.done | None of your Notion statuses means completed. Pick one to complete tasks here. |
| missing.priority | No priority property found, so priority is hidden. |
| missing.date | No date property found, so due dates and overdue tasks are hidden. |
| missing.project | No project property found, so the project filter is hidden. |
| missing.nomatch | Not matched to a Notion property. Pick one if you want to use it. |
| missing.projects.shared | Share your projects database with your Notion connection to see project names. |
| missing.readonly (task form) | {property} can only be changed in Notion. |

## Focus

### Timer

| Key | Text |
|---|---|
| focus.title | Focus |
| timer.25 | 25 min |
| timer.50 | 50 min |
| timer.custom | Custom |
| timer.custom.label | Minutes |
| timer.custom.error | Enter a whole number from 1 to 180. |
| timer.start | Start |
| timer.pause | Pause |
| timer.resume | Resume |
| timer.reset | Reset |
| timer.ready | Ready |
| timer.paused | Paused |
| timer.ends (while running) | Ends at {time} |
| timer.task | Task |
| timer.task.none | No task |
| timer.reset.ask | Reset the timer? This focus session will not be saved. |
| timer.reset.yes | Reset |
| timer.reset.no | Keep going |
| timer.nav (screen reader) | Focus, timer on |

### Focus session finished

These show under the timer, in place of "Ends at". They are labels, so most have no full stop.

| Key | Text |
|---|---|
| done.saving | Saving |
| done.saved | Finished and saved |
| done.saved.late (timer ended while the app was closed) | Finished at {clock} and saved |
| done.local | Saved on this device for now |
| done.local.button | Try again |
| done.bad | This focus session could not be saved. |
| done.waiting (Focus page) | 1 focus session is waiting to save. / {n} focus sessions are waiting to save. |
| done.again | Start again |
| done.complete | Complete task |

### Totals and history

| Key | Text |
|---|---|
| stats.today | Today, 1 session / Today, {n} sessions |
| stats.week | This week |
| history.title | History |
| history.today | Today |
| history.7 | Last 7 days |
| history.30 | Last 30 days |
| history.custom | Pick dates |
| history.total | {time} in {n} focus sessions on {n} days |
| history.total.one | {time} in 1 focus session |
| history.day | {date}, {n} tasks, {n} sessions, {time} |
| history.day.tasks | Time per task |
| history.day.line | Timeline |
| history.row.time | {start} to {end} |
| history.row.notask | No task |
| history.more | Show more |
| history.empty (last 30 days) | No focus sessions in the last 30 days. Finished ones will show here. |
| history.empty.range | No focus sessions in these dates. |
| history.error | Could not load your focus history. |
| history.range.error | The first date must be on or before the last date. |

## Settings

| Key | Text |
|---|---|
| set.title | Settings |
| set.notion | Notion |
| set.connection | Connection |
| set.connected | Connected |
| set.notconnected | Not connected |
| set.paused (demo mode, Notion set up) | Paused |
| set.paused.help | Turn off demo mode to see your Notion tasks. |
| set.own | Your own tasks |
| set.own.help | Add your Notion details to see them here. |
| set.own.button | Connect Notion |
| set.problem | Needs attention |
| set.database | Database |
| set.database.others | This Notion database has more than one table. nivodesk uses the first. |
| set.lastsync | Last synced |
| set.open | Open in Notion |
| set.test | Check connection |
| set.test.busy | Checking |
| set.test.ok | Tasks are up to date. |
| set.fields | Field matching |
| set.fields.help | nivodesk matched these fields to your Notion properties. Change any that are wrong. |
| set.fields.status | Status |
| set.fields.done | Completed status |
| set.fields.priority | Priority |
| set.fields.due | Due date |
| set.fields.project | Project |
| set.fields.none | Not used |
| set.fields.save | Save fields |
| set.fields.saved | Fields saved. |
| set.fields.auto | Match again |
| set.demo | Demo mode |
| set.demo.label | Sample tasks |
| set.demo.help | Use sample tasks to try nivodesk. Your Notion tasks stay as they are. |
| set.demo.on | On |
| set.demo.off | Off |
| set.demo.toast.on | Demo mode is on. |
| set.demo.toast.off | Demo mode is off. |
| set.demo.locked | Connect Notion to turn off demo mode. |
| set.demo.timer | Finish or reset the timer first. |
| set.demo.over | Start over |
| set.demo.over.help | Puts the sample tasks and focus sessions back as they were. |
| set.demo.reset | Reset sample data |
| set.demo.reset.done | Sample data is reset. |
| set.account | Sign-in |
| set.device | This device |
| set.device.help | You stay signed in here for 60 days. |
| set.signout | Sign out |
| set.signout.pending | Some focus sessions are still waiting to save. Go online before you sign out. |
| set.version | Version {n} |

## Sign in

| Key | Text |
|---|---|
| sign.title | nivodesk |
| sign.email.label | Email |
| sign.password | Password |
| sign.show | Show |
| sign.hide | Hide |
| sign.button | Sign in |
| sign.busy | Signing in |
| sign.email | Enter your email. |
| sign.empty | Enter your password. |
| sign.wrong | That email or password is not right. Try again. |
| sign.locked | Too many tries. Wait 1 minute, then try again. / Too many tries. Wait {n} minutes, then try again. |
| sign.expired | You have been signed out. Sign in again to continue. |
| sign.out | You are signed out. |

## Setup screens

| Key | Text |
|---|---|
| setup.title | Connect Notion |
| setup.nokey | Your Notion key is missing. Add it to NOTION_API_KEY in the .env file, then check again. |
| setup.nodb | Your Notion database link is missing. Add it to NOTION_DATABASE_ID in the .env file, then check again. |
| setup.noboth | Your Notion key and database link are missing. Add both to the .env file, then check again. |
| setup.step1 | Create a connection in Notion and copy its key. |
| setup.step2 | Open your tasks database in Notion and share it with that connection. |
| setup.step3 | Copy the link to that database. |
| setup.step4 | Put the key and the link in the .env file and save it. |
| setup.readme | The README has each step in detail. |
| setup.check | Check again |
| setup.demo | Try demo mode / Back to demo mode |
| setup and errors on Hostinger | Same text, with "your environment variables on Hostinger" in place of "the .env file" |
| setup.noenv | The .env file is missing. Restart nivodesk to make a new one, then add your details. |
| setup.signin.title | Set your sign-in |
| setup.signin | nivodesk stays locked until you choose an email and password. Set APP_EMAIL and APP_PASSWORD in the .env file, then check again. |
| setup.still | Still missing. Save the .env file and check again. |
| setup.still (on Hostinger) | Still missing. Save your environment variables on Hostinger, wait for the app to restart, then check again. |
| setup.step4 (on Hostinger) | In Hostinger, open Environment variables. Add the key as NOTION_API_KEY and the link as NOTION_DATABASE_ID, then save. |

## Errors

| Key | When | Text | Button |
|---|---|---|---|
| err.key | Notion rejects the key (401) | Notion did not accept your key. Check NOTION_API_KEY in the .env file. | Try again |
| err.database | Not found or not shared (404) | Notion could not find your database. Check the link in the .env file, and share the database with your connection. | Try again |
| err.permission | No permission to edit (403) | Your Notion connection cannot edit this database. Allow it to update and add content in Notion. | Try again |
| err.read | No permission to read (403) | Your Notion connection cannot read this database. Allow it to read content in Notion. | Try again |
| err.busy | Too many requests (429) | Notion is busy. Wait a few seconds, then try again. | Try again |
| err.down | Notion is down (5xx) | Notion is not working right now. Try again in a few minutes. | Try again |
| err.slow | Notion timed out | Notion is taking too long to answer. Try again in a moment. | Try again |
| err.reach | Server has no route to Notion | nivodesk could not reach Notion. Check the internet connection, then try again. | Try again |
| err.maybe | Notion did not confirm a new task | Notion may have added it anyway. Close this form and refresh your tasks before you try again. |  |
| err.server.slow | nivodesk server timed out | The server is taking too long to answer. Try again in a moment. | Try again |
| err.offline | Device is offline (banner) | You are offline. The timer still works, and focus sessions save when you are back online. |  |
| err.offline.load | Request failed, server not answering | You are offline, or the server is not answering. | Try again |
| err.offline.start | App opened offline | You are offline. Your tasks will load when you are back online. | Try again |
| err.online | Back online | You are back online. | |
| err.rejected | Notion rejects a change (400) | Notion did not accept this change. Refresh your tasks, then try again. | Refresh |
| err.gone | Task was deleted | This task is no longer in Notion. | Refresh |
| err.readonly | Property cannot be edited here | This field can only be changed in Notion. |  |
| err.data | Cannot write to data folder | nivodesk cannot save to its data folder. Check that the folder is not read-only. |  |
| err.notfound | Page does not exist | This page does not exist. |  |
| err.unexpected | Anything else | Something went wrong. Try again, or reload the page. | Try again |
| err.nojs | JavaScript is off | nivodesk needs JavaScript. Turn it on in your browser, then reload the page. | |

When a change fails, put `Could not save the task.` before the reason. Example: `Could not save the task. Notion is busy. Wait a few seconds, then try again.`

## Sample data for demo mode

Projects: Client work, Website, Sales, Admin. Statuses: To do, In progress, Blocked, Done. Priorities: High, Medium, Low. Day is counted from today: -2 is two days ago, 3 is three days ahead.

| # | Task | Project | Status | Priority | Day |
|---|---|---|---|---|---|
| 1 | Send the revised proposal to the dental clinic | Sales | To do | High | -2 |
| 2 | Get calendar access from the salon owner | Client work | Blocked | Medium | -1 |
| 3 | Fix the missed call text for the clinic demo | Client work | In progress | High | 0 |
| 4 | Test the booking flow from start to finish | Client work | To do | High | 0 |
| 5 | Write the FAQ answers for the services page | Website | In progress | Medium | 0 |
| 6 | Reply to two new leads from the contact form | Sales | To do | Medium | 0 |
| 7 | Send this month's invoices | Admin | Done | High | 0 |
| 8 | Check the website contact form on a phone | Website | Done | Low | 0 |
| 9 | Prepare questions for tomorrow's sales call | Sales | To do | High | 1 |
| 10 | Record a short demo video for the homepage | Website | To do | Medium | 3 |
| 11 | Write a handover guide for the reminder system | Client work | To do | Medium | 5 |
| 12 | Compare the cost of three text message services | Admin | To do | Low | No date |
| 13 | Set up review requests after each appointment | Client work | Done | Medium | -1 |
| 14 | Update the price list with the new setup fee | Sales | Done | Low | -3 |

This gives: today 6 (2 pending, 2 in progress, 2 completed), 2 overdue, 3 later, 1 with no date.

Sample focus sessions for the chart and history. Skip any that would start later than now.

| Day | Start | Length | Task # |
|---|---|---|---|
| 0 | 9:00 AM | 25 min | 3 |
| 0 | 9:40 AM | 50 min | 5 |
| -1 | 10:00 AM | 50 min | 13 |
| -1 | 2:30 PM | 25 min | No task |
| -1 | 4:10 PM | 25 min | 8 |
| -2 | 9:30 AM | 25 min | 1 |
| -2 | 11:00 AM | 25 min | 3 |
| -3 | 4:00 PM | 25 min | 14 |
| -5 | 10:15 AM | 50 min | 11 |
