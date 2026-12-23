# nivodesk design specification

**Changed in version 1.2. This replaces what sections 5 and 6 say about these parts:**
- **Numbers band** is now a row of number tiles, each filled with a dark tint of its own meaning colour, so it stands off the page. A tile keeps its colour at 0. The progress bar fills with completed, then in progress; what is pending stays empty. Tapping a tile changes the list below it; tapping again goes back. The progress tile is first, focus time is last. Today / All tasks beside the clock sets what is counted.
- **Do this next** sits above the lists: one task, lighter than the lists under it, with one main button. It picks from tasks due today or late (in progress, then priority, then date), else any open task. While the timer is on it shows the timer's task without the button. It hides when a number tile is chosen or nothing is open. On a phone the button goes under the name, full width.
- **Overdue rows** on the Dashboard have a Today button that moves the due date to today, with Undo.
- **Daily goal** is a thin bar at the bottom of the focus time tile, teal, then mint when the goal is reached. It is changed in the week panel on Focus (1 to 8 hours, 4 to start) and kept in `data/goal.json`, so all devices share it.
- **Tasks** has date chips with counts, then search and the other selects on one line. Board columns are dark lanes with a border. Cards have a check circle, so completing takes one tap. The list is grouped by Overdue, Today, Later, No date and Completed.
- **History** has one block per day. An open day shows the time per task, then a timeline from morning to night. The newest day starts open.
- **Sign-in** has an email and a password field.

Build this exactly. Labels here are placeholders; the copywriting agent owns final wording. All values are literal because the CSS may not use custom properties. All sizes are px, `box-sizing: border-box` everywhere.

## 1. What makes it nivodesk

1. **Navy, never black.** The live site's header navy `#0B1F2A` is the app background, and every other surface is a step of the same hue.
2. **Mint means "act" or "now".** Site mint `#5EEAD4` with navy text is the main button, the selected item, today's bar and the filled timer. Nothing else is mint except completed work.
3. **The slant.** The logo ribbon leans 26 degrees. The timer's progress ticks lean by the same amount. It is the only shape borrowed from the logo and it does a job. The mark itself appears only in the sidebar and on sign-in and setup.
4. **Site shapes.** Pill buttons, 16px panels with a 1px border, Manrope headings and numbers, Inter for the rest.

No gradients, glow, glass, shadows on panels, coloured side stripes, icon tiles or cards inside cards.

## 2. Colour

### Surfaces and lines
| Use | Hex |
|---|---|
| Well (inputs, segmented track) | `#07161E` |
| App background, sidebar, bottom bar | `#0B1F2A` |
| Panel, board card, dialog | `#102A37` |
| Raised (hover, menu, toast) | `#173746` |
| Pressed | `#1F4557` |
| Selected (nav item, segment, chosen filter) | `#0F3B40` |
| Hairline on app background | `#1C3A48` |
| Hairline and border on panels, dialog, toast | `#274C5C` |
| Control border (inputs, selects, quiet buttons, check circles) | `#6B8C9A` |
| Dialog backdrop | `rgba(4,14,20,.75)` |

### Text and accents, contrast against each surface
| Colour | Hex | Well | App | Panel | Raised | Pressed |
|---|---|---|---|---|---|---|
| Text 1: names, numbers, headings | `#EDF6F6` | 16.7 | 15.4 | 13.6 | 11.4 | 9.3 |
| Text 2: labels, secondary | `#B7CBD1` | 10.9 | 10.0 | 8.9 | 7.5 | 6.1 |
| Text 3: hints, placeholders, seconds | `#93ACB6` | 7.7 | 7.1 | 6.3 | 5.3 | 4.3 no |
| Disabled text (exempt) | `#6A8490` | 4.7 | 4.3 | 3.8 | 3.2 | 2.6 |
| Mint | `#5EEAD4` | 12.4 | 11.4 | 10.1 | 8.5 | 6.9 |
| Teal (marks and past bars, not body text) | `#14B8A6` | 7.4 | 6.8 | 6.0 | 5.0 | 4.1 |
| Control border (needs 3.0) | `#6B8C9A` | 5.1 | 4.7 | 4.1 | 3.5 | 2.9 no |
| Tick not yet reached | `#35596A` | 2.4 | 2.2 | 2.0 | – | – |

