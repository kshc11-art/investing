# The phone remote rebuilt: plan and pictures (v0.33.0), saved copy

Saved 2026-12-31. The prototype, the plan files and the first code were lost with the session's container before they were pushed; this is what the session's record still held. Delete this folder when the screens are built.
Pictures: `portrait.jpg` (12 screens at 390 px, left to right: 연주, 편집, 드래그, 새 순서, 확인, 고르기 / 블록 넣기, 종류, 모델, 블록, Scene, Rig), `landscape.png`, `detail.jpg` (편집 and 연주 at double size). Approved by the user on 2026-12-29; since then a drop moves by itself (part 2), so the 새 순서 bar with 옮기기 is only for long orders.
Missing: lines 241 to 261 of part 1, the source of the prototype, most of part 2's own text (its decisions are all here). Paths under a scratchpad no longer exist.
Short form in Korean: 21 doc 6.6 and 22 doc 3.2.

Parts: 1 plan of the screens · 2 fast move and drop to move: decisions · 3 rulings and working rules · 4 how to make a move fast (measured) · 5 what public sources say about the unit

---

# Part 1

# v0.33.0 plan: the phone remote rebuilt (second issue, after the check)

Reference prototype (copy markup, class names, tokens and sizes from it; it is written as the ES5 file will stand):
`$SP/v330/final/index.html` (built from `src.html` + `data.js` by `build.py`; open it for the gallery, or one screen by hash: `#play #playld #edit #ro #st #empty #drag #order #gate #run #todo #pick #block #add #addk #model #scene #rig #dev #sys`; `#edit@1.4` draws a screen at text size 1.4). Pictures: `$SP/v330/final/sheet1.png` (390x844), `sheet2.png` (the rest, 320x568, 844x390), `sheet3.png` (text 1.4), single shots in `final/shots/` (`<screen>[_z1.4]_<width>.png`, made by `node shoot.js`, which also prints overflow, targets under 44 px and anything past the right edge). `$SP` = `$SP`. The CSS between `/*CSS-BEGIN*/` and `/*CSS-END*/` in `src.html` is the text of `var CSS` (`#frr` stands for the shadow root's box; the two rules `:host{all:initial}` and `#frr-open{…}` of today's CSS are kept in front of it as they are). The first issue of this plan and its pictures are in `final/v1/`. The check that led to this issue is `$SP/v330/check.md`; what was done with each finding is section 13.

Behaviour that was run, not only drawn:
- the drag gesture: `$SP/v330/feas/drag.html` (36 checks in Chromium, 31 in WebKit), `feas/rot_patch.js`;
- a collected order through `mvGo`, 이어서 and 처음대로 at every stop: `$SP/v330/chk/ord_patch.js` (`ckRun`), `ord_run.py`, `ord_more.py` (42 of 42 stops, 9 of 9 failed PUTs, both ways). **P3 starts from `ckRun`.**
- the slots of a wanted order: `best()` in `$SP/v330/chk/comp.py`.

Repository: `/home/user/investing`, v0.32.1, `web/flexrig.user.js` (7,018 lines, ES5, sections [T1]..[T12], [KN]), tests `tests/test_web.py` (112 groups). Line numbers below are of v0.32.1.

## 0. The direction and why

Direction A (the signal path, solid plates in the colour of the kind), as the user accepted it ("오케이", 2026-12-29), with: collected drags sent by one 옮기기, changing sound accepted, 11 to 40 s accepted, no making of Scenes on switches. Taken from B: the cell is today's table cell button (one tap writes), the landscape grid on its side, the first 옮기기 as the gate. Taken from C: sheets with a grabber, one segmented 켬 · 끔 · 그대로 control, 저장 as the only accent. Dropped: named groups on the phone (section 11).

What the second issue changed in the look (section 13 has the full list):
1. 연주: the Scene now at 120 px with its name under it and the path of the Rig right below; pads as tall as what they say, block names on one line; no counts; `지금` once.
2. The bar holds the Rig name, the 연결 point, 고르기, 다시 읽기, 저장. No ms and no `TST` chip in it (a Rig that reads only shows `읽기만`). The name is cut last.
3. 방금 stays on screen in every state of the dock.
4. The value readout is a 6 px track with a mark at the value.
5. Every button has a pressed state; a cell is dimmed from the tap until it is read back.
6. Landscape: a tray, an order or a run is one 44 px line in place of the band of the Scene now, so nothing lies over the chain.
7. The gate says one thing large, one thing in the warning colour, the rest small.
8. A song Rig, a new Rig, a free slot inside the chain, a two-state Scene, `A3 다시 부르기` are drawn (`#ro #empty #st`).

## 1. What changes for the person

| Screen | Before | After |
|---|---|---|
| Frame | title, chip and 연결 on two lines; at the bottom 방금, a row of 다시 읽기 · 블록 넣기 · 저장, then text tabs (about 150 px) | one 52 px bar: Rig name, 연결 point, 고르기, 다시 읽기 (sign), 저장 (or 복사본 만들기 on a song Rig); at the bottom one 방금 line and a 56 px tab bar with four signs |
| 연주 | empty upper half, three slabs | the Scene now at 120 px, the path of the Rig as lit plates, three pads that say what each Scene turns on |
| 편집 | 체인 or Scene 표 behind a switch; a block is a grey box with a line of words | one view: IN → OUT down a cable, a plate per block in the colour of its kind, the Scenes as columns of marks, the Scene now as a band; a grip on every row; 블록 넣기 and 사이에 넣기 at the end of the cable |
| 블록 | ring dials, boxed − / + | a value over a track in the kind's colour with a mark, − / +; the same pages, swipe and typing |
| 블록 넣기 | 136 names A~Z | 12 kinds in signal order, each with its sign; a kind opens its names; search over all |
| 모델 (Amp Type …) | a native list of 53 in the unit's order | a list by maker with the original under each name, search, jump chips |
| 여러 개 | one block, one Scene at a time | 고르기: tick blocks and Scenes, then 켬 · 끔 · 그대로, 고른 Scene에서만 켬, 빼기 |
| 순서 | 앞 칸 · 뒤 칸 in the block sheet behind a switch at the bottom of the page | drag the grip; drops collect; one 옮기기 with the time before it; the first one shows what is unproven |
| 긴 작업 | a line | a panel with each block and the time left; 멈춤 in the bar |
| 확인할 것 | a box of text | a short fact and two buttons per item |

## 2. Design system

### 2.1 Tokens (on `#frr`, the first rule of `var CSS`)

```
--bg:#0b0b0d; --surf:#141417; --raise:#1d1d22; --up:#2b2b32; --sheet:#141417; --line:#26262c; --cable:#3d3d46;
--text:#f3f3f5; --sub:#adadb6; --label:#8d8d97;
--acc:#e3d2a6; --ink:#1b170d;                      /* the one brand pair: 저장 with a change, the 지금 mark */
--warn:#ffc53d; --bad:#ff7a6e; --ok:#57c98c;
--k-wah:#a8d551; --k-pitch:#dc7fe3; --k-comp:#5f9ff0; --k-drive:#f0843f; --k-eq:#9fb4cc; --k-amp:#ee6a81; --k-cab:#c29b76;
--k-mod:#a093f6; --k-vol:#7f8695; --k-delay:#3fc4d6; --k-reverb:#57c98c; --k-voc:#d59bb0; --k-etc:#8d8d97;
--z:1;                                             /* text size, 1 to 1.4: every font size is calc(Npx * var(--z)) */
--f1:11; --f2:13; --f3:15; --f4:17; --f5:22; --f6:34 (each × --z); --f7:120px (84 at 320, 64 in landscape; the Scene now on 연주, min(--f7, 31vw))
--pad:16px; --rh:48px; --cw:44px; --hw:44px; --pl:36px; --bar:52px; --tab:56px;
```
Spacing steps 4 · 8 · 12 · 16 · 24. Radii: 5 (tags), 10 (plate, segment), 12 (button), 14 (wide button), 20 (sheet, pad). Font `-apple-system,"Apple SD Gothic Neo",Inter,"Noto Sans KR",system-ui,sans-serif`, weights 400 · 500 · 600 · 700, `word-break:keep-all`, numbers `tabular-nums`.

Text size: the remote sets `--z` nowhere in this release (1). It exists so that "text 1.4" has one meaning that a test can set (`#frr{--z:1.4}`), and so that bars and rows are written to grow: `min-height`, never `height`, on the bar, 방금, rows, heads, 저장. Page zoom in Safari (aA 140 %) makes the viewport narrower instead (390 → 279 px): the 320 rules (`max-width:359px`) take that.

Contrast (WCAG, measured): text on bg 17.7; sub on bg 8.8, on up 6.3; label on bg 6.0, on surf 5.6, on raise 5.1 (label is never set on `--up`: 4.3); ink on acc 11.9; warn 12.5, bad 7.7, ok 9.5 on bg. `--cable` (1.8 on bg) and `--line` are the cable and hairlines only: **nothing a finger presses and no state is drawn in them**. The empty tick, the box of 모든 Scene, an unpicked Scene head while picking and a grip that may not move are `--label` (6.0).

### 2.2 Type
120 Scene now on 연주 (84 at 320, 64 in landscape) · 34 pad id, the unit's name on 기기 · 22 Scene name on 편집, sheet title, the gate's large line · 17 block name, wide button, value · 15 body, button, pad name · 13 second line, hint, legend, pad list · 11 tags, tab labels, IN/OUT, Scene names in the head (capped at 12 px whatever `--z`). Nothing under 11.

### 2.3 Surfaces
`--bg` the page and the dock. `--surf` the band of the Scene now, pads, sheets, the Rig now on the Rig tab. `--raise` a quiet button, a lifted row, search, every pressed button. `--up` the pressed segment and cell, the pad now, a track. No box round a row; rows are told apart by the plate and the hairline rhythm. No gradient but the track fill and the switch knob (both flat colour stops), no glow, no shadow but under a lifted row.

### 2.4 Kinds: sign and colour
Signs are drawn once in the table `SG` (24 box, stroke 1.75, round caps and joins, no fill), drawn by `sg(id, px)`; the paths are in `src.html` (`var SG = {…}`) and are final.

| id | 이름 | n | sign | colour | on bg |
|---|---|---|---|---|---|
| wah | 와우·필터 | 8 | resonant peak | #a8d551 | 11.5 |
| pitch | 피치 | 9 | up and down arrows | #dc7fe3 | 7.7 |
| comp | 컴프·게이트 | 9 | knee | #5f9ff0 | 7.2 |
| drive | 드라이브 | 29 | clipped wave | #f0843f | 7.6 |
| eq | EQ | 9 | three faders | #9fb4cc | 9.2 |
| amp | 앰프 | 5 | amp head | #ee6a81 | 6.6 |
| cab | 캐비닛 | 4 | speaker | #c29b76 | 7.7 |
| mod | 모듈레이션 | 23 | two waves | #a093f6 | 7.5 |
| vol | 볼륨·루프 | 6 | wedge | #7f8695 | 5.4 |
| delay | 딜레이 | 14 | fading repeats | #3fc4d6 | 9.4 |
| reverb | 리버브 | 7 | spreading arcs | #57c98c | 9.5 |
| voc | 보컬·신스 | 13 | microphone | #d59bb0 | 8.6 |
| etc | 그 밖 | 0 | diamond | #8d8d97 (outline only) | 6.0 |

The same figure holds for the dark sign on the lit plate. 볼륨·루프 is the quietest plate on purpose (the least important block was the brightest); 보컬·신스 left the greys so that EQ, 볼륨 and 보컬 are three colours. Colour is never the only carrier: the sign, the name, the kind's name on the second line and in the row's `aria-label` are always there. The colours are ours; the unit's own block colours are not known (H-47).

The plate `<i class="pl k-<id> [off|kep|emp|unk|nr] [sm|xs|big]">svg</i>`: 36 px (28 at 320; `sm` 28, `xs` 20, `big` 44), radius 10. Lit (켜짐) = filled with `--k`, sign `#0b0b0d`. `off` (꺼짐) = bg with a 1.5 px outline and the sign in `--k`. `kep` (a Scene stores 그대로; 연주 and Rig only) = `--up` with the sign in `--k`. `emp` = dashed outline with a plus. `unk` / `k-etc` = grey outline. `nr` (켜짐 not read yet on this page) = lit at .5 opacity. **Class names `kp`, `lg`, `mid`, `two` are not used for anything new**: they are today's knob pager, legend, frame and two-state cell.

### 2.5 Marks for what a Scene stores
`●` 켬: 14 px filled. `○` 끔: 14 px ring, 2 px. `–` 그대로: 14 x 2 px. In the band of the Scene now they are `--text`, elsewhere `--sub`, on a Rig that reads only `--label` at .45 (the buttons are disabled). In segments and the legend the same marks at 12 px (`<i class="mk m1|m2|m0">`). The word stays in every cell button (font-size 0) and in `aria-label`. A two-state Scene keeps today's `<span class="c two">두 상태</span>` (11 px, `--label`).

### 2.6 Buttons
`.pri` white on black, the one strong action of a sheet or bar. `.acts .pri[data-a=save]` is the accent; `.idle` when there is nothing to save. `.acts [data-a=copy]` (복사본 만들기) and `.acts [data-a=halt]` (멈춤) are white. `.ghost` outline. `.dg` red outline (빼기). `.wide` 52 px tall. `.tx` text button in the bar. `.ib` sign button. `.duo` a pair of buttons side by side. Every button 44 x 44 at least (the pills in the bar are 32 tall with an `::after` that makes the target 44).

Pressed (`:active`, not disabled): any button goes to `--raise`; a segment, a cell and a Scene head to `--up`; `.pri` to .7 opacity; a pad to `--up`. A cell that was tapped carries `.wt` (.35 opacity) until its value is read back (`VIEW.cellCls`, section 8).

### 2.7 Motion
Rows slide 160 ms ease-out while a row is dragged; the spinner of the step on its way. Nothing else moves. `prefers-reduced-motion`: rows jump, the spinner stands.

### 2.8 States
On `#frr` (set through `VIEW.frrCls()`, section 8): `ro` (the Rig reads only: no grips, no 고르기, no tail rows, cells disabled), `sel` (고르기), `ordp` (a new order stands: cells, Scene heads, Scene 음량, the tail rows at .45), `busy` (a run: the chain at .45, no pointer, 저장 and 고르기 hidden, 멈춤 in the bar), `dk` (the dock holds a tray, an order bar or a run panel), `[data-tab]`. On rows and cells: `.r.lift`, `.r.mvd` (slot changes in the new order), `.r.pk`, `.c.x` (picked cell), `.c.wt`, `.r.wn` (in 확인할 것: 2 px `--warn` ring round the plate), `.hd.no` (a block that may not move: a lock in `--label`). `button:disabled` .45, focus ring 2 px `--text` offset 2.

## 3. Screens

Sizes at the three viewports unless a row says otherwise: 390x844 as the tokens; 320x568 (`max-width:359px`): `--pad:10px; --pl:28px; --f7:84px`, the second line of a row (`.cvk`) and `.nd` hidden, names 15 px on up to two lines; 844x390 (`orientation:landscape and max-height:500px`): `#frr` is a grid, `.dock{display:contents}`: the tabs are a 64 px rail on the left over the full height, the bar 44 px, 방금 a line at the bottom of the right part, a tray / order / run one 44 px line at the top of the right part. Nothing is `position:fixed` there, so the frame's safe-area padding holds for all of it.

### 3.1 Frame (`build()` of the remote, `frame()` in the prototype)

