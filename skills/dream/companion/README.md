# Visual companion

A browser tab for showing mockups, diagrams, and side-by-side options while the
conversation stays in the terminal. It's a tool, not a mode: only questions that
are easier to answer by looking go to the browser.

**Use it for:** UI mockups and layouts, side-by-side visual comparisons, look and
feel, spatial structure (screen flows, state machines). **Stay in the terminal
for:** scope, requirements, trade-offs, API or data choices — anything whose
answer is words. A question *about* UI isn't automatically visual: "what should
the wizard do?" is text; "which of these wizard layouts?" is visual.

## Optional, with signoff

The companion is optional in both `/forge:build` and `/forge:dream`, and it is
expensive: a background server, several rounds of hand-written screens, and the
user's time in a browser. So it never runs without an explicit yes.

- **Suggest it only when it's relevant** — a question whose answer is visual
  (see above). A UI in the task isn't enough on its own.
- **Ask once, just in time,** as its own question with nothing else in it. In
  Claude Code use AskUserQuestion: "Want to see mockups of <the screens> in a
  browser tab? It adds a few rounds of mockups before <the next stop>." Options:
  "No, stay in text" / "Yes, show mockups". Recommend "Yes" only when the layout
  is genuinely open and a wrong guess would mean rework; otherwise recommend
  "No".
- **Nothing starts before the yes:** no server, no screen files.
- **A no is final** for the run unless the user raises it again.
- **Never where nobody can sign off:** not under `/forge:build --auto`, and not
  inside a dream milestone.

## Start

Run in the background (Claude Code: Bash with `run_in_background: true`), with a
fresh session directory:

```sh
python3 <this dir>/serve.py --dir "$(mktemp -d)" --open
```

It prints `{"url", "screens", "events"}` and writes the same to
`<dir>/server-info`. Give the user the **full** URL — the `key` in it is
required. It exits by itself after two idle hours.

## The loop

1. Write a new `.html` file into `screens` with the Write tool — never reuse a
   name (`layout.html`, `layout-v2.html`). The newest file is what the browser
   shows; the open tab reloads by itself.
2. In the terminal: the URL, one line on what's on screen, and the question.
   For a pick between screens, ask it with AskUserQuestion, one option per
   screen option, labels matching the letters on screen; give each option an
   ASCII sketch as its `preview` when the layouts differ in shape.
3. On the next turn read `events` (JSON lines, filter by `screen`): clicks
   are supporting evidence; the user's answer in the terminal wins.
4. Iterate with a new file, or move on. When the conversation returns to text,
   write a short `waiting.html` ("Continuing in the terminal") so a resolved
   choice isn't left on screen.

## Writing screens

Write a **fragment** — no `<html>`, no `<style>` — and the server wraps it in
`frame.html`, which supplies the theme (light and dark) and these classes:

| Class | Use |
|---|---|
| `options` > `option[data-choice]` > `letter` + `content` | A/B/C choices; add `data-multiselect` to the container for multi-pick |
| `cards` > `card[data-choice]` > `card-image` + `card-body` | visual designs side by side |
| `mockup` > `mockup-header` + `mockup-body` | a framed preview |
| `split` | two columns |
| `pros-cons` > `pros` + `cons` | trade-offs |
| `mock-nav`, `mock-sidebar`, `mock-content`, `mock-button`, `mock-input`, `placeholder` | wireframe parts |
| `subtitle`, `section`, `label` | text |

Give clickable elements `data-choice="a"` and `onclick="toggleSelect(this)"`.
Images and CSS placed in `screens` are served at `/files/<name>`.

```html
<h2>Which list layout?</h2>
<p class="subtitle">Notes list for a signed-in user</p>
<div class="cards">
  <div class="card" data-choice="a" onclick="toggleSelect(this)">
    <div class="card-image"><div class="mock-nav">Notes</div>
      <div class="placeholder">one note per row · delete at right</div></div>
    <div class="card-body"><h3>A · Dense list</h3><p>Fast to scan</p></div>
  </div>
  <div class="card" data-choice="b" onclick="toggleSelect(this)">
    <div class="card-image"><div class="mock-nav">Notes</div>
      <div class="placeholder">cards in a grid · delete on hover</div></div>
    <div class="card-body"><h3>B · Card grid</h3><p>Room for previews</p></div>
  </div>
</div>
```

Scale fidelity to the question: wireframes for layout, polish only for
look-and-feel questions. 2–4 options per screen; real content where placeholder
text would hide the problem.

## Keep and stop

Keep the chosen screen: copy its file (and a screenshot, if Playwright tools
are configured) into the destination the calling stage names. Then stop the
server (`kill` the background task) and delete the session directory.