"no" means do not use that pair. The unreached tick is quiet on purpose: the time beside it carries the same fact in text.

Other pairs: navy `#0B1F2A` on mint 11.4, on hover mint `#7FF3E0` 12.7, on pressed mint `#3FD6BF` 9.3. Mint on selected 8.3, Text 1 on selected 11.1, Text 2 on selected 7.3. Navy on coral 7.4. The site's deep teal `#007568` is 2.7 on panels, so it is not used in the app.

### Five meanings, used the same way everywhere
| Meaning | Hex | Count | Priority | On panel |
|---|---|---|---|---|
| Plain total | `#EDF6F6` | Today total | – | 13.6 |
| Waiting / next | `#F2C063` | Pending | Medium | 8.9 |
| Moving | `#7DB8FF` | In progress | – | 7.2 |
| Done | `#5EEAD4` | Completed | – | 10.1 |
| Needs you now | `#FF8A7A` | Overdue | High | 6.5 |
| Can wait | `#8FB4C4` | – | Low | 6.7 |

Count and priority share colours but never shape: counts have a round dot, priorities have the bars glyph (section 6), and both always carry a word. The three counts follow the status groups in Notion (so Blocked counts as in progress when Notion groups it there), and Pending + In progress + Completed always equals Total.

### Notion option colours
Used for the status dot, and for a priority glyph whose name is not High, Medium or Low. Option **text** is always Text 1 or Text 2; the hexes below are also safe as text.

| Notion | Hex | App | Panel | Raised |  | Notion | Hex | App | Panel | Raised |
|---|---|---|---|---|---|---|---|---|---|---|
| default | `#A9BCC4` | 8.6 | 7.6 | 6.4 | | green | `#6FD98F` | 9.6 | 8.5 | 7.2 |
| gray | `#93A7B0` | 6.8 | 6.0 | 5.0 | | blue | `#7DB8FF` | 8.2 | 7.2 | 6.1 |
| brown | `#CFA184` | 7.3 | 6.5 | 5.4 | | purple | `#BBA2FF` | 7.8 | 6.9 | 5.8 |
| orange | `#F7A35C` | 8.3 | 7.3 | 6.2 | | pink | `#F593C8` | 8.0 | 7.0 | 5.9 |
| yellow | `#F2CE63` | 11.1 | 9.8 | 8.2 | | red | `#FF8A7A` | 7.4 | 6.5 | 5.5 |

### Banner fills
Demo: fill `#33301F`, text `#EDF6F6` (12.1), icon and link `#F2C063` (7.9). Error and offline: fill `#3A2226`, text `#EDF6F6` (13.3), icon and link `#FFB4A8` (8.6).

## 3. Type

`font-family: Inter, Roboto, Arial, sans-serif` and `Manrope, Inter, Roboto, Arial, sans-serif`. Ship woff2 then woff (Chrome 30 reads only woff).

| Role | Font | Size / line | Use |
|---|---|---|---|
| Timer, Focus | Manrope 700 | 96/104 (phone 80/88) | Countdown |
| Timer, Dashboard | Manrope 700 | 64/72 (phone 40/48) | Countdown |
| Total | Manrope 700 | 40/44 (phone 32/36) | Today's total only |
| Figure | Manrope 700 | 28/32 (phone 24/28) | Other counts, focus time |
| Screen title | Manrope 700 | 24/32 (phone 20/28) | One H1 per screen |
| Clock | Manrope 600 | 24/32 (phone 20/28) | h:mm AM; seconds at 14, Text 3 |
| Section title | Manrope 600 | 17/24 | Panel and dialog titles |
| Task name | Inter 500 | 15/20 | Rows, cards, form values |
| Body, buttons, selects | Inter 400 / 600 buttons | 15/22 | |
| Label, meta | Inter 500 | 13/18 | Smallest text in the app, except chart labels at 12/16 |

