# Great Commission: Future Plans

A wish list of features to add over time. None of this is committed or scheduled.
Pick items when there's time, and move finished ones to `docs/DONE_ARCHIVE.md` (append under "## Done"; do not read that file unless you need history).

> **AI agents:** if you were just handed this project, start coding the next update from this list right away (see the first section of `DEVELOPMENT_NOTES.md`) and send new files plus instructions on what changed at every 25% of completion.

## STORY ONLY: one game, rebuilt around Story mode (owner request v289; PLAN ONLY, nothing built yet)

The owner no longer wants Explore or Longplay. **Story is the only mode**, and the whole game should change to fit it: cut what a Story does not need, and make what stays better. This section wins over the older "Story vs Longplay cleanup" items 6 and 7 and over anything that says Longplay or Explore must keep working. Do it in slices, each one testable, and never break saves.

**Design rule:** if a feature does not help a 15 to 30 minute story (one goal, one dealt person, a hopeful ending), it goes, moves into a goal's tasks, or becomes texture that costs nothing. Every kept feature gets a visible effect in the story. Christian spirit stays: story and consequences, never a lecture.

**Slice 1: remove the modes (smallest, do first)**
- [ ] Start menu (`132-start-menu.js`): no STORY / LONGPLAY choice, just one BEGIN button (big city picked for you, as in v288). Drop `longplay` from `gcStory.get()` and every check of it (`131` `chain()`, `121` `deal()`/`freshStory`, `122`, `126`, `137` clock, `00a-save-slots.js`).
- [ ] Remove Explore: `setMode('explore')`, the mode picker in `115-end-times-story.js`, `gcOpening.locked()`, and every `story()` / `S.mode === 'story'` gate becomes "always on" (grep `story()` and `mode ===`). Old saves with `mode: 'explore'` or `longplay: 1` are quietly turned into a Story (their person kept if they have one, else a new person is dealt).
- [ ] Save slots: with one mode there is one slot. Decide what happens to the old Longplay belongings (default: leave them in the cloud save untouched and unused, delete nothing). `00a-save-slots.js` can shrink to "one slot" or go.
- [ ] The finale and "Too Late" cards offer only "Start a new story". Longplay's goal switcher (`gcGoals.menu`) and the Story panel's Goal button are deleted.
- [ ] Multiplayer: keep co-op crews (they are Story); remove anything that only made sense for free-roam.

