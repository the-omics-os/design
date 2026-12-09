# Components: the shared patterns

How the product's shared patterns are built and how they behave. The values come from `tokens/omics.css`; the rules
under them are in `ui.md` (layers, focus, status) and `voice.md` (words). A product keeps one copy of each pattern in
its shared library and never hand-builds one in a page.

Each pattern below gives its anatomy, its states and its words. A state not listed does not exist.

## Rules every pattern keeps

- **A control that is drawn works.** A control that is off says why, in text next to it, and that text is its
  accessible description. A tooltip alone is not enough.
- **Hide what this person can never use here** (no permission, the feature is off). Disable, with the reason, what
  they could use once something changes.
- **Nothing shows under 400 ms.** From 400 ms to 10 s a skeleton or a spinner with a word; past 10 s a sentence and
  a way out.
- **Every empty, error and loading state offers a way forward:** an action, or who can act.
- **A missing value** shows "—", read aloud as "unknown". A value that cannot exist hides its row. A number that
  could not be read is never shown as 0.
- **Words** are sentence case in the source string, with "and" not "&", "…" not "...", and "Retry" for a retry.

## Icon button

- **Anatomy:** one icon, a required name, and a tooltip with the same words on hover and on focus.
- **States:** rest, hover, focus (the ring), pressed, off with its reason, busy (a spinner after 400 ms, the name
  unchanged).
- **Words:** the name says what it does or where it goes ("Copy run ID", "Close"). A count joins the name: "Runs, 2
  of your runs have not ended".

## Menu

- **One body for both doors.** The "…" button and a right-click open the same items in the same order.
- **Anatomy:** an optional heading, items with an icon and a verb, separators between groups, the destructive item
  last.
- **Keyboard:** Enter, Space or Down opens on the first item; the arrow keys move; a letter jumps; Escape closes and
  returns focus to the trigger. An item that is off stays in place with its reason.

## Dialog

- **Anatomy:** a title, an optional description, the body, and the buttons: Cancel on the left, the verb on the
  right.
- **Closing:** by its buttons and Escape, never by an outside click. A form with unsaved text asks before it closes.
- **Busy:** the verb button shows a spinner after 400 ms and the dialog stays open; a failure stays inside the dialog
  with Retry.
- **Focus:** the first field, else the primary button; back to the opener on close.

## Confirm

- **Two forms, one request:** a dialog for a page, and an inline card inside a conversation.
- **Anatomy:** a question that names the thing ("Delete “Liver study”?"), one sentence on what happens, and the
  buttons: Cancel and the verb ("Delete project", never "OK" or "Yes").
- **Destructive:** the verb button is the one red fill on screen, and focus starts on Cancel.
- **Cost:** a cost line appears only with a number from the server.
- **Failure:** the confirm stays open, says "Failed" with the reason, and offers Retry.
- **Requests from an assistant** are shown one at a time. A request not answered counts as declined, and nothing is
  written.

## Status mark

- **Anatomy:** a grey icon and a word: Waiting, Running (a red live dot), Done, Failed (red, with a crossed icon),
  Stopped.
- **Rule:** never colour alone. Green, amber and blue belong to data, not to status.

## Notice

- **Two tones:** information and error. An error has a full 1px red border and an icon; never a coloured side
  stripe.
- **Use it for** a line that stays on the page: why a control is off, what a setting will do, a save that failed
  with the changes kept.

## Empty, error and loading

- **Empty:** a sentence that says what is missing, and one action, or who can act ("Your organization admin adds
  projects.").
- **Error:** a sentence that names what could not be read, and Retry. When older data is still on screen, the error
  is one line above it ("Could not refresh."), and the data stays.
- **Loading:** nothing for 400 ms, then a skeleton in the shape of what comes, or a spinner with a word; after 10 s,
  a sentence and a way out.

## Settings row and save bar

- **Settings row:** the label and its help on the left, the control on the right. It stacks on a narrow screen.
- **Save bar:** shown only while something is unsaved: "Unsaved changes", Discard, Save. A failed save keeps the
  changes and turns Save into Retry. Leaving with unsaved changes asks first.
- **Things that save at once** (a file chosen for a logo) say "Saved" in their own row and never share the bar.

## Usage meter

- **Anatomy:** the label, "X of Y", and a bar.
- **States:** normal; near the limit, the real percent in words ("82% used."); full, the one red bar; unread, "—"
  and no bar.

## Inline rename

- Enter saves and Escape restores the old name. The change shows at once; on failure the old name comes back with a
  notification that says so.

## Copy field

- A value in mono with a copy button. After a copy: "Copied". If the browser refuses, the value is selected so the
  person can copy it themselves.

## Rows and tables

- **The whole row is the target** for its main action, and a clickable row is a focusable control.
- **Row actions** show on hover with a fine pointer, on keyboard focus inside the row, and always on touch.
- **Rows inside a scrolling list** use the inset focus outline, because a ring outside them is clipped.
- **No table forces a minimum width.** On a narrow screen, columns drop in a stated order.