- Inputs and selects are 16px on phones, so the browser does not zoom.
- Both fonts have uneven digits by default. Set `-webkit-font-feature-settings:"tnum"; font-feature-settings:"tnum"` on every number. In the countdown and clock also wrap each digit in an inline-block `span` of width `.66em`, centred, so nothing shifts on browsers that ignore it.
- Sentence case. No all-caps labels, no letter-spacing.

## 4. Space, shape, size

- Spacing: 4, 8, 12, 16, 24, 32, 48. Use margins, never `gap`.
- Radii: panel, dialog and toast 16; board card, input, select and segmented track 12; segment 9; buttons and badges 999; bars 4 on top only.
- Lines are always 1px solid.
- Controls: 44 high. Main action (Start, Pause, New task, Save, Sign in) 48. Icon button 44 x 44 with a 20px icon. Neighbouring touch targets 8 apart.
- Icons: inline SVG, 24 viewBox, 1.75 stroke, round caps, `currentColor`. No filled or two-tone icons.
- State changes: `background-color` and `border-color` 120ms. Nothing else moves. Respect `prefers-reduced-motion` where supported.

## 5. Layout

| Width | Navigation | Page padding | Dashboard and Focus |
|---|---|---|---|
| up to 699 | Bottom bar, 56 high | 16 | One column |
| 700 to 959 | Rail, 88 wide | 24 | One column |
| 960 to 1199 | Rail, 88 wide | 24 | Two columns |
| 1200 and up | Sidebar, 216 wide | 32, content max 1240 | Two columns |

Navigation is `position: fixed`; the content has a matching left margin or bottom padding. The page scrolls, panels do not. Page top padding is 20 (phone 12).

A tablet at 1024 x 768 loses about 80 to 120 to browser bars, so everything essential on the Dashboard ends by **y = 600**.

### 5.1 Dashboard, 1024 x 768 (primary): content 936, inner width 888

```
rail 88 | Wednesday, 23 December                              10:42 :07 AM   y 20-64
        | ----------------------------------------------------------------
        |  7        3        2          2          2      |  1h 15m      3    y 76-172
        |  Today   •Pending •In progress•Completed •Overdue| Focus today Sessions
        |  [====pending====|==progress==|==done==]        |
        | ----------------------------------------------------------------
        | [ Today, to do             540 ] 24 [ Focus timer          324 ]    y 188
        | | o name, up to 2 lines  High  | |  | 25 | 50 | Custom        |
        | |                        To Do | |  |        25:00            |
        | | ...5 rows of 60              | |  | /////////////////////// |
        | | Show 4 more                  | |  | [Task              v]   |    
        | [______________________________] |  | [   Start   ] [Reset]   |    y 494
        | [ Overdue                      ] |  [ This week    5h 20m     ]    y 510
        | | ...                          | |  [ M T W T F S S bars      ]    y 700
```

**Numbers band.** Not four matching cards. Today's four counts are one sum, overdue is a different question, and focus is a different unit, so equal boxes would hide how they relate. Instead: one unboxed band on the app background, 96 high, hairline above and below.
- Left part 540, the same width as the task column: Tasks today 116, then Pending, In progress, Completed and Overdue at 106 each. Right part 324, aligned to the timer: Focus today 200, Sessions 124. A 1px hairline 56 high stands before Overdue and before Focus. No lines between the four counts.
- Cell: figure on top, label under it (13/18, Text 2) with an 8px round dot in the meaning colour, 6 before the word. The figures stay Text 1. The Overdue figure turns coral only above 0. Today has no dot.
- Split strip under the first four cells, 418 wide, 6 high, radius 3: pending amber, in progress blue, completed mint, widths in proportion, 2 between parts, minimum 6 for any non-zero part. No tasks: one `#274C5C` strip. It shows how far the day has got at a glance.
- The five counts are links to Tasks with the matching filter. The target is the whole cell, 96 high.