```
<div id="frr" role="dialog" aria-label="Flex Rig 리모컨" data-tab="edit" class="[ro] [sel] [ordp] [busy] [dk]">
 <header class="bar"><h1 id="frr-rn">TST-YOU</h1><span id="frr-chip" class="chip w|ro|stop">TST · 고칠 수 있음</span>
  [<button id="frr-td" class="chip stop td" data-a="todo" aria-label="확인할 것 2건 보기">확인할 것 2</button>]
  <span id="frr-cn" aria-hidden="true">연결됨 186ms</span><span id="frr-st" class="vh" role="status"></span>
  <button class="tx sl" data-a="sel" aria-pressed="false">svg<span>고르기</span></button>
  <div class="acts"><button class="ib" data-a="reload" data-busy aria-label="다시 읽기">svg<span class="vh">다시 읽기</span></button>
   <button class="pri" data-a="save" data-can="save" aria-label="Rig 전체 저장">저장</button><button class="pri" data-a="copy" data-can="copy" hidden>복사본 만들기</button></div></header>
 [<p class="nt">…today's line and link, when the page is not /api/v1…</p>]
 <div class="mid"><div class="scr"><div id="frr-lk" hidden></div> …four .tabp panes… </div>
  <div id="frr-veil" class="veil" data-a="shut"></div><section id="frr-sh" class="sheet" role="dialog" aria-label="…"><div class="grab"></div><div id="frr-pn"></div></section></div>
 <footer class="dock [has]"><p id="frr-last" class="last"><b>방금</b> …</p><div id="frr-dk" hidden></div>
  <nav id="frr-tabs" class="tabs" role="tablist" aria-label="리모컨 탭">4 x <button role="tab" id="frr-tab-play" data-a="tab" data-v="play" aria-selected>svg 연주</button></nav></footer>
</div>
```
- **The bar.** `h1` is `flex:0 1 auto; min-width:3em` and is cut last. The word of 고르기 wraps under its sign and out of sight when the bar is short (`.sl`: `flex-wrap:wrap; height:44px; overflow:hidden`), so it shows whole or not at all, and the sign stays. 저장 and 다시 읽기 never shrink. With `#frr-td` in the bar 고르기 is hidden. Measured: no part past the right edge at 320, 390, 844 and at `--z:1.4` (TST-YOU whole at 390 and 320; TST-HYSTERIA whole at 390, cut at 320).
- **The chip** keeps today's three states and today's words as its text (`chip()` :691 unchanged; about 19 test lines read them). `.w` (`TST · 고칠 수 있음`) is visually hidden: the name starts with TST- and 저장 stands there. `.ro` shows `읽기만`, `.stop` shows `멈춤` (CSS `font-size:0` and `::before`), in the place right of the name.
- **연결**: `#frr-cn` keeps today's text for the tests; only a 6 px point shows (`--ok`). Not connected (`#frr-cn.bad`, set where today's text is set): the point in `--bad` and the words `연결 끊김`. The time of one read stands on 기기 (3.9).
- **`.acts`** moves from the dock into the bar and holds, in this order, 다시 읽기 (first, as the tests' `.acts button` means it; `el.rd`), 저장, 복사본 만들기 (`el.copy`, `drawLock` :1217 unchanged: it shows one of the two). 고르기 stands before `.acts`, outside it. `[data-a=put]` leaves `.acts` for the end of the chain.
- **멈춤 is one button**: `sync` (:883) turns 다시 읽기 into `data-a="halt"` while `S.job` is set, as today. P0 changes `sync` to set the text of the inner `span` (not `textContent` of the button, which would remove the sign); the CSS draws `[data-a=halt]` as the white pill `멈춤`. The run panel has no second button.
- **The dock** always holds 방금 (`#frr-last`, never removed, never hidden) and the tabs. `#frr-dk` holds what `VIEW.dock()` returns (the tray 3.6, the order bar 3.7, the run panel 3.10); with it `.dock.has` hides the tabs in portrait (they would end the mode) and keeps them in landscape (the rail). `going`, `lastLine`, `mvSay` write to `#frr-last` as today.
- **Sheets**: `behind()` (:924) also closes off `.bar` (`inert`, `aria-hidden`) while a sheet shows, and `keys()` (:6956) keeps its Tab ring of the sheet and the dock. `sheet(kind)` scrolls to `el.grid.offsetTop` as today (`#frr-grid` stays, 3.2). `sheet(kind, label)` sets the sheet's `aria-label` (`Graphic EQ 블록`, `블록 넣기`, `Amp 모델`, `Scene A3 LEAD`, `블록 옮기기 확인`).
- 저장 and 고르기 hide on 연주 and 기기, 고르기 on Rig and on a Rig that reads only (CSS by `data-tab` and `.ro`).

Hooks kept: every id above that exists today (`frr-rn`, `frr-chip`, `frr-td`, `frr-cn`, `frr-st`, `frr-lk`, `frr-sh`, `frr-pn`, `frr-veil`, `frr-last`, `frr-tabs`, `frr-tab-*`, `frr-t-*`), `data-a` tab · reload · halt · save · copy · todo · shut, `data-can`, `data-busy`, the class `.acts`, the chip's and 연결's words.

Copy: `고르기`, `다시 읽기` (label), `멈춤`, `저장`, `복사본 만들기`, `읽기만`, `연결 끊김`, tabs `연주 편집 Rig 기기`, `방금`.

### 3.2 편집: one view

```
<div id="frr-t-edit" class="tabp" role="tabpanel">
 <div id="frr-ev" class="ev" hidden>…the two view buttons, kept for the tests (section 7)…</div><div id="frr-ebox">확인할 것 (3.11)</div>
 <section id="frr-now" class="now" aria-label="지금 Scene"><div class="nn"><em>지금</em><b>A3 LEAD</b><span class="nd">배정과 다름 <b>4</b></span></div>
  …VIEW.now as today: <div data-gs="8" data-gk="Gain" title="…"><button data-a="gain" data-v="-1">−1</button><output data-gv>+1.0 dB</output><button data-a="gain" data-v="1">+1</button></div> or its reason line <p class="gp" data-gi="1">…</p></section>
 <div id="frr-grid" class="grid">
  <div id="frr-sc" class="hrow k3"><span class="corner tools"><button class="scp" data-a="scope" data-v="all" aria-pressed="false">…today's inner html…</button>[Bank A / B, today's]<span class="lg" aria-hidden="true">legend</span></span>
   3 x <button class="sh [now]" data-scene="3" aria-current="true" aria-label="Scene A3 LEAD (지금 Scene)"><b>A3</b><span>LEAD</span><em>지금</em></button><span class="hsp"></span></div>
  <div id="frr-ch"><div id="frr-cv" class="cv k3">
   <div class="r amp"><span class="nm">앰프 A/B</span> 3 x <button class="c ab [cur]" data-a="cell" data-cell="3:ab" …>B</button><span></span></div>
   <p class="cvio">IN<span class="lg" aria-hidden="true"><i class="mk m1"></i>켬<i class="mk m2"></i>끔<i class="mk m0"></i>그대로</span></p>
   per block: <div class="r" data-kind="drive">
     <button class="cvr [off]" data-slot="3" aria-label="3번 칸 Palace OD 드라이브 지금 꺼짐"><i class="pl k-drive off">svg</i><span class="cvm"><b>Palace OD</b><span class="cvk">3 드라이브<em class="cvo">꺼짐</em></span></span></button>
     3 x <button class="c on|off|keep [cur]" data-a="cell" data-cell="3:3" aria-label="A3 3 Palace OD 켬">켬</button>  (a two-state Scene: <span class="c two">두 상태</span>)
     VIEW.rowTail(s): <button class="hd [no]" data-a="drag" data-v="3" aria-label="Palace OD 순서 바꾸기 · 3번 칸">svg grip</button></div>
   a free slot inside the chain: <div class="r gap"><button class="cve" data-slot="7" aria-label="7번 칸 빈 칸">7번 칸 · 빈 칸</button></div>
   <div class="r emp"><button class="cvx" data-a="put" data-can="edit" aria-pressed="false"><i class="pl emp">+</i><span class="cvm"><b>블록 넣기</b><span class="cvk">빈 칸 3</span></span></button>
     <span class="cvf"> per free slot after the last block <button class="cve" data-slot="12" aria-label="12번 칸 빈 칸">+12</button></span></div>
   <div class="r gapgo"><button class="cvx" data-a="gap" data-can="edit" aria-pressed="false"><span class="cvm"><b>사이에 넣기</b></span><i class="try">시험 기능</i></button></div>
   <p class="cvio">OUT</p></div></div></div>
 [<div class="agb"><button class="wide" data-a="again" data-can="edit">기기에서 A3 다시 부르기<small>바꾼 배정 듣기</small></button></div>]
 <div id="frr-etools">시험 기능 switch (data-a="mvsw"), as today</div></div>
```
- **One DOM for both of today's views.** `#frr-grid > #frr-sc + #frr-ch > #frr-cv`: today's wrapper, head and both row boxes, nested. So `#frr-cv [data-slot]`, `#frr-ch .r`, `#frr-ch .two`, `#frr-ch [data-a='again']`, `#frr-grid [data-slot='9']` and `el.grid.offsetTop` all resolve to the single view. `drawGrid` (:791) keeps the head (`#frr-sc`) and no longer draws rows into `#frr-ch`; `cvHtml` ([T8]) draws `#frr-cv` in both views.
- The grid: `.hrow` and `.r` share `grid-template-columns: minmax(0,1fr) repeat(n, 44px) 44px` (classes `k3 k2 k1 k0` for the Scene columns shown; with more than three Scenes today's Bank A / B button stays in the corner). Rows 48 px (`min-height`). The head row is sticky.
- The cell button is today's (`cellHtml` :872): same `data-cell`, `data-a="cell"`, `data-can`, disabled rule, label and click path (`ACT.cell`, `ACT.cellAll` with 모든 Scene). Only its look is the mark.
- The row button `.cvr` is today's chain row: `data-slot`, the label of `cvLabel` with the kind's name added, `.cvo` with 켜짐 / 꺼짐 / … / ?. `.cvs` (the line of words `A1 켬 · A2 켬`) and `.cvn` are gone: the cells and the second line say it. `.cvo` shows only when 꺼짐, set apart by a gap (no dot: `3 드라이브  꺼짐`).
- **The plate keeps what was last known.** `cvWord` (:5322) gives `…` whenever the read number or the Scene changes; drawing that as grey would put all colours out and bring them back one by one at every 다시 읽기, added block and Scene call. So: the plate is lit or `off` by the last value read for that path on this page, whatever its read number (`CV.on[path].v`); never read on this page: `nr` (lit at .5); `unk` only for `?` and for a block the list does not know. `cvShow` (:5380) updates the plate's class too, not only `.cvo`. The word in `.cvo` and in the label stays today's.
- `배정과 다름 n` (`.nd`): the number of blocks whose 켜짐 is not what the Scene now stores (켬 with false, 끔 with true; 그대로 never counts). Shown only when **`!cvNext()`** (every block read for this read of the screen and this Scene: `api.fs` marks all as not read at a Scene call, :5515, so the count never compares old values with a new Scene) and n > 0. **0 requests added.** Nowhere else.
- `scope`: the button and its inner html stay as today; CSS hides both (`font-size:0`) and draws a 14 px box in `--label` and the fixed word `모든 Scene`, ticked when `aria-pressed=true`.
- A Scene head tap opens the Scene sheet (`rscene`, as today).
- **Free slots.** A free slot before the last block stays where it is, as a thin 44 px row that is one button (`.r.gap`, today's `.cve[data-slot]`; it opens 블록 넣기 for that slot): it decides what a drag costs, so it is shown. The free slots after the last block are the tail row: 블록 넣기 (`[data-a=put]`, today's) and `+12 +13 +14` three to a row under the Scene columns, as many rows as it takes (a new Rig has 14: `#empty`; `remote_open` waits for slot 14 as before). 사이에 넣기 is its own row under it (section 6.3), shown while the chain holds a block and a free slot.
- `A3 다시 부르기` (`agBar` :5529) stays: a sticky bar at the bottom of the pane, above the dock, with the same button and rule as today; it also shows after a batch of 고르기 that changed the Scene now.
- A Rig that reads only (`#ro`): no grips (an empty cell), cells disabled, no tail rows, `Scene 음량 없음` or today's reason line in the band, no 고르기; the bar shows `읽기만` and `복사본 만들기`. As today (v0.31.0) a song Rig has no reason box; `#frr-lk` shows for the other reasons with today's words.
- Landscape: the same markup. `#frr-t-edit` is a grid `108px 1fr`; `#frr-grid` and `#frr-ch` are `display:contents`; `.hrow` becomes the left column (legend 88 px, the Scene names 44 px each, 모든 Scene 44 px); `.cv` is a row of columns `flex:1 0 46px` that scrolls sideways (plate on a horizontal cable, name 11 px on two lines broken between words, the cells 44 px, the grip 44 px with its sign turned); a free slot inside is a 46 px column; the tail is 블록 넣기 with `+n` three to a row; the band of the Scene now is a row; `.agb` spans the width.
- 320: rows 48, plate 28, name 15, no second line; the list scrolls under the sticky head.

Copy: `지금`, `배정과 다름 4`, `Scene 음량`, `Scene 음량 없음`, `모든 Scene`, `앰프 A/B`, `IN`, `OUT`, `켬 끔 그대로`, `블록 넣기`, `빈 칸 3`, `7번 칸 · 빈 칸`, `사이에 넣기`, `꺼짐`, `두 상태`, `기기에서 A3 다시 부르기`, `바꾼 배정 듣기`.

### 3.3 연주

```
<div id="frr-t-play" class="tabp"><div id="frr-pl-nav"> VIEW.rigNav as today (:4781):
   Rig 불러오기 꺼짐: <div class="rnv off"><span class="rnp">Rig 2/3</span><button data-a="tab" data-v="rig">Rig 목록</button></div>
   켜짐: <div class="rnv"><button class="rnb" data-hold…>‹<span>LEMON</span></button><span class="rnp">2/3</span><button class="rnb" data-hold…><span>YOU</span>›</button></div><p class="hint">이전·다음 Rig: 길게 눌러 불러오기 · 기기 목록 순서</p></div>
 <div id="frr-pl-sc"><div class="plh"><p class="plnow"><em>지금</em><b>A3<span>LEAD</span></b></p>
   <p class="plm">앰프 <b>B</b></p>
   <div class="strip" aria-hidden="true">a plate per block (28 px), an 8 px ring per free slot</div></div>
  <div class="pad k3"> per Scene <button class="pb [now]" data-a="plfire" data-v="3" data-can="play" aria-current="true" aria-label="Scene A3 LEAD 부르기 (지금 Scene)"><b>A3</b><span>LEAD</span><em>지금</em>
    <i class="pdl" aria-hidden="true"> up to 5 x <i class="on"><i class="pl xs k-drive">svg</i><span>Palace OD</span></i></i>[<small>앰프 <b>B</b></small>]</button></div></div>
 <div id="frr-pl-tools"></div></div>
```
- The Rig stepper is today's markup and rule: without `‹ ›` while Rig 불러오기 is off (they would do nothing), with the two Rigs' names and the 600 ms hold when on (`#playld`). Only the CSS is new.
- Everything else is drawn from what 연주 reads today (the chain, the Scenes): **no block is read, 0 requests added**. So the strip and the pads show what a Scene *stores* (켬 lit, 끔 outline, 그대로 `kep`), not 켜짐 / 꺼짐, and there is no `다름`, no count and no dB here.
- `.plh` (the Scene now, `앰프 B`, the strip) is centred in what is left above the pads. `.plm` shows only when the Scene now stores an amp side.
- `.pdl`: the blocks whose mode is not the same in every one-state Scene, in chain order, at most 5 (then a line `+n`, `.more`), each on one line: `xs` plate and name at 13 px, cut with `…` when too long; lit with a `--text` name where this Scene stores 켬, outline with a `--label` name where 끔, `kep` where 그대로. No difference at all: the pad shows id and name only. `앰프 A` at the bottom only when the Scenes do not all store the same side. At 320 the names hide and the plates wrap.
- Pads: as tall as their content, at least 132 px, at most 264; radius 20; the pad now is `--up` with a 2 px `--text` ring (its `<em>지금</em>` is kept for VoiceOver and hidden: `지금` shows once, at the Scene now). A two-state Scene keeps today's pad (`.pb.two`, outline, its words). With Bank B in use today's Bank button stays above the pads.
- Landscape: left 5/12 (Rig stepper, Scene now at 64 px on one line, `앰프 B`, the strip at the bottom), right 7/12 the three pads at full height; `Rig 목록` hides (the rail has Rig).
- Hooks kept: `frr-pl-nav`, `frr-pl-sc`, `frr-pl-tools`, `.rnv`, `.rnp`, `.rnb`, `data-a` rignav · plfire · tab, `data-hold`, the labels of the pads, `aria-current`, 기기 따라가기's draw path.

Copy: `Rig 2/3`, `Rig 목록`, `지금`, `앰프 B`, 방금 `A3 LEAD 부름`.

### 3.4 블록 sheet and the values (what happens to [KN])

Decision: **[KN] stays as it is**: pages of six (2 x 3) in the pager `#frr-kp` (class `kp`), the head `#frr-kph` with `‹ ›` (`data-a="pg"`), `KN.pg`, the swipe, the dial button `.nb.kd` (`data-a="num"`: a tap types a number; after `KN_REST` a vertical drag of 200 px turns the whole range through `send`), `− / +`, the hidden range input, `enumSet`, `tg`. `rowHtml` keeps its markup; two additions only: class `zero` on `.kdi` when the range crosses 0, and the pips `<i class="kpd" aria-hidden="true"><i class="on"></i><i class="com"></i></i>` in `#frr-kph` (filled = 값 pages, ring = 블록 공통 pages; `knHead` moves `.on`). The look is CSS: `.kdi` is a 6 px track filled to `--a` in the kind's colour (from the centre tick for `zero`) with a 4 x 16 px mark in `--text` at the value, the value at 17 px above it. The mark is what a ±1 dB change moves visibly; the track is not dragged sideways (that turns the page), which is why it has no round thumb. Why not one long list of sideways sliders: it fights the sheet's scroll, an Amp has 52 keys, and w45_knob, w39_num and the drag checks at test_web.py:10484 and :14747 drive exactly this pager and this vertical drag.

```
<div class="bh k-eq"><i class="pl k-eq off big">svg</i><h2><small>8번 칸 EQ</small>Graphic EQ</h2><button class="tg" data-a="on" aria-pressed="false" aria-label="지금 꺼짐">꺼짐</button><button data-a="shut">닫기</button></div>
<div class="bnav">‹ 7 Volume … 9 BBD Delay ›</div>           (VIEW.blockNav, as today)
[<div class="sec"><h3>모델</h3><button class="mdl" data-a="mdopen" data-k="Type"><span><b>82 Lead 800 100W</b><small>Marshall JCM800 (Normal)</small></span>svg next</button> + rowHtml('Type') with its select in class vh</div>]   (P1; only for the blocks and keys of 4.3)
<div class="sec k-eq">#frr-kph + #frr-kp (VIEW.knobs)</div>
<div class="sec" id="frr-bsc"><h3>Scene 배정</h3> per Scene <div class="row srow" data-bs="1"><div class="rl"><b>A1 CLEAN</b>[<em>지금</em>]</div><div class="seg" role="group">3 x <button data-a="sm" data-v="1" aria-pressed><i class="mk m1"></i>켬</button></div></div> … 모든 Scene row … <button class="wide ghost" data-a="bsnow">지금 Scene에서만 켬</button></div>
<div class="sec"><h3>자리 <i class="try">시험 기능</i></h3><div class="row3">[앞 칸][뒤 칸][하나 더]<button class="dg" data-a="rm" data-can="edit">빼기</button></div></div>
```
The head wraps (the switch and 닫기 go under a long name; a name never breaks inside a word). `.bh` and the values `.sec` carry `k-<id>` so the track takes the colour. Hooks kept: `data-a` on · shut · blk · pg · dn · up · num · tg · sm · bsnow · mv · dup · rm, `data-k`, `data-bs`, `#frr-bsc`, `.kc`, `.kd`, `.kp`, `.kpg`, the words 켜짐 꺼짐 닫기 값 블록 공통 Scene 배정 모든 Scene 자리 빼기 하나 더, and the save line (`saveLine`). 앞 칸 · 뒤 칸 · 하나 더: section 6.3.

### 3.5 블록 넣기, Scene sheet
블록 넣기: section 4.2. Scene sheet (`data-a` again/fire, gain, ab, sm, sccopy, scswap kept; same sections as today): title `A3 LEAD` over `Scene A3 · 지금`; `기기에서 A3 다시 부르기` (`.pri.wide`); `Scene 음량` with its source line and −1 / +1 (today's `[data-gs]` markup); `앰프 A/B` segment 그대로 · A · B; `A3 배정` with `켬 9 · 끔 1 · 그대로 1` and a row per block (plate `sm` + `n 이름` + segment); `켬·끔 복사` and `자리 바꾸기`: the targets are buttons already today (:3145) and stay; the two jump links (`scgo`, `[data-jump]`, :1005) stay as text buttons under `A3 배정`.

### 3.6 고르기: section 5. 3.7 드래그: section 6.

### 3.8 Rig
Search `#frr-rq`; `#frr-rc` `기기 목록 3 · 기기 순서`; `#frr-rl` rows `<button class="rg [cur]" data-a="rigrow">` number, name, `지금` mark or lock + `읽기만`; `#frr-rn2` the Rig now as one `--surf` block (`.rgn`): its name at 22 px, the strip (as 연주), its Scenes `A1 CLEAN  A2 DRIVE  A3 LEAD`, then `새 이름으로 저장` (or `복사본 만들기` on a song Rig, :4739) with `지금 값으로 새 TST Rig · 그 뒤 편집은 새 Rig`; `#frr-ld` `Rig 불러오기` + `시험 기능` tag + switch with `목록의 불러오기 · 연주 탭의 이전 · 다음`. Functions, order in the DOM and hooks as today ([T6]); only the look.

### 3.9 기기
The unit first: `FLEX PRIME` at 34 px and under it the state, `연결됨 · 한 번 읽기 45 ms` (the median of the single reads, section 6.2) or `연결 끊김` in `--bad`. Then a definition list (`펌웨어 · 리모컨`), rows `API 확인` (`읽기만 · 33건`; its report `#frr-rep`), `기록` (`최근 5개`), `리모컨 매뉴얼`, the switch `기기 따라가기` + `시험 기능` tag (`연주 탭 · Scene과 Rig를 3초마다 읽음`), `리모컨 닫기` in `--bad` with `닫은 뒤 보내는 것 없음`. Functions and hooks as today ([T7]).

### 3.10 긴 작업 (`#frr-run` in `#frr-dk`)
One function draws it for every long run: `VIEW.run({title, left, n, of, lines})` (P0).
- A move (P3) gives all of it: `<h3>블록 옮기는 중<span class="num">약 15초 남음</span></h3>`, a bar of segments `.pg` (one per block that changes slot plus one for the values; `.d` done, `.g` on its way), a line per segment (`Amp 3번 칸 · 옮김`, `C2 Chorus 5번 칸 · 옮기는 중` with the spinner, `Palace OD 6번 칸 · 남음`, `값 · Scene 배정 되돌려 넣기 · 남음`).
- The other five (copy, 모든 Scene, swap, 사이에 넣기, 하나 더) and the batches of 고르기 give `title` and `n / of` only (`블록 3 · A1 A2 · 끔`, `4 / 6`: a count of what the person asked for, never of requests); P0 takes them from `S.job` and the `going(h, m)` calls that exist, with no new data.
- 멈춤 is the bar's (3.1). Under the lines: `멈춤은 위 · 보내던 것까지 끝내고 멈춤`. The chain behind shows what the unit holds now, at .45.
- VoiceOver: the panel is **not** a live region and its bar and lines are `aria-hidden`; `#frr-st` (the one `role="status"`) says one line per block or per step (`C2 Chorus 5번 칸 옮김`), never the running seconds.
- Landscape: one line (title, time left, the segments).

### 3.11 확인할 것 (`#frr-todo` in `#frr-ebox`, today's place and rows)
A 2 px `--warn` rule, `확인할 것 2`, then per item a title, one line of fact with the differing value in `--warn`, two buttons. A stopped order (P3): `옮기기 멈춤 · 블록 4개 가운데 2개 옮김`, `빠진 블록 Palace OD · 값을 못 되쓴 블록 Amp · Cab`, `처음대로` (ghost) and `이어서` (pri). A value not confirmed: `Cab · A2 · 보낸 값 켬 · 기기 값 끔`, `지금대로` and `다시 읽기`. The plates concerned carry the ring `.wn`. 방금: `멈춤 옮기기 · 블록 2개 남음 · 저장 잠김`. The chip in the bar stays (`#frr-td`).

### 3.12 States that have no picture of their own
> [lines 241 to 261 of the plan are lost: the end of 3.12 (states without a picture) and the start of 3.13 (classes kept or gone)]
|---|---|
| Gone with their markup | `top`, `rl1`, `stl` (the old two-line header: the bar replaces it), `cvn`, `cvs`, `cvh` (the slot number and the line of words of a chain row), `add` (`.c.add`, the old table's free cells: the tail row replaces them), `[data-ev]` (the rule that hid one view) |
| Gone, no markup used them | `lnk`, `log`, `ro2`, `rr`, `frr-gpl` (rules without HTML today; P0 checks each with a grep before deleting) |

## 4. Kinds and the model chooser

### 4.1 The table
One line in `web/flexrig.user.js` right under `var GL`, written by `tools/build.py` `remote_text()` the way `var GL` is (a regex replace of the whole line; **there are no markers in the remote**, the brief is wrong there), checked by the build's compare:
```
var KD = {"k":["wah|와우·필터","pitch|피치","comp|컴프·게이트","drive|드라이브","eq|EQ","amp|앰프","cab|캐비닛","mod|모듈레이션","vol|볼륨·루프","delay|딜레이","reverb|리버브","voc|보컬·신스"],
          "b":{"wah":"AIR Filter|Black Wah|…","drive":"오버드라이브:Anxiety OD|…;디스토션·퍼즈:8-Bit Crush|…", …}};
```
`k` is the order shown (signal order, as the manual teaches the chain); `b[id]` is `name|name` or `소제목:name|name;소제목:…`. The exact content is `final/data.js` (1.9 KB); `final/build.py` is the generator to move into `tools/build.py` (`remote_kinds(D)`): from `group` of `data/block_params_community.json`: Filter→wah, Pitch→pitch, Compressor+Utility→comp, Overdrive→drive/오버드라이브, Distortion→drive/디스토션·퍼즈, Eq→eq, Amp+Clone→amp, Cab→cab, Chorus→mod/코러스, Phaser→mod/페이저·플랜저, Vib→mod/트레몰로·로터리, Dynamics+FX-Loop→vol, Delay→delay, Reverb→reverb, Vocal→voc/보컬, Synth+Rhythmic→voc/신스·리듬; six overrides for group Other (Kaften Gate→comp, 12 String→pitch, Auto-Tune→voc/보컬, DB-33 · Electric · Hybrid→voc/신스·리듬); by name without case inside a part; fixed order for amp (Amp, ReValver Amp, Amp Clone, SuperClone, Pedal Clone) and cab (Cab, ReValver Cab, IR, IR (1024)). The build asserts the sum is the catalog's count (136). No new data file.

Why 12 and not the study's 14: 드라이브 and 디스토션·퍼즈 share a sign and a colour and stand as two sub-heads; 보컬 and 신스·리듬 are the two rarely used ends and share the grey. Twelve fit two columns of six without scrolling and stay tellable by colour.

Lookup `kindOf(type)` (code, in the new section [KD]; always from `slot.type`, never `slot.name`, which is `Para EQ 2` for a second block):
1. key = lower case, only a-z 0-9;
2. the ten aliases of `tools/validate_rigdesign.py:145` (hybridsynth→hybrid, db33organ→db33, electricpiano→electric, buddabudwah→budwah, d1distortion→d1dist, acousticsim→acoustsim, 10freqeq→tenfreqeq, ir2048samples→ir, ir1024samples→ir1024, cverb);
3. a trailing ` 2` ` 3` dropped (the lookup is tried with the whole name first, so a type that ends in a digit keeps its own entry);
4. the word rules, first match wins: voc `vocal|vocoder|de-?ess|auto-?tune|synth|organ|piano|seq|splic` · cab `\bcab\b|\bir\b|impulse` · amp `\bamp\b|clone|\bnam\b|neural` · comp `comp|gate|pressor|slammer|limit|noise` · wah `wah|filter` · eq `\beq\b|acoust` · delay `delay|echo|doubler` · reverb `verb|shimmer|spring` · pitch `pitch|harm|octave|wham|tune|string` · mod `chorus|flang|phase|vibe|vibrato|trem|rotary|panner|detune|ring mod` · drive `dist|fuzz|crush|\bod\b|drive|boost|screamer` · vol `volume|swell|loop|sustain|hold|feedback`;
5. `etc` (그 밖): last, in the unit's order, grey outline, as pressable as any.
The unit's list (`S.types`) is the truth; the table only sorts it. `addable()` decides what gets a button, as today.

### 4.2 블록 넣기 by kind (one function for `drawAdd` and [T9]'s `gpDraw`)
```
<div class="bh"><h2><small>12번 칸: 빈 칸</small>블록 넣기</h2><button data-a="shut">닫기</button></div>     (the title large, the slot under it; the words of both are today's)
<div class="sec"><h3>넣을 칸</h3><div class="slots">3 x <button data-a="pick" data-v="12" aria-pressed>+12</button></div></div>
<div class="sec"><h3>블록 <span>136</span></h3><input type="search" id="frr-q" placeholder="블록 이름 찾기" aria-label="블록 이름 찾기">
 <div class="kg [on]" role="group" aria-label="종류"><button data-a="kind" data-v="" aria-pressed="true">전체</button> 12 x <button data-a="kind" data-v="drive" aria-pressed aria-label="드라이브 29개"><i class="pl sm k-drive">svg</i><b>드라이브</b><small>29</small></button></div>
 <div class="al"> per kind <h4 class="kh" data-kind="drive"><i class="pl sm k-drive">svg</i>드라이브<span>29</span></h4> [<p class="ks" data-kind="drive">오버드라이브<span>18</span></p>] <button data-add="<index as today>" data-kind="drive" data-can="edit" [data-in="3"]>Palace OD</button> … </div></div>
```
- **Every `[data-add]` (and `[data-a="gapadd"]`) button is in the DOM in every state**, with the value it has today (the index in the unit's list). 전체: the 12 kinds as a two-column list of plate + name + count, then all sections under their heads. A kind chosen (`.kg.on`): the kinds become a rail of plates that scrolls sideways (the chosen one with its name), and the sections of the other kinds get `hidden`. Choosing sends nothing and is kept for the page (`KD.cur`).
- Search: as today over all names (a kind chosen is left: back to 전체); a head or sub-head with no visible button hides (test_web.py:6270).
- `data-in="n"` marks a name that is in the chain (`3번 칸` at the right, 11 px); it stays pressable where the rules allow.
- Opens on 전체. Sizes: kind buttons 48 px rows, names 44 px rows in two columns with hairlines, 15 px.

### 4.3 The model chooser
Only where a list exists for the block type **and** the key: `MD_OF = {"Amp": {Type: "amp", Type2: "amp"}, "ReValver Amp": {Type: "ramp", Type2: "ramp"}, "Cab": {CabType: "cab", CabType2: "cab", MicType: "mic", MicType2: "mic"}, "ReValver Cab": {CabType: "rcab", CabType2: "rcab", MicType: "rmic", MicType2: "rmic"}}`, looked up by `slot.type` (a trailing ` 2` dropped). Every other block keeps the native select visible, also when its key is called `Type` (Palace OD: OD, Boost, Dist). Note values, pitches, patterns and modes keep the native list in the unit's order.

Table, one line under `KD`, written by `tools/build.py` from `data/flexprime_models.json` (`inspiredBy` with ® ™ and line breaks removed; makers made one spelling: Mesa/Boogie, Engl):
```
var MD = {"amp":[["59 Deluxe Gain Mod","Fender","Fender Tweed Deluxe (Gain Mod)"],…], "ramp":[…], "cab":[…], "rcab":[…], "mic":[…], "rmic":[…]};
```
(name on the unit, maker, original; about 10.4 KB; `final/data.js` holds `amp` as `MD_AMP`.) Which list: by block type and key (Amp/Type → amp, ReValver Amp/Type → ramp, Cab/CabType → cab, ReValver Cab/CabType → rcab, Cab/MicType → mic, ReValver Cab/MicType → rmic; the `…2` keys the same). The four known spelling misses carry both spellings (`Ch1`/`Channel 1`, `Ch2`/`Channel 2`, `4047 SV`/`4047 SC`, `Rezlo`/`Rezio`); matching: the whole name without case first (`05 Peavey 6505 Clean` and `05 Peavey 6505+ Clean` are two rows of MD and stay two), then the key of 4.1 step 1 for the names that differ only in spaces and marks. A name that matches two rows of MD by the key and none by the whole name gets no original (it goes to `그 밖`).

Markup (inside `#frr-pn`, over the block sheet; the block sheet's state stays, `MC.k` names the key):
```
<div class="bh k-amp"><i class="pl k-amp big">svg</i><h2><small>4번 칸 Amp · 53</small>모델</h2><button data-a="mdshut" aria-label="Amp 블록 화면">‹ Amp</button></div>
<input type="search" id="frr-mq" placeholder="모델 이름 찾기" aria-label="모델 이름 찾기">
<div class="mg" role="group" aria-label="묶음"> per maker <button data-a="mdgo" data-v="0">Fender 13</button></div>
<div class="ml"> per maker <p class="ks" data-g="0">Fender<span>13</span></p> <button data-a="md" data-k="Type" data-v="<index in the unit's strings>" aria-pressed><b>59 Tweed Deluxe</b><small>Fender Tweed Deluxe</small></button> … </div>
```
- Rows are built from the strings read for this block now (`xo(m).strings`); `data-v` is the index in that list, never an index of MD. Groups in the order of first appearance in the unit's list; a maker with one model, and every name MD does not know, goes to `그 밖` at the end, in the unit's order. Inside a group the unit's order (year). Mic lists (8 and 31) have no group heads below 12 rows: one list with the original under each name.
- A press calls `enumSet(k, index)` and nothing else: one Rigs read, one PUT `{key: index}`, the block read again, `picked()` compares (GET 3, PUT 1, as today). Then the block sheet shows again.
- The native `<select>` stays in its cell in class `vh` (as the range input is), so `enumSet`'s change path, VoiceOver and the tests (w36_blocks, w36_more, w38_gpt, w45_knob) keep working; `.mdl` (3.4) is what the eye sees and opens the chooser (`data-a="mdopen"`). For `Type2`, `CabType…` the cell in the knob page draws the same `.mdl` in place of the visible select. The sheet's `aria-label` is `<블록> 모델` (`sheet(kind, label)`, section 8).
- The current one carries `지금` after its name.

## 5. 고르기: several blocks, several Scenes

Way in: `고르기` in the bar (편집, a TST Rig). `#frr` gets class `sel`; the bar reads the Rig name · `모두` · `끝` (the count stands in the tray); grips become ticks `<button class="ck" data-a="selrow" data-v="3" aria-pressed aria-label="Palace OD 고르기">`; a row tap ticks too (no sheet opens; the row button is `aria-hidden` and out of the Tab order while picking, so VoiceOver meets one control a row, the tick); Scene heads become toggles (`aria-pressed`, a ring; the Scene now is picked at the start); the cells where a picked block meets a picked Scene carry `.x` (a 36 px ring) and are not pressable; the dock gets the tray, under 방금:
```
<div id="frr-tray" class="tray [none]" role="group" aria-label="고른 블록"><h3>블록 3 · Scene 2<span>Palace OD · Graphic EQ · BBD Delay → A1 · A2</span></h3>
 <div class="seg" role="group" aria-label="고른 Scene에 저장"><button data-a="selset" data-v="1">● 켬</button><button data-a="selset" data-v="2">○ 끔</button><button data-a="selset" data-v="0">– 그대로</button></div>
 <div class="duo"><button class="ghost" data-a="selonly">고른 Scene에서만 켬</button><button class="dg" data-a="selrm">빼기</button></div></div>
```
Focus: after 고르기 the focus goes to `끝`; after `끝` back to 고르기.

- **켬 · 끔 · 그대로** (`selset`): one `sceneBatch(words, plan, opt)` (:2521) with a new plan function `selKeys(slots, scenes, v)` that is `rowKeys` (:2764) over several slots and only the picked one-state Scenes: key `Scene<n>_<slot−1+base>_Mode` = v. No new kind of write, no allow-list change; every key goes through `api.fs` / `fsOk`; a key already right is not sent; two-state Scenes are skipped and named in the result line. Words (the run's identity, fixed): `블록 3 · A1 A2 · 끔`. Requests for K keys sent: PUT K, GET 3 + K + floor((K−1)/3) + 2 (measured: 2 keys GET 7 PUT 2; 3 keys GET 8 PUT 3).
- **고른 Scene에서만 켬** (`selonly`): 켬 in the picked Scenes and 끔 in the other one-state Scenes for the picked blocks (`blkOnly` :3083 for several). As in `blkOnly`, when the batch's own read shows another Scene now than the screen, nothing is sent.
- **빼기** (`selrm`): one question naming every block (`Palace OD · Graphic EQ · BBD Delay 빼기 · 값도 사라짐`), then `chainSet(n, emptyIndex(), check, done)` (:1169) once per block, **last slot first** (so `<type> 2` names stay), `S.job` set.
  - **The Rig is pinned at the press**: `k0 = rigKey(S.rigs)`, `off0 = S.off`, the list `[{n, type, name}]`. Before each block: `S.off === off0 && sameRig(S.rigs, k0) && !S.halt`, else stop. Inside `check` (it runs after `chainSet`'s own `fresh`, so on what the unit holds then): `sameRig(S.rigs, k0)` **and** the slot still holds the type and name picked, else no PUT and stop. (`chainSet` takes the Rig name from `S.rigs` at each call; without the pin a Rig opened by foot after the first block would lose the second and third: run in `chk/rm_run.py`.) The result line names what is still in: `Graphic EQ · Palace OD 남음 · Rig 바뀜`.
  - Per block as today: Chain + Rigs read, one chain PUT, 1.5 s, the screen read. Not gated by H-43: it is the proven single write repeated.
- **The mode and the screen are held for the whole run** (Scene batch or taking out): `HOLD.set('고른 블록 처리 중', ['halt'])` (section 8) from the press to the last result, because `S.busy` is free between two blocks and a cell or 저장 could slip in. The read after the first block out shows another chain; it does not end the mode while the run lasts. At the end of taking out the picks are cleared (the blocks are gone) and the mode stays on; after a Scene batch the mode stays on with the same picks.
- Results stay visible: 방금 stands above the tray (`읽은 값 다름`, `n개 보낸 뒤 멈춤`, `두 상태 Scene 건너뜀`).
- Stops, the hold on 저장 and 이어서 / 지금대로 in 확인할 것 are inherited for the Scene batches (`CP.pend`, `cpRest`); taking out leaves nothing half done.
- While it runs the panel of 3.10 shows `블록 3 · A1 A2 · 끔` and `4 / 6`; 멈춤 in the bar.
- `끝`, a tab change, a sheet, or (outside a run) a read that shows another chain ends the mode. If the Scene now was among the picked, the line ends as `blkOnly`'s does and the sticky `A3 다시 부르기` (3.2) shows; it is never pressed for the person.
- Nothing is picked: the tray shows `고른 블록 없음` in `--sub` (`.tray.none`) and its buttons are disabled. No Scene picked: `selset` and `selonly` disabled, 빼기 stays.
- The amp row is not selectable. Moving several together is not offered (section 11, and told to the user in section 12).

## 6. Drag

### 6.1 The gesture ([DG], new)
- The grip `.hd` (44 x 48, right edge; CSS `touch-action:none; user-select:none; -webkit-touch-callout:none` from the start) is the only place a drag starts. A finger on the row scrolls the list.
- `pointerdown` delegated on `#frr` (`ev.target.closest('.hd')`), `setPointerCapture` on the grip, `pointermove · pointerup · pointercancel` on `window` in the capture phase only while a drag lasts. It starts after 6 px on the primary pointer. Rows move by `transform` only (`.r.lift` rides, the rows it passes slide one row, `.dst` marks the place on the cable); the DOM changes once, at the drop. The scroll range is taken at the start; within 56 px of the pane's top or bottom the pane scrolls up to 14 px a frame. The lifted row is clamped inside the pane. In landscape the axis is x (`matchMedia` of the same query as the CSS).
- It ends with nothing changed on: `pointercancel`, a second pointer, a draw of the list (a read: the draw cancels first), Escape, the page hidden or blurred. The click after a drag is swallowed for 500 ms.
- Keyboard and VoiceOver: the grip is a button; ArrowUp / ArrowDown (Left / Right in landscape) move the block one place in the new order and keep focus; a click without movement opens `위로 · 아래로` under the row (`<div class="ordstep">`, two 44 px buttons, `data-a="ordstep" data-v="-1|1"`, portrait only; in landscape the arrow keys and VoiceOver's actions on the grip do it); `#frr-st` says `Palace OD 5번 칸 · 새 순서 · 보낸 것 없음`.
- No grip on a Rig that reads only. A block that may not move (6.4) has a lock in place of the grip (`.hd.no`, `--label`) and answers a drag or a tap with its line in 방금.
- The right 44 px of every row do not scroll the list (the grip takes the touch). If H-47 shows drags started by a scrolling thumb, the start waits 120 ms of rest as the dial does (`KN_REST`); one constant `DG_REST = 0` now.

### 6.2 A drop sends nothing: the new order
State: `DG.base` = the chain as read (slot → block), `DG.want` = **the wanted order of the blocks** (a list of the blocks, by their slot in `DG.base`). A drop, an arrow key or `위로 · 아래로` only changes `DG.want`. The slots are never carried from drop to drop: they are computed each time from `DG.base` and `DG.want` by one function,

`ordSlots(base, want, fixed)` → the slot of every block such that the order is `want`, the blocks in `fixed` keep their slot, and **the fewest blocks change slot** (among equals the smallest sum of value keys, 6.2 below); `null` when no such layout exists. It is `best()` of `chk/comp.py` (12 lines, a recursion over the blocks with the last slot used).

So `want` equal to the order of `base` gives no block that changes slot and the bar goes, whatever way led there (with slots carried from drop to drop 50 of the 110 drags of YOU left a phantom order after being dragged back). It also finds more: 62 of the 110 drags of YOU are possible against 50.

The list is drawn in the new order (`VIEW.cvOrder`), each block whose slot changes marked on its second line (`3 → 6번 칸`, `.r.mvd`); `#frr` gets `ordp`; the dock gets the bar, under 방금:
```
<div id="frr-ord" class="ord" role="group" aria-label="새 순서"><p>새 순서 · 블록 4개 · 약 30초<span>앰프 포함 · 옮기는 동안 소리가 크게 바뀜 · 보낸 것 없음</span></p>
 <div class="duo"><button class="ghost wide" data-a="ordno">취소</button><button class="pri wide" data-a="ordgo">옮기기</button></div></div>
```
`블록 n개` = blocks whose slot differs from the unit's. Without an Amp or Cab among them the second line reads `옮기는 동안 소리가 바뀜 · 보낸 것 없음`. 방금 says what the last drop did (`새 순서 Palace OD 6번 칸 · 보낸 것 없음`) or why it was refused (6.4). 저장 is `.idle` while it stands.

**While a new order stands nothing else writes**, so `보낸 것 없음` stays true: `HOLD.set('새 순서 먼저', ['drag', 'ordstep', 'ordgo', 'ordno', 'shut', 'tab', 'reload', 'todo'])` (section 8). A tap on a row, a cell, a Scene head, −1 / +1, 모든 Scene, 블록 넣기 does nothing but put `새 순서 먼저 · 옮기기 또는 취소` in 방금 (a stray tap no longer throws several drags away). The order is dropped by: `취소`; a tab change (방금 `새 순서 취소`); a read that shows another chain than `DG.base` (방금 `기기 순서 바뀜 · 새 순서 취소`). The gate sheet does not drop it.

**The time.** `T = ceil5(ORD_SETTLE × M + (18 + 20 × M + 3 × M × max(0, Sc − 3) + 2 × V) × rt / 1000)` seconds.
- `M` = blocks that change slot; `Sc` = one-state Scenes (`sceneKey` makes 3 GETs per block and Scene); `V` = their value keys: before the run from `ORD_V = {Amp: 52, "ReValver Amp": 52, Cab: 28, "ReValver Cab": 28, "Amp Clone": 30, SuperClone: 30, "Pedal Clone": 30, "Multi Delay": 45, "DB-33": 45, Hybrid: 45, Electric: 45, "Vocal Harmony": 70}`, 20 for any other (the catalog's 90th percentile); in the run the real count from the values read.
- `rt` = **the median of the single reads `cvRead` made since the last read of the screen** (`rtMs()`, P0: `cvRead` notes the duration of each of its GETs; fewer than 3: 150). Not the bar's old `연결됨 n ms`, which is the time of the whole screen read (4 to 5 requests: 187 ms shown for 45 ms a request).
- `ORD_SETTLE = 3.0` (two chain writes of 1.5 s a block). **One named constant in [DG]; H-43 measures the seconds on the unit and the integrator sets it from that.**
- The example of the pictures (Palace OD behind C2 Chorus: Amp, Cab, C2 Chorus slide one slot forward; M 4, V 120, rt 45): 30 s. At 80 ms a request the same move is 40 s; at 186 ms 75 s.

**The limit of what was agreed.** The user accepted 11 to 40 s. `ORD_CAP_S = 40`: a drop whose time is over it is refused (`약 55초 · 40초까지 · 나누어 옮기기`), and when the values read after 옮기기 put the time over it, the run stops before the first write with the same line. This is a second limit beside `ORD_MAX = 6` blocks. Section 12 asks the user whether to raise it; the answer changes this one constant.

### 6.3 The gate (H-43)
`MV.on` stays the engine's one flag for what was never proven on the unit (moving, 사이에 넣기, 하나 더): this page only, never stored. New is how it gets set: at the hand, by a sheet, at the first press of any of them. `MV.sw` (new) is set only by the switch `data-a="mvsw"` at the bottom of 편집.

- The first `옮기기` of a page (`MV.on` false) does not run; it opens the sheet (`final/#gate`, `sheet('gate', '블록 옮기기 확인')`):
```
<div class="bh gate"><h2><small>Palace OD 3 → 6번 칸 · 블록 4개 자리 바뀜</small>블록 옮기기</h2><i class="try">시험 기능</i><button data-a="shut">닫기</button></div>
<p class="gbig">기기에서 확인 전<br>TST Rig에서만</p>
<p class="gwarn">svg 토글 스위치 · 페달 배정은 옮긴 뒤 기기에서 확인</p>
<p class="hint">블록을 빼고 새 칸에 다시 넣음 · 값과 Scene 배정은 다시 써서 비교 · 저장 전에는 Rig를 다시 부르면 처음 상태</p>
<p class="hint">이 페이지에서 옮기기 · 사이에 넣기 · 하나 더 열림 · 페이지를 다시 열면 닫힘</p>
<p class="sum"><b>약 30초</b> · 앰프 포함 · 옮기는 동안 소리가 크게 바뀜</p>
<div class="duo"><button class="pri wide" data-a="ordgo">옮기기</button></div>
```
  `옮기기` there sets `MV.on = true` and runs. `닫기`, the veil and Escape go back to the order bar with the order as it was (the gate is exempt from `modeEnd`; it is the one sheet that can open while `HOLD` is set). Later ones run from the bar.
- **The gate names what it opens**, because one flag opens three things: the fourth line. The sheet is the same for all three, with its own title and first line: `사이에 넣기` (`<이름> 6번 칸 · 블록 2개 밀림`), `하나 더` (`<이름> 하나 더 · 7번 칸`), `앞 칸 · 뒤 칸`. Its button carries the action's word (`넣기`, `하나 더`, `옮기기`) and runs that action once (the gate takes the place of today's `window.confirm` for that first press; later presses ask with the confirm as today).
- **Where they are.** 앞 칸 · 뒤 칸 · 하나 더 show in the block sheet's `자리` on every TST Rig (today :3701 prints `옮기기: 편집 탭 맨 아래 시험 기능 켜기` instead: that line goes). 사이에 넣기 is the row under 블록 넣기 (`data-a="gap"`): with `MV.on` it turns the placement mode on and off (`CV.pick`, the gap rows `.cvg` `+ 여기에 넣기` on the cable, as today); without, it opens the gate first.
- **블록 넣기 is not changed by a gate.** Today `ACT.put` (:5468) becomes the placement mode whenever `MV.on`. Its condition reads `MV.sw` instead (one word): only the switch by hand does that, as the tests of w45 / w46 expect. With the switch on by hand no gate sheet shows (`MV.on` is true).
- The switch stays at the bottom of 편집 as the way to turn everything off again and as the tests' hook. Its second line: `옮기기 · 사이에 넣기 · 하나 더 · 기기에서 확인 전`.

### 6.4 The plan and the run (the engine is not touched)
`mvGo` (:3858) takes any list of out / in steps (`outOp`, `inOp`) with the blocks' values and Scene states, as `moveBlock` and `gpRun` give it. `ordGo` is `ckRun` of `chk/ord_patch.js` made into the remote's function: it gives `mvGo` a `prep` that reads the chain (`fresh`), checks Routing, `blockWhy` and `sceneWhy` for every block that changes slot, reads their values (`valuesOf`), and builds the steps.
- The unit has no move: a block changes slot by `ModuleType<n>` = empty, then `ModuleType<m>` = its number, one slot a request, 1.5 s each, the chain and the rig read again before each (all inside `mvGo`). So 2 chain writes per block that changes slot, never fewer; the planner's work is that few blocks change slot (`ordSlots`).
- The steps from the target slots (run through `mvGo` on the mock: two drags at once on TST-YOU, 6 blocks, 12 chain PUTs, 24 values and 18 Scene states as sent): repeat: a held block whose target slot is free goes in; else a block whose target slot is free goes out, in; when none can, the first block of a cycle goes out and waits. Always 2 × M writes, at most 2 blocks outside the chain at any time. For one neighbour the four chain writes are the ones `moveBlock` sends today, in the same order (a test holds this).
- Values and Scene states go back after the last chain step, key by key, read back and compared, as the engine does it. Until then a block put in plays at the unit's defaults: that is the `소리가 바뀜` of the bar.
- Whether `mvGo` itself asks for `MV.on`: it is true by then in every path (the gate or the switch), so nothing has to be bent.

**Refusals.** Two moments, because a drop sends and reads nothing.

At the drop (from what the screen has read: the chain, the Scenes, `S.rt0`), one line in 방금, the row goes back and the order as it was before that drop stays. `ordWhy(base, want)` asks, for every block whose slot would change, the same conditions as `blockWhy` / `sceneWhy` and gives its own short line (the engine's long sentences stay for the run):

| case | line |
|---|---|
| a block that names a file is dragged or would have to slide | `IR: 파일을 쓰는 블록 · 옮기지 않음` |
| a second block of a type is dragged | `Para EQ: 같은 종류 블록이 둘 · 옮기지 않음` |
| a block that may not move would have to make room | `Para EQ 2: 같은 종류 블록이 둘 · 자리를 못 내줌` |
| a block the remote does not put in | `<이름>: 리모컨이 넣지 않는 블록 · 옮기지 않음` |
| Routing not S | `갈라지는 경로 · 순서는 기기에서` |
| a two-state Scene, a preset on a slot touched | `<Scene>: 두 상태 Scene · 옮기지 않음` · `<Scene> n번 칸 프리셋 · 옮기지 않음` |
| no free slot (14 blocks) | `빈 칸 없음 · 블록을 하나 뺀 뒤` |
| more than 6 blocks would change slot | `블록 n개 자리 바뀜 · 6개까지 · 나누어 옮기기` |
| the time is over the limit | `약 n초 · 40초까지 · 나누어 옮기기` |
| a stopped or uncompared move stands | `확인할 것 먼저` |

Routing at the drop: `load` (:544) keeps the `Routing` of the chain it reads anyway (`S.rt0 = {ld: S.ld, v: …}`, P0, 0 requests added); when it is not there for this read, the drop is accepted and the run decides.

After 옮기기, before the first write (inside `prep`; a refusal here stops the run with nothing sent, 방금 `<line> · 보낸 것 없음`, the order bar stays):

| case | line |
|---|---|
| a value that cannot be written back (`valuesWhy`, needs the block's meta and values) | `<이름>: 되쓸 수 없는 값 · 옮기지 않음` |
| Routing read now is not S | `갈라지는 경로 · 순서는 기기에서` |
| the chain read now is not `DG.base` | `기기 순서 바뀜 · 새 순서 취소` |
| the time with the real number of values is over the limit | `약 n초 · 40초까지 · 나누어 옮기기` |
| anything else `blockWhy` / `sceneWhy` says now | its own sentence |

**A block that stands twice may not move** (`blockWhy`: the unit names the second one `Para EQ 2` and nothing is known about how it names a block put in again; H-43). This weighs on the user's own Rigs: 9 of the 10 designs in `rigs/` hold Para EQ twice. On YOU: neither Para EQ can be dragged; the other nine blocks have 1 to 7 of their 10 places (62 of 110 drags); **a new block put into slot 12 cannot be dragged forward at all**, because the Para EQ in slot 11 cannot make room. The lock on those two rows says it before the hand tries. H-43's first step is this case (section 10); if the unit keeps names and values apart for a second block put in again, the condition comes out of `blockWhy` in the next release and nothing else changes. Told to the user in section 12.

### 6.5 Stops
`mvStop` (:4003) keeps what each write reached and names 빠진 블록 and 값을 못 되쓴 블록. 멈춤 (`S.halt`), 리모컨 닫기, a rig change, a failed PUT, a chain that reads otherwise all stop between steps as today. New around it, because `moveUndo`'s 다시 넣기 only knows a block's old and new slot and refuses from the third write of a rotation on (`Amp: 넣을 빈 칸이 없음`):
- `이어서` (`data-a="ordrest"`): `ordGo` again with the blocks kept from the stopped run (`ckRun(T, K)`): blocks that are out go in first, blocks still in their old slot get their values and Scene states read again. Run on the mock: 42 of 42 stops and 9 of 9 failed PUTs ended with everything compared as sent.
- `처음대로` (`data-a="ordback"`): the same call with `DG.base` as the target. Run on the mock: 42 of 42 and 9 of 9.
- Both work with the switch off and without another gate (as 다시 넣기 does today): the person already passed it for this run.
- For a stopped order 확인할 것 shows these two in place of 다시 넣기 and offers no 지금대로 while a block is out or without its values. `moveBlock` (앞 칸 · 뒤 칸) and 사이에 넣기 keep 다시 넣기 as today. 저장 stays held (`GUARD.stop`, `MV.pend`), and `MV.diff` holds the next drag, as today.
- **The words that name the way out are one function.** Today five places say `편집 탭의 다시 넣기` (방금 in `mvStop`, the 저장 stop :4071, :3657, :4222, :6013); for a stopped order that button is not there and pressing its old place answers `Amp: 넣을 빈 칸이 없음`. `wayOut(m)` returns `다시 넣기` or `이어서 · 처음대로` by the kind of the stopped run (`m.ord`), and the five places call it. This is the only change inside `mvStop` and the 저장 stop: a text, no condition.

## 7. What stays identical, and the proof

| What | Proof |
|---|---|
| Every request list of today's functions: a value, 켜짐, a cell, 모든 Scene, copy, swap, Scene 음량, call, add, take out, model, save, save as, 복사본, load, API 확인, 기기 따라가기, 앞 칸 · 뒤 칸, 사이에 넣기, 하나 더 | the request assertions of the existing groups pass unchanged (w36_*, w38_*, w41_*, w42_*, w43_*, w44_*, w45_*, w46_*, w47_scene, w48_scene, w49_*, w50_*, w51_*) |
| The safety rules (same-origin, TST only, POST list, `api.fs` allow-list, one chain slot a request with the rig re-checked, no resend, nothing after 닫기) | no line of `api`, `gate`, `fsOk`, `chainOk`, `chainSet`, `CAN`, `canDo` changes: `git diff` of those functions is empty; w36_write, w38_write, w46_shut, w46_keep pass; new: taking several out with the Rig changed after the first PUT sends no further PUT |
| `GUARD`, `mvStop`, the 저장 stop | their conditions do not change; the diff shows only the five calls of `wayOut()` in place of the words `다시 넣기` (6.5); w51_halt, w42_hold, w43_keep pass |
| Stops and 확인할 것 logic (`S.halt`, `CP.pend`, `MV.pend`, `MV.diff`, `cpRest`, `todoRows`) | w51_halt, w51_todo pass; only their look and the two new rows for an order are new |
| The fixed words | w48_words, w50_words pass; a grep in w53_shell for 꼭 바로 따로 보통 and `—` in the remote's strings is empty; the lines that named places that are gone are rewritten (9.1) |
| The tests' way into 편집 | `CV.view` and `ACT.ev` stay. `#frr-ev` and its two buttons stay in the DOM with `hidden`; the helpers click them by `dispatch_event`, which works on a hidden element. `chain` (the page's start) reads each block's 켜짐 as today; `table` is the same single view **without those reads**, which is what `remote_open` / `rtab` (161 calls, default `table`) rely on for their request counts. The person has no switch; a new page is always `chain`. |
| `배정과 다름 n`, 연주's pads and strip, Routing at the drop, `rtMs()` | add 0 requests: a new assertion compares the full request list of opening 편집 and of opening 연주 with v0.32.1's |
| The knob engine | [KN] has no line changed but `rowHtml`'s class `zero` and the pips; w45_knob, w39_num pass |
| Works at 320, 390, landscape, at text 1.4, in WebKit | the checks of `final/shoot.js` (overflow, 44 px, nothing past the right edge) move into w53_shell at the three sizes and at `--z:1.4`; the WebKit runner (`$SP/wk/wk.py`) runs the new groups |

## 8. Packages (git worktrees, four)

All in `web/flexrig.user.js` + `tests/test_web.py` (+ `tools/build.py` for P0 and P1). **P0 lands first, alone, and brings the whole of the prototype's CSS** (also the classes of picking, drag, kinds, models), so P1 to P3 add JavaScript sections and tests and do not touch `var CSS`, `build()`, or the core functions P0 lists. Each feature is its own section before the remote's last line, hooked by `VIEW.*` / `ACT.*` as [T1]..[T12] are. A CSS rule a later package finds missing is added by the integrator on the release branch, never in a package.

| Key | Size | Owns (functions, markup, tests) | Depends on |
|---|---|---|---|
| **P0 판과 표시** | large: CSS about 430 lines replaced, about 800 lines of JS touched | `var CSS` whole (from `src.html`); `build()` frame: bar with `.acts`, chip, 연결 point, `.nt`, dock with `#frr-dk`, tabs with signs; `SG`, `sg()`; section [KD] core: `var KD` line, `kindOf`, `plate`; `tools/build.py` `remote_kinds` + the check; **core edits, all here**: `drawGrid` (:791: class line through `VIEW.frrCls`, head only, `.nd`), `sync` (:883, inner span), `drawLock` (:1217: `el.put` looked up at use), `behind` (:924) and `keys` (:6956) for the bar, `sheet(kind, label)` (:902), `chip` look, `load` (:544: `S.rt0`), `cellHtml` untouched; [T8]: `cvRow` with the cells, the amp row, legend, gap rows, tail rows, `cvHtml` in both views inside `#frr-ch`, `cvShow` (plate), `cvRead` (`rtMs`), plate rule of 3.2; core `rowHtml` (`zero`), [KN] pips; block, Scene, add (still flat, restyled, title turned), Rig, 기기, 연주 (pads, strip, today's `rigNav` restyled); `VIEW.run` and the run panel for today's six runs; 확인할 것 look ([T11] `todoRows` markup); landscape; `HOLD`, `modeEnd`, the hook points below with their defaults; the rewritten lines of 9.1; the eight empty test groups (anchors) and the test edits of 9.1; group **w53_shell** | nothing |
| **P1 종류와 모델** | medium: about 350 lines | [KD] rest: one add-list function for `drawAdd` (:1139) and `gpDraw` (:5732) (kind list, rail, sections, search, `data-in`), `ACT.kind`; section [MC]: `var MD` line + `MD_OF` + `tools/build.py` `remote_models`, `mdOpen`, `ACT.mdopen · md · mdgo · mdshut`, `#frr-mq`; the `.mdl` cell in `rowHtml` for the blocks and keys of 4.3; groups **w53_kind**, **w53_model**; the one changed assertion test_web.py:6268 | P0 |
| **P2 고르기** | medium: about 380 lines | section [SL]: `SL` state, `ACT.sel · selrow · selall · selset · selonly · selrm`, `selKeys`, the take-out sequencer with the pinned Rig, the tray, focus moves; wraps `VIEW.rowTail`, `VIEW.rowCls`, `VIEW.cellCls`, `VIEW.dock`, `VIEW.frrCls`, `modeEnd`; uses `HOLD`, `VIEW.run`; group **w53_pick** | P0 |
| **P3 드래그** | large: about 650 lines | section [DG]: the pointer controller, `DG.base / want`, `ordSlots`, `ordWhy`, `ordTime` (`ORD_SETTLE`, `ORD_CAP_S`, `ORD_MAX`, `ORD_V`, `DG_REST`), `ordGo` (from `ckRun`), `ordRest`, `ordBack`, the gate sheet for all three unproven actions, `MV.sw` and the one-word change in `ACT.put` (:5468), `ACT.gap`, the `자리` line of :3701, `wayOut` and its five calls, the order bar, the run lines for a move, the two 확인할 것 rows (`VIEW.todoMove`), `위로 · 아래로`, keys, the `#frr-st` lines; wraps `VIEW.rowTail`, `VIEW.rowCls`, `VIEW.cvKind`, `VIEW.cvOrder`, `VIEW.dock`, `VIEW.frrCls`, `modeEnd`; uses `HOLD`, `VIEW.run`, `rtMs`, `S.rt0`; groups **w53_drag**, **w53_order**, **w53_stop**, **w53_gate** | P0; merged after P2 (it wraps P2's row tail: no grip while picking). Its limits wait for the user's answers of section 12 (two constants) |

Hook points P0 defines (each called as `VIEW.x ? VIEW.x(…) : default`; a later package wraps the one before, as `ACT.num` is wrapped in [KN]):
- `VIEW.frrCls()` → extra classes of `#frr` (`sel`, `ordp`, `dk`); `drawGrid` writes `'ro'` or `''` plus this, and keeps `busy`. No package writes `el.frr.className`.
- `VIEW.rowTail(s)` → html after the cells. P0: the grip button, disabled. P3: the live grip (`.no` where 6.4 refuses). P2: the tick while `SL.on`.
- `VIEW.rowCls(s)` → extra classes of `.r` (`lift`, `mvd`, `pk`, `wn`). `VIEW.cellCls(x, s)` → extra class of a cell (`x`; P0 gives `wt` from the tap to the read-back).
- `VIEW.cvKind(s)` → the second line (`3 드라이브`; P3: `3 → 6번 칸`). `VIEW.cvOrder()` → null or the order to draw.
- `VIEW.dock()` → '' or the html for `#frr-dk` (P0 sets `.dock.has` and `#frr.dk` from it). `VIEW.barHead()` → '' or what replaces 고르기 and `.acts` in the bar (`모두 · 끝`).
- `VIEW.run(o)` → the run panel (3.10). `VIEW.todoMove(m)` → '' or the rows of a stopped order.
- `modeEnd(why)`: called by a tab change, a sheet other than the gate, a read with another chain; P2 and P3 add their own ending by wrapping.
- `HOLD.set(why, allow)` / `HOLD.off()`: one capture-phase click listener on the root. While set, a click whose `data-a` is not in `allow` is stopped and `why` goes to 방금; `halt` always passes. P2 holds the screen during its runs, P3 while a new order stands. It guards the hand; the engine's own checks (`canDo`, `S.busy`, the rig re-check) stay the safety.
- `rtMs()` → the median single read (6.2). `S.rt0` → Routing of the last screen read.

Order: P0 → the release branch; P1, P2, P3 branch from it in parallel; merge P1, then P2, then P3. After each merge: build check, the new groups, w45_chain, w41_t1, w49_edit, w51_halt. Then the integrator: the constants of section 12 as answered, version 0.33.0 (`// @version`, `var RV`, `web/flexrig.meta.js`), the docs of section 10, the whole suite, WebKit, pictures of the real remote on the mock with `$SP/v330/shots.py` next to `final/sheet1.png`, `sheet2.png`, `sheet3.png` (they must match the prototype screen by screen).

## 9. Tests

### 9.1 Existing groups and lines that change, and why (P0 unless said)
| Where | Change | Why |
|---|---|---|
| w45_chain (test_web.py:8846, 9361~9431, 9506, 9653), w46_wide (:12103) | the view switch is hidden; "`#frr-grid` not shown in the chain view" (:9431) and "`#frr-cv` empty in the table view" (:9506) go; `.cvs` text checks become checks of the row's cells | one view; `#frr-grid` wraps it in both modes |
| :8883, :9018, :9035, :12895, :23328 (`#frr-ch …`), :15952 (`#frr-grid [data-slot='9']`) | none: `#frr-ch` and `#frr-grid` hold the single view (3.2) | nested ids |
| :15974, :23799~23801 | `.cvs` → cells | the line of words is gone |
| selectors `.acts [data-a='put']` | → `[data-a='put']` | 블록 넣기 moved to the cable's end |
| `.dock .acts` (:15315) | → `.bar .acts` | `.acts` moved into the bar |
| `.acts button` meant as the first button (w51_halt, w49_stale, w51_join) | none: 다시 읽기 / 멈춤 is still the first button of `.acts`; its size check 52 px → 44 px | 고르기 stands outside `.acts` |
| the chip's words (about 19 lines in 10 groups) | none: the text is today's; checks of its *visible* width or colour, if any, follow 3.1 | the words stay in the element |
| 복사본 만들기 (18 lines) | none (`[data-a=copy]`, same element and rule) | it moved with `.acts` |
| checks of the bottom bar's layout and of the tab buttons' text only | sizes of the new bar and dock; tab text is still 연주 편집 Rig 기기 (now after an svg) | frame |
| w46_sheet's list of parts behind a sheet | `.bar` added to it | the bar is closed off too |
| w45_knob :22471 (cell and button sizes) | new numbers, still 44 px at least | value cells |
| w36_blocks :6268 (P1) | A~Z → kinds in `KD.k` order, names in `KD.b` order | on purpose |
| w41_t3, w42_move, w43_move | none: with `mvsw` on by hand everything is as today, also 블록 넣기 as the placement mode | `MV.sw` |
| a test that reads `옮기기: 편집 탭 맨 아래 시험 기능 켜기` with the switch off (P3) | the three buttons are there instead; the press opens the gate | 6.3 |
| lines that name places that are gone (P0): `Scene 표에서` (:5993, :6384), `체인 보기에서` (:5616, :6392) | → `편집 탭에서`; their tests follow | one view |

Rule for the builders: a test changes only where this table says the behaviour changes; anything else that fails is a bug in the build. P0 puts the eight new groups into `tests/test_web.py` as empty functions with their registration, so P1 to P3 fill bodies and never touch the same lines.

### 9.2 New groups, failing assertions first
- **w53_shell** (P0): the bar holds the name, 고르기, 다시 읽기, 저장 and the dock holds 방금 and four tabs; **no horizontal overflow, nothing past the right edge and no target under 44 px at 320x568, 390x844, 844x390 and at `--z:1.4` on all four tabs and the three sheets; 저장 inside the screen in each**; the Rig name whole for TST-YOU at 320 and for TST-HYSTERIA at 390; on YOU the chip reads `곡 Rig · 읽기만`, 복사본 만들기 shows in the bar, no grip, no 고르기, no tail row; every block row has a plate with `k-<kind>` matching `KD`; the plate is `off` exactly when the block reads 꺼짐, and **no plate loses its colour during 다시 읽기 or a Scene call**; `Para EQ 2` gets the kind of `Para EQ`; an unknown name gets `k-etc`; the legend is in view at scroll 0; cells keep `data-cell` and a tap sends exactly the request list of v0.32.1's table cell and carries `wt` until read back; `배정과 다름 4` on the YOU mock with A3 now, absent before all blocks are read, **absent right after a Scene call until the blocks are read again**, absent in the `table` mode; the request list of opening 편집 and of opening 연주 equals v0.32.1's; a free slot inside the chain is a row in its place; a new Rig shows 14 `+n` and slot 14; 연주 pads list Palace OD, C2 Chorus, Graphic EQ, BBD Delay with the right lit / outline pattern per Scene; no `‹ ›` on 연주 with Rig 불러오기 off, both with their names and the hold when on; `A3 다시 부르기` shows under the chain as today; during a run the first button of `.acts` reads 멈춤, there is no other 멈춤, and `#frr-last` is on screen; with a sheet open the bar is inert; landscape: columns in slot order, the Scene now as a row, a run / tray line does not overlap any cell or grip; every class of today's HTML is in 3.13's lists (the `cls.py` comparison); no banned word in the remote's strings; build check fails when `var KD` is edited by hand.
- **w53_kind** (P1): 136 `[data-add]` in the DOM in 전체 and with a kind chosen; their `data-add` values equal v0.32.1's for the same names; 12 kinds with counts summing to the list; a kind hides the other sections and sends nothing; search `FUZZ` shows only Tri Fuzz and no empty head; a name added on the mock that the table lacks (`NAM`, `Graphic Bass EQ`, `Zzz`) lands in 앰프, EQ, 그 밖; adding from a kind sends the request list of today's add; the gap list of 사이에 넣기 shows the same kinds.
- **w53_model** (P1): Amp → 모델 opens 53 rows whose `data-v` are 0..52 once each; a press sends GET 3, PUT 1 with `{Type: index}` and returns to the block sheet; the hidden select still changes the model by its change event; a name not in MD is under 그 밖 and pressable; `Type2`, `CabType`, `MicType` open their own lists; **ReValver Amp: `05 Peavey 6505 Clean` and `05 Peavey 6505+ Clean` show two different originals; Palace OD's `Type` keeps its visible select and has no `.mdl`**; a note-value key keeps its select; search filters rows and hides empty heads; the sheet's `aria-label` is `Amp 모델`.
- **w53_pick** (P2): 고르기 turns grips into ticks and heads into toggles and moves focus to 끝; three blocks × two Scenes → `selset` 끔 sends exactly the keys not already 끔, PUT K and GET 3 + K + floor((K−1)/3) + 2; the result line is on screen above the tray; a two-state Scene is skipped and named; `selonly` writes 켬 in picked and 끔 in the other one-state Scenes; nothing sent when the Scene now changed under it; 멈춤 mid-run leaves 확인할 것 with 이어서 · 지금대로 and holds 저장; `selrm` asks once, takes out last slot first with one chain PUT each, stops when a slot changed, names what is left; **the Rig changed on the mock after the first PUT: no further PUT, on any Rig**; **a tap on a cell and on 저장 between two blocks sends nothing**; the mode is still on after the first block is out and the picks are empty at the end; nothing picked: `고른 블록 없음`, buttons disabled; a tab change ends the mode; no 고르기 on a non-TST Rig.
- **w53_drag** (P3): a touch on a row scrolls and starts no drag; a touch on the grip drags with the pane's scroll at rest and no request; under 6 px is a tap that opens 위로 · 아래로; a drop sends 0 requests and shows the bar with `블록 n개` and `약 n초` under a visible 방금; a second drag changes the count; **every one-step there-and-back on every block of YOU, and every drag of a chain without a double dragged back, removes the bar**; while the bar stands a tap on a row, a cell, −1, a Scene head sends nothing, opens nothing and says `새 순서 먼저`, and the order is still there; pointercancel, a second pointer, a redraw, Escape each end a drag unchanged; auto-scroll at 320x568; ArrowDown on the grip moves one place and keeps focus; no grip on YOU; a lock and no drag on both Para EQ of TST-YOU, with the line; a block put into slot 12 of TST-YOU is refused with `Para EQ 2: … 자리를 못 내줌`; each refusal of 6.4's first table shows its line and sends nothing; a time over `ORD_CAP_S` (mock slowed) is refused; the time uses the median single read, not the screen read (mock answering one request at a time); the landscape drag moves along x and the bar covers no cell.
- **w53_gate** (P3): the first 옮기기 opens the gate sheet and sends nothing, 닫기 returns to the bar with the order kept, the second 옮기기 runs; after it 앞 칸, 하나 더, 사이에 넣기 run without a gate; from a fresh page each of those three opens the gate with its own title at the first press; **after any gate 블록 넣기 still opens the add sheet**; with `mvsw` on by hand no gate sheet and 블록 넣기 is the placement mode as in v0.32.1; a reload of the page closes it again.
- **w53_order** (P3): one neighbour: the chain PUTs equal `moveBlock`'s, in order; k = 3 and a collected order of two drags: 2 × M chain PUTs, at most two blocks out at any step, every value and Scene state compared as sent at the end, order as asked; a free slot between: 2 PUTs; 7 blocks changing slot is refused; a value that cannot be written back stops after 옮기기 with 0 writes and the bar still there; the run panel names each block, `#frr-st` gets one line a block and no seconds, and 멈춤 stops between steps.
- **w53_stop** (P3): 멈춤 and a 500 after each chain PUT of a k = 3 rotation and of a two-drag order: 확인할 것 names 빠진 블록 and 값을 못 되쓴 블록, shows 처음대로 · 이어서 and no 지금대로; 방금 and the 저장 stop say `이어서 · 처음대로`, never `다시 넣기`; 이어서 ends in the order asked with everything compared; 처음대로 ends in the first order with everything compared; both work with the switch off; 저장 is held until then; a stopped 앞 칸 still says `다시 넣기`; 리모컨 닫기 mid-run sends nothing after.

## 10. Device checks, manual, documents

- **H-43** (data/checks.json :687, 25 doc), new steps on a TST copy, in this order: (1) **a second block of a type taken out and put in again** (Para EQ 2 on TST-YOU, by 빼기 and 블록 넣기, nothing new): the name the unit gives it, its values, its Scene states: this decides whether doubled blocks may move; (2) the drag: one neighbour, three past, a move with the Amp in it, a block to a free slot; for each the seconds from 옮기기 to the result line (they set `ORD_SETTLE`), what is heard meanwhile, Scene states and 켜짐 after, toggle switch and pedal assignments after; (3) 멈춤 mid-run then 이어서, and once 처음대로; (4) the unit's screen and * after the run; (5) 사이에 넣기 and 하나 더 once each through their gate.
- **H-46** (new, by hand, nothing written by the remote): a Toggle switch made a Scene on the unit, with 기기 탭 API 확인 before and after (the five steps of `feas/kinds.md` 3.6). It decides whether a switch can ever be made a Scene from the phone.
- **H-47** (new): on the iPhone in Safari with Userscripts: the grip drag inside the injected shadow root; whether a right thumb that scrolls starts drags by mistake (then `DG_REST = 120`); Safari's back swipe; rubber banding at the list's ends; VoiceOver names, the tick as the one control of a row while picking, `위로 · 아래로`; Safari's text size at 140 %; both orientations and the safe areas in landscape; the pressed states; the names in the unit's block list against `KD` (anything under 그 밖 is reported); the kind colours next to the unit's own block colours (if they differ in a way that confuses, the tokens change).
- **web/app.js 리모컨 안내** (:8526~8586 and :6057, :6073, :8494, :8556, :8605): `편집: 체인 · Scene 표 · 블록 넣기 · 저장` → `편집: 신호 길 · Scene 칸 · 고르기 · 순서 · 저장`; the card `편집 탭: Scene 표` → `편집 탭: Scene 칸` (no view switch; `●켬 ○끔 –그대로`); `빈 칸은 +12처럼 보임` stays; a new card `종류로 고르기` (블록 넣기, 모델); a new card `여러 개 고르기`; the card 시험 기능 and the 순서 steps: `편집 탭 맨 아래 시험 기능 켜기` → `블록 줄 오른쪽 손잡이를 끌어 놓고 옮기기 · 처음 한 번 확인 · 약 n초 · 멈춤은 위`, with `같은 종류 블록이 둘이면 옮기지 않음`; 사이에 넣기 (the row under 블록 넣기) and 하나 더 (블록 화면의 자리) with the same first question; the search words at :6057 gain `고르기`, `손잡이`, `종류`. w48_guide and w50_guide check these texts: update them with the cards.
- **22_RIG_FILE_SPECIFICATION.md 3.2**: the remote's screen design (one view, kinds, the chooser, picking, drag with the wanted order, gate, stops; the tokens table of section 2; the states table 3.12).
- **21_MOBILE_WORKFLOW.md** (:176, :244): the order of use and the sizes of 편집.
- **data/features.json** (F-R52 is the last one taken): F-R30 renamed (리모컨 화면: 신호 길 × Scene), new **F-R53** 종류로 고르기 · 모델, **F-R54** 여러 개 고르기, **F-R55** 드래그 순서 (시험 기능).
- **25_VALIDATION_REPORT.md**: rows for the new groups with `HARDWARE TEST REQUIRED (H-43 / H-47)`; **26_CHANGELOG.md**: v0.33.0 with the user's lines of 2026-12-29; **.claude/GPT_REVIEW.md**: the progress line only.

## 11. Left out, and why

- **A named group kept on the phone** ('리드 묶음'): it would break on 새 이름으로 저장, on every slot shift and on a second block of a type, lives in one phone, and is a second naming beside Scene names the unit shows. The lasting group on this unit is a Scene: pick blocks, `고른 Scene에서만 켬`, 저장. Offered again if asked for after use.
- **Moving several picked blocks together**: the brief reads the request as including it. Left out because a move is unproven as one block (H-43), and the new order already moves any number of blocks, one drag each, under one 옮기기 and one gate. The user is told (section 12, point 4).
- **A switch made a Scene from the phone** (`ModeNew`): outside the allow-list; the user saw the unit's Scene button erase settings (H-40). Waits for H-46 and an approval.
- **One list of sideways sliders for values**: section 3.4.
- **`다름` and 켜짐 / 꺼짐 on 연주**: up to 14 reads each time the tab shows.
- **Drag while picking, a drag of a whole kind, haptics**: not needed for the four requests; haptics are not open to a page on iOS.
- **The unit's own block colours**: unknown; the tokens are one line to change after H-47.
- **A stored yes for the gate**: until H-43 is done on the unit a kept yes would outlive the reason for asking.
- **기기 따라가기 and a new order**: no rule is needed. It runs on 연주 only, and leaving 편집 drops the order.
- **A text size setting in the remote**: `--z` is there for the tests and for a later setting; nothing sets it now.

## 12. For the user

Two answers are wanted before P3 is merged (P0, P1, P2 do not wait for them; each changes one constant):

1. **How long may one 옮기기 take?** You accepted 11 to 40 s. A move that takes the Amp along (any block dragged across it) reads and writes the Amp's 52 values and comes to 30 s on a fast connection and to about a minute on a slow one. As built now, a move over 40 s is refused (`약 55초 · 40초까지 · 나누어 옮기기`), and a move across the Amp cannot be split. Recommended: allow up to 90 s; the time stands on the bar before 옮기기 and 멈춤 works throughout. (`ORD_CAP_S` 40 → 90.)
2. **Para EQ stands twice on 9 of your 10 Rigs, and a block that stands twice is not moved** until H-43 has shown how the unit names it when it is put in again. On YOU that means: neither Para EQ can be dragged, the others have some of their places, and a new block in slot 12 cannot be dragged forward. Recommended: do H-43 step 1 on a copy first (ten minutes at the unit); if the unit behaves, the limit is taken out in the next release. The other way is to release the drag as it is, with the lock shown on those rows.

Four things to look at when it is built, each with what was chosen:
1. Named groups are left out (section 11); the Scene is the group. Recommended: use `고른 Scene에서만 켬` for a while, then say if a named pick is still wanted.
2. The kinds are 12 with our colours and our sorting of a few blocks (Kaften Gate with 컴프·게이트, 12 String with 피치, Acoust Sim with EQ, synths with 보컬·신스). Recommended: keep; tell which block stands in the wrong kind.
3. The drag is offered before H-43 is done on the unit, behind the sheet at the first 옮기기, on TST copies only, at most 6 blocks a run. The same sheet now also stands in front of 사이에 넣기 and 하나 더, which no longer need the switch at the bottom of 편집.
4. Picked blocks cannot be moved together; each is dragged on its own and all go with one 옮기기.

## 13. The check of 2026-12-29 (`check.md`): what was done with each finding

Every finding was looked up in the code or run again before it was taken (`chk/comp.py` gives the same 50 of 110; `rigs/` has Para EQ twice in 9 of 10; the six 6505 names are in the catalog; `F-R52` is the last id; the four class names are in today's CSS). None was found wrong. "Proto" = changed in `final/src.html` and its pictures.

| # | Finding | Done | Where |
|---|---|---|---|
| B1 | taking several out can write to another Rig | the Rig, `S.off` and the list are pinned at the press and checked before each block and inside `check`; a test | 5, 7, 9.2 w53_pick |
| B2 | 복사본 만들기 and the read-only and trouble states are nowhere | drawn (`#ro`, `#st`, `#empty`, `#playld`); states table; every class of today's HTML kept or listed as gone, with rules in the CSS | Proto; 3.1, 3.2, 3.12, 3.13 |
| B3 | `kp`, `lg`, `mid`, `two` collide | plates `kep`, `big`; meter `zero`; button pair `duo`; the four names stay today's | Proto; 2.4, 2.6, 3.4 |
| B4 | there and back leaves a phantom order | the state is the wanted order of blocks; slots computed once by `ordSlots` (`best()`); tests over every drag | 6.2, 9.2 w53_drag |
| B5 | 방금 vanishes under the tray or the order bar | `#frr-last` is never removed; the tray, bar and panel go into `#frr-dk` under it | Proto; 3.1 |
| M1 | doubled blocks make many drags impossible on the user's Rigs | said to the user; H-43 step 1; a lock on those rows; two lines that name the block; test | Proto (lock); 6.4, 10, 12 |
| M2 | 65 s against the agreed 11 to 40 s | `ORD_CAP_S = 40` holds what was agreed; the question is put | 6.2, 12 |
| M3 | the time used the screen read's ms, and fits 3 Scenes only | `rtMs()`: median of single reads; a Scene term; `ORD_V` with the long blocks | 6.2, 8 |
| M4 | two refusals need reads | two moments: at the drop from what is read (`S.rt0`), after 옮기기 before the first write; `ordWhy` for the short lines | 6.4 |
| M5 | the gate silently changed 블록 넣기 and hid 사이에 넣기 and 하나 더 behind the switch | one sheet for all three at the first press of any, naming all three; `MV.sw` keeps 블록 넣기 as it is; 사이에 넣기 has its own row | Proto; 6.3, 9.2 w53_gate |
| M6 | the words after a stop name 다시 넣기 | `wayOut()` in the five places; section 7's proof for `GUARD` restated | 6.5, 7 |
| M7 | the gate sheet ended the order; a stray tap dropped it | the gate is exempt and returns to the bar; taps are held with `새 순서 먼저` | 6.2, 6.3 |
| M8 | cells and Scene 음량 wrote while `보낸 것 없음` stood | `HOLD` while an order stands; `.ordp` dims them | Proto; 6.2, 8 |
| M9 | all plates went grey at every read | the plate keeps the last value; `nr` for never read; `cvShow` updates the plate | 3.2, 9.2 |
| M10 | `다름` wrong right after a Scene call | condition `!cvNext()` | 3.2 |
| M11 | more than 3 free slots, a free slot mid-chain | gap row in its place; tail three to a row | Proto (`#st`, `#empty`); 3.2 |
| M12 | core parts the frame breaks were not listed; no hook for `#frr`'s classes | `VIEW.frrCls`; `drawGrid`, `sync`, `drawLock` / `el.put`, `behind`, `keys`, `sheet` in P0's list | 3.1, 8 |
| M13 | two 멈춤; the panel had no data for five runs | the bar's 멈춤 only; `VIEW.run(o)` with title and `n / of` for the others | Proto; 3.1, 3.10 |
| M14 | table 9.1 short, one row wrong | completed; the menu row corrected; most rows need no change because the ids are nested and the words kept | 3.2, 9.1 |
| M15 | `A3 다시 부르기` missing | kept as the sticky bar; the "방금 line's sheet" is gone from the text | Proto (`#st`); 3.2, 5 |
| M16 | 이전 · 다음 Rig lost its off state and hold | today's markup and rule, restyled | Proto (`#play`, `#playld`); 3.3 |
| M17 | landscape: bar and tray over the chain, safe areas | one 44 px line in place of the band; no fixed boxes | Proto (`order_844`, `pick_844`, `run_844`); 3 |
| M18 | 저장 off screen at text 1.4 | `--z`; the bar gives up the word of 고르기, then the name; `min-height` everywhere; 1.4 in w53_shell | Proto (`sheet3.png`); 2.1, 3.1 |
| M19 | the Rig name cut | no ms and no TST chip in the bar | Proto; 3.1 |
| M20 | 1.83:1 on things to press | `--label` for the tick, the 모든 Scene box, the Scene head ring, the lock | Proto; 2.1 |
| M21 | no pressed state | `:active` for all; `.c.wt` | Proto; 2.6 |
| M22 | 6505 and 6505+ on one key | whole name first, then the key; a test | 4.3 |
| M23 | Palace OD's `Type` | the chooser only for block type and key together (`MD_OF`) | 4.3 |
| M24 | taking out ended its own mode; `S.busy` free between blocks | the mode and `HOLD` last the whole run; picks cleared at the end | 5 |
| M25 | moving picked blocks together left out untold | told | 11, 12 |
| M26 | VoiceOver: panel re-read, focus lost, labels | the panel is no live region, `#frr-st` one line a block; focus to 끝 and back; `sheet(kind, label)`; one control a row while picking; the kind in the row's label | 3.1, 3.10, 5 |
| M27 | F-R33 to 35 taken | F-R53 to 55 | 10 |
| S1 | `A3와 다름` | `배정과 다름 4` | Proto; 3.2 |
| S2 | `블록을 고르세요`, `순서가 바뀌어 취소` | `고른 블록 없음`, `기기 순서 바뀜 · 새 순서 취소` | 5, 6.2 |
| S3 | lines that name places that are gone | :3701 goes (6.3); `Scene 표에서`, `체인 보기에서` → `편집 탭에서` | 9.1 |
| S4 | one dot for three meanings | `3 드라이브`, 꺼짐 set apart by a gap | Proto; 3.2 |
| S5 | 10 px Scene names | 11 px, capped at 12 | Proto; 2.2 |
| S6 | the right edge does not scroll | in H-47; `DG_REST` ready | 6.1, 10 |
| S7 | a 기기 따라가기 rule without effect | taken out | 6.1, 11 |
| S8 | all packages add tests in the same places | P0 puts the eight empty groups | 8, 9.1 |
| S9 | the measured seconds had no owner | `ORD_SETTLE`, set by the integrator from H-43 | 6.2, 10 |
| Pic 1 | 연주 weakest | rebuilt | Proto; 3.3 |
| Pic 2 | the meter reads as a slider and shows a speck | 6 px track, a 4 x 16 mark at the value, no round thumb | Proto; 3.4 |
| Pic 3 | Rig and 기기 plain | the Rig now as one block with its path and Scenes; 기기 leads with the unit's name and state. **Stands in part**: both are still lists below that; they are settings, and more drawing there would be decoration | Proto; 3.8, 3.9 |
| Pic 4 | Volume brightest; three greys | `--k-vol` #7f8695, `--k-voc` #d59bb0 | Proto; 2.4 |
| Pic 5 | the gate reads like terms of use | one large line, one warning line, two small | Proto; 6.3 |
| Pic 6 | 블록 넣기 title upside down | turned | Proto; 4.2 |
| Pic 7 | cells look like a display | pressed state and `wt`. **Stands in part**: the cell keeps the plain mark; a box round each of 33 cells would bring the spreadsheet back | 2.6 |
| Pic 8 | stock tab signs | 연주 a foot switch from above, 기기 the unit's outline with its pedal | Proto; `SG` |
| Pic 9 | landscape names break inside words | broken between words, 11 px capped at 12 | Proto |
| User 1 | the time | question 1 of section 12; built at 40 s until answered | 6.2, 12 |
| User 2 | Para EQ twice | question 2 of section 12 | 6.4, 12 |

Not verified here, as before: no unit, no iPhone, no WebKit run of the new prototype (Chromium only). The collected order was run through `mvGo` by the check; `ordSlots` feeding it, `HOLD`, the gate for 사이에 넣기 and 하나 더, and `wayOut` are designed and not run.
65df3e3 Decision: the manual's top bar stays as it is
51e03c9 Merge pull request #64 from kshc11-art/claude/zen-noether-ignrdf
67e08dc v0.32.1: full test run in Chromium and WebKit
   7018 web/flexrig.user.js
  30786 tests/test_web.py
  37804 total
/dev/vda        252G   14G   56G  20% /
Mem:              15           0          14           0           0          15
/home/user/investing  65df3e3 [claude/zen-noether-ignrdf]

---

# Part 2. Amendment 2: the fast move and a drop that moves

## Settled decisions

KEY set2. plan2.md is settled: all 18 findings of chk2 are worked in, one declined in part (18, the 1200 ms, because F4 rules 2 s). Not built, nothing run on a unit, repository untouched, no worktree made, no push.
Files: $SP/v330/plan2.md (edited in place; new section 7 "The check: what was done with each finding", new 5.4 with the owner's lines) · before the edit: $SP/v330x/set2/plan2_before_check.md · my rerun of the seconds: $SP/v330x/set2/a15.txt
Checked myself before taking the check's word: reran `a1.py two` and `a15.py` on the mock, same results (second drag ends as a button in "lit"; 2.9 to 4.6 s right, 4.1 to 5.6 s line at 16 to 45 ms).

FINAL DECISIONS
1. Timer (check 1): a finger down on a grip or in the bar stops the 2 s; they start again at the lift. "No finger down" leaves the start conditions. A tap in the dock within 700 ms of an automatic start is 멈춤 (`DG_SLIP_MS`, not run).
2. Rig of the drop (2): `DG.rk` / `DG.prk`; `ordGo`'s `m.rk` comes from the drop, so the first look itself refuses a TST copy. `sameRig` before the timer start, 옮기기, 되돌리기. `load` gets one line `modeEnd('read')`; P3's wrapper ends order and offer: `기기의 Rig가 바뀜 · 새 순서 취소 · 보낸 것 없음`.
3. `MV.pend` / `MV.diff` (3): `moveOk`'s two lines before every start (`확인할 것 먼저`); a late difference ends 끝 and turns 대기 into 단추.
4. Late look (4): owed until made, by the timer at 3 s, by the next run before its first write, by 저장 / 새 이름으로 저장 before the POST (wrapper of `layGate`; text of `save` unchanged). Plain `api.get`, values only, keys written since left out, `On` alone not said. I set `seen: false` for a difference found by timer or run so the first 저장 stops (the check's code let it through).
5. Renamed twin (5): `slotOf` in `mvStop`, `pendLists`, `moveUndo`, `ordGo`; no 이어서 / 처음대로 / 다시 넣기 for that stop. Words corrected to the fixed word: `… 어느 블록인지 모름 · 기기에서 Rig 다시 불러오기`.
6. D7 (6): one test `twinWhy` for 하나 더, 블록 넣기, the gap's new block, 빈 칸에 다시 넣기. Lines: `Para EQ: 2번 칸에 있음 · 둘째는 Para EQ 2 고르기` (colon added: `Para EQ 2번 칸` reads two ways), `ReValver Amp: 4번 칸에 있음 · 둘째는 기기에서` (second name in `DENY`), `Para EQ 2: 11번 칸에 있음 · 넣지 않음`. Not run.
7. Other Rig (7): the sentence is kept in `S.wentAt`, stands first in `mvStop`'s line, and holds the first 저장 there (`GUARD.stop` / `keep` wrapped). Not run.
8. 블록 넣기 (8): values and a model choice wait 1.5 s in the queue; one chain GET always; `load()` only when the slot reads otherwise.
9. W8 (9): the cap counts from the run's own last write of any kind (the check ran it from the last chain step; W4 bounds both).
10. D2 (10): a mismatch means no write and another look, stop `SETTLE_MS` after the last chain step; `m.exp` from `mvPre`'s first look; block path from the look before.
11. D3 (11): after a Scene call the wanted `On` is what that Scene stores; second write of `On` only with another key gone back; `Scene 바뀜 · 켜짐은 A2 배정대로`. Added by me, not run: amp side keys left to the unit then.
12. Old reads (12): `MV_AGE_MS` 1000, new invariant I8.
13. 멈춤 in the quiet time (13): no further write, compare at once, normal end.
14. List during a run (14): stays in the wanted order, rows not done dimmed (`.r.ing`, integrator CSS).
15. Order back where it began (15): own row, 0 requests, `새 순서 없음 · 보낸 것 없음`.
16. Table 1.10 (16): rows for w41_fix, w49_edit, w50_ask, the clean list, w46_shut 82 of 88; rule: a lower assertion count is a failure until explained.
17. Pictures (17): drag, then API 확인, then the photo; a Rig that holds Para EQ twice.
18. Small ones: estimate uses `rt` for `4 × rt` (by arithmetic it still reads up to 1.5 s high: 3 / 5 / 6 against 2.6 / 3.6 / 4.5); chain write gets its own word `체인 n번 칸 쓰기`; `Routing` in every look.
19. Answered the other way: the count in `들어갔을 수 있음` is NOT lowered. By the order of requests two lots (8 writes) can be on their way; the plan's own "up to 4" was the wrong side and is corrected in 1.6 and 6.

NEW DIFFERENCES FROM plan.md / EARLIER TEXT (D12 to D15 in section 0)
- `mvStop` changes in three named places (was: one line, conditions and words stay).
- Core lines outside [T3] that PF now owns: `layGate` wrapper, one line of `load`, `wentSay`, wrappers of `GUARD.stop` / `keep` / `done`, one term in `pump`. PF grows to about 450 lines, `w53_fast` to about 75 assertions.

FOR YOUR RULING
- `DG_WAIT_MS`: left at 2000 by F4. It is about half of what the person waits on a quick unit; the check proposes 1200 now that 되돌리기 covers a slip. One constant, the bar's words follow it.

STILL NOT PROVEN
- The check proved its fixes in groups, never all in one build; nothing in WebKit, on iOS, in landscape or by keyboard.
- Marked [not run] in the plan: `twinWhy`, `S.wentAt`, the 700 ms tap, the estimate, in-place values of an open block sheet, 새 이름으로 저장 with a look owed, entries owed across a second run, amp side under W5, `Routing` check.
- The unit's time for a chain write decides everything: 0.3 s gives 4.4 to 6.3 s, 0.9 s gives 6.6 to 10.6 s until the sound is right.

## Decisions before the check (numbers as in the settled text)

plan2.md is written: $SP/v330/plan2.md (270 lines, sections 0 to 6). Nothing in it was run: it is a design from the timing report, the patch, the API research and the code of v330/p0b (dba09fd). No unit contacted, repository untouched, my scratch folder removed.

Decisions that differ from plan.md or rulings2.md (table D1 to D11 in section 0):
1. D6, twins (F5, R2): the lock stays, but only for what the code locks today, two slots with the SAME list number. `slotsOf` names a second block by counting equal type names and `blockWhy` compares `type`. So a unit that lists `Para EQ 2` as its own entry is not locked today either. The .rig facts (22 doc 2.1; the generator writes `ModuleType11 = "Para EQ 2"`, and that file opened on the user's unit), three other clients on 5.2, and our own `DENY` (`ReValver Amp 2`, `C-Verb 2` are list entries) all point that way. Plan 6.4's "neither Para EQ can be dragged, 62 of 110" therefore describes the mock (YOU_CHAIN holds number 2 twice), probably not the unit. No new lock is added for own-number twins; the lock's words stay right for the same-number case. Which case the unit is in comes from one read-only report line, not from H-43 step 1.
2. D7, new finding, please confirm: `하나 더` (`dupRun`) writes the first block's own number into the next slot and overrides `inOp.pre`. On a unit with own-number twins that is the one-write move F6 keeps out. Plan2 refuses it with 0 writes when the list holds `&lt;type&gt; 2` (`기기 목록에 &lt;이름&gt; 2가 있음 · 하나 더는 기기에서`). On such a unit 하나 더 is then off until rebuilt; F7's quiet wait is kept.
3. D2: every look of a run compares all 14 slot numbers with what the run expects (`m.exp`), not only the step's slot. The reason is the Core record of a first read that agrees and is wrong for 0.4 s; it costs 0 requests and is the built-in check F5 asks for.
4. D1: the late look ships although F1 names steps 1 to 5 only (one read of the moved blocks 3 s after a good end, never a write). The fast run ends 1.5 s after the last put-in, so a later reset would be called 맞음. Old groups run with it off through `window.__flexrigRemote.late`.
5. D3: `On` is written back only while the Scene now is the one of the start. A Scene called by foot mid-run would otherwise be switched back once by the F2 rule; the line then says `Scene 바뀜 · 켜짐은 기기 값`.
6. D4: after 블록 넣기 the screen is read once more 1.5 s after the PUT (reads only). Polling would otherwise show a block the unit then refuses.
7. D5 (F4's open point): an estimate over 8 s gets the 옮기기 button, no timer. So does any order touched by keys or 위로 · 아래로, or broken by a hidden page, a late timer, a failed start, 다시 읽기 or a closed gate. `DG_WAIT_MS` 2000, slack 600, `ORD_AUTO_S` 8.
8. New state 끝: `되돌리기` for 8 s after a run that compared ok. It is a press, so it starts at once, and there is no offer after it.
9. D10: `ORD_SETTLE` and `ceil5` go. The estimate is `ceil((1800 + M × (2 × st + 4 × rt) + V × rt / 8) / 1000)` with `st` measured on the page. The pictures' example reads `약 5초` (was `약 30초`); the slow pace gives 16.
10. D8 (F6): the test press is left out of v0.33.0. It is designed in 4.1 with its report line `FLEXRIG-MV1 | …`, about 150 lines, with a put-back that is itself the engine under test, for an answer v0.33.0 does not use. Instead `ckReport` gains two lines at 0 requests: `mv | runs | pace | step ms min/med/max (n) | self | again | lost | late` and `twin | list2 n | chain Para EQ 2@11 own|same`.
11. D9: the user's list is 3 pictures. They are the remote after one drag (the 방금 line), the unit's screen after it, and the top of the API report down to the `mv` and `twin` lines. H-46, H-47 and the old 12 steps of H-43 leave the list of what must be done now.
12. D11: plan section 7's proofs "move request lists identical" and "`chainSet` diff empty" end. Invariants I1 to I7 of the new group `w53_fast` replace them, with 16 cases on an honest mock (options named in 1.8, including `twins: "own"`, `scene`, `on_req`, `ignore_all`).

Other points the builders need:
- Merge order: P0, PF, P1, P2, P3. P3 branches after PF; P1 and P2 may run beside PF. The integrator adds 3 CSS rules (`.ordw`, `.ord.fin`, tabs shown in 끝).
- Existing tests change only for six named reasons A to F. Measured failures with the fast code: w41_t3 1, w42_move 16 or 17, w43_move 8, w45_ins 1, w46_dup 2, w51_halt 12; lines are in 1.10. About 15 groups that touch moves or `chainSet` were never run with it.
- F2 is in W4 with the Korean text for the 22 doc. F3: 멈춤 lives until the quiet time is over, and writes that may have landed in another Rig go through `S.went` and today's `wentSay`.
- The 2 s wait, the gate at the first drop (R4 kept), the held taps, and every event the task named are in 2.2 to 2.4. 2.6 lists each place of plan section 6 to replace.

Main risks (section 6): the unit's time for one chain write is unknown and decides everything (900 ms a step makes six blocks 14 s). Four writes at once and chain writes without a pause are unproven. Before the first measured step a slow unit's estimate reads too low; the first run of a page goes through the gate's button, which covers it unless the switch is on by hand.

## The part of the amendment's own text that was printed

# v0.33.0 plan, amendment 2: the fast move (package PF) and a drop that moves

Written 2026-12-30 for the builders of PF, P1, P2, P3 and the integrator. It amends `$SP/v330/plan.md`; where the two differ, this file wins, and `rulings2.md` (F1 to F8) and `impl.md` (R1 to R7, safety, words) win over both. `$SP` = `/tmp/claude-0/-home-user-investing/b8543239-77d5-5f01-ae13-b6716f
Sources: `v330/res/timing_of_a_move.md` with the patch `v330x/tim/fast_patch.py` (flags of `window.__tim`; the shipped code has no flags), its stand-in `v330x/tim/unit.js` and scripts `t1.py` to `t9.py`, `rt.py`; `v330/res/move_API_research.md`; `v330/res/P0a_finish_and_report.md`. Line numbers are 
**Checked 2026-12-30** by a skeptic (`v330x/chk2/`: this plan as a patch `plan2_patch.py`, a rough P3 `dg.js` driven by real touch drags, the stand-in `unit.js` with more options, scripts `a1.py` to `a18.py`). Its verdict was "do not build as written"; all 18 findings are worked in, section 7 says w

The user (2026-12-29): "플렉스프라임 기기에서는 이팩터 이동이 빠르고 바로 되는데 리모컨은 느린 이유?", "버튼 누르지 않고 바로 이동은 어려운건가". Answer built here: a drop moves by itself after 2 s. Counted from the finger lifting, on the mock: the s

## 0. Decisions that differ from plan.md or rulings2.md

| # | Decision | Differs from | Why |
|---|---|---|---|
| D1 | The late look ships and is **owed** (1.5): one read of the moved blocks' values, made 3 s after a good end by a timer, or before the first write of the next run on that Rig, or before the POST of a save. Reads only | F1 names steps 1 to 5 only | the fast run ends 1.5 s after the last block is
| D2 | Every look of a run compares all 14 slot numbers and `Routing` with what the run expects (`m.exp`). A mismatch means no write and another look; it stops the run when it still stands `SETTLE_MS` after the last chain step (at once when the run has not written the chain yet) | plan 6.4 "the engi
| D3 | When the Scene now changes during a run, the `On` the run wants for a block becomes what that Scene stores for it (켬 · 끔; 그대로: as read at the start). The amp side keys are then left to the unit | patch, today's engine | a Scene called by foot while its block is out of the chain is 
| D4 | After 블록 넣기: values and a model choice for that slot wait in their queue until 1.5 s after the PUT; then one chain GET, always made | patch (not in it) | a block the unit refuses reads right at first; a value set in the first 1.5 s was lost when the unit reset the block (check 8) |
| D5 | A long order (estimate over 8 s) and an order after any break gets the 옮기기 button, no timer | F4 left it open | a long change of sound is a decision; over 8 s happens only on a slow link or at the slow pace |
| D6 | The lock on twins stays, and only for what the code locks today: two slots with the **same list number**. A second block the unit reads under a number of its own (`Para EQ 2`) is not locked, today or in v0.33.0 | plan 6.4 and section 12 point 2 ("neither Para EQ can be dragged"), R2 | section
| D7 | A number is never written while its type stands elsewhere and the unit can name a second block: one test `twinWhy` for `하나 더`, 블록 넣기, the new block of 사이에 넣기 and 빈 칸에 다시 넣기; 0 writes | F7 (only the quiet wait), plan 6.3 | on such a unit that write is the 
| D8 | The test press of F6 is left out of v0.33.0; its design is in 4.1. One read-only line of the API report answers the twin question instead | F6 asks for a decision | section 4 |
| D9 | The user's list is 3 pictures (4.3). H-46, H-47 and the old steps of H-43 leave the list of what must be done now | plan 10 | cap of 3; none of them blocks v0.33.0 |
| D10 | `ORD_SETTLE` and `ceil5` go; the estimate is whole seconds from figures measured on the page | plan 6.2 | section 2.5 |
| D11 | Plan section 7's proof "request lists of 앞 칸 · 뒤 칸, 사이에 넣기, 하나 더 identical" and "the diff of `chainSet` is empty" end; the invariants of 1.9 take their place | plan 7 | F1 |
| D12 | `mvStop` changes in three named places: the slow pace line; `slotOf` in place of `typeAt` (also in `pendLists`, `moveUndo`, `ordGo`); the sentence of `S.wentAt` first in its line | plan 7 ("their conditions do not change"), the first text of this file | a twin the unit renames was taken for 
| D13 | `layGate` is wrapped: the owed look stands before the POST of 저장 and 새 이름으로 저장. The text of `save`, `saveAs` and `layGate` is unchanged | plan 7 (the save path) | D1; it only reads and can only hold a save |
| D14 | Core lines outside [T3]: `load` calls `modeEnd('read')` after a good read; `wentSay` gets the word for a chain write and keeps its sentence in `S.wentAt`; `GUARD.stop` and `GUARD.keep` are wrapped for it; one term in `pump`'s wait (D4) | P0's list of core edits | checks 2, 7, 8 |
| D15 | During a run the list stays in the wanted order, rows not done dimmed | plan 3.10 (the chain shows what the unit holds) | the old order came back 2 s after the drop, then blocks vanished and returned (check 14) |

## 1. Package PF: the fast move engine

Branch `v330/pf` from the release branch after P0 is merged. Size about 450 lines of JS, one new test group `w53_fast` (about 75 assertions), about 70 changed test lines. PF owns [T3]'s engine, the lines of D12 to D14, and nothing of the screens. Tests first (R7): write 1.9, see it fail on the base,

### 1.1 Constants and state
Beside `SETTLE_MS` (:42): `MV_POLL_MS = 60`, `MV_STAB_MS = 150`, `MV_WATCH_MS = 250`, `MV_CAP_MS = 6000`, `MV_PAR = 4`, `MV_LATE_MS = 3000`, `MV_AGE_MS = 1000`. `SETTLE_MS = 1500` keeps its value and gets two meanings: the longest wait for a chain step to show, and the quiet time after the last bloc
`MV` (:3618) gains, all for this page only and never stored: `slow` (a fast run stopped on the chain: 1.5 s after every chain write from then on), `at` (time of the last block put in, or of the last change the run did not make itself), `owe` (the looks owed, 1.5) with its timer `oweT`, `fig` = `{run
A run `m` gains: `exp` (the 14 raw `ModuleType` values the chain must read now), `rt0` (the `Routing` of its first look), `chAt` (time of its last chain PUT), `wAt` (time of its own last write of any kind), `seen` (the look that showed the last step), `cur0` (the Scene now, moved on when a Scene cal

### 1.2 Functions
New, in [T3] before `mvChain` (:3849); take the bodies from `fast_patch.py` with every `TM.*` flag read as on, `TM.multi` and its branches removed, and the `dbg` calls replaced by `MV.fig`. **The patch's bodies lack three things this plan needs: `mvPin` in `round` (멈춤 in the quiet time did nothi
- `mvLook(m, more, p)`: one read of the chain and the rig **sent together**, plus the GETs in `more`, with `fresh`'s checks and errors (`canWrite`, `S.off`, the newer read of the screen, `sameRig`, `rigMsg`, `S.gateAt`, `chainRead`). Returns `{sl, raw, bad, routing, more, at, t0}` (`t0` = when it wa

---

# Part 3. Rulings and working rules

# Rulings of the main session, 2026-12-30, for plan2.md (fast move, drop to move)
Inputs: $SP/v330/res/timing_of_a_move.md (patch and scripts in $SP/v330x/tim/), $SP/v330/res/move_API_research.md, $SP/v330/plan.md section 6, $SP/v330/impl.md, $SP/v330/brief.md.
- F1. Steps 1 to 5 of the timing report ship in v0.33.0 for every user of mvGo (앞 칸 · 뒤 칸, the drag, 사이에 넣기, 다시 넣기, 이어서, 처음대로) and polling for chainSet (블록 넣기 · 빼기). Step 6 (several keys in one PUT) does not ship: later, after a proof on the unit.
- F2. The rule 'no automatic write-back or resend' stays for everything that crosses a run, a page, a stop or a closed remote. Inside one run the person started, before its end, a value that reads exactly as before our first write of it (the unit's own reset after a block is put in; headrush-mcp docs: 'verify after a settle period and rewrite what didn't stick') may be written once more. Never a third time; never a value that reads anything else. The user is told this in the release report and it stands in the 22 doc.
- F3. 멈춤 works until the quiet time is over. The words of a stop say that values may have gone to the other Rig when up to 4 writes were out (S.went), as the timing report proposes.
- F4. A drop moves: after a drop the bar counts a short wait (2 s), with 취소; another drag inside it joins the same order and starts the wait again; then the run starts by itself. The first time on a page the gate sheet opens at the drop in place of the wait (the four facts, 옮기기 there is the consent for the page, never stored). VoiceOver and keyboard (위로 · 아래로): no timer; the bar keeps a 옮기기 button for an order made that way. Over ORD_CAP_S nothing is sent (line as today). Decide what the bar does for an order that takes long (more than about 8 s by the estimate): a timer all the same, or the button.
- F5. A block that stands twice: other clients on Flex Prime 5.2 say the second instance is a type of its own in the unit's list ('<Name> 2', own number, own path). Check what the remote's code reads today (blockWhy, typeAt, modName, S.types; tests and mock) and decide whether the lock R2 can go with a check built into the run (the chain read after a step must show the very number that was written, else stop before anything else is written), or must wait for the user's pictures of H-43 step 1. Say which and why; the lock may stay for v0.33.0 if in doubt, but then the words on it must be right.
- F6. One-write move (writing a block's number into a free slot while it stands elsewhere, the unit then moves the instance): not used in v0.33.0. Design the smallest honest way to find out on the unit (one press on a TST- rig behind the gate that writes once, reads, puts back, and gives a line of text to copy), and say if it is worth being in v0.33.0. The unit's chain settle time is measured by every fast run without extra requests: put the last figures into the API report of 기기 › API 확인.
- F7. dupRun keeps its quiet wait before '두 블록 확인'.
- F8. Everything of impl.md stands (safety, words, tests first).
- F9. `DG_WAIT_MS` = 1500: the user wants no waiting, 되돌리기 covers a slip; the words of the bar follow the constant.
- F10. D7 (하나 더 and a second block of a kind the list knows as '<Name> 2') is confirmed: refuse with 0 writes and point to the entry of the list.

# Working rules for the v0.33.0 packages

SP=$SP
Plan: $SP/v330/plan.md (read all of it once; your package's row is in section 8). Prototype: $SP/v330/final/ (src.html, index.html, shots/, sheet1-3.png). The brief with the user's own words: $SP/v330/brief.md. The check that corrected the plan: $SP/v330/check.md. Feasibility: $SP/v330/feas/kinds.md, feas/drag.md, chk/ord_patch.js.
Product, users, tools and the binding user rules: $SP/v300/brief.md (its "never commit or edit" was for the inspectors; you work in your own worktree).
Pictures of the real remote on the mock: `PYTHONPATH=$SP/pyshim python3 $SP/v330/shots.py <tree> <outdir> [w h]` (extend a copy in your own folder $SP/v330/<package>/ when you need more screens).

## Your worktree
- You start in a fresh git worktree whose HEAD may be old. First: `git checkout -B v330/<package key> <the base named in your task>`. Never work in /home/user/investing itself, never push, never merge.
- Build for tests: `python3 tools/build.py`. web/flexrig.user.js, web/app.js and web/template.html are sources; web/index.html is built from them. Commit only sources, tests, data and the documents your package owns, by explicit path; leave web/index.html and web/flexrig.meta.js out (`git checkout -- web/index.html web/flexrig.meta.js` before the last commit, then build again so the tree can be opened).
- Commit trailer:
  (as given in the session)
  No other model name in any file or message.
- One test process at a time (4 cores, another package may run beside you): `PYTHONPATH=$SP/pyshim timeout 110 python3 $SP/run_w.py group1,group2` from the tree root; split longer lists. The page tests w1 to w12: `python3 $SP/t6_run_p.py w9,w12`. Static checks: `python3 tests/run_tests.py --skip-web` then `git checkout tests/results/latest.txt`. A timing failure under load: run that group again alone before you believe it.
- Static harnesses for the remote (B and C), before and after: `cd $SP/p25run31 && node probe25.cjs <tree>` (differences exactly V02 D01 D02 D03 A01 A02), `cd $SP/ce4run && node ce4.cjs <tree>` 52/52, `cd $SP/ce3run2 && node $SP/gpt3/ce3.cjs <tree>` 32/32.

## Words and looks
- Words fixed in v0.29.0 and v0.30.0 stay unless the glossary of the plan changes them: Scene 창, Scene 배정 = what a Scene stores (켬 · 끔 · 그대로), 지금 켜짐/꺼짐 = what the unit reads now, 새 버전, 내 기록, 폰·PC for the person's own machines and 기기 only for the Flex Prime, 연결 안 됨 for the help, 기기 확인, 방금, 이어서, 지금대로, 부르면 들림, Rig is 불러오기 and a Scene is 부르기.
- Documents and data: `리모컨 연주 탭`, `리모컨 기기 탭` for the remote's tabs, `매뉴얼 기기 탭` for the manual's (test w40_review checks it; 26 is excluded).
- The accent colour is undecided: one pair, --acc and --ink, used only for 저장 with a change and the 지금 mark. The 13 kind colours of plan 2.1 are the only new colours. No weight above 700, glow, gradient (but the track fill), side stripe, or eyebrow label.
- The prototype is the look: markup, class names, tokens and sizes come from it. Put a picture of your screen next to its picture and compare before you say a screen is done. Tap targets 44 px or more, text contrast 4.5:1 or more (3:1 for a sign), nothing cut by the dock or a sticky bar at 390x844, 320x568 and 844x390, and at --z:1.4.
- Copy: short noun phrases, one fact a line, button labels are nouns, no em dash, never 꼭 바로 따로 보통. Say what happened and what to do, not how it works inside.
- v0.31.0 took words and marks away: add only what the plan names, nothing beside it. The user called the old screens 'overall shoddy' (인터페이스가 전반적으로 허접함): alignment, even spacing, one type scale and calm surfaces are part of the work, not decoration.
- The plan can be wrong. If a task's reproduction does not fail on the base, or its fix would break a safety rule, a user decision or a phone with records, do not force it: say so with the evidence and do the part that holds.

## Remote safety, verbatim
Same-origin /api/v1 only; edits only on rigs named TST-; POST only saveRig, saveRigAs, loadRigConfirm; never deleteRig, renameRig, makeNewRig*, cloud, factory or firmware methods; no setlist writes; never write PresetName of Patch or Rig; FootSwitch writes only through the api.fs allow-list; chain writes one slot at a time with the rig re-checked; unproven features behind the gate sheet or the 시험 기능 switch (plan 6.3; off at start, never stored); no automatic write-back or resend; no write after 리모컨 닫기; tests use the mock only.


## Rulings on the plan (2026-12-29, the main session; they win over the plan)
- R1. `ORD_CAP_S = 90`. The seconds stand on the bar before every 옮기기, so the person decides each time; 멈춤 works throughout. The refusal line becomes `약 n초 · 90초까지 · 나누어 옮기기`. `ORD_MAX = 6` stays.
- R2. A block that stands twice stays locked (plan 6.4) until H-43 step 1. Do not look for a way round it.
- R3. The legend `● 켬 ○ 끔 – 그대로` must not cut the band of the Scene now. Put it left on the IN line, after `IN`, small enough (11 px, tight gaps) to end before the first Scene column at 390; where it does not fit (320, --z:1.4, four columns) it may go on the line of 모든 Scene or stand as the prototype has it. The band runs unbroken from the head to the last block.
- R4. While the gate sheet is open the order bar under it is hidden (`#frr-dk` empty of buttons): only one 옮기기 is on the screen. 방금 stays.
- R5. Everything else in the plan stands. Where the plan and the code disagree, the behaviour of today's code and its tests wins for requests and safety, the prototype wins for the look. Say in your report what you changed from the plan and why.
- R6. The remote is ES5, one IIFE. New JS goes into its own section with a header line like the present ones. No code that nobody calls.
- R7. Tests first: write the assertions of plan 9.2 for your part, see them fail for the reason you expect, then build. A test of today changes only where plan 9.1 says so; list each one you changed.

---

# Part 4. Timing of a move

KEY tim. Why a move is slow on the remote, and how short it can get.
All numbers come from a local mock. No real unit was contacted, nothing in the repository was written, no worktree was left behind.

Files: $SP/v330x/tim/
- `unit.js`: real HTTP/1.1 stand-in for the unit; the browser's limit of 6 connections counts. Its options are listed at the top of the file.
- `fast_patch.py`: the patch, every step behind a flag of `window.__tim`.
- `build.py` writes `base.user.js` (main + `ckRun` of ord_patch.js) and `fast.user.js`.
- `fast_on.user.js`: flags on, without `ckRun`.
- Scripts: `run.py`, `t1.py` to `t9.py`, `rt.py` (the repository's test groups against another remote file). Results: `*.txt`, `*.json`.
- Run: `cd <folder>; python3 build.py; python3 t8.py`. For `t7.py` (WebKit) use `PYTHONPATH=$SP/wk/shim`; for `rt.py` use `PYTHONPATH=$SP/pyshim`.

## 1. Where the time goes today (main, 45 ms a request)
- "one" = Volume 7 ↔ Graphic EQ 8 (13 values).
- "over 3" = BBD Delay 9→6 (4 blocks change slot, 31 values).
- "Amp+Cab" = swapped (70 values).
- "over 3 with Amp+Cab" = Palace OD 3→6 (4 blocks, 82 values).

| seconds | one | over 3 | Amp+Cab | over 3 with Amp+Cab |
|---|---|---|---|---|
| fixed waits (1.5 s per chain write) | 6.05 | 12.08 | 6.07 | 12.13 |
| rig/chain read before each write | 1.52 | 3.11 | 3.69 | 5.97 |
| value writes | 0.62 | 1.53 | 3.42 | 4.08 |
| Scene writes | 0.29 | 0.38 | 0 | 0.29 |
| chain writes + checks | 0.39 | 0.80 | 0.39 | 0.79 |
| reads before the first write | 0.24 | 0.29 | 0.24 | 0.29 |
| read-back and compare | 0.12 | 0.39 | 0.68 | 0.16 |
| **total at 45 ms** (requests) | **9.3** (86) | **18.6** (164) | **14.5** (196) | **23.8** (266) |
| total at 16 ms | 7.4 | 15.0 | 9.6 | 17.3 |
| total at 100 ms | 13.1 | 26.1 | 24.4 | 37.0 |

- Six blocks at 45 ms: 31.9 s.
- `moveBlock` itself (앞 칸 / 뒤 칸) takes 9.3 s, the same as the collected order.
- The unit's blocks very likely carry about 12 more keys than the community list (PreGain, PostGain, Slt…, Colour: from the .rig files, partly seen in H-16). With them, today: 11.7 / 23.3 / 16.9 / 28.7 s.

**Answer to the user's first question**
- The unit's own drag very likely just reorders blocks inside itself. The remote has no known "move" call, so it takes a block out, puts it back with default values, then rewrites and checks everything over Wi-Fi.
- About half to two thirds of the time is our own fixed 1.5 s wait, not the network. At 45 ms that is 65 / 65 / 42 / 51 %.
- The 16 ms once seen on the unit was one request or a whole screen read, so 16 ms or less per request.

## 2. What the 1.5 s is, and what other people do on the unit
| Scene states cleared when a slot is emptied | 2.6 | right |
| one value write not kept | 3.1 | right (today: 다름) |
| unit handles one request at a time (40 ms each) | 3.3 | right |

## 4. The shortest honest numbers (final code, `t8.txt`)
in place / right / done, in seconds:

| | 16 ms | 45 ms | 100 ms | 45 ms, chain takes 300 ms | 45 ms, chain takes 900 ms |
|---|---|---|---|---|---|
| one step | 0.55 / 0.78 / **2.1** | 0.99 / 1.34 / **2.6** | 1.16 / 1.77 / **3.0** | 1.87 / 2.22 / 3.5 | 4.07 / 4.43 / 5.7 |
| over 3 | 1.05 / 1.33 / **2.7** | 1.81 / 2.30 / **3.6** | 1.99 / 2.90 / **4.1** | 3.58 / 4.08 / 5.3 | 8.06 / 8.56 / 9.8 |
| Amp+Cab | 0.56 / 1.14 / **2.1** | 0.98 / 1.80 / **2.6** | 1.15 / 2.44 / **3.0** | 1.85 / 2.67 / 3.5 | 4.05 / 4.87 / 5.7 |
| over 3 with Amp+Cab | 1.04 / 1.78 / **2.7** | 1.81 / 2.82 / **3.6** | 1.99 / 3.86 / **4.3** | 3.58 / 4.81 / 5.4 | 7.96 / 9.19 / 9.8 |
| six blocks | 1.55 / 2.31 / 3.2 | 2.68 / 3.73 / 4.5 | 2.92 / 4.90 / 5.4 | 5.39 / 6.46 / 7.2 | 11.96 / 13.03 / 13.8 |

- For the bar at 45 ms: done ≈ 1.75 s + 0.45 s × M (M = blocks that change slot). At 16 ms 1.6 + 0.26 M; at 100 ms 1.8 + 0.6 M. This replaces `ORD_SETTLE` 3.0 × M + the request term.
- **The one unknown that decides is how long a chain write takes on the unit.** Each chain write longer than one round trip adds that time 2 × M times.
- About 1.5 s of every "done" is the final quiet time; the sound is right about 0.6 to 1.7 s earlier (at 16 to 100 ms). H-43 could lower that constant.
- Hand off with these seconds: letting go = moving becomes reasonable (2 to 4 s, block in place after 0.5 to 2 s), if a chain write on the unit takes under about 300 ms.
- WebKit 27.2: one 9.2 → 2.6 s, over 3 with Amp+Cab 23.2 → 3.6 s, at most 6 requests at once. iOS Safari not tested.

**Same code, other actions** (now → fast)
- 사이에 넣기 (2 blocks slide + the new one): 9.1 / 11.4 / 15.9 → 2.4 / 3.0 / 3.6 s at 16 / 45 / 100 ms, PUTs 27 → 10. The new block still waits for the compare.
- 블록 넣기, 빼기 (`chainSet`): 1.6 / 1.7 / 1.95 → 0.22 / 0.38 / 0.55 s each. That also shortens 여러 개 빼기.
- 멈춤 after each of the 20 PUTs of "over 3" (20 ms a request):
  - 이어서 20/20 right, 1.2 to 2.7 s. 처음대로 20/20 right, 1.8 to 2.9 s.

## 2. What the 1.5 s is, and what other people do on the unit
From the public pages of headrush-mcp (S166, seen on Flex Prime 5.2.0.2a405ee):
- api.md: placing a block "finish[es] asynchronously", "early slot writes can be cleared, and new blocks reset their parameters to defaults", "verify after a settle period and rewrite what didn't stick".
- `rigs.py`: `_SETTLE_SECONDS = 1.5`, `_ATTEMPTS = 6`. All chain slots, then all values, are written with **no wait between them**; then **one** 1.5 s settle, compare, rewrite what differs. One key per write ("in the order the official editor uses").
- `server.py`: `set_block_params` and `set_mix` send **several keys in one PUT**. So a PUT with several keys is likely to work, but the source does not state it was observed.
- `set_slot_block` warns that Auto Assign Footswitches may put a new block on a free switch. That is one more thing to look at in H-43.
- No move, swap or reorder method is documented anywhere I looked. The remote's 기기 › API 확인 already lists method-like entries of `/Evil/Engine/Patch/Chain` (read only), and I found no recorded report. **One press by the user would show whether a move call exists. That would beat everything below.**

| rule | needed? |
|---|---|
| one slot per chain write, rig and chain read right before it | yes, kept |
| 멈춤 between writes, stop on a rig change, TST- only, no blind resend, compare everything at the end | yes, kept |
| 1.5 s after **every** chain write | no: needed **once**, after the last block put in, and it can run while values are written |
| rig read, wait, then value write | the read is needed, the waiting is not: send it beside the previous write; the next write goes only after its answer (same window, one round trip) |
| write every value | no, only those that read differently |
| one write at a time | no |

## 3. The steps one by one (45 ms, chain write takes effect after 50 ms)
"done" = compared and finished. "right" = chain, values and Scene states really as wanted on the mock. Runs vary by about ±0.4 s, depending on when a poll hits.

| step | one: done / right / req | over 3 | Amp+Cab | over 3 with Amp+Cab |
|---|---|---|---|---|
| 0 now | 9.29 / 9.14 / 86 | 18.6 / 18.2 / 164 | 14.5 / 13.2 / 196 | 23.8 / 23.6 / 266 |
| 1 poll the chain, one 1.5 s at the end | 5.20 / 5.06 / 89 | 8.81 / 8.38 / 171 | 10.5 / 9.18 / 200 | 13.6 / 13.4 / 271 |
| 2 chain and rig read together; that read also serves the next step | 4.77 / 4.64 / 90 | 7.98 / 7.55 / 172 | 9.93 / 8.63 / 200 | 12.7 / 12.5 / 268 |
| 3 write only what differs, 1.5 s runs beside it | 2.68 / 2.29 / 79 | 4.47 / 4.25 / 128 | 3.04 / 2.90 / 96 | 5.61 / 5.38 / 164 |
| 4 rig read beside the write before | 2.34 / 1.46 / 81 | 3.52 / 3.17 / 131 | 2.35 / 2.11 / 98 | 4.12 / 3.90 / 158 |
| 5 four writes at a time | 2.65 / 1.40 / 85 | 3.61 / 2.44 / 131 | 2.35 / 1.75 / 97 | 3.41 / 2.83 / 144 |
| 6 one PUT per block (several keys) | 2.55 / 1.28 / 80 | 3.13 / 1.87 / 112 | 2.36 / 1.51 / 86 | 3.00 / 2.46 / 124 |

Steps 1 and 3 bring almost everything. Step 6 gives 0 to 0.4 s of "done" at 45 ms and matters mainly when nearly every value differs, so it can ship later.

**Risk of each step, how a failure shows, what then happens**
- **1, 2:** the unit loses a chain write that comes too soon. The next read shows a slot not as put for 1.5 s. The run stops, names the blocks, and `MV.slow` puts the page back on 1.5 s per step. Afterwards 다시 넣기 (3.4 s), 이어서 (6.6 s) and 처음대로 (3.4 s) all ended right.
- **3:** values fall to defaults after we read or wrote them. The next read (every 250 ms) shows it; they are written once more, then only reported.
- **4:** same exposure window as today.
- **5, 6:** the rig is changed by foot in the one round trip between rig read and write.
  - Today: 4 of 14 random runs put one write into the other rig (the hole exists now).
  - Fast: the same single chain write at worst, or up to 4 PUTs. Worst seen was 5 values in 2 PUTs, unsaved.
  - Next step: put those writes into `S.went`, so the line says `… 값이 들어갔을 수 있음 · 저장하지 말고 …`. Today's move does not say it.
- **6:** the body is refused (any HTTP error), or only the first key is taken. A read shows it and single keys go out. Both cases ran to a right end; cost 0.1 to 0.6 s.

**The rule against writing too early (tested)**
- Every round reads chain + rig + FootSwitch + all moved blocks at once.
- A difference is written only if two reads at least 150 ms apart are the same.
- Order: Type keys, read again; Doubling/Mode/Sync keys, read again; the rest; On last.
- A key is written at most twice, the second time only if it reads **exactly as before our first write**. So a knob turned by hand is not overwritten; it is reported as 다름 (tested).
- Limit: a knob turned by hand to exactly the default during those 1.5 s is overwritten once.
- The run ends only after 1.5 s without any change it did not make itself.

**The honest mock, scenario "one", 45 ms, all steps on**

| unit behaviour | done | end |
|---|---|---|
| chain takes 0 / 50 / 300 / 900 / 1400 ms | 2.25 / 2.4 / 3.6 / 5.9 / 7.8 s | right |
| chain read shows it at once, real effect 300 / 900 ms later | 2.6 / 3.2 | right |
| old values shown, defaults after 100 / 400 / 900 / 1400 ms | 2.6 / 3.0 / 3.4 / 4.0 | right |
| second reset at 600 / 1400 ms (after our write) | 3.5 / 3.9 | right |
| shown at once, effect 900 ms, defaults 900 ms later | 4.1 | right (today: ends with 1개 다름) |
| second reset at 2500 ms | 2.5 | says 맞음, then it is wrong; caught only by a "late look" 3 s after the end (reads only, holds the first 저장) |
| Scene states cleared when a slot is emptied | 2.6 | right |
  - 이어서 20/20 right, 1.2 to 2.7 s. 처음대로 20/20 right, 1.8 to 2.9 s.
  - 다시 넣기 17/20: it refuses after PUT 3 to 5 as today (the known gap, plan 6.5); otherwise 0.4 to 2.0 s, measured before the 1.5 s carried over from the stopped run. Expect about 1.3 s where only values are missing.
- A 500 on chain PUTs 2 to 8, then 이어서: 7/7 right.
- Up to 4 writes are already out when 멈춤 is pressed (today 1).

## 5. Design for the code
**Constants beside `SETTLE_MS`**
- `SETTLE_MS` 1500 stays, with two meanings: the longest wait for a chain step to show, and the quiet time after the last block put in.
- New: `MV_POLL_MS` 60, `MV_STAB_MS` 150, `MV_WATCH_MS` 250, `MV_CAP_MS` 6000, `MV_PAR` 4, `MV_LATE_MS` 3000.
- `MV` gets `slow` (page), `multi` (page), `at` (time of the last block put in or change by itself; page-wide, so a run after a stop still waits for it).

**New functions** (all in `fast_patch.py`)
- `mvLook(m, more)`: `fresh` with chain, rig and extra GETs at once, same checks and errors.
- `mvPre`: looks again while the last chain write is under 1.5 s old and the slots are not as expected. No write in that time.
- `mvPoll`: until the read shows the step, else `took` at 1.5 s.
- `mvConv`: the read / write rounds of section 3.
- `mvLate`: one read 3 s after a good end, only if nothing was written or read since. If it differs it sets `MV.diff` and a line.
- `mvShows(n, idx)`: polling for `chainSet`.

**Changed functions**
- `mvChain`: `mvPre`, PUT, `mvPoll`. The read that showed a step is used for the next step if under 50 ms old.
- `mvGo`: after the chain steps call `mvConv` in place of `load` + `valuesPut` + `sceneKey`. The final `load` goes together with the block reads.
- `mvStop`: `slot`, `took`, `read` set `MV.slow`.
- `ordGo`: values read beside the first look, checked against the chain read. The patch does this only in `ckRun`; `moveBlock` and `gpRun` can take it too (about 0.1 s).
- `chainSet`: `mvShows`. After 블록 넣기 also re-read the open sheet's values 1.5 s later (not in the patch).
- **`dupRun` uses `mvChain` and relied on its 1.5 s: add the quiet wait before '두 블록 확인'** (not in the patch, needed). Its value path stays.
- FootSwitch writes stay one key each through `api.fs`; chain writes stay one slot.
- `sceneKey`, `mvLeft`, `m.last` may lose their callers in moves; remove what is unused (R6).

**Rulings needed from you**
1. The second write of a value that went back to its default is a resend after a read. The rule text says "no automatic write-back or resend".
2. Several keys in one PUT: 22 doc and the tests say one key per PUT. I suggest shipping steps 1 to 5 now, and step 6 behind the H-43 proof or with its fallback.
3. 멈춤 stays active until the quiet time is over, because a second write may still follow.

**Tests first**
- Give the mock (evaluated lazily by time at each request, no threads): chain effect delay, shown at once, lost write, reset to defaults after n ms with old values before it, first key only, 400 on several keys, a value change by hand.
- Then assert:
  - the cases of the table in section 3
  - no chain PUT without a chain + rig read sent after the previous PUT was answered
  - never more than 4 writes between two rig reads, and no write after a changed rig is read
  - no key written three times
  - a value changed by hand is not overwritten
  - a lost chain write stops the run and sets slow pace
  - 멈춤 at every PUT, then 이어서 / 처음대로
  - `하나 더` still waits 1.5 s

---

# Part 5. The unit's API: what public sources say

# mv: why a move is slow on the remote, and the fastest move the public evidence supports

No unit was contacted. No repository write, no worktree made. Only public pages were read (WebFetch / WebSearch). One file kept: `$SP/v330x/mv/ug52.txt` (pdftotext of the official Flex Prime User Guide v5.2.0; line numbers below refer to it).

Quote fidelity: WebFetch returns quotes in pieces of at most 125 characters. Where a sentence is longer I joined consecutive pieces; wording is as returned, but a byte-exact check against the raw files was not possible with the allowed tools.

## 0. Answer in short
- **No public source documents a `move` / `swap` / `reorder` method** in the unit's API. Names searched and not found anywhere: `moveBlock`, `swapModules`, `insertBlock`, `reorder`, `ModuleOrder`, `dragBlock`, `copyBlock`, `pasteBlock` as device methods or properties. (`moveBlock(fromSlot, toSlot)` exists only as a client-side wrapper name in headrush-core-toolkit; `reorder_block` only as a ToneCommand adapter function, "`reorder_block` is not exercised at all.")
- **The official browser editor can drag blocks** (official guide). What it sends on a drag is not published as captured traffic anywhere I found; two community sources describe its slot transaction (below).
- **Four things in public code are faster than what the remote does today**, each seen on a Flex Prime 5.2 by someone else, none by us:
  1. several value keys in one PUT per block;
  2. a short adaptive settle (90 to 1000 ms polling, or a fixed 150 ms) instead of a fixed 1500 ms;
  3. a swap in 3 slot writes instead of 4 (Core only);
  4. writing a module type that already stands elsewhere makes the unit move the existing instance (Flex Prime 5.1/5.2, NAM blocks). This could be a one-write move, but whether the values survive is not stated anywhere.
- Why the unit is fast: on its screen a drag is one internal operation on live block instances. The remote rebuilds the same result from outside: 2 chain writes per block that changes slot, 1.5 s wait and 3 reads per chain write, then every value and Scene key one request each (drag.md: swap of two = 70 requests / 6.2 s on the mock, 11 to 20 s estimated on a unit).

## 1. A method or property that moves blocks; what the official editor sends

**Official, Flex Prime 5.2.0** (User Guide v5.2.0, https://cdn.inmusicbrands.com/Software/SGEE/52/HeadRush%20Flex%20Prime%20-%20User%20Guide%20-%20v5.2.0.pdf):
- On the unit (ug52.txt lines 319-321): "To rearrange the blocks in your signal chain, tap and drag a block to another slot or between two other blocks (the blocks after that position will shift one slot further down the signal chain)."
- In the browser editor, (4.22.1) Edit Rig, callout on the chain picture (ug52.txt lines 3054-3056): "Click and drag to reorder blocks."
- So the browser editor does drag. The guide recommends "a computer or tablet with a 7” or larger screen".

**What the editor sends for a slot change (community, not a capture of a drag):**
- RushLink-App, `src/stores/app-store.ts`, `setChainModule` (https://github.com/Rush-Link/RushLink-App, main at 4e4a668, Oct 15 2026; doc says "RushLink has been exercised with a Flex Prime running `5.1.0.2a63755` and `5.2.0.2a405ee`."). Comment: "This deliberately mirrors the transaction used by the Flex Prime web editor. ModuleTypeN updates the reflected patch (and therefore the DSP graph); setModuleTypeInternal commits the matching internal slot change. Calling only the method can update the screen while the provider demo continues to own a separate input -> capture -> output audio route." Code: `deviceApi.setProperties(TEST_RIG_CHAIN_PATH, { [`ModuleType${slot + 1}`]: moduleTypeId })` then `deviceApi.callMethod(TEST_RIG_CHAIN_PATH, "setModuleTypeInternal", [slot, moduleTypeId])` (slot zero-based).
- headrush-core-toolkit `skill/headrush-core/references/api.md` (https://github.com/venyavekk-dev/headrush-core-toolkit, all 5 commits Aug 2 2026, last 7714fcf; "Observed device: `HeadRush Core_750`, app version `5.0.1.0af30f4`"), section "Methods found in the bundle": "Chain: `setModuleTypeInternal(slotIndexZeroBased, moduleTypeIndex)`." and "The app itself calls `setModuleTypeInternal` with a zero-based slot index — slot 1 is index `0`."
- headrush-mcp `docs/api.md` (https://github.com/Haervwe/headrush-mcp, main at f2e4072, Nov 10 2026; "It's only been tested on a Flex Prime running firmware `5.2.0.2a405ee`."): "The editor does this with plain property writes:" ... "2. `PUT` `ModuleType<slot>` on `Chain`, with the block's index in `ModuleTypes`." It does not mention `setModuleTypeInternal`.
- These disagree on whether the method call is needed. Our remote sends only the PUT and the user saw it work on the unit (22 doc 3.2). The method is not in the remote's allow list (`ALLOW = { saveRigAs, saveRig, loadRigConfirm }`, flexrig.user.js line 36). Whether the missing method call matters for Scene states or footswitch assignments following a block (H-43) is unknown.
- rigsmith `docs/PROTOCOL.md` (https://github.com/Gavinboley/rigsmith; "captured and verified against a Core.", "Captured in September 2026, on the firmware that added NAM (5.1).") lists "drag to reorder blocks" as an editor ability and says static analysis "does not recover which call corresponds to which user action, nor the exact payload shapes."

**Full method list of `/Evil/API/Blocks` from the editor bundle (Core 5.0.1, toolkit api.md):** `blockPresets(blockName)`, `categoryBlocks(category, enabledOnly)`, `categoryBlocksFlags(category, flags)`, `categoryOfBlock(blockName)`, `renamePreset(blockName, oldName, newName)`, `deletePreset(blockName, presetName)`, `createPreset(blockName, doubledInstance, presetName, overwrite)`, `loadBlockPreset(blockName, presetName, doubledInstance)`, `serializeBlock(blockName, doubledInstance)`, `deserializeBlock(blockName, doubledInstance, serializedData)`. Rigs: `makeNewRig(-1)`, `makeNewRigConfirm(-1)`, `canSaveNewRig(true)`, `saveRig()`, `saveRigAs(name, -1)`, `renameLoadedRig(name)`, `renameRig(oldName, newName)`, `deleteRig(name)`, `loadRigConfirm(rigId, srId)`. Chain: only `setModuleTypeInternal`. `/Evil/Gui`: no methods in any source. No move method in the list.
- Flex Prime bundle, partial list (fhu144098/headrush README, https://github.com/fhu144098/headrush, main at 3c9ba10, Dec 22 2026, host `headrushflexprime.local.`, "firmware 5.2" in docs/epic-0b.md): "Known methods (from the bundle): `Rigs.loadRigConfirm(a,b)`, `Rigs.renameRig(a,b)`, `Rigs.saveRig()`, `Setlists.loadSetlist(a,b)`, `Blocks.categoryBlocks(a,b)`, `Blocks.serializeBlock(a,b)`, `DrumsCtrl.togglePlay()`, …" So `serializeBlock` exists in the Flex Prime editor too.

**How other clients move a block:**
- RushLink `moveBlock(from, to)` (targets Flex Prime 5.2.0): builds the new 14-slot order locally, then `restoreRigSnapshot`: for each slot whose type differs `deviceApi.callMethod("/Evil/Engine/Patch/Chain", "setModuleTypeInternal", [slot, desired])` (no PUT there, no wait, result not checked), then for every non-empty block one `deviceApi.setProperties(block.sourcePath, properties)` with `On` and all writable parameters in one object, then one refresh read. No Scene handling. Whether this path was run on hardware is not stated (the repo calls itself early alpha).
- Core toolkit SKILL.md, "Swapping two blocks in the current chain": "For a direct adjacent swap (avoids the duplicate-module auto-remove side-effect):"
  ```
  setModuleTypeInternal(firstSlotZeroBased, 0)                     // clear first slot
  setModuleTypeInternal(secondSlotZeroBased, firstBlockModuleIndex)
  setModuleTypeInternal(firstSlotZeroBased, secondBlockModuleIndex)
  ```
  "This changes the in-memory rig only — do not call `saveRig` unless the user explicitly asks to save." Three writes, the second one writes over a filled slot. Core 5.0.1 only. It says nothing about values.
- fhu144098 `src/headrush/rebuild.py` `apply_entry` (Flex Prime 5.2): comment "# clear first so moving a block between slots never collides with itself"; clears every filled slot with one PUT each, then places each block with one PUT each.

## 2. Several keys in one PUT

No document states it in words. Code that does it:
- **Flex Prime 5.1/5.2, block values**: RushLink `configureAndVerifyTestRigBlocks`: one `deviceApi.setProperties(path, settings)` per block with all settings, read back after 45 ms, re-sent once on mismatch, then polled. Its Rust side (`src-tauri/src/lib.rs`, `set_object_properties`) sends the whole object as the body of one `Method::PUT` to `/api/v1/object-properties/<path>`. This is the path with hardware error texts ("The Flex Prime did not finish creating its temporary audition host."), so it was run on the unit.
- **Flex Prime 5.2, block values**: fhu144098 `write_block`: two PUTs per block, enums first. Docstring: "Write raw values to one block. Model/type enums go first, in their own PUT, so a model change can't override the knob values written after it." Code: `for part in (enums, rest):` → `hr.set_props(...)`. docs/epic-0b.md: "`tweak`, `undo`, `restore` each passed on `ZZ Claude test`." (2026-12-21; which of the three uses `apply_entry` was not checked).
- **Flex Prime 5.2, block values**: headrush-mcp `client.py` `set_properties(self, path: str, values: dict[str, Any])` → `self._send("PUT", f"/object-properties{path}", json=values)`; `set_block_params` passes the whole dict in one call.
- **Against it, same author**: headrush-mcp `rigs.py` `_write_until_stable` sends `client.set_properties(path, {key: value})` with the comment "One write per key, in the order the official editor uses." So the official editor writes one key per request; multi-key is a client shortcut that works for values.
- **Several ModuleType keys in one PUT: nothing found.** Every client sends one slot per request (headrush-mcp per key, fhu one PUT per slot plus sleep, RushLink one call per slot). Not seen, not tested, on any model.
- **Several Scene keys in one PUT**: only on the Core: toolkit `scripts/apply-preset-map.mjs` `await putProperties("/Evil/Engine/FootSwitch", sceneValues);` with `body: JSON.stringify(values)` (Core 5.0.1). On the Flex Prime headrush-mcp `set_scene` writes `client.set_properties(FOOTSWITCH, {key: value})` in a loop and sleeps `_LABEL_UPDATE_SECONDS = 1.0` ("The pedal updates footswitch labels shortly after a write."). RushLink only writes single `SceneActive<n>` keys, spaced by `SCENE_WRITE_SETTLE_MS = 350` ("Flex Prime can acknowledge a scene before the audio engine is ready for the next one. Serializing rapid taps prevents the second flag being lost."). Multi-key Scene PUT on the Flex Prime: not seen.

## 3. Values when a type is written while it stands elsewhere; swap by two keys; when values reset

- **Same type written to another slot, Flex Prime 5.1.0/5.2.0** (RushLink `docs/HEADRUSH-5.2.0.md`): "It reads back the chain after allocation because reusing a module type can move an existing host." and "Duplicating a NAM module type moved an existing instance; no third independent host or third file selector appeared." Observed on NAM blocks. It says the instance moved; it does not say whether its values and file stayed.
- **Core 5.0.1** (toolkit SKILL.md): "duplicate-module auto-remove side-effect". Same behaviour named as something to avoid; values not mentioned.
- **Flex Prime 5.2** (fhu CLAUDE.md): "`apply_entry` clears all slots first so a block never collides with itself while moving." Collision is named, its result is not described.
- **Second instance is a separate type**: fhu CLAUDE.md: "A second instance of a block is a separate type, e.g. "Amp 2" → `Amp_2`." headrush-mcp `list_blocks`: "Names ending in ' 2' are second instances." Toolkit (Core): "A second instance of a block (when a rig doubles it) lives at its own path, e.g. `/Evil/Engine/Patch/G_EQ_2`." This answers part of H-43: the second block's name is the list's own "<Name> 2" entry, with its own list number, not a name the unit invents for a repeated number.
- **Block objects outlive the chain, Flex Prime 5.2** (fhu CLAUDE.md): "Block objects exist even when not in the chain, so writing to one that isn't in the chain has no audible effect."
- **When values reset, Flex Prime 5.2** (headrush-mcp docs/api.md): "**Timing matters:** creating a rig and placing a block both finish asynchronously. Early slot writes can be cleared, and new blocks reset their parameters to defaults, so verify after a settle period and rewrite what didn't stick." `set_slot_block` docstring: "Its parameters reset shortly afterwards." RushLink comments: "Creating the NAM host in its reserved Test Rig slot resets LoadedClone on some firmware," and "Loading the permanent NAM can reset host parameters."
- So: the reset is reported at **placing**, asynchronously, a short time after the write. Nothing found on whether taking a block out resets its values at once or leaves them in the object. Nothing found on writing two ModuleType keys in one PUT, or on a swap that keeps values. Both are guesses until tested.

## 4. Block presets and serialize as "all values in one call"

- **`serializeBlock`** (rigsmith PROTOCOL.md, Core 5.1, captured): "`Blocks/serializeBlock` returns a block's whole state as JSON in display units" ... "the cheapest read-only snapshot of a block before a write." Present in the Flex Prime bundle list (fhu). Signature from the Core bundle: `serializeBlock(blockName, doubledInstance)`.
- **`deserializeBlock(blockName, doubledInstance, serializedData)`**: only a name in the Core 5.0.1 bundle list. No public client calls it; nothing on its data format, on the Flex Prime, or on what it does to Scene states. Untested everywhere.
- **Block presets**: RushLink `device-api.ts` (Flex Prime target): `callMethod("/Evil/API/Blocks", "blockPresets", [blockName])`, `"loadBlockPreset", [blockName, presetName, 0]`, `"createPreset", [blockName, moduleTypeId, presetName, overwrite]`, `"renamePreset", [blockName, oldName, newName]`, `"deletePreset", [blockName, presetName]`. The toolkit names the second `createPreset` argument `doubledInstance`; the two sources disagree on that argument. headrush-mcp only reads: `client.call(BLOCKS, "blockPresets", [block])` (Flex Prime 5.2).
- Official guide (ug52.txt 875-877): "Preset: This is the current effect preset, which includes the selected effect, all its settings, and its color assignment." Presets are files on the unit ("block preset" is in the USB transfer list, line 2207).
- Judgement: a preset round trip is 3 calls (create, load, delete), leaves a file in the user's preset list if a step fails, and changes the block's preset name. One multi-key PUT does the same in 1 or 2 requests without a file. Presets are not the fast way. `serializeBlock` is worth a read-only look; `deserializeBlock` is a guess.

## 5. Settle, rate limits, WebSocket

**Settle used by others:**
- headrush-mcp `rigs.py` (Flex Prime 5.2): `_SETTLE_SECONDS = 1.5`, `_ATTEMPTS = 6`: write, sleep 1.5 s, read, rewrite what differs. This is where the remote's 1500 ms comes from; it is a verify period, not a measured time.
- RushLink (Flex Prime 5.1/5.2): `const AUDITION_SETTLE_DELAYS = [0, 90, 160, 280, 450, 700, 1_000];` `settleTestRigChain` reads the chain after each delay, repairs slots that differ, and returns after two consecutive reads with the same routing and 14 slot numbers. Valu