**Slice 2: cut or fold the open-world life-sim (needs the owner's yes/no per row; suggested answer in bold)**
- Money shops and vehicles: Bank, Market, Dealership, Plane shop, Garage, tires, parking, loans, business ownership, houses and selling houses, hotel stays: **cut** (the Mark blocks buying and selling; cash and the kit are enough).
- Hobbies: fishing, hunting, safari, camp out, picnic, stargazing, bird watching, rock hunting, coin hunt, photo mode and challenges, fireworks, pets, Nature log, holidays and seasonal missions (Christmas, Thanksgiving, Easter), Uno nearby and online: **cut**, except keep quiet time, the prayer list, and Uno in the jail chapter.
- Gym, arm wrestling, strength, restaurants (`111`, 61 KB), grocery stores, needs and energy: **cut restaurants and gyms; keep a light needs system only if a goal uses it** (a long walk with a family in Exodus can use hunger and tiredness).
- Jobs and the daily, weekly and shift missions: **cut as a system**; the dealt person's job becomes the story (the trucker's rig, the nurse's badge), not a paycheck loop.
- Church tools: keep what a goal uses (secret meeting places, Bible smuggling as a sub-task of The Press and Exodus, supply runs as the Runner role); cut Plant a church, Letters home and the News board unless a goal uses them.
- Vehicles: keep driving, one or two car types, a bike and the police chase (it is the danger system); cut plane, jet ski, scooter, bicycle energy and customization.
- Jail: **keep and deepen** (it is the capture chapter): county jail, prison, solitary, visitors, escape, bail by friends.
- Achievements: keep the sets that match Story; retire the rest quietly (earned ones stay on accounts).
- Phone: the Story phone shrinks to the five folders planned in "Streamlined phone for Story mode", with Notes, Crew, Contacts, Radio and Signal map.

**Slice 3: make what stays better for Story**
- More goals and more twists per goal (five exist: Light the Signal, Exodus, The Press, The Rescue, The Haven). More places, a second choice in the opening, openings that depend on the city's personality.
- Danger as the main system: patrols, checkpoints, drones, informants and Mark scans tuned to a 15 to 30 minute story. The task panel (v288) covers every chapter, including the finale, capture and cell.
- Check each city in `BIG` for hospitals, schools, churches and depots near the start point, and add a safe fallback.
- A faster first minute: briefing, first task and first choice within about two minutes of tapping BEGIN.
- Performance: less code means a faster load on phones; remove the biggest unused files first (restaurants 61 KB; smuggling 118 KB only if folded into goals).

**How to build it safely**
1. One slice at a time; ask the owner for the Slice 2 yes/no list before deleting a feature.
2. Hide first, delete later: gate a feature off, play a full Story, then remove its file, `<script>` tag, phone buttons and CODEMAP row together (`npm run check`, `npm run map`).
3. Never delete cloud data; migrate old saves forward.
4. Update `docs/GAME_VISION.md`, `AGENTS.md` and the achievements list with each slice, and say what was removed in "What's new".

**Open questions for the owner:** Should co-op stay (crew roles)? Is any cut feature in Slice 2 one you still love? Should old Longplay and Explore players keep a read-only copy of their things, or start fresh? Should there be a "New Game+" after the ending?

## Instant start, big cities and the task panel (owner request v288, BUILT v288)

The owner asked: make the tasks more clear in Story mode, only put the player in bigger cities (no city picking), and show the goal, tasks and the epic starting briefing immediately.

- **Built:** (1) The start menu has no city step: STORY or LONGPLAY drops you into a random city from `BIG` in `132-start-menu.js` (26 big cities, street-level points, no wonders or landmarks). After the slot reload the menu shows one BEGIN button. (2) The four Left Behind cards and the ID card popup are gone from the start (`115`, `121`); the ID card stays in the phone, and a re-roll or a burned cover still shows it. (3) The briefing opens the moment the story starts (`133`): the place is found as soon as the map around you loads (at most 20 s, then a roadside spot), and START THE MISSION unlocks then. The briefing reveals in about 8 s and now has THE PLAN (every step of the goal in order), THE WORLD (one line about the Accord and the Mark) and YOUR FIRST TASK (where, how far, which button). (4) `138-story-tracker.js`: an always-visible card under the info panel with the goal, STEP n OF m, what to do now, an arrow, distance and compass direction; tap it for Notes; follows the opening, Light the Signal and the four other goals; hidden in the briefing, jail, the finale and with the Mission text toggle.
- [ ] **Still to do:** test on a real phone (card width next to the minimap, arrow direction while driving); a tracker line for the finale night, capture and cell chapters (it hides there today); more cities in `BIG` and a check that each one has hospitals, schools and churches near its point; the Longplay goal switch text.
- **Open questions for the owner:** should Longplay also be locked to big cities (it is now)? Should the tracker be smaller or hideable with one tap?

## Story clock (owner request v280, BUILT v280 in `137-story-clock.js`)

The owner asked for a timer for the goal, with plenty of time: you should have to be pretty bad not to finish.

- **Built:** every Story gets **60 minutes of play** (the design length is 15 to 30 minutes, so 2x to 4x). It starts at START THE MISSION and runs only while you really play: it stops while the game is paused, on the start menu, in the briefing, in a cell and during the finale night. It does not stop for the phone (the world keeps going in Story mode). One thin chip near the top (white, amber at 15 minutes left, red at 5), and one short line at 15, 5 and 1 minute left. No other meters.
- **Time up = "Too Late"**, a hopeful loss and not a game over: no pay, lit relays and the goal's task are cleared, the highlight reel keeps the moment, and "Start a new story" deals a new person. Finishing a story stops the clock; finishing with half the time left counts for the **Plenty of Time** achievement (**Too Late** counts time-ups).
- **No clock in** Longplay, for co-op guests (the host's clock is the crew's), or for a story that was already running before v280 (it gets a clock at the next START THE MISSION).
- [ ] **Still to do:** different times per goal (Exodus and the Press may want more than Light the Signal), extra time as a reward (a safe house or a good choice adds minutes), the chip's place on a real phone (it sits top centre, 48 px down, next to the voice and finale chips), whether guests should see the host's clock, and how the finale night should treat a clock that ends right before it.
- **Open questions for the owner:** is 60 minutes right (more generous or tighter)? Should "Too Late" cost more or less than it does now (today: no pay and a new story)? Should Longplay get a clock too?

## Story vs Longplay cleanup (audit after v280; nothing built yet)

An audit found that Story mode behaves almost like Longplay. In code the `longplay` flag only changes the ending button label, keeps lit relays (`R.kept`) and turns off the story clock. Design rule (`docs/GAME_VISION.md`): Story = one goal, an ending, then a new person. Longplay = same person and people, goals follow one another.

- [x] **1. Goals chain by themselves in Story. (BUILT v281: `gcGoals.chain()` in `131`; the next goal's note, in `131` and `122`, only appears in Longplay or for a person dealt after the last ending; "Keep playing as I am" removed from the finale and Too Late cards.)** `finish()` in `131-more-goals.js` and the finale in `126-the-finale.js` call `next()` unconditionally, and the loops in `131` and `122` start the next note without checking `longplay`. Fix: only chain the next goal when `longplay` is on; the Story ending card offers only "Start a new story" (drop "Keep playing as I am" in Story).
- [x] **2. The "🎯 Story goal" menu is open in Story. (BUILT v281: the phone app and the Story panel button show only in Longplay, the menu refuses in Story, and the Longplay switch inside it is gone.)** It sits in the phone's Me group (`goalBtn`) and as "Goal" in the Story panel (`115-end-times-story.js`). It lets a Story player swap goals mid-story (breaks "exactly one goal") and has a **Longplay on/off toggle**. Fix: move it to Longplay or the start menu; goal and mode are chosen at the start only.
- [x] **3. People and heat carry across stories. (BUILT v282: `freshStory()` in `121-dealt-person.js` clears contacts, net, area heat, cache and loyalty-center timers, held people, cell and rescue on `deal(true)` when Longplay is off; a burned cover calls `deal(true, true)` and keeps them. Not done: the old person as a contact after a normal ending, and the `cashGiven` lifetime cap is untouched.)** `deal(true)` in `121-dealt-person.js` never clears `contacts`, `net`, per-area `heat`, cache timers (`ca`) or `held` people, and every ending adds contacts (up to 500). Safe houses, caches and "a believer hides you" unlock by contact count, so Story gets easier with each story. Fix: when `longplay` is off, reset these at a new story (the old person may stay as one contact, per the vision's burned-cover rule). Longplay keeps them.
- [x] **4. Money and belongings are shared across modes. (BUILT v283, owner answers: fresh kit every story; existing belongings stay in Longplay.)** `00a-save-slots.js` (loads first, in `<head>`) wraps `localStorage` so that while the Story slot is active, belongings keys (wallet inside `gc_church_`, pack, tank, vehicles, garage, houses, bank, loan, market, plane, scooter, tools, needs, health, job, biz and more; the list is `SLOT` in that file) get `~s` added. The slot is the device value `gc_slot` and changes only on a page load (`gcSlots.switchTo`). The start menu reloads once when you pick the other mode. `deal(true)` after a finished Story calls `gcSlots.newStory()`: the Story slot keys are wiped on the next load, the page returns to the start menu, and the new person and kit are dealt after it. The card's "New person" re-roll stays in place and keeps belongings. The cloud save carries both slots (`<prefix>` and `<prefix>~s`). **Still to do:** item kits (trucker work-truck key, nurse scrubs badge and first-aid kit; today the kit is cash, papers and starting contacts only); a Story already running before v283 has an empty Story slot, so it has no belongings until its next story; Explore mode uses the Longplay slot; the cloud does not clear a wiped Story slot on a second device until that device pushes; test on a real account with cloud save and on a real phone. Tested headless: slot switching, wipe, and a full Story to new story round trip.
 Wallet, inventory, vehicles and houses are not split by mode (this is part 4 of item 10, never built). Also `cashGiven` (CASH_CAP 2000) is a lifetime cap across stories. Fix: a per-mode save slot; a Story start has only the dealt person's kit.
- [x] **5. Long-play mechanics running in a 15 to 30 minute story. (REVIEWED v284: no code change.)** Re-checked after v282 and v283: contacts, area heat, cache timers and held people now reset every Story, so caches (15 minute refill), the believer hide (3+ contacts, 10 minute cooldown) and safe houses (1 + network/15) start from nothing each story and cannot snowball. A cache is simply a once-per-story find in a 15 to 30 minute run, and Mark scans on purchases are core Story ("no Mark, no buying or selling"), not Longplay. Open question for the owner: should any of these be stronger in Story, or Longplay-only?
  Original note: Supply caches refill after 15 minutes (`cacheCd`, `117`); the believer hide needs 3+ contacts with a 10 minute cooldown (`NET_HIDE`, `HIDE_CD`, `115`); safe houses scale with network size (`116`); Mark scans from shop purchases still fire even though the Bank, Market and Dealership apps are hidden. Fix: gate on `longplay`, or scale them down and tune for Story length.
- [ ] **6. Open-world life-sim features run in Story (SUPERSEDED v289: see STORY ONLY above; the owner wants them cut or folded).** Restaurants (`111`), parking (`112`), tires (`109`), gym strength (`98`), arm wrestling (`102`) and grocery stores are not gated by mode, only the phone apps are hidden. Open question for the owner: turn them off in Story, or leave them as texture?
- [ ] **7. Small leftovers.** (v284: "Replay opening" removed from the Story panel. Still open below.) "Replay opening" in the Story panel replays the old v255 four-card intro, which the full-screen briefing replaced. Per-area heat and the Mark (v255) were never decided under the v261 redesign: keep, shrink or move to Longplay?

## Crouching and a free third-person camera (owner request v272, BUILT v273 in `135-crouch-camera.js`; see the v273 note below for what is left)

> **v273 built:** double-tap RIGHT = crouch (v274: moved from the left side; in a vehicle the same double-tap = drift, `gcSlide` wrapper in 135) (eye 0.95 m, speed x0.5, patrol cones x0.7, figure 72%), triple-tap right = third person with a free orbit (drag; walking turns the body to the camera; camera pulled in by walls), X key, Crouch and Tap gestures buttons in the Screen menu (`gc_tapgest`), View button works again. Stands up by itself in vehicles, indoors and in churches; third person is outdoors on foot only. **Still to do:** crouch under low gaps, crouch quieting engines or voice, third person indoors and in vehicles. Not tested on a real phone: check that the triple-tap feels right and that the double-tap does not clash with other canvas taps.

(Original plan, kept for reference:)

Works in every mode (Story, Longplay, Explore), on foot. Touch first; keyboard equivalents can come with it.

- [ ] **Crouch:** double-tap the left side of the screen to crouch, double-tap again to stand up. A crouching player walks slower, makes less noise (ties into voice loudness and patrol sight cones: harder to spot behind low cover, cars, fences and crates), can fit under low gaps, and the body shows a real crouch pose (`gcBody`). Stand up automatically when starting a run, entering a vehicle or being arrested. One small chip or icon shows the state; no popups.
- [ ] **Third-person look-around camera:** triple-tap the left side of the screen to switch into third person, tap three times again to go back to the normal view. In third person the player can swing the camera all the way around the character (drag to orbit, including to the front so you can see your own face and outfit), zoom a little in and out, and keep moving while it is orbited. The camera must never go through walls, the ground or the roof indoors (push it in when blocked), and it returns behind the player a moment after they stop looking around if they want that.
- **Gesture rules to settle when building:** the left-screen tap must not clash with the move stick, the ACTION button or the HUD (use a tap-timing window of about 300 ms and ignore taps that move more than a few pixels); double-tap is checked first and a third tap inside the window upgrades it to the camera switch, so crouching is undone if the third tap arrives (or wait the window before crouching). Add a "Crouch and camera taps" on/off toggle in Settings, plus a Crouch button in the phone for players who cannot double-tap.
- **Open questions for the owner:** should crouch toggle (tap twice to hold) or be held? Should third person be allowed while driving (a chase camera) or on foot only? Should Story mode keep a first-person-only option for tension?
- Achievements to add with it: first crouch, sneaking past a patrol while crouched, first third-person look, a photo taken from the front camera.

## Story mode redesign (owner direction, v261): one goal per story, 15 to 30 minutes

The full design is in `docs/GAME_VISION.md` ("The new shape of Story mode"). **Nothing here is built yet. The owner said not to code until they say go.** Where this section conflicts with the older End Times items below or the v255 to v260 systems, this section wins.

**Build order (small slices, each one testable by the owner):**
- [x] **1. Dealt person (built v263: 8 people, belief backgrounds, money levels, area personalities, "My person" card in the phone; every effect is a real number the card spells out):** job, belief background, money, one strength and one weakness (6 to 8 backgrounds first), each with a visible effect in play (no hidden percentages). City pick or random, with a city personality.
- [x] **2. One relay, solo (built v264, `122-light-the-signal.js`: note, parts, power, Voice, site mast, cover window, decoy, locator van, Full Signal / Flicker / Static; 2 relays per solo story; Notes and Signal map phone apps; see the v264 note below):** Goal 1 "Light the Signal" built fully in the world for a single player: parts, site, power, voice and cover, then going live with a locator van to mislead. No popups; briefing and clues in the world.
- [x] **3. World signs of danger (built v265, `123-world-danger.js`: patrol sight cones, ? and ! signs, drones at night or hot areas, informants with a spot-the-tell eye; heat number removed from the HUD and Story panel; patrols now react to your vehicle and voice since v266; still to do: checkpoint spacing shown by the world):**** patrol sight cones, "?" and "!" suspicion over NPCs, drones, checkpoint spacing, informants who can be spotted. Replaces the heat number on screen.
- [x] **4. Multiplayer roles (first slice built v267, `125-relay-crew.js`: 📣 Crew button, invite friends within 2 km, one of each role: Engineer, Runner, Lookout, Voice-keeper, Decoy, each with a spelled-out number; signal wheel GO / HOLD / DANGER / SCATTER with a sign over the sender's head; half pay and a believer for guests; no server change; still to do: radios that can be intercepted, in-world signals like headlight flashes and chalk marks, more different information per player (the driver sees cargo and map), crews of 3 relays, the compromised-friend role, roles outside the relay):** Engineer, Lookout, Runner or Driver, Voice-keeper, Decoy; different information per player; a signal wheel and in-world signals; radios that can be intercepted.
- [x] **5. Voice loudness (built v266, `124-voice-loudness.js`: reads only mic loudness, whisper safe, talking 10 m, loud 28 m, shout 45 m, x1.5 indoors, heard through walls; fast engines heard up to 30 m; one thin chip; 3 achievement sets; still to do: tell friends' loudness apart in a crew (each player only hears their own risk today), loud voices alerting guards at checkpoints and in jail):**  read only how loud a player is (never the content). Loud voices near guards raise suspicion, more so indoors. Whisper is safe.
- [x] **7. Finale and endings (built v268, `126-the-finale.js`: passage choice (3 of 5, each with a real effect), 120 s night with a van at every mast, false signals, neighbours hold a mast, endings Full Signal / Flickers / Last Light with epilogue, new story or keep playing; still to do: crew members taking masts in co-op, NPC cell members shown at the masts, a third relay for bigger crews, passage broadcast heard through the phone's Radio):**  all relays live at once, a chosen passage to broadcast, endings Full Signal, Flickers and Last Light with an epilogue.
- [ ] **10. Story opening: a situation, a place and a first task (owner request, v269; built in four parts: part 1 v270 = 25%, part 2 v271 = 50%, part 3 = full-screen epic briefing + co-op (75%), part 4 = separate belongings per mode (100%)):**
  - **Progress:** v270 (part 1): Story locked in + Notes on the home screen with a red dot. v271 (part 2, `133-story-opening.js`): the 8 openings below, solo.
  - **Part 3 progress (owner asked for a send at 25%): v272 built part 3a, `134-epic-briefing.js`: the full-screen briefing, solo.** Black screen, slow reveal (title, THE GOAL, THE PERSON, THE PLACE with distance and direction, HOW IT BEGINS, WHY IT MATTERS), a soft synthesized pad (silent when Music is off), tap to skip, one big START THE MISSION button; the lantern, the waiting person and the Notes red dot begin only then (`o.brief` = 1 until pressed; a reload mid-briefing brings it back; Notes has Read the briefing again). **v275 built part 3b: the crew briefing.** The crew system (`125-relay-crew.js`) only exists once a relay does, which is after the opening, so the host's own briefing cannot wait for friends. Instead, when a host confirms a guest, the host sends one small message (`sendBrief`, k move / icon brief, no server change) and the guest gets their own full-screen briefing (`gcBriefing.crew`): the host's mission and person, the guest's role with its numbers, the mast distance and direction, why it matters, an I'M IN button; the 📣 CREW panel has Read the briefing again. Achievement set Called Up. **Still to do in part 3:** a co-op version of the opening's first task itself (a second player joining the hold button at the place; needs a crew before the relay, or a looser invite at story start), 3c a real music file and a per-person picture strip, 3d one-line goal texts written for Exodus, Press, Rescue and Haven (they reuse their `brief` now). Part 4 (separate belongings per mode) is untouched.
  - [x] **(v271, solo; the co-op version is still to do in part 3)** **Every dealt person spawns in a specific situation and place with something to do right away.** Built: each of the 8 people has an `OPEN` entry (trucker: sealed load at a depot, nurse: night shift at the hospital, ex-cop: the list at the police station, pastor's kid: the locked church, teacher: the empty classroom, mechanic: the broken-down van, business owner: the two letters at a shop, student: the flyer at the dorms). The nearest real building of the right kind is found in the loaded map (a roadside stand-in if none), the person is moved there, a blue lantern and a figure mark it, the first task is the shared hold button, then ONE choice with its exact numbers on the button (cash, believers, papers or heat). The relay note waits until the opening is done. Ideas left: more places and twists per person, a second choice later in the opening, openings that depend on the city's personality. Each of the 8 people gets their own opening (for example the nurse at a hospital night shift, the truck driver at a depot with a sealed load). The first task can be solo or something a second player can join (co-op version of the same opening).
  - **Notes app on the phone home screen**, not inside the Me folder. It shows a **red marker** whenever there is something to do (a new task, a new note, a changed step) and clears when opened.
  - **Story mode is locked in.** Remove the "Switch to Explore" button and any way to change mode once a story has started (Explore stays only as a separate choice we decide on later; the start menu has only Story and Longplay now).
  - **Mission briefing on a full screen that everyone sees**, made epic: big title, the exact goal in plain words (for example "Get the Hadley family across the border"), the person, the place, why it matters, music and a slow reveal. In co-op every player in the crew sees it. One big **START THE MISSION** button closes it and starts the first task (the Notes red marker, lantern and first step begin then).
  - **Separate belongings per mode (owner request, v269):** a Story start carries nothing over from what that player has in Longplay (wallet, inventory, vehicles, houses, tools). A Story player starts with only what their dealt character would own, with some randomness (for example the truck driver has a work truck key and a little cash, the nurse a scrubs badge and a first-aid kit). Longplay keeps its own belongings from one goal to the next. Needs a per-mode save slot for wallet and inventory, so the two never mix.
  - **Open question:** does a Story player keep belongings between their own stories (when a new person is dealt), or restart from the new character's kit each time?
  - **Open questions for the owner:** should Longplay show the full-screen briefing for every goal after the first, or a shorter one? Should co-op players see the same goal or their own?
- [ ] **Story follow-ups from v269 (not built yet):** test co-op capture and rescue with two real players; a co-op guest cannot finish a captured host's relay (hand-off needed); a secret-player compromised friend in co-op; Exodus, Press, Rescue and Haven have no co-op roles of their own yet; followers vanish from view while you drive (no passenger seats drawn); more places and twists per goal.
- [x] **8b. Streamlined Story phone (first half built v263):** see "Streamlined phone for Story mode" below.
- [ ] **Phone-first screen rule (owner request, v264):** keep Story mode's on-screen detail minimal. One small action button, one thin status chip only while something is live, no timers or meters unless the moment needs them, short one-line banners (one at a time), and clues kept in Notes instead of popups. Check every new Story feature at 420 px wide. v264 started this (compact button, tiny ON AIR chip); still to do: shrink the heat line and the Story Path chip, fold the Left Behind cards into world notes, one banner queue instead of overlapping `say()` lines.

**Goal 1 task catalog (pieces to randomize from; every piece must match real places nearby):**
- **Parts sources:** hospital radio room, a radio hobbyist's attic, a depot delivery truck, church sound booth, school AV closet, marine supply shop, electronics shop, utility yard.
- **Sites:** bell tower, silo, rooftop, lighthouse, water tower, parking garage roof.
- **Power:** generator (loud), solar panels (slow), tapped line (risky), battery swap; each needs a fuel or supply run.
- **The Voice:** a named person (nurse, teacher, ex-announcer and so on) with a story, a hesitation and a family; returns at later relays.
- **Cover windows:** an Accord rally, a blackout, a festival, a storm, a curfew change.
- **Counter-measures by city:** locator vans, jammers, informant tips, night drones.
- **Twists:** an informant betrays a relay, a judgment-style blackout, a friend caught, a wrong contact, a tail.
- **Length:** 2 relays for solo or duo, 3 for a bigger crew, about 5 to 8 minutes each, plus a 3 to 5 minute finale.

## Streamlined phone for Story mode (owner request, v262; plan only, nothing built yet)

In Story mode the phone should hold **only what a story needs**. Explore mode keeps the full phone exactly as it is today, and nothing about saves changes. The idea fits the world: in a regime that bans the Mark's refusers from banks and shops, the player carries a plain **burner phone**, not a shopping-and-hobbies phone.

**Status (v263): the hide list is built** (100 phone apps in Explore, 60 in Story; Friends is renamed Crew; Quiet time moved next to Prayer list). **Built v264:** Notes and Signal map (Story only). **Not yet built:** the five-folder layout, the Story-only apps Crew, Contacts and Radio, and a lock-screen time and weather readout. Time & Weather stays in the phone until that readout exists. Wardrobe, Journal and Passport keep their names until they really act as Disguises, Notes and Papers. Keyboard shortcuts such as L and K still work.

**How it is built:** `95-phone-apps.js` draws the phone from the hidden `#menuPop` buttons and already has MOVE and NAME tables keyed `a:`, `m:`, `d:` and `i:`. Add a Story-mode filter (a hide list in the same key style plus a short Story folder layout) that runs only when Story mode is on (the mode flag lives in `115-end-times-story.js`). No button is deleted, so Explore mode and every handler keep working.

**Keep in Story mode** (about 5 folders instead of 11):
- **Maps:** GPS, Save this spot, Saved spots. "Go home" becomes "Go to a safe house" if the story gives you one. Later: a Signal map showing lit and dark relays.
- **Me:** Character (becomes your ID card: job, belief background, strength, weakness, cover story), Inventory, Pack (eat and drink), Journal (becomes your notes and briefings), Messages (crew and named contacts), Passport (becomes your forged papers), Wardrobe (becomes **Disguises**).
- **Crew:** Multiplayer, Proximity voice (with the loudness warning), Friends in jail (rescue), and later a signal wheel and radio.
- **Faith:** Prayer list and Quiet time (always the player's choice).
- **Vehicles:** only the get in and out buttons for vehicles you own.
- **Settings:** Sound and Music, Screen, Text and Accessibility, HUD toggles.
- **Help:** How to play, Suggest a feature, Report a bug, Backup and restore, Refresh game.

**Hide in Story mode** (they distract from a 15 to 30 minute goal or break the tension):
- **Cheats and tests:** Teleport, Copy coordinates, Copy share link, Test earthquake, Test tornado, Test wildfire, Test blizzard, the Disasters setting (judgments become story events), the Police on/off toggle (the regime is always on).
- **Shopping the Mark would block:** Bank, Market, Dealership, Plane shop, Garage, Race the clock. Money is cash only, and vehicles come through the story.
- **Hobbies:** Fishing, Safari and hunting, Camp out, Picnic, Stargaze, Watch birds, Hunt for rocks and shells, Coin hunt, Nature log, Fireworks, Photo challenges, Photo mode, Tickets, Pets.
- **Games and extras:** Uno nearby and online, Calendar, Time and Weather (keep a small time and weather readout on the lock screen instead).
- **Church tools not used by the story yet:** My churches, Plant a church, Letters home, Supply runs, Bible smuggling and the News board. Fold any that fit a goal into that goal's tasks later.

**Story-only phone apps to add later** (each only when its feature exists and shows a visible effect):
- **Crew:** who is in the crew, roles, who is caught.
- **Notes:** the briefing you pieced together in the world (not a quest popup).
- **Contacts:** the named people in your network and what they can do.
- **Radio:** signals and the risk of being intercepted.
- **Signal map:** which relays are lit or dark (Goal 1).

**Rules:** the phone never forces anything, using it does not pause the world in Story mode (so checking it is a small risk), and everything hidden comes back in Explore mode. Decide with the owner whether the phone screen glows at night where guards can see it.

## ID cards, wanted people, and Accord patrol drones and cars (owner request, v276, answers added v277 and v278; slices 1 and 3 and the route choice built v279)

Everything here is for Story mode. Full design is in `docs/GAME_VISION.md` ("ID cards, wanted people and Accord patrols"). It builds on what exists: the dealt person (`121-dealt-person.js`, v263), patrol sight cones, drones and "?" / "!" signs (`123-world-danger.js`), voice loudness (`124`), the crew (`125`) and the jail chapter. **Rule from the owner: every piece must have a visible, working effect. No fake or do-nothing features.**

**Build order (small slices, each testable by the owner):**
- [x] **1. ID card app on the phone (solo first; built v279 in `136-id-card.js`, see the v279 note below).** A new **ID** app on the Story phone's home screen (it replaces the plain "Character" entry in the Me folder, see "Streamlined phone" above). Each person in the story has one card, so every detail is one tap away: **name, portrait (the figure's face and outfit), age, job, home city, belief background (and whether it is secret), strength, weakness, cover story, money level, papers (real, forged or expired) and wanted status**. The card spells out what each line does in play, in plain numbers, like the "My person" card does today. Your own card first.
- [ ] **2. Cards for other people.** Crew members (tap a friend in Crew), named contacts (the Voice, a cellmate, an informant once unmasked) and a few story NPCs each get a card. What a card shows depends on what you have learned: new contacts start with a short card and fill in as you work together. A person you do not trust yet can show a **cover card** that is not their real one.
- [x] **3. Wanted people (built v279 in `136-id-card.js`, see the v279 note below).** Some characters (including some dealt players or crew members, and some contacts) are **wanted by the Accord**. **(Owner decision v277: a dealt person can start out wanted, so some stories begin with you already being hunted.)** Four visible states on the card: **Clear, Watched, Wanted, Priority**, each with the reason in one line (for example "seen at a gathering", "left the Accord's service", "refused the Mark"). Wanted status is never about real crime: it is about faith, conscience or refusing an unjust law.
- [ ] **4. Patrol cars with sight cones (extends `123-world-danger.js`).** Accord patrol cars drive real road routes, with headlights and a spotlight at night. They watch ahead with a cone like the foot patrols (same "?" then "!" signs, no heat number on screen). Hear before see: a low engine, a radio crackle, a spotlight sweeping a wall.
- [ ] **5. Patrol drones that scan for wanted faces.** Drones already circle at night or in hot areas. New: a drone has a camera cone on the ground, and a **wanted person who stays in it fills a scan** (it shows as the cone changing color, never a hidden bar). Not wanted = the cone passes over you. Drones do not see through roofs, trees thick enough to cover you, or the inside of a building; they head back to a pad to recharge, which opens timed gaps the player can learn.
- [ ] **6. Dodging.** The tools that make wanted play fun, each with a visible effect: **crouch** (cone reaches 30% less far, already built v273), **breaking line of sight** (go behind a building, under a bridge, inside), **blend into a crowd** (a crowd slows the scan), **Disguises** (Wardrobe becomes Disguises: hat, coat, uniform; **owner decision v277: a disguise fully makes you "not you"**: while it holds, drones and patrol cars see a stranger, the scan does not fill, and the portrait on your card changes to the cover look. **Owner decision v278: a disguise can fail.** It fails at a close ID check, where the papers on the card must match the disguise (so a disguise plus forged papers is the full cover), or if you are seen putting it on or taking it off), **forged papers** (the card shows Forged, works at a checkpoint until a close inspection), **swap vehicles** (the patrol is looking for the last car it saw), **staying quiet** (voice loudness already reads this). 
- [ ] **7. Seen: the chase and the search.** When a patrol car or drone confirms a wanted person, it calls the area: nearby patrols head to the **last seen spot** (shown in the world as lights and sirens moving there, not as an instant teleport), then search. Lose them by breaking sight and waiting, changing clothes or vehicle, or reaching a safe house (chalk fish). **Patrols are there to arrest, not to kill (owner decision v277):** they box you in, block roads, follow and try to grab you, because the Accord wants **information about other believers**. Caught = an arrest and the start of the jail chapter (never a "game over"). **No questioning scene for now (owner decision v278):** the arrest itself is the cost, and the interrogation idea is parked under "Ideas for later". A wanted person caught with a crew puts the crew at risk too. Wanted status can also **go down** over time or through a story event, so being hunted is not permanent.
- [ ] **8. Co-op.** A wanted friend in the crew needs the others: the Lookout calls the cones, the Driver (not wanted) carries them past a checkpoint, the Voice-keeper handles the guard's questions with the right papers. Standing close to a wanted person while a patrol scans raises suspicion on you too, so the crew spreads out and uses the signal wheel. Everyone sees the crew's ID cards and who is wanted.

**Ideas for later:** **questioning after an arrest** (parked by the owner in v278: a short scene where the Accord asks about other believers and the player chooses what to say or stay silent, with a visible cost or benefit in the world); a **wanted list** a guard can show you (you see your own face on it and learn the reason); a **jammer** item that blinds a drone for a short time (limited, risky, noisy); an informant who recognizes a wanted face; a face you cannot hide is shown on the card as **Known**, so the story pushes you to a new city or a new person; ID check at a checkpoint is a small hold-the-button task; patrol cars that stop and check parked cars; night versions with searchlights and daytime versions with dash cameras; a **safe house door** that scrubs your wanted state for the night.

**Decided by the owner:**
- (v277) A dealt person **can start out wanted** (some stories begin already hunted).
- (v277) Patrols **do not try to kill**. They try to **arrest**. No shooting or ramming; the pressure is being cornered and followed.
- (v277) A disguise **fully makes you "not you"** while it holds, and (v278) **it can fail**: at a close ID check whose papers do not match, or when you are seen putting it on or taking it off.
- (v278) **The player chooses the route** of a wanted person: a **careful route** (more hiding, back roads and waiting, slower, fewer patrols) or a **risky route** (open roads and shortcuts, faster, more patrols and drones, a bigger payoff such as more cash or a bigger believer count). Chosen in the world before the first task (for example at the map or a door), shown on the Notes page with its exact numbers, and **changeable later at a cost**. A person who is not wanted does not get this choice.
- (v278) **No questioning for now.** Getting caught is just the arrest and the jail chapter that already exists.

**v279 built (owner said yes to both open questions: the route changes the ending, and a wanted person can switch route halfway):**
- **ID card app** on the Story phone's home screen (Explore keeps "My person"). Shows name, a portrait icon, age, job, cover story, faith, money and wallet, papers, strength, weakness, area and the Accord file; every line that changes play says its number.
- **Wanted levels** rolled when a person is dealt: Clear, Watched, Wanted, Priority (about 60%, 22%, 14%, 4%; the ex-cop and the pastor's kid are always at least Watched). Patrol and drone suspicion fills x1.15, x1.35 or x1.6; Wanted and Priority add one patrol. People saved before v279 stay Clear.
- **Careful or Risky route** (Watched or worse), picked from the card (offered right after the first card). Careful: suspicion x0.8, one fewer patrol, people joining x0.85, +$50 at the finale. Risky: suspicion x1.3, one more patrol, people joining x1.3, +1 person per held relay at the finale. Changing route later costs heat +10 and a 5 minute wait.
- **Finale:** the route changes the ending (see above) and the end of a story cools the Accord's file one level.
- **Still to do from these slices:** a drawn face and outfit portrait (it is an icon now), the route shown in Notes and chosen in the world instead of from the card, the risky route losing crew in co-op, wanted status cooling during a story (only at the finale today), informants reading the wanted level, and slice 2 (cards for crew and contacts). Not tested on a real phone: check the card fits at 420 px wide and that the route picker appears after "Begin as ...".

**Still open for the owner:**
- Should the risky route also cost something during the story (a crew member caught in co-op), not just at the finale?
- Should Watched people get the route choice (today they do), or only Wanted and Priority?

**Rules:** phone-first screen (one thin chip while a scan is filling, no extra meters, check at 420 px wide); no real flags, symbols or people, the Accord stays fictional; wanted people are never "criminals," the game never rewards real wrongdoing; no text chat. Add achievements with each slice (first card read, first time slipping a drone, first disguise that held, first forged paper that passed, a whole crew past a checkpoint with a wanted friend).

## The End Times storyline (requested v254; older plan, partly built in v255 to v260 and now superseded where it conflicts with the v261 redesign above)

The full story is in `docs/GAME_VISION.md` ("The Story: End Times"). Read it before building any item below. Build in small steps, one at a time, and keep Explore mode (today's game) working.

- [ ] **Title screen modes**: Story mode and Explore mode (free roam, no regime pressure). Explore is the game as it is now.
- [ ] **Act 1, Left Behind**: opening in an empty house, find a Bible, meet a hidden believer, come to faith (praying is always the player's choice). This is also the tutorial: movement, driving, hiding, first delivery.
- [ ] **The Mark**: the player refuses it; normal shops, gas stations and banks refuse or are risky; supplies come from believers, hidden caches and a black market (ties into the existing shop, fuel and needs systems).
- [ ] **Regional heat**: each region has a heat level; careless actions raise it, careful work lowers it and builds safe zones; checkpoints, patrols and informants vary by region.
- [ ] **Regime enforcers**: the existing police, chase and checkpoint systems become the regime's enforcers in Story mode.
- [ ] **Underground church network**: people you reach become safe houses, drivers, lookouts or smugglers you can call on; secret churches grow from a basement to networks across cities and countries; people you led to faith return later to help.
- [ ] **Jail as a chapter**: lead prisoners to faith, plan an escape (stealth, friends, timing, disguises, never fighting) or serve time and be released into a tougher area; co-op breakouts. Getting caught always costs something but creates a story.
- [ ] **Judgments**: the existing disasters become story-driven world events (damaged roads, people in need, new chances to help, shifting heat).
- [ ] **Acts 2 and 3 and the final act**: The Underground (build the network, smuggle Bibles, expand by car, boat and bush plane), The Crackdown (bigger, more dangerous missions; rescue captured friends), then a hopeful ending (details still to design).
- [ ] **Co-op roles and leaderboards**: one drives, one smuggles, one keeps watch; friends plan rescues; leaderboards count only good things (people reached, churches started, Bibles delivered), never crime.
- Rules for all of it: the regime and its leader and religion stay fictional (no real people, flags, symbols, churches or countries); defying the unjust law is heroic but real wrongdoing is never rewarded; resistance is nonviolent; messages stay one or two sentences; no lectures or quizzes; do not rename `gc_` save keys or internal ids.

## People polish (idea after v245)

- [ ] **Walking pedestrians**: street pedestrians are one merged mesh (no swinging legs or arms). Give the closest few a simple walk cycle with `gcBody.make` figures, and swap back to the merged mesh when they are far away.

## Police chase update (requested v196, built in two halves)

- [x] **Half 1 (v196)**: sports car (x2.3 top speed, x2.1 accel) and sport bike (x1.9) are much faster; automatic transmission removed (gears are always manual); chasing cops rubber-band up to 34 / 44 / 56 / 66 m/s by heat; a long chase adds a star every 40 s (max 4) with an evading fine; PIT maneuver (spin-out, or a roll at speed); fines climb with your record (x(1 + 0.3 per point), ticket +1, arrest +2, fades 1 point every 3 real days). Code: `src/js/90-police-chase-plus.js`.
- [x] **Half 2 (v197)**: spike strips (heat 2+, blow your tires, swap them for $60), roadblocks (heat 3+, crash or stop and be arrested), police helicopters (heat 3+, searchlight, the police cannot lose you while it sees you, shake it at 420 m), bail paid with cash or your debit card (bail x fine multiplier). Code: `src/js/91-police-roadblocks-air.js`, `src/js/92-bail-debit-card.js`.
- [x] (v198) Surrender button, police officers on foot, fines and tickets by debit card, helicopter direction hint. Code: `src/js/93-police-surrender-foot.js`.
- [~] **Still to do for the chase** (v218: cops steer around buildings, water and solid objects, `src/js/108-cop-routing.js`): a heavier police response in restricted countries, a repair shop building for blown tires and damage.

## Requested for next updates (owner, v201)

> v244: Parking lots (`112-parking.js`, hook in `buildChunk`; geo cache CVER is now v5). Parking code must use `gcHitNoSolids`, not `hit`, or a rebuilt tile drops the bays its own parked cars sat in. `inLot` in bundle-01 hides made-up forecourts and parked vehicles inside mapped lots.
> v243: Restaurants remember your last order per chain (`gc_rusual_<id>`, Order your usual button in `111-restaurants.js`).
> v242: Service Saturday achievement (`gcWeekday` in the calendar block, hook in `gcRegPay`).
> v241: Weekday bonuses in the calendar block (22-calendar in bundle-05): Saturday pay +15% (`gcRewardMul`), Wednesday church turnout +10% (`gcChurchMul`). Weekly mission board still to do.
> v240: Gift bags, food boxes and Easter baskets as Inventory items (`gcGiftUse`, GK table in bundle-13; used first by seasonal missions, $3 payback). Inventory item list is now done.
> v239: Tract mission uses your own tracts (`gcTractUse` in bundle-13, hook in bundle-03), $2 pay-back each. Still to do: gift bags and food boxes as Inventory items.
> v238: Kids Meal added to every restaurant menu except coffee and donut (`menuOf` and `KIND.kids` in `111-restaurants.js`). Ideas left: drive-through lanes, delivery apps, NPC staff walking, a kid at the table to treat.
> v237: Restaurant daily coupon (`gc_rcoupon_<id>`, 10-25%, once a day) and Pay it forward ($5 extra) in `111-restaurants.js`. Ideas left: drive-through lanes for cars, kids meals, delivery apps, NPC staff walking.
> v236: Endless home comfort (Decorate > Comfort in 22-houses, `window.gcRestedMul` read in 33-needs): level cost x1.45, benefit diminishing (`dmc`), sleeping in the house gives Well Rested. Ideas: more rooms, a cook-at-home bonus, guest beds.
> v235: Endless tires (`dmT`, `mulT`, `needT` in `109-tires.js`; tiers up to 100, effects diminish after 3, tag for other players clamps at 3). Still to do for endless: houses (prices, decorations), more Garage vehicle looks past tier 3.
> v234: Endless Garage (levels and upgrade tiers, `dmG` in 16-garage inside bundle-04: diminishing past 10) and no business limit (price x1.15 per business after the fifth, chain bonus `.05*dm(n-1,.85)` in bundle-10). Still to do for endless: tires, houses.
> v233: Restaurants (`111-restaurants.js`): ~49 chains matched by real map name (CH table), counter style (order, pick up, carry tray, sit, eat) and sit-down style (sit, order, tip, served), take away to the pack (`rk_*` items via `gcAddItems` in 27), combo deal, grace, bin. Cafes now map to `coffee` (bizKey in 04). Ideas: drive-through lanes for cars, chain restaurants spawned where the map has only a point and no building, jobs inside these interiors, delivery apps, kids meals, daily coupons, NPC staff walking.
> v232: Business has no caps (53-business in bundle-10): upgrades, staff and levels are endless with rising costs (dm/th/upCap helpers) and shrinking gains, income x0.7. Still to do: the same endless, diminishing upgrades for the Garage vehicle levels and upgrades, tires, houses, and the 6-business limit.
> v231: Game pace (`110-game-pace.js`, window.gcPace / gcRealism): Realistic (x0.5, default), Long haul (x0.25), Quick (x1). Scales vehicle XP, job rank points and pay, gym strength and speed XP, business income and mission pay (gcRewardMul). Fuel use follows speed. Still to do for pace and realism: achievement cash and tiers, church growth, hunger and sleep realism, skill XP in fishing/hunting/photo, braking and reaction realism, house and car prices vs income, realistic travel times.
> v230: Tire warning light (`#tireLight`, `109-tires.js`). Still to do: tow after a blowout, tire shop at dealerships.
> v228: Air pump row in the gas station panel ($1, `gcTireAirRow` / `gcTireAirFill` in `109-tires.js`). Still to do: a tire pressure light on the dash, tow after a blowout, tire shop at dealerships.
> v227: Tire pressure (`109-tires.js`): leaks with distance, low pressure hurts grip, wear and flats, AIR UP in Garage > Tires, spike strips drop it. Ideas: air pumps at gas stations, a tire pressure light on the dash, tow after a blowout, tire shop at dealerships.
> v226: Winter tires (3rd set, tiers 1-3), tire wear on every set with a wear bar and REPLACE in Garage > Tires, spike strips hurt slicks more (`gcTireSpike` hook in `91-police-roadblocks-air.js`), all in `109-tires.js`. Ideas: a tire shop at dealerships and repair shops, tire pressure, tow after a blowout, wear shown on the wheels, studded tires for ice.
> v225: Tires and weather (`109-tires.js`): slicks lose grip in rain and snow, off-road tires hold it; flat tires in the breakdown roll depend on your tires (`gcTireFlatMul`, hook in `38-flat-tire-overheating.js`). Ideas: real winter tires, tire wear, a tire shop at dealerships, spike strips hurting slicks more.
> v224: Same vehicle look for everyone in multiplayer: `GARAGE.lookKey` (model, trim, light, stripe, flags, tire tag) is sent with each driven and parked vehicle next to `pc`; `GARAGE.lookRemote` + `gcApplyModel` + `gcTireLook` paint the copy the same way. Model change = rebuild, look change = repaint in place. Ideas: NPC and cop cars use the same models.
> v223: Tires (Garage > Tires, `109-tires.js`): off-road and slick tire sets per vehicle type (car, motorcycle, bicycle, scooter), 3 tiers each, hooks in `gcOffRoad`. Ideas: winter tires, tire wear, tire shop at dealerships.

> v215: solitary has a hard escape (lock puzzle, hallway guards with light cones, keycard + breaker, exit gate; caught = back in the cell, +15 min). Code: `30-jail.js` (buildSolo, soloAct) and `106-solitary-escape.js` (the 3 puzzles). v222: Cell lock clearer to read (plain-word clues, How it works example) with the original difficulty (repeats allowed, 8 tries). Ideas: more puzzle types, a second guard route per stay, friends distracting guards.
> v206 built the three jail items below (code: `src/js/101-jail-tiers.js` plus hooks in `30-jail.js`, `06-multiplayer.js`, `server.mjs`). Ideas still open: strength helping jail digs, a visitor room, friends seen walking to the jail, prison work jobs.

- [x] **Jail, prison and solitary confinement by crime (v206)**: the punishment depends on what you did. Small things (tickets, evading briefly) = a short stay in a county jail cell; serious or repeated crimes (high heat, hitting police, escaping) = prison with a longer sentence; the worst, or escaping again, = solitary confinement (small dark cell, no chaplain visits, longer clock, very little to do). You are always taken to the **nearest jail** on the map (fall back to the pop-up station if none is mapped). Keep the existing rules: turning yourself in, the chaplain and serving your time stay the easier road. Show a short, kind line on the arrest screen about second chances.
  - [x] **Friends can bail you out (v206)** (multiplayer): a friend gets a "your friend is in jail" message and can pay bail from their wallet or debit card; you walk out at the jail door.
  - [x] **Friends can help you escape (v206)**: a friend can bring a tool, dig with you or distract the guards. If the escape is caught, **both of you go to jail** (the helper gets their own sentence at the same jail). Escaping still puts you at a high wanted level.
- [~] **Better parking lots** (v244, `112-parking.js`: mapped `amenity=parking` lots with painted bays, aisles, curbs, islands, lamps, entry arrows, parked cars, blue bays with a ticket, paid lots, Park here button). Still to do: check real lots with live map data and on hills; follow the map's own aisle direction; parking for places with no mapped lot (and the pop-up dealership lot); NPC cars that drive in and out.

## Fitness: treadmill, strength and arm wrestling (requested v201)

- [ ] **Treadmill that grows your running speed**: working out on a treadmill slowly raises the player's on-foot speed (a "speed" stat with levels and a cap, saved per account and synced). Needs stamina and food/water, with a short cooldown so it takes real time. Gets tired and hungry like other needs.
  - [x] **Buy a treadmill for your house (v218: Decorate > Inside > Treadmill, press E next to it, no day pass)**: a furniture item in the house shop (price in the same tiers as other furniture), placed in a room and used by walking up and pressing E.
- [x] **Gyms and strength (v202)**: any mapped gym has a GO TO THE GYM button ($5 day pass, 2 hours); bench press, dumbbells, push-ups and pull-ups are timing-game sets that cost energy and give strength XP (levels 0 to 20, each level = 1% slower tiring). Code: `src/js/98-gym-strength.js`. Still to do: strength helping with carrying, jail digs and arm wrestling; workouts at home (weights in a house).
- [x] **Arm wrestling competitions (v207: NPC challengers, daily gym tournament, sportsmanship; still to do: arm wrestling friends in multiplayer)**: arm wrestle friends (multiplayer, both players tap or hold in rhythm; strength stat gives an edge but skill matters), plus NPC challengers and gym tournaments with small prizes. Friendly by design: no betting with real stakes, kind sportsmanship lines, achievements for wins and for good sportsmanship.
- Achievements to add with it: first workout, speed levels, strength levels, first arm wrestle, a tournament win.

## Fix first (requested v119)


Bugs and changes the player asked to be handled before new features.

- [x] **Logins and account creation fail with a "limit exceeded" message** (v120, partly): the game now shows a clear message instead of the raw error (sign-up email limit, too many tries, email not confirmed, wrong password, already registered). The limit itself is set in the Supabase project, not in the game: the built-in email sender allows only a few emails per hour for all players together. Still to do in the Supabase dashboard (Authentication): set up a custom email sender (SMTP) and raise the email rate limit, or turn off "Confirm email" so sign-up needs no email. Not confirmed that this is the cause; the exact error text from a failing attempt would settle it.
- [x] **Achievements are not paying money into the wallet** (v120): the payout called `addMoney`, which only exists inside the jobs block, so it never ran. It now pays the wallet directly, after the saved wallet has loaded so the saved amount cannot overwrite it. A one-time catch-up pays rewards for achievements already unlocked minus what was actually paid. Still to do: confirm on a real account.
- [x] **Church missions: three different ones every day, and they pay** (v121): the mission desk lists three paid assignments each day (same three for every player that day, so friends can do them together), each pays once per day, and finishing all three pays a bonus. A seasonal mission is always one of the three when it is in season. v125 added the streak bonus for finishing all three on consecutive days. v126 made regular missions pay a small thank-you too. Still to do: bigger pay for harder variants, and assignments tied to your church membership.
- [x] **Starting a new job or shift sometimes glitches** (v120, partly): the exact symptom was not known, so this hardens the likely causes. A failed start no longer leaves you half on shift (it rolls back and says so), the start re-checks that you are on foot and outside, and a stuck "you are inside a building" state is cleared when you are standing outside. Still to do: if it still happens, note exactly what you see (does the button do nothing, does it say a message, does the screen freeze?).

## Inventory, marketplace and vehicle overhaul (requested v161)

Build order that works best: 1 Inventory, 2 Bike start and energy rules, 3 Dealerships and online orders, 4 Electric scooter, 5 Player marketplace, 6 Realistic driving.

- [x] **Random events category (v165)**: MENU > Random Events holds the frequency setting (Off / Rare / Normal) and the disaster buttons. One director (`gcEvents`, `src/js/69-random-events.js`) limits natural disasters, stranded drivers, hitchhikers and own-vehicle breakdowns to a few per session. Any new random event must ask `gcEvents.can('kind')` first and call `gcEvents.used('kind')` when it starts. Still to do: add the rare traffic accidents (see above) to the director.

- [~] **Inventory (MENU > Inventory)** (v176: tabs. v188: Use, Drop, Wear/Take off, Use vehicle and Sell buttons on rows). v193: list pack items to players straight from a row. v194: Tracts tab (buy a pack of 10 for $10 at any church, hand one out to someone nearby; people may politely say no). Still to do: tracts used up by the tract mission, gift bags and food boxes as inventory items.
- [~] **Player marketplace (a store anyone can buy from)** (v177: MENU > Market, pack items sold to townspeople, 5% fee, price limits, 10 listings, mailbox. v178: players buy from each other through Supabase. v188: MENU > Market > Sell gear & vehicles, private sale at 55%. Still to do: a shop building, listing gear and vehicles to other players): the player lists an item from the Inventory with a price, and it appears in a Market store (a shop building and MENU > Market) that every player in multiplayer can browse and buy from. Needs the Node server (`server.mjs`): listings live on the server with seller, item, price and time. A sale pays the seller even if they are offline (money waits in a mailbox, shown next time they play). Game money only, never real money. Rules: a 5% listing fee, a price cap and floor per item, a limit of 10 listings per player, you cannot buy your own item, and the item leaves the seller's inventory when listed (it returns if they cancel). In single player, NPC buyers purchase listed items over time at a fair price. No chat, in line with the "no chat" rule.
- [~] **Buy vehicles at a dealership** (v170: free spawning removed, mapped dealers plus a pop-up lot, new and used prices, test drive, delivery, saved ownership). v179: selling vehicles back at half price. v189: Garage tabs for bicycle and scooter (levels from use, engine, acceleration, handling, and efficiency that stretches pedal energy and battery range). Still to do: a full dealership building.
- [~] **Order a plane online** (v180: MENU > Vehicles > Plane shop, $25,000, 10 minute delivery, sell back at half. v189: phone Shop app, and a text when it lands at the nearest airport with a Maps button). v194: Fast ($25,000, 10 minutes) or Next day ($20,000, 24 hours) delivery in the plane shop and phone Shop app; resale is half of what you paid. Still to do: the plane parked at the airport as an object you walk to.
- [x] **Start with a bicycle, not a motorcycle** (v168 bicycle, v170 motorcycle moved to the dealership).
- [x] **Energy rules for vehicles** (v168): only pedaling the bicycle uses your energy; driving fast no longer tires you. Fuel stays for cars, motorcycles, jet skis and planes. Scooter kick start added in v169.
- [~] **Electric scooter** (v168: MENU > Vehicles > Electric scooter): top speed 25 km/h, quiet, no energy use, battery bar (about 20 km), charges slowly while parked, fast at your house or Home point, and at gas stations. Saved per account. v191: inventory entry. The dealership entry (v170) and Garage upgrades (v189) already existed; v194 removed the stale 'free scooter' row from the Inventory (the scooter must be bought). Still to do: bike lanes and sidewalk rules, a charging-spot building.
- [~] **More realistic cars** (v181: handbrake drifting, more slide in rain and snow, Arcade or Realistic toggle. v182: tire smoke, squeal, rolling over. v190: body roll in turns, damage meter with a slower top speed and a repair bill. Still to do: ramps. v191: pitch on braking done): weight transfer in turns, grip that depends on road surface and weather (wet, snow, gravel), a handbrake and **drifting** (slide, counter-steer, smoke and a tire squeal sound), body roll, and **flipping** on a hard turn at speed or a ramp (the car can roll and land on its wheels or its roof, then you press a button to flip it back). Damage and dents stay non-graphic and kid-friendly: no injuries shown, a damage meter and a tow or repair bill instead. Tune with a "Driving feel" toggle (Arcade or Realistic) so the easy controls stay available.
- [x] (v186: plane delivery and clean-trip streak added; the rest already existed) **Achievements** for each new piece: first bike ride, first dealership purchase, first plane delivery, first listing sold, a perfect drift, a flip landed on the wheels, and every vehicle owned.
- [~] **Traffic that avoids you, and rare accidents that are not your fault (requested v163)** (v183: rare bump card with insurance or forgive. v184: traffic ahead slows and stops for your vehicle. v186: traffic steers around a stopped vehicle when the road is wide and the other lane is clear; v185: NPC models render solid and people block slow vehicles. v190: a bump adds damage and the chosen repair clears it, plus a Repair button on the damage meter. Still to do: an animated other car, a repair shop building to visit. v191: payment plan done): first make sure other (NPC) vehicles do not run into your car in normal driving: they slow down, stop, steer around you and give way, even when you stop in a lane or reverse. Then add a small chance (a few percent a drive, higher in rain, snow, night and at busy junctions) that another driver **who is not the police** hits your car (a rear-end bump, a driver who runs a stop sign, a swerve). When it happens: the other car stops, a short scene shows the other driver stepping out and saying sorry (non-graphic, nobody is hurt), and you take your car to a repair shop (the Garage, or a mechanic you can call as in v148) to be fixed. The other driver is responsible, so they pay the repair, but each driver has a chance of **not having insurance** (for example 1 in 4). If they have insurance, the repair is free to you and arrives with a short wait. If they do not, they offer to pay part of it from their pocket, and you choose: accept a smaller payment, wait for a payment plan (they pay a bit each real day), or pay the repair yourself and forgive them (a kind choice that gives a small blessing or achievement, never required). Police cars never cause these accidents. Your own crashes still give the ticket from v101. Show a damage meter and a repair bill, and keep it non-graphic. Works with the realistic driving and the dealership items above (insurance quote on a new vehicle, an optional insurance policy for your own car that covers your own mistakes). Achievements for the first accident, forgiving an uninsured driver, and driving 100 trips with no accident.
- [~] **Gears in vehicles (requested v162)** (v169: car 5, motorcycle 6, double tap forward, automatic downshift, gear number and RPM bar, Manual/Auto button, achievements). v183: engine sound follows the gears.
- [~] **Move the whole menu into the phone** (v173: MENU button replaced by a round phone button, all groups, search and recents are inside the phone). v200: app icons, folders, dock, search and Home button (`src/js/95-phone-apps.js`). v191: 'MENU >' wording now says 'Phone >'. v192: Messages and Bank are screens inside the same phone.


## Wonders follow-ups

- [ ] **Collision**: you can't walk through the models. Add climbable stairs on El Castillo and the Great Wall.
- [ ] **Wonder missions**: mission-office tasks, such as sharing the gospel with tourists at each site.
- [ ] **Bigger sites**:
  - [ ] The Colosseum's inner corridors

## Houses follow-ups

- [ ] **Furniture store + placing furniture**: grocery, convenience and gas shops exist now (v47/v48), but nothing for the house yet. Add a furniture/home store, then let the player buy items and place them in their house (the `FURN` list in the Houses block is where furniture lives). Groceries from the pack could go in the house fridge.
- [ ] **House upgrades** (selling a house was added in v38; the green flag in v37).

## Time, calendar and holidays follow-ups

Ideas from the time-system brainstorm that are not built yet (the first version is listed under Done).

- [ ] **NPC weekday routines**: people at work or school on weekday daytimes, home in the evening, at church on Sunday.
- [ ] **Offline church time**: decide whether bills and offerings keep running by the real date while the game is closed (with a cap so a missed week doesn't punish the player).
- [ ] **Holiday world look**: v70 puts 50% more pedestrians out on any holiday. Still to do: trees or decorations on other buildings (v38 added Christmas lights on houses you own). (Workplaces already close on Christmas Day, New Year's Day, Thanksgiving and Easter.)
- [ ] **Ministry events**: Easter egg hunt for neighborhood kids, Thanksgiving food drive, Christmas outreach.
- [ ] **More countries' holidays**: v34 added Japan, Spain, Argentina, Colombia, South Africa, the Netherlands and Poland to the starter set (see `build()` in the Calendar block). v39 added Ireland, Sweden, Norway, Portugal, Chile, Peru, Ukraine, Greece, Indonesia, Jamaica, Uganda and Tanzania. v44 added Austria, Belgium, Switzerland, Denmark, Finland, Czechia, Hungary, Romania, Turkey, Vietnam, Thailand, Malaysia, Singapore, Pakistan, Bangladesh, Egypt, Ethiopia, Zimbabwe, Zambia, Rwanda, Ecuador, Venezuela, Bolivia, the Dominican Republic, Panama, Haiti, and a shared Sept 15 Independence Day for Guatemala, Costa Rica, Honduras, El Salvador and Nicaragua. v97 added Paraguay, Uruguay, Botswana, Namibia, Malawi, DR Congo, Madagascar, Lesotho, Estonia, Latvia, Lithuania, Bulgaria, Serbia, Slovenia, Georgia, Armenia, Togo, Benin, Gabon and the Republic of the Congo (one national day each). Still to do: more countries and their variable holidays.
- [ ] **Weekly missions**: a full weekly mission board and more weekday-specific bonuses (v43 added a starred weekly mission with a streak).

## Jobs follow-ups

- [ ] **Workplace interiors with real shift tasks, longer shifts** (requested; first version built in v30: every store, restaurant, fast-food place and cafe has an interior you walk into on shift, a 7-minute shift, customers and messes with multi-step tasks at stations, and clocking out at the door). v78 added delivery and restocking tasks. v114 added 8 more task types (trash, phone, cash drawer, rush, complaint, inventory, deposit, paperwork) that unlock with rank, a manager with shift goals, two coworkers, and a My Job page (duties, career ladder, records). Still to do: unique layouts per business type (gas station, pharmacy, hardware store), moving coworkers you can talk to, and sounds.

## Sound follow-ups

- [ ] **Background music** (first version built in v33: streams music/track1.mp3, loops, Menu > Music and Music volume). v37 added ducking: the music dips while NPCs talk or the mission desk is open. Still to do: several tracks by mood (day, night, church, shift, vehicles) and crossfades.

- [ ] **Sound effects everywhere** (requested; first version built in v32, all synthesized with WebAudio so there are no audio files; Menu > Sound turns it on or off). Done so far: button clicks, footsteps and water splashes, car/bike/jet ski/plane engines that follow speed, rain and thunder, doors (houses, vehicles, workplaces), church bells on planting and nearby services, banners, achievements, job task chimes, missed-task buzz and clock-out bell, vehicle crashes. v34 added a mission-complete fanfare, door-to-door knocking, and a separate Effects volume (Menu > Effects volume). v36 added mission step sounds. v37 added doors opening when someone answers your knock, wind (stronger in storms, blizzards and at speed), ambient birds by day and crickets at night, earthquake and tornado rumble with wildfire crackle, and plane takeoff and landing sounds. v39 added tire noise (cars and motorcycles, louder with speed and rain). Still to do: NPC and crowd murmur, church service music and offering sounds, and a smooth volume slider.

## Shops follow-ups

Built in v47 to v50: grocery stores, convenience stores, gas stations and banks (see Done).

- [ ] **More shop types**: pharmacy (medicine, first aid), hardware store (tools, paint for the garage), clothing store (new outfits for the character), bookstore (Bibles, tracts to restock the tract mission), electronics, and a Christian bookstore.
- [ ] **Buy supplies for missions**: buy the tracts, Christmas gift bags and food-drive boxes in a store instead of getting them free. A little cost makes money matter for ministry.
- [ ] **Shop NPCs**: v71 added a chat with the cashier from the shop panel and v72 made cashiers remember you. Still to do: a visible cashier at the counter and other shoppers walking the aisles.
- [ ] **Restaurants and fast food as customers**: sit down, order, and eat a meal for hunger (jobs already have interiors; the customer side does not).

## Needs follow-ups

Hunger and thirst arrived in v47.

- [ ] **Cook at home follow-ups** (first version built in v71, see Done): a stove and counter you walk to in the kitchen instead of the pack popup, cooking time, more recipes by country, and food that spoils.
- [ ] **Energy follow-ups**: the energy bar and resting in your bed were added in v57, and v58 made it drain faster when running, driving fast or working a shift. v70 added sleeping in hotels and motels. Still to do: sleeping at a friend's house.

## Vehicles and fuel follow-ups

Fuel arrived in v49.

- [ ] **Fuel for boats** if boats are added (tank levels are saved per vehicle type since v64; the vehicles themselves are still not saved).

## Bank follow-ups

Savings accounts arrived in v50.

- [ ] **Loan follow-ups** (first version built in v74, see Done): a mortgage tied to a particular house, bigger loans for a higher score, and interest that depends on the score.
- [ ] **Mortgage and rent**: pay for a house over time, or rent a home for less.
- [ ] **ATMs outside** banks and a card for paying in shops.
- [ ] **Bank NPCs**: a teller to talk to, and bank hours that follow each country's own bank holidays (v57 closes banks on Sundays and common holidays).

## Interiors and lighting follow-ups

- [ ] **More doors** (v118 built doors for churches, owned houses, stores and your workplace): doors and walk-in insides for restaurants, libraries, schools, hospitals and other buildings.

v52 toned the interiors down from near-white to gray.

- [ ] **More light switches**: houses have one now (v56: lights off dims the room); still to do are switches in other buildings and window light that carries more of the day.
- [ ] **Lighting that follows the time**: v64 did houses, workplaces, shops and banks (the church interior uses the outdoor lights and still does not follow the time).
- [ ] **Interior style choices**: pick wall and floor colors for a house you own (paint from the hardware store idea above).
- [ ] **Church interior details**: banners, stained glass that glows by day, and a pulpit, stage and band area.
- [ ] **Unique layouts** for every shop type so no two kinds feel the same inside (gas station, pharmacy, bakery).

## Character and health follow-ups

- [x] **Clothing and looks** (v167): clothing counter at open malls and shops, 18 items (hats, glasses, scarves, tie, hoodies, suit jacket, shoes), MENU > Wardrobe, visible on foot and in vehicles, winter coat shows in snow. Still to do: other players seeing your clothes (multiplayer), more items and colors, a dedicated clothing store building, outfits that matter at church or jobs.
- [x] **Getting sick and getting hurt** (v119): colds and injuries, with rest, pharmacy medicine or a doctor visit to recover. Still to do: more causes (falls, fire), flu and other illnesses, hospital bills as a debt.
- [x] **Hospital and clinic interiors** (v119): walk-in hospital, clinic and pharmacy, with a ward to visit and pray with patients. Still to do: visit a named friend or church member, a chaplain job, more wards (children, maternity).
- [x] **Coat in blizzards** (v153, v167): the coat cuts colds and hunger in snow (v153) and now shows on your character in snow (v167).
- [x] **Boy or girl, hairstyles and outfits** (v246): MENU > Character picks Boy or Girl, 6 boy and 7 girl hairstyles, 5 to 8 tops and 3 to 5 bottoms per sex, spinning preview, saved with the profile/account colours and shown to other players, mixed boys and girls walking the streets. Still to do: let the clothing store sell outfits for the new tops, hats that move long hair out of the way, kids and older characters, male and female police/staff variants, a look for church members and pastors, hair colour highlights, beards and glasses as picker options.

## People and relationships follow-ups

- [ ] **Neighbors you get to know**: NPCs with names who remember you, and how many times you have visited or shared the gospel with them.
- [ ] **Prayer requests follow-ups** (first version built in v72, see Done): requests from more kinds of people (neighbors, church members, missionaries), and answers that depend on what you do.
- [ ] **Discipleship**: choose someone to meet with each week and watch them grow.
- [ ] **Small groups and Bible studies**: host one in your house or a church once it is furnished.
- [ ] **Friends list in multiplayer**: invite a friend to your house or church.

## World events follow-ups

- [x] **Community events (v159)**: church potluck, VBS, Easter egg hunt, Thanksgiving food drive and Christmas outreach at a church you joined (button appears when an event is on). Still to do: a mission trip departure, other people at the events, church events in multiplayer.
- [ ] **Disaster relief**: after an earthquake, tornado or wildfire, a relief mission to bring supplies and help rebuild.
- [ ] **News board follow-ups** (the first version came in v63, see Done): disasters and mission needs in other places, community events once they exist, and a radio you can turn on in vehicles.

## Quality and tools follow-ups

- [ ] **Performance pass for phones**: cheaper interiors (fewer separate meshes, shared materials) and a check of the low-graphics mode inside buildings.
- [ ] **Settings page**: one place for volumes, graphics, controls, brightness and text size (v55 added Interior light and Text size as buttons in MENU > Settings; a real page would gather them all).
- [ ] **Guided tutorial**: a step-by-step first-time walkthrough with goals (a How to play guide and a first-play tip were added in v56).

## Travel and transport follow-ups

- [ ] **Public transport**: buses, trains and subways with stops and tickets, so you can travel without owning a vehicle.
- [ ] **Airports with terminals**: walk-in terminals with check-in, tickets to other cities, and commercial flights as a fast way to far mission fields.
- [ ] **Passport and visas** (first version built in v126: MENU > My Ministry > Passport, a stamp for every country you enter, see Done). Still to do: visas, a check at the border or airport, and stamps that matter for the smuggling trip story.
- [ ] **Taxi and rideshare**: call a ride, or work as a driver for a job.
- [x] **Roadside events, first version (v138)**: a stranded driver to help (flat tire, empty tank, dead battery, overheated engine), a thank-you gift, and an offer to pray together.
- [x] **Hitchhikers (v139)**: travelers on the sidewalk you can give a ride, talk to, pray with, or buy a meal.
- [x] **Flat tire on your own vehicle (v140)**: slow crawl until you stop and change it.
- [x] **Overheating engine on your own vehicle (v141)**: stop, press E, wait for it to cool.
- [ ] **Roadside events, still to do**: a tow truck for stranded drivers whose car cannot be fixed, (a mechanic you can call for flat tires, overheating and dead batteries was added in v148). (A dead battery on your own vehicle was added in v145, driving a stranded driver to a gas station in v146, and your own vehicle running out of gas in v147: wave down a driver or call roadside service.) Ideas: roadside service for planes and jet skis, a tow to the nearest garage after a crash, a stranger who gives you a gas can to carry, a night version with a flashlight and hazard triangle.

## Missionary life follow-ups

- [ ] **Language learning**: pick up phrases in the local language by talking to people, and unlock longer conversations as you learn (builds on local greetings and the full local-language dialogue idea).
- [ ] **Build things for villages**: wells, clinics, schools and church buildings, paid for with money and built in steps with materials from a hardware store.
- [ ] **Bible school or training**: classes that unlock new ministry options, such as preaching, counseling or teaching.
- [ ] **Preaching**: a sermon you prepare and give at your church, with the length and topic affecting turnout.
- [ ] **Worship band**: play an instrument or lead worship at a service; music affects offerings and attendance.
- [ ] **Missionary journal follow-ups** (the first version came in v62, see Done): prayer answers in the diary, photos from photo mode attached to entries (v72 added answered prayers to the diary), and more kinds of milestones.

## Economy follow-ups

- [x] **Own a business** (v115): buy a shop, hire staff, upgrade it, set prices, run campaigns, handle events and collect profit that builds in real time (MENU > My business). Still to do: walk into your own business as the owner, name it, choose what it sells, and customers who actually appear in the building.
- [ ] **Property market**: house prices that change by country and neighborhood, and renting out a house you own.
- [ ] **Budget screen follow-ups** (first version built in v73, see Done): income other than jobs (selling a house, interest), this month vs. all time, and a spending goal.

## Life in the world follow-ups

- [x] **Pets and animals** (v111: adopt a dog or cat that follows you on foot; wildlife came in v104). Pet food is sold in grocery stores since v126. Still to do: pets that come into houses and vehicles, pets in multiplayer, more kinds of pets.
- [ ] **Farming and gardens**: a garden at your house and community gardens that give food to share.
- [ ] **Sports and recreation**: a park, basketball court or soccer field for meeting people, and a gym.
- [ ] **Libraries, schools and post offices** as enterable buildings, each with a small activity.

## Multiplayer safety and social follow-ups

- [ ] **Chat filter, mute and report** buttons, and a kid-safe mode with limited chat.
- [ ] **Trading and gifting** items and money between players.
- [ ] **Shared houses and shared church buildings** with permission settings.
- [ ] **Leaderboards by week** for missions, giving and discipleship (positive, team-friendly stats only).

## Accessibility follow-ups

- [ ] **Colorblind palette follow-ups**: v64 did the HUD and v79 the world markers (mission and tract markers, hungry and thirsty people, Christmas lights) and v80 the minimap dots (mission dot matches the marker, jet skis are round). Still to do: the disaster tint and any other colored 3D shapes.
- [ ] **Custom controls and left-handed layout** for phone buttons.
- [ ] **Sound-only alerts and a flashing-light option** (reduced motion with no camera shake was added in v56).

## Detail goal: every activity as deep as Bible smuggling (requested v141)

The player wants **every activity in the game to be as detailed as Bible smuggling**. Bible smuggling (v123 and v134) is the model: it is not one button and a progress bar but a whole chain of real choices. Use it as the checklist when building or reworking any activity.

What "as detailed as Bible smuggling" means:
- [ ] **Preparation before you start**: choose and pack what you need, make a plan, and pick between options that each have trade-offs (like packing Bibles into a bag, seat or compartment, and choosing a trip reason).
- [ ] **A planner with risk or difficulty shown honestly**: a list of places or options, sorted and filtered, each with a rating and a "why this rating" list with ways to improve the odds (like the crossing planner).
- [ ] **Getting there matters**: GPS, travel, an arrow or beacon, and the trip itself can go well or badly.
- [ ] **A live, skill-based main scene** with several steps drawn from a large pool, timers, a stress or nerves meter, and a real chance of failure, so no two attempts feel the same.
- [ ] **Daily and live conditions**: weather, time of day, crowds, moods, closures and surprise events that change the odds (like the daily happenings at each crossing).
- [ ] **Memory and consequences**: people and places remember you, repeat visits change, and success and failure carry on (like a face that was caught being watched for a week).
- [ ] **Ways out and second chances**: turn back, ask for help, make things right, so failure is never a dead end.
- [ ] **A full paper trail**: journal lines, news board, prayer list, phone texts, passport or log pages, and achievements with money rewards.
- [ ] **Respectful tone and no real people**, and the game never rewards crime (see `GAME_VISION.md`).

Activities to bring up to this level, roughly in the order they feel thinnest:
- [ ] **Fishing, bird watching, rock hunting, stargazing and photo mode**: choose gear and a spot, read the conditions, a patience or skill scene with pool variety, a log page, and a planner that rates spots by season, weather and time. (Hunting was deepened in v124; use it as the example for the rest.)
- [ ] **Jobs and shifts**: prepare for the shift, pick tasks, handle unexpected events, build trust with the manager and coworkers, and see a shift report.
- [ ] **Church missions, daily and weekly assignments, and seasonal events**: a briefing, supplies to pick, people to meet with their own needs, and a follow-up afterwards.
- [ ] **Supply runs** (v132 is a first version): cargo loading, roadside trouble, checkpoints, weather and a mission planner with risk ratings.
- [ ] **Business** (MENU > My business): market research, staffing choices, supplier deals, daily events, and a money page.
- [ ] **Jail and police**: each station, each crime and each chase with more steps, choices and consequences.
- [ ] **Travel, hotels and houses**: trip planning, packing, delays, local customs, and bills and upkeep.
- [ ] **Card games, Uno and other pastimes**: stakes, characters who remember you, and a running record.
- [ ] **Giving help to people in need, praying with people and visits to neighbors**: understand each person's situation first, choose how to help, and follow up later.

How to do it: take one activity at a time, write down its preparation, planner, main scene, daily conditions, memory and paper trail in a short design note first, then build the smallest working version of each part. Do not try to upgrade everything in one update.

## Mission and ministry

- [ ] **Full local-language dialogue**: NPC conversations in the language of the country (greetings already work).
- [ ] **Missionary letters with real effects**: a named missionary you keep supporting, with letters that show progress, requests for prayer, and special needs you can meet with extra gifts (v55 added weekly support and short letters).
- [ ] **Shopping-for-others missions**: buy specific groceries or medicine in a store and deliver them to a family.
- [ ] **Daily and weekly missions that send you to a random world location** (v36 added a starred daily mission with a streak and v43 a weekly one; the location part is still to do).

## World feel

- [ ] **Real terrain height**, so Machu Picchu and Christ the Redeemer sit on actual mountains.
- [ ] **Weather and a day/night cycle** that match the real location.
- [ ] **More vehicles**: boat, helicopter, horse.

## Multiplayer

- [ ] **More sync**: share simulated time of day and lightning flashes, and let one player's disaster end for everyone at the same moment.
- [ ] **More shared vehicle features** (v59 and v61 built the basics, see Done): taking over the driving of a friend's parked vehicle, a bigger plane or a bus with more seats, and vehicles that stay in the world for everyone (right now parked vehicles are shown by their owner while the owner is connected).
- [x] **Voice chat** (v156): opt-in proximity voice, see Done in v156. Still to do: a friends-only mode, a speaking indicator above heads, muffled sound inside vehicles and buildings.
- [ ] **Co-op missions** and a shared mission board.
- [ ] **Player-built churches** that other players can visit (v42 added joining real mapped churches, and cloud saves are now per account, which is the base this needs; it will also need a shared table).

## Restricted countries, police and jail ministry (requested v84)

Two linked features. The first is the risk and the law; the second is a place to serve people who end up behind bars. The game already has per-country data (fuel prices, holidays, greetings) to build the country list from, and Supply runs, Passport and visas, and Bookstore (see other sections) fit in here.

- [x] **Smuggling Bibles into restricted countries** (first version built in v96; see Done)
  - [x] A list of countries where Bibles are prohibited or heavily restricted, in one table in the code (country code, how strict, border check chance). Use a gentle, respectful tone: it is about serving the persecuted church, not about glory. Show a short note about the real situation when you arrive.
  - [x] Buy Bibles (built without a bookstore type: buy at churches, libraries, community centres and shops, and Bibles are kept in the smuggling panel rather than the Pack) at a bookstore or Christian bookstore (needs the bookstore shop type) and keep them in the Pack as a separate item with a count and a weight/size limit.
  - [x] Carry them (bag, under a seat or a hidden compartment bought in the smuggling panel, not in the Garage) across by car, boat or plane. Choose how to hide them (in a bag, under a seat, in a vehicle compartment you pay for in the Garage), which changes the chance of being searched.
  - [x] Border and airport checks in restricted countries: a chance of being searched that depends on strictness, how many Bibles you carry, how you hid them and how suspicious you have been. Caught means the Bibles are taken and a fine, a warning or arrest.
  - [x] Deliver them to a secret church, a contact or a safe house, shown on the map only after you earn the contact (a trust level with local believers). Pay is a thank-you letter, not money; the reward is trust, journal lines and achievements.
  - [x] Journal, news board, prayer list and achievements for smuggling: first delivery, countries reached, Bibles delivered, close calls, and so on.
  - [ ] **Border walls and guarded entrances** (requested v132): build a physical wall or fence along the border of each restricted country, so you cannot just drive or walk across anywhere. The only ways in are a few designated entrances (gates) with guard booths, barriers, searchlights and guards, plus the airport. Needs border geometry first (the game only knows the country from a reverse lookup of the player's position, `placeCC`, so it needs country border lines, for example from a border data file or Overpass `boundary=administrative` + `admin_level=2` ways, streamed in near the player like other map data), and a decision on where entrances go (real border crossings from OSM `barrier=border_control`, or generated ones along roads that cross the border).
  - [ ] **A real checkpoint at the gate, with a lot of variety, intense and skill-based** (requested v132): replace the three fixed guard questions with a large pool of possible questions and events, picked at random so no two crossings feel the same. Ideas: questions about your papers, your trip, your vehicle, your bags, who you know, what the Bibles-looking items are; document checks where you must spot a wrong date or name on your own papers; a guard who asks you to open a bag, the trunk, or a hidden compartment; a sniffer dog; a mirror under the car; a nervous traveller in the queue ahead of you who gets pulled aside; a bribe offered or demanded; a guard who recognises your name from a previous crossing; a shift change, a long queue, bad weather or a power cut that changes the odds; a phone check; being taken to a side room. Skill, not luck alone: timing, memory and nerve mini-games (keep your story straight across questions that come back around, remember what you said, stay calm as a stress bar rises, hide items in the right place before the guard reaches them, pick the right queue or the right gate by watching the guards), where doing well really lowers the search chance and doing badly raises it. Tension and a real chance of failure, as in `GAME_VISION.md`. Keep it respectful (no real names of border guards or real officials). Builds on the v123 checkpoint and search (`check`, `askQ`, `search`, `quietGame` in the smuggling block). **First version built in v134:** each crossing has its own gate; at an official gate you pick a lane by reading the guards (timed), then answer a deck of steps drawn from a pool of about 15 (purpose, stay, bag, where you will sleep, who you know, phone check, bag opened, whose vehicle, a papers check where you spot the mistake, a guard who asks again later and catches a changed story, a sniffer dog, a nervous traveller pulled aside, a bribe offer), each against a countdown. A nerves meter rises with bad or slow answers and a side room appears when it gets high; at 100 you are searched. Open borders with no booth need a night (or harder daylight) dash. Daily happenings per crossing (long queue, shift change, new dogs, crackdown, power cut, storm). Still to do: more question types, a phone check you prepare for, hiding items before the guard arrives, a guard who recognises you, being taken to a side room for a longer scene, a 3D gate.
  - [x] **Walls, gates, a generated skill-based checkpoint and a guide** (requested v134, built v135; see DEVELOPMENT_NOTES.md). Solid border walls from real OpenStreetMap borders with gates where roads cross, barrier you must pass a checkpoint to open, over-the-wall climb at night, cover story card to memorise, 8 guard types, 3 lanes, about 24 step types, surprises, attention-based result with a graded recap, phone clean-up, and a step-by-step guide on the HUD and in the panel.
    - [ ] Still to do: check the walls in the full game with live map data (long borders, rivers, enclaves); border data for sea and island countries; a 3D guard figure at the booth; crossings and gates on the minimap; X-ray scanner and car-seat search as their own games; a rumor board that warns of closed gates; walls for borders of non-restricted countries as an option; multiplayer couriers.
  - [x] **Crossing planner and risk ratings** (requested v133, built v134: MENU > My Ministry > Bible smuggling > "Find a crossing", also MENU > GPS > "Border crossings"). About 80 crossings (land gates, bridges, passes, rail, ferries and an airport for each restricted country), each with guards, traffic, equipment and remoteness. A list sorted by nearest or safest, filtered by country, with a colour-and-icon risk rating (low, moderate, high, extreme). The detail view shows the chance of a search, the chance something is found, the Bibles you could expect to lose, the fine, the night-dash difficulty, today's conditions, a "why this rating" list with up and down arrows, ways to lower the risk, safer crossings into the same country, GPS to the gate, travel there, and "plan to cross here". Believers you know (trust level) sharpen the numbers and unlock today's guard mood.
    - [ ] Still to do: crossings found from the real map (Overpass `barrier=border_control`, `amenity=customs`) instead of the built-in approximate list; a recon action (watch a gate from a distance to learn its shift times); a smuggling place and the crossings on the minimap; crossings that close or open (news board); multiplayer couriers sharing a plan.
  - [x] **Realistic smuggling** (requested v122, built v123: MENU > My Ministry > Bible smuggling). Pack Bibles into three hiding places (bag, seat, compartment), pick the reason for your trip (your visa papers), cross a real checkpoint with three guard questions and a search that opens each place in turn (some Bibles may be found and some not), slip across at night past a searchlight, or turn back. Hidden churches ask for a greeting and wait for a lookout's all-clear. Guards are more or less alert each day, and a face that was caught is watched for a week. Keeps the respectful tone.
    - [ ] Still to do: a 3D checkpoint you walk or drive up to (barrier, booth, guard figure, a queue) instead of the full-screen scene; border roads and crossings you choose on the map; a real passport and visa system (the trip reason is only a story for now); guards that react to how you drive and what your vehicle looks like; a lookout and a time of day set for each church; a rumor board where believers warn of crackdowns ahead of time; smuggling by plane and boat with their own checks; multiplayer couriers who cross together.
  - [x] **Arrow to the secret church** (requested v122, built v123): once you know believers in a country, an amber arrow (with the distance) points toward a hidden church whenever you carry Bibles there. It is only a rough direction beyond about 600 m, tighter inside that, exact under 150 m ("look for the blue lantern"), and it hides for 90 seconds after a search. It can be switched off in the smuggling panel. Church spots that are not on a real house are marked by a lantern of their own. Still to do: a smuggling place in the GPS menu, and a church location that moves if you are watched.
- [ ] **Police and the law** (first version built in v85, see Done; the items below are what is still to do)
  - [ ] Still to do from v85: police on foot who step out of the cruiser, a siren sound, more laws (red lights, trespassing, flying low over cities), different laws per country, police that avoid buildings when chasing, and (done in v86: arrests now go to a jail, see Done) 
  - [ ] Police NPCs and patrol cars that exist in the world (more in cities, fewer in villages), with different laws per country (speed limits, running red lights, driving without fuel stops is fine, carrying banned items, entering closed areas, and so on).
  - [ ] Law checks while you play: speeding, hitting people or vehicles, reckless driving, trespassing, flying low over cities, carrying banned goods. Police notice you only if they are close and can see you.
  - [ ] A traffic stop: lights and siren, pull over, then a ticket with a fine that comes out of your wallet (and a note in the Budget screen). Paying is quick; running away raises your wanted level.
  - [ ] A wanted level for serious or repeated offenses: police chase, then arrest. Arrest means a short jail stay (see below), a fine, and a record that follows you (the credit score from the bank loans could drop).
  - [ ] Police in restricted countries are stricter about banned Bibles, and the punishment is harsher there (longer jail, deported home). Plan for a softer option for younger players.
  - [ ] Settings: a switch to turn police off or make them lenient (for a calm game), and an achievement set for obeying the law (a long drive with no tickets) as well as for the first ticket and the first arrest.
- [ ] **Jails as a building type**
  - [ ] Add jail and prison to the building types (the map already tags police stations, jails and prisons in `BZ`; give them their own look, a fence or wall and a gate, and a name on the minimap).
  - [x] A walkable jail interior (built v86, visitor room added v214): front desk, visitor room with a glass counter, cells, cafeteria, gym, chapel and yard. (v214: family, pastor and a church friend visit once per stay; code in `105-jail-visitors.js` plus the room in `30-jail.js`.) Original wish: like the shops and workplaces: a front desk, a visitor room, a row of cells, a chapel or common room, and a yard. Same gray interior style and light rules as the other interiors (use `gcAmb()` and the `HIN` interior flag).
  - [ ] Visiting hours, shown on the building, that follow each country's own days.
  - [x] The jail's Uno table (station `cards`) now opens the real playable Uno game, and every other jail station is a small game too (v113).
  - [ ] Being arrested sends you to the nearest jail with a timer (a short game-time stay, with a way to pay bail or wait it out). While inside you can talk to other inmates and a chaplain.
- [ ] **Jail ministry**
  - [ ] Apply to be a volunteer jail chaplain at a jail (a new job or ministry track next to the job system), with a schedule and a background check step.
  - [ ] Services and activities: hold a Bible study, lead a worship time, pray with inmates, write letters for them, and hand out Bibles (legal in most countries, and the permission rules differ by country).
  - [ ] Inmate NPCs with names and stories who remember you; you can follow one person as they grow in faith, and watch them be released (ties into Discipleship and Neighbors you get to know).
  - [ ] Help after release: a ride, a meal, a job reference, and a place at church. Each helped person is a journal milestone and a prayer request.
  - [ ] Persecuted believers held in jails in restricted countries: visit and send letters (and later, pray for their release), which connects the smuggling and the jail ministry.
  - [ ] Achievements for volunteer hours, Bible studies led, people baptized or released, letters written and visits made.

## Hunting, fishing and leisure activities (requested v85)

Things to do between missions, for fun and for ministry. Many tie into existing systems: hunger and thirst (Needs), the Pack, grocery stores and the bank, energy and resting, the calendar and seasons, and wildlife from the Pets and animals idea. Each new activity should come with achievements (see DEVELOPMENT_NOTES.md).

- [~] **Fishing** (v102 first version, v142/v143 deep fishing built; see Done. What is still to do is unchecked)
  - [ ] Buy a rod, bait and a fishing license at a bait or sporting goods shop (new shop types). Gear is bought in the fishing panel for now. Cast from a jet ski or boat (shore, dock, pier and bank casting works).
  - [x] Cast, wait, bite, fight scene that works on a phone: choose shallows, drop-off or deep water, time the cast, do not hook on nibbles, hook the bite in time, then fight a fish that runs, jumps, dives or pulls hard against your rod (v143). Fish depend on water type, time, weather, season and bait.
  - [x] Keep fish in the Pack (cook at home, v71), release, or give to someone hungry; the food bank takes them too (v102/v143).
  - [ ] Sell fish at a market.
  - [x] Size limit, daily limit of 5 and a license; fishing without a license can bring a ticket later (v143). Still to do: seasons and limits that differ by country.
  - [x] Fishing buddies: a neighbor joins you; ask, share your faith, pray together or just fish quietly, never pressured (v143). Still to do: invite another real player.
  - [x] Achievements: catches, species, biggest fish, released, given, trophies, kept, log, planner, quiet moments, buddies, prayers (v143).
- [ ] **Hunting** (first version built in v102 with a free photo safari, see Done; the items below are what is still to do)
  - [ ] Hunting license and a hunter safety class (a short quiz) before you can hunt. Buy gear at a sporting goods shop.
  - [ ] Hunting seasons by animal and region, with legal areas (public land, not near houses or towns) and bag limits. Hunting out of season or in the wrong place is a crime the police can ticket (ties into the v85 police).
  - [ ] Wildlife that fits each region (deer, rabbits, birds, boar) that moves and notices you; needs the Pets and animals / wildlife system first. Approach quietly, upwind, and wait.
  - [ ] Keep it non-graphic and age-friendly: no gore, and a clear safety side (never aim near people, a safety check before you carry a weapon).
  - [ ] Game meat goes to the Pack or to a food drive (a good ministry use), with a skills and tracking level that grows.
  - [ ] A camera version (photo safari): photograph animals instead of hunting, which works with photo mode and has its own achievements. Offer it as the default for kids.
  - [x] **Make hunting interactive, not a minigame** (requested v122, built v124: MENU > World > Safari and hunting > Go hunting). You hunt the real animals from the wildlife system. A card shows tracks that point toward the nearest animal (vague when far), and a wind arrow warns when your scent is blowing toward it. Crouch to be noticed later, raise your aim (the crosshair sways; hold your breath to steady it), and read the target's name and season before you take the shot. A safety check blocks shots near people, in your line of fire, near buildings and in the dark. A clean shot means walk up and recover it. A poor shot makes it run and you follow the trail before it is lost. Scope ($60) and camo ($35) upgrades. Kept non-graphic and the photo safari stays the default for kids.
    - [ ] Still to do: calls and lures; real tracks and droppings on the ground; legal hunting zones on the map (public land) and a road safety rule; slow walking while crouched; hearing and smell cues; bows and other weapons with different ranges; hunting with a friend (one tracks, one waits) and sharing meat with a food drive; dawn and dusk spawn bonuses.
- [ ] **Hunting 2: pick your season, pick your animal, hunt it its own way** (requested v126)
  - [ ] **Choose the season first.** A hunt planner (MENU > Outdoors & Nature > Safari and hunting) where you pick a month or season, see which animals are legal then (the `GROUPS` table and `SEASON` already hold the open months), and pick the one you are after. The trip then looks for that animal in the area. An animal that is out of season shows as closed, and a protected one as never.
  - [ ] **Each animal hunted in its own way**, instead of one method for all. Examples: deer and elk (still hunt from a stand at dawn and dusk, wind matters most, rattling or a grunt call); rabbits and hares (walk slowly and flush them from brush, short range, they zigzag); game birds (a call, a blind or walking up a field, shots at flying birds); boar (track in mud, quick and tough, can charge); bears (bait and patience, or track along streams, very alert smell, long wait, a bigger license). Each type gets its own tracks, its own sounds, its own best time of day and its own aim rules.
  - [ ] **Add bears** (there are none in the game to hunt: only a Polar bear exists in the wildlife list, for the Arctic). Add a black bear (North America and Europe forests), a brown or grizzly bear (North America, Europe, Russia, Asia mountains) and keep the polar bear protected and photo-only. Add them to the wildlife regions with `A(...)` lines, to `GROUPS` as a legal "bear" group with a short season (for example fall) and a tag limit of one a season, and to the field guide and photo safari.
  - [ ] **Dangerous animals** that can hurt you. Bears, boar, moose in the rutting season, wolves and cougars (and in other regions big cats, hippos, buffalo, crocodiles near water). A dangerous animal that is surprised, wounded, protecting young or very close will charge instead of running away. Warning signs first (a huff, a stare, a stomp, the ground shaking), then a charge: you can back away slowly, stand tall, use bear spray (bought at a sporting goods shop or the pharmacy), climb into a vehicle, or shoot. A hit uses the injury system from v119 (`gcHurt`) with a hospital bill, and being badly hurt ends the hunt. Not every animal fights: deer, rabbits and birds only flee.
  - [ ] **Keep it non-graphic and age-friendly** (no gore, the same rules as v124). Danger is shown as tension, sound and a quick scene, never blood. The kid-safe photo safari stays the default and can also use the new planner (photograph the bear instead of hunting it, and still feel the danger from a distance).
  - [ ] **Hunting is better with friends**: one player tracks while another waits, a shared tag limit, and a rescue if a friend is charged (ties into the multiplayer plans).
  - [ ] Achievements for each new animal group, for surviving a charge, for using bear spray, and for hunting every season.
- [ ] **Camping and hiking** (first version built in v111: MENU > World > Camp out, a 30-second campfire night that restores energy; see Done). Still to do: trails and real campsites in the 3D world, a tent you can walk to, cooking over the fire, and a campfire devotion with a friend or youth group.
- [ ] **Boating and sailing**: rent a canoe, rowboat or sailboat at a marina or dock (ties into fuel for boats and the More vehicles item).
- [ ] **Sports and games**: pickup basketball, soccer, golf, bowling, tennis, and a pool or beach to swim in. Invite neighbors and make friends. A church league or tournament.
- [ ] **Relaxing pastimes**:
  - [ ] Bird watching with a bird list.
  - [ ] Stargazing at night away from city lights.
  - [x] A picnic in a park (v97: MENU > World > Picnic, $5; a park is not needed yet).
  - [x] Playing Uno with a neighbor, first version (v99; renamed to Uno in v100: MENU > World > Play Uno with a neighbor). It is only a quick simulated game, a 50% win after 8 seconds. A board game and a game night at your house are still to do.
  - [ ] **Real, playable Uno** (requested v100, to build later): a real game, not a 50% roll. Build a deck (4 colors with numbers 0 to 9, plus Skip, Reverse and Draw Two, and Wild and Wild Draw Four), deal 7 cards, a draw pile and a discard pile, matching by color or number, the action cards, the Uno call when you have one card left (and a penalty if you forget), and a winner screen. Phone-friendly: a hand of tappable cards along the bottom, big readable colors, a colorblind-friendly symbol on each card (ties into the Colorblind palette). Opponents: a neighbor NPC (a simple AI that plays a legal card and sometimes forgets to call Uno), 2 to 4 players. Use it in the same three places: Play Uno with a neighbor (conversation after the game, rest bonus, stats and achievements already in place), the jail card table (inmates, with the same station `cards` in the jail block) and multiplayer (friends at the same table, 2 to 8 players: DONE in v112 as Uno online). Keep the card art original (simple colors and numbers) and keep it friendly and age-appropriate.
  - [ ] Reading on a bench, and a library with books you can read for a little bonus (ties into Libraries).
  - [x] Photography missions, first version (v98: 8 photo challenges, MENU > World > Photo challenges). Still to do: wonders, animals and churches as subjects, and a gallery.
  - [x] Collecting rocks (v93) and coins (v97) for a collection page (Nature log). Shells are still to do.
  - [ ] Fireworks and parades on holidays (ties into the calendar).
- [ ] **Leisure rewards and balance**: a "Rest and play" bonus that refills the energy bar and calms stress, a leisure score in the Journal, and a small cost (license, bait, a day pass) so money matters. Leisure should never be required to progress.
- [ ] **Leisure as ministry**: invite someone to fish, hike or play with you and talk, a Friday night game night at your house, a church camping trip, and outreach at a local park or ball field.
- [ ] **Multiplayer**: fish or hike together, share a campfire, and shared catches on a leaderboard (positive, team-friendly stats only).

## Wildlife follow-ups

- [ ] **Sync animals in multiplayer** so nearby players see the same animals (a seeded spawn per area would be enough).
- [ ] **Animals in the water and sky**: fish and dolphins in the sea, seabirds on coasts, flocks overhead; water animals (capybara, buffalo, seals) that wade in.
- [ ] **Farm and pet animals** near farmland and houses (cows, horses, dogs on walks) using the same models.
- [x] **Animal sounds** (v109: birdsong near birds, howls and squeaks at night, hooves when they bolt, grunts from heavy animals). Still to do: more distinct voices per species.
- [ ] **Wildlife tied to missions and the photo safari**: let the Photo safari frame the real animals nearby instead of random ones.
- [ ] **Finer regions**: split big regions (Sahara vs. savanna, US Southwest vs. Northeast, mountains and rainforest) using the map's tree and water density.

## GPS follow-ups

- [x] MENU > GPS to the nearest church, store, gas station, your house or Home (v116).
- [x] More places (hospital or clinic, bank, school, post office, airport), search by name, and up to 8 saved favorite places (v125).
- [ ] Turn-by-turn directions that follow real roads (needs a road graph), and sharing a saved place with a friend in multiplayer.


## Speedruns, in-game timers and leaderboards (requested v157)

Goal: let players race the clock on the activities they already love, compare with friends and the world, and keep coming back to beat their own best. Must stay fun and in the game's spirit: no run may reward crime or cutting corners that the normal game punishes (see Game spirit in `docs/DEVELOPMENT_NOTES.md`).

**Build in this order (each step ships working):** (v184: foot sprint and bicycle dash with bests, MENU > Vehicles > Race the clock; the shared GCRUN engine, splits and leaderboards are still to do)
1. **Run timer engine (one new file, `npm run new -- speedrun`)**: a shared `GCRUN` object other files call: `start(id)`, `split(name)`, `finish()`, `abort(reason)`. HUD timer at the top (mm:ss.cs), personal best (PB) and "vs PB" delta, split list. Uses real elapsed time, paused by the menu / phone / jail screens that already freeze the game, and cancelled if the player teleports, changes clock speed, or uses GPS auto-travel during a run (so runs stay fair). Optional toggle: MENU > Settings > "Show run timer".
2. **Practice mode first, no server**: PBs, splits and run history saved per account or guest in localStorage (`gc_runs_...`), with a "Best ghost" text line (your PB splits) before any leaderboard exists. Achievements: first run, beat your PB, 10 runs, a run in every category.
3. **Leaderboards (Supabase)**: new SQL file `supabase/SUPABASE_RUNS_SETUP.sql` (table `runs`: user id, username, category, ms, splits json, version, created_at; row-level security so players only insert their own; a view for best per player per category). Screens: Top 10 world, Friends / nearby players, My rank, Weekly board (resets Monday, same pattern as the weekly mission). Shown in MENU > Games & Friends > Speedruns.
4. **Anti-cheat and fairness**: server-side sanity check (a minimum possible time per category; reject lower), run must start and end in one session with no teleport/time change, record game `version` so rebalances can reset a board, a "report this run" button reusing the bug-report flow, developer inbox can remove a run.
5. **Weekly challenge**: one featured category per week (hash of the date like the daily mission) with a bonus badge for finishing in the top 10% and a small wallet reward for everyone who finishes it.

**Categories (each needs a clear start trigger, splits and a finish line):**
- **Jail escape**: start when the cell door closes; splits: first dig, 5 digs, tunnel done, outside the walls. Finish when you are free. (Serving the sentence is a separate honest category: "Model inmate", fastest time served with both chaplain visits, so the clean road also has a board.)
- **Bible smuggling run**: per country and risk rating. Start at the pickup, splits: border approach, checkpoint passed, drop-off made. Finish when the Bibles are delivered. Caught = run ends, no time recorded.
- **Supply run**: start at the church, splits: loaded, halfway, delivered.
- **Church plant**: fastest from buying the land to the first Sunday service held with a pastor.
- **Daily church assignments**: finish all three assigned missions of the day.
- **Tract mission**: 25 tracts given, split every 5 houses.
- **Seven Wonders tour**: visit all seven wonders (by plane/car allowed, fair-time category rules below).
- **Passport sprint**: fastest to N new country stamps (N = 5 / 10).
- **Job shift**: fastest shift with all tasks done at full quality; **First promotion**: fastest from hire to the first rank-up.
- **Fishing / hunting**: fastest to the day's goal (a set catch list).
- **Marathon and obstacle laps**: a fixed route on foot (a measured loop in any city), for running with friends.
- **Roadside Samaritan chain**: help N stranded drivers in a row.

**Rules for every category:**
- Each category has its own board per **vehicle class where it matters** (on foot / car / plane) and per **start city** when the route is location-based, so a run in Chicago isn't ranked against a run in Nairobi. Routes are measured from the real map, same for everyone.
- Timers are always **real time at normal game speed**; the calendar speed must be REAL.
- Never reward harm: no speedrun that needs running over people, evading police for time, or skipping the consequences of an arrest.
- Multiplayer: race a friend head to head ("Race!" invite) and see ghosts of other players' routes in later versions.

**Implementation notes for the next agent:**
- Hooks live in the existing feature files: add `GCRUN.start/split/finish` calls at the points the notes already describe (jail block `NEED` digs, smuggling checkpoint steps, `completeMission`, `tractTick`, passport stamp code). Keep the calls tiny and guarded (`window.GCRUN&&GCRUN.split('x')`) so a missing timer file never breaks a feature.
- Reuse the Supabase client from `06-multiplayer.js`, the weekly-pick helper in `09-missions-daily-weekly.js` and the suggestion/bug-report screens as UI patterns.
- Add achievements with the feature (see AGENTS.md). Tell the owner to run `supabase/SUPABASE_RUNS_SETUP.sql` in the checkpoint report.

- [x] **v158 Hunting upgrade**: hunt buttons in a column on the right edge (left side when left-handed), gun shop (hunting rifle, compound bow, shotgun, bolt-action, precision rifle), scopes (red dot 1.5x, 4x, 8x) with real zoom, easier aiming (aim assist, aim settles when still, ring turns green on target), binoculars (Spot) labels, more animals around. Idea next: ammo and reloading, a hunting stand, calls and lures.

## End Times story: next slices (v255 built mode pick, heat, the Mark, network, opening in 115-end-times-story.js)
- (v261: the redesign near the top of this file replaces the "next slices" below where they conflict. Do not build more endless operations or co-op percentage bonuses.)
- (v256-v258 done: checkpoints, safe houses, papers, loyalty centers, deadline, caches, Story Path acts 1-3.) v259 living operations done (endless ops, judgments, manhunts, tiers). v260 co-op operations done (crew invites, Driver/Lookout/Speaker). Next: co-op ideas: crew-only ops that need 2+ players (a border crossing with a driver and a lookout), a shared crew name and crew history; jail as a chapter, enforcer patrols that walk in the world, more op types (border crossing, printing press, radio broadcast).

- Jail as a chapter: lead inmates to faith, network-planned breakouts, co-op rescue.
- Disasters become story judgments in Story mode; Act 1-3 mission chain; co-op roles (driver, smuggler, lookout).