**Task panel.** Header 52 high: "To do today" and a count in Text 3. Five rows of 60, then a 44 high text button "Show 4 more", which expands in place. Completed tasks are not listed here.
**Overdue panel** below, same rows, with "3 days late" in coral in place of status. Three rows, then "Show more". Hidden when there are none (the band already says 0).
**Order inside each list:** in progress first, then High, Medium, Low, then due time.
**Timer panel** 306 high, padding 16: segmented 44, 8, countdown 72, state line 18, ticks 16, 12, task select 44, 12, buttons 48.
**Week panel** 190 high, section 6.

Build the two columns with floats so one source order works at every width. DOM order: timer, then a wrapper with today and overdue, then week. From 960 up: timer `float:right`, wrapper `float:left`, week `float:right; clear:right`. Below 960 no floats.

### 5.2 Dashboard, other sizes
- **768 x 1024** (inner 632): the band becomes two lines. Line 1 has the five counts, 136 + 4 x 124, strip under the first four. Line 2 is 56 high: "Focus today 1h 15m" on the left, "3 sessions" at 316. The timer panel lies flat, 176 high: left half segmented, countdown and ticks; right half task select and buttons, vertically centred. Then today, overdue, week.
- **1366 x 768** (content 1150, inner 1086): left 686, space 24, right 376. The band splits at the same line. Today 146, others 135. Focus 230, Sessions 146.
- **390 x 844** (inner 358): title line shows "Wed, 23 December" and the clock without seconds. The band has two lines: four cells of 89 (Today, Pending, In progress, Completed) with a 358 strip under them, then three cells of 119 (Overdue, Focus today, Sessions) under a hairline. The timer is compact, 152 high: countdown left and Start 132 wide right on one line, ticks under both, segmented under that; no task select (it is on the Focus screen); once started, Reset and the state line take the place of the segmented control. Today's list therefore starts near y = 400.

### 5.3 Tasks
- **Title line** (48 high): "Tasks"; to its right the sync state in Text 3, "Synced 10:38 AM", and a refresh icon button; at the far right the Board / List segmented control (176) and "New task" (primary, 128).
- **Filter line** (44 high, 12 below the title): native selects Project, Priority, Status, Date, 172 wide with 8 between. Leave out any whose Notion property is missing; do not stretch the rest. A filter in use takes the selected fill, mint border and Text 1. "Clear" (quiet, no border) appears only when one is in use. Date options: Any date, Overdue, Today, Next 7 days, No date.
- **Board, 1024**: columns share 888 with 12 between, minimum 208, maximum 340. Four statuses fit at 213 with no sideways scroll. Five or more: 232 each, and only the board scrolls sideways (`-webkit-overflow-scrolling: touch`), with the next column showing at the edge. Each column is part of the page scroll. The completed column shows 10, then "Show more".
- **List, 1024**: one panel, rows of 60. Columns: check 48, name (fills), project 120, priority 104, status select 148, due 104. Header row 36 high, 13/18, Text 2. A missing property removes its column. Below 960 project moves under the name at 13/18.
- **768**: the title line wraps. Line 1 is title, sync, refresh, New task. Line 2 is the segmented control, then the filters on line 3 at 152 each, with Clear at the right of line 2. Board columns 232, sideways scroll, about 2.6 visible.
- **1366**: columns 262 (four statuses), filters 180.
- **390**: line 1 is title, refresh, and a 48 round New task button with a plus (`aria-label`). Line 2 is Board / List at half width and a "Filters (2)" quiet button at half width, which opens the filters in place, two per line. Sync state at 13/18 under them. List rows are 76 high: name, then one line of priority, status and due. Board columns are 296 so the next one peeks in. List is the default on phones, Board elsewhere; remember the choice.

### 5.4 Focus
- **1024**: left 420, space 24, right 444. Left panel, padding 24: segmented (with Custom chosen, a minutes field, 1 to 180, sits below it), countdown 96, ticks 24 high, task select, Start and Reset, state line. Under it, the week panel with "Today 1h 15m" and "This week 5h 20m" as two figures above the bars.
- Right: History panel. Header has the title and a 168 range select: Today, Last 7 days, Last 30 days, Custom dates. Custom shows From and To date fields side by side. Then one line, "9 sessions, 5h 20m", then the list grouped by date.
- **1366**: 500 and 562. **768**: one column at 632, timer then history then week. **390**: one column at 358, countdown 80; date fields 167 each. Start ends above y = 520.

### 5.5 Settings, setup, sign-in
- **Settings**: single column, maximum 640, left aligned, no panels. Four sections (Notion, Fields, Demo mode, Sign out) split by hairlines, 24 above and below. Each row is at least 56 high: label and hint on the left, control on the right (260 wide). On phones the control goes under the label at full width. Connection state is a dot plus a word plus the database name.
- **Setup** (a Notion detail is missing): the same 640 column with no navigation. The missing item names in a plain numbered list, a primary "Check again" and a quiet "Use demo mode".
- **Sign-in**: 960 and up, two halves split by a hairline: the ribbon mark 280 wide centred on the left, the form 340 wide centred on the right. Smaller: mark 72 wide, then the form, starting at 18% of the height. Form: "nivodesk" at 28 Manrope 700, password field, full-width Sign in, error text under the field.

## 6. Components

**Rail and sidebar.** App background, 1px `#1C3A48` right border. Mark at the top: 44 wide on the rail; 36 wide plus "nivodesk" (Manrope 700, 18) on the sidebar. Rail item: 72 x 64, radius 12, icon 22 above a 12/16 label, 4 between items. Sidebar item: 184 x 48, icon 20, 12, label 15. Default Text 2; hover raised; current: selected fill, mint icon, Text 1, `aria-current="page"`. Settings sits with the others, not at the bottom.

**Phone bottom bar.** Fixed, 56 high, app background, 1px top border, four equal items, icon 22 above a 12/16 label. Current item: mint icon, Text 1 label at 600, and a 24 x 3 mint bar at the top edge. Hide it while a text field has focus, or the old Android keyboard pushes it over the form.

**Buttons.** All pill, 600 weight, padding 0 20.
| Kind | Default | Hover | Pressed |
|---|---|---|---|
| Primary | mint, navy text | `#7FF3E0` | `#3FD6BF` |
| Quiet | clear, 1px `#6B8C9A`, Text 1 | `#173746` | `#1F4557` |
| Danger | clear, 1px `#FF8A7A`, coral text | `#3A2226` | coral fill, navy text |
| Icon | clear, no border, Text 2 | `#173746`, Text 1 | `#1F4557` |

Disabled: clear, 1px `#274C5C`, text `#6A8490`, no pointer. One primary per screen, plus one in an open dialog. While saving, the label changes ("Saving") and the button is disabled; no spinner inside it.

**Text, date and select.** Well fill, 1px `#6B8C9A`, radius 12, 44 high, padding 0 12, Text 1. Label above at 13/18, Text 2, 6 between. Hint or error 13/18 below; an error also turns the border coral and starts with a warning icon. Selects are native with `-webkit-appearance:none` and a chevron background SVG (data URI), 36 right padding. Dates are native `type="date"` with a clear icon button beside them; on browsers without a picker, accept typed YYYY-MM-DD and say so in the hint.

**Segmented control.** Well track, 1px `#274C5C`, 3 padding, 44 high in total. Built on radio inputs with labels. Selected segment: `#0F3B40`, 1px mint border, mint text at 600. Others Text 2. The whole track height responds to touch.

**Check circle.** 24 circle, 2px `#6B8C9A`, inside a 48 x 48 target. Checked: mint fill, navy tick. The row stays for the toast's life with its name struck through in Text 3, then leaves.

**Task row.** At least 60 high, hairline between rows, none after the last. Check target 48, name (wraps to 2 lines, then ellipsis with `-webkit-line-clamp`), and a 128 column on the right with priority over status, both 13/18, left aligned so they scan as columns. With the 540 panel the name gets about 320, enough for 80 characters. The name area opens the edit dialog; the full name is in `title`. On phones the right column moves under the name as one line. Hover: raised.

**Priority badge.** No pill. Three bars of 3px, 5, 8 and 11 high, 2 apart, then the word in Text 2. High fills three in coral, Medium two in amber, Low one in `#8FB4C4`; unfilled bars `#35596A`. No priority: show nothing.

**Status badge.** An 8px dot in the Notion colour, 6, then the name in Text 2. No pill. A completed status shows a small tick instead of the dot.

**Board column.** No box. Header 40 high: status dot, name (Manrope 600, 15), count in Text 3, hairline under it. Cards start 12 below, 8 between. Empty column: a 64 high dashed `#274C5C` outline with "No tasks".

**Board card.** Panel fill, 1px `#274C5C`, radius 12, padding 12 12 4. Name 15/20, up to 4 lines, opens the edit dialog. Bottom line 44 high: priority glyph and word, then due date ("Today", "28 Dec"; overdue in coral with a clock icon), and at the right a 44 x 44 move button. That button is a real native `<select>` at `opacity: 0` laid over an arrow icon, listing every status, labelled "Move to". It opens Android's own picker, so moving works with one hand and no drag. Project, when present, is a 13/18 line above the name in Text 3.
Mouse drag is extra: enable `draggable` only after a real `mousemove` without touch. The lifted card is at 60% opacity; the target column's header line turns mint, 2px. A failed move puts the card back and shows a toast.

**Timer.**
- 25 ticks in every length, so each is 4% of the session (one minute at 25). Flex row; tick 8 wide at 324 panel width, 16 high (24 on Focus), `flex:1`, 4 between, radius 2, `-webkit-transform: skewX(-26deg); transform: skewX(-26deg)`, 4 side padding on the row.
- Reached `#5EEAD4`, current `#14B8A6`, still to come `#35596A`. JavaScript changes one class when a tick is reached and one text node per second. No transition, SVG, canvas or animation. Add `role="progressbar"` with values updated once a minute.
- Ready: Text 1 time, Start; Reset disabled. Running: Pause (primary) and Reset; the segmented control and task select are disabled. Paused: time in Text 2, the word "Paused" under it, and Resume. Finished: all ticks mint, "Session saved" with a tick icon under the time, and "Start again". Not saved: "Not saved yet" in coral with "Try again".
- The state line is 18 high and always reserved, so nothing jumps. The page title carries the time while running.
- Leaving the Dashboard never stops the timer. On Tasks and Settings, a running or paused session shows "18:42" in mint under the Focus icon in place of its label.

**Week chart.** One series, Monday to Sunday. Header: "This week" and the total at the right (Manrope 600, 17). Seven equal columns: 16 value label, plot 88 high, baseline 1px `#274C5C`, 20 day label. Bars 24 wide (32 from 1200), bottom aligned, radius 4 on top, heights set in px by JavaScript, minimum 4 for any non-zero day. Past days teal, today mint with its day label in Text 1 at 600. Zero days and days to come have no bar. Every bar has a value ("45m", "1h", "1h15") in 12/16 Text 2, since touch has no hover; so no axis, gridlines, legend or tooltip. Add a visually hidden table with the same seven values. Height scale: the longest day, but never less than 1 hour.

**History list.** Date header 36 high: "Tue, 22 December" in Text 2 at 600, day total at the right. Rows 52 high: start time (80, Text 2), task name or "No task" in Text 3 (one line, ellipsis), length (64, right aligned, Text 1 at 600). Hairlines between rows. 30 rows, then "Show more".

**Dialog.** 560 wide, 48 from the top, panel fill, 1px `#274C5C`, radius 16, padding 24, one flat backdrop, no motion. The overlay scrolls, not the box. Task form: name (textarea, 2 rows) full width; status and priority; start and due date; project; 16 between lines. Footer: Cancel (quiet) and Save (primary) at the right. On phones: full screen, no radius, padding 16, one column, dates side by side, buttons at half width each at the end of the form (not fixed). Focus moves in on open and back on close; Escape and the close icon close it; ask first if there are unsaved changes. Confirm dialogs are 400 wide.

**Toast.** Raised fill, 1px `#274C5C`, 48 high, max 420, 24 above the bottom edge (72 on phones), centred on the content area. One at a time, 5 seconds; "Task completed" has Undo in mint. Errors stay until closed. `role="status"`.

**Banner.** Full content width above the title, 44 high, 13/18, no radius, icon, text, one text link at the right. Demo: "Demo mode. Changes stay in this app." with a Settings link. Sync error: what failed, the last good sync time, "Try again". Offline: "You are offline. The timer still works." Show one only: offline, then error, then demo. In demo mode a small "Demo" word in amber also stays under the mark in the rail, so it is visible while scrolling. The banner adds 44 to every y value above; let the week chart fall below the fold, never the timer.

**Empty, loading, error.** Empty: one Text 2 sentence and at most one quiet button, left aligned in the panel at normal padding; no illustration. Loading: keep the real layout with "–" for figures and three `#173746` bars 12 high (70, 55 and 62% wide) in list rows; no shimmer; only after 300ms. When cached tasks exist, show them at once with "Updating" in the sync state. Panel error: warning icon, a sentence, "Try again"; the rest of the screen keeps working.

**Focus outline.** On every interactive element: `box-shadow: 0 0 0 2px #0B1F2A, 0 0 0 4px #5EEAD4` plus `outline: 2px solid transparent`. Default is on for `:focus`. JavaScript adds `.pointer` to `html` on touch or mouse down and removes it on a Tab key; `.pointer :focus` drops the ring, except in text fields, which keep a mint border.

**Hover.** Only under a `.has-mouse` class set by the first true mouse move, so rows do not stick highlighted after a tap.

## 7. Old browser rules

- Flexbox (with `-webkit-` prefix copies), floats and `calc()` only. No grid, `gap`, custom properties, `clamp()`, `min()`, `inset`, `aspect-ratio`, `sticky`, `<dialog>`, `:focus-visible`, `:is()`, `object-fit`.
- Set `min-width: 0` on flex children that hold task names, or long names push the row wide.
- Do not use percentage heights inside flex items; Chrome 30 ignores them. Set px.
- Add `-webkit-text-size-adjust: 100%` and `-webkit-tap-highlight-color: rgba(94,234,212,.15)`.
- Android text scaling: rows and controls use `min-height`, never a fixed height with clipped text.

## 8. Review checklist

At all four sizes, with 0, 1, 12 and 50 tasks and an 80 character name:
1. At 1024 x 768 the counts, five tasks and the timer with Start end by y = 600 (644 with a banner).
2. The band's inner edge lines up with the space between the columns.
3. No sideways page scroll; only the board scrolls sideways.
4. Four statuses fit the board at 1024. Every move works by touch alone.
5. A missing Project property leaves no gap in filters, list, card or form.
6. Minutes and seconds do not shift the countdown. 180 minutes ("180:00") fits every timer.
7. Mint appears only as the main action, the current item, today, timer progress or completed.
8. Every colour has a word or shape beside it. Tab order follows reading order.
