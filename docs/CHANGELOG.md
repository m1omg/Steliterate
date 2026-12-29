# Changelog

The game was built on branch `claude/lucid-newton-30cbpk` (PR m1omg/Steliterate#1, merged into
`main` on 8 Oct as `3e913f3`). From 28 Sep the work continued on `claude/epic-wozniak-lyhulf`,
and the live branch was fast-forwarded to it. Since 9 Oct each batch goes live by a PR into
`main` (PR m1omg/Steliterate#3 as `0e08054`, PR m1omg/Steliterate#4 as `d9bd6e5`). Every batch
was typechecked, built, playtested
(`tools/playtest.cjs`), balance-checked when rules changed (`tools/sim.ts`) and pushed (GitHub
Pages redeploys). Until 28 Sep each was also republished to the artifact
https://claude.ai/artifact/BWqtVocJezc4XXmnNgWZzc, which has not been updated since: it belongs to
the organization the game was first built in, and GitHub Pages is the live build. Balance figures
are "games that survive (Endurance + Victory) out of 300 standard competent autoplayed games";
noise is about ±12.

## Foundations (27 Sep)

- `3d34cda` Scaffold: design doc, Vite/TS/Preact/Three, core types, cosmic calendar, icons.
- `8852694` Simulation core: the Coalescence, tempo and pace, society, other minds, crossings,
  endings.
- `489a6a8` Rendering, interface and procedural audio.
- `84a766a` Painted plates and recorded music (Dusk and Degenerate tracks, ElevenLabs via Krea).
- `2daa00d` Rebalance tempo and energy; smarter autoplayer.
- `551fb1a` Playtest with exact 30/144 Hz parity, README, design doc, artifact packaging. The
  71-turn save from this version is the save-compatibility test save.

## Play, map and systems (28 Sep, early)

- `7e4aa5b` Guide for the first turns; gameplay manual in the Codex; keyboard shortcuts;
  Settlements and Fleets lists; research-complete prompt; closable forecasts, toasts, to-do chips;
  compact HUD. Fleet sprites; click a planet to fly to it; discovery pings; unsurveyed systems
  show only their star; eyeball homeworld cities and night-side ice. System Lighter (settle
  another world of the same star, no research); survey discoveries grounded in astrophysics;
  water and temperature for every world; living worlds die without a sun unless warmed; research
  draws power, paused research banks half; trip estimates simulate lengthening turns.
- `db96b26` Painted ship sprites (Higgsfield) instead of the arrow glyph.
- `0032b5b` Painted plates for the 13 survey discoveries; a looping living title painting;
  the Lattice no longer called non-conscious outright (rules unchanged).
- `4b4f164` GitHub Pages deploy on every push (gh-pages branch).
- `9bd94dc` Honest laws (Rationing, Consume/Salvage the Dead, Child Quotas, Sanctity of Flesh,
  Right to Stop, Stillness petition fixed or given the effects their text promised). Touch: tap
  the selected star to look inside; zoom toward the pointer; zoom in/out to enter/leave a system.
- `3211f43` Mobile: recover from WebGL context loss; labelled rail; real Menu; build list shows
  what one more of each structure does here.
- `ddd2f55` Save format version + `migrate()` on every load; pausable orbits (P); focused
  worlds stay in focus.
- `1b1b9e2` Research: no negative turn counts; stored insight finishes projects; scholars spend
  surplus on cheap projects. (120/300)
- `4bf5c30` Idle-ship prompts; Fortify (warships count double vs swarms, fortified over the
  capital turn raiders away) and Hold; black-hole accretion disks light collectors; softer
  highlights; Echo growth hints. (121/300)
- `126f6aa` Living-world notices; Surveyed worlds list (W); manual rules for room.
- `9ca1edc` Save file export/import; interface size really zooms the UI; planet lists in
  panels; one click selects, double-click flies.
- `1c38c60` Restrained bloom (threshold 1.0, strength 0.28, radius 0.18; no lens dirt); AA city
  lights; view modes Natural / Enhanced / Thermal (V); surveyed/living rings on the map;
  Auto-explore; Choose on map; follow a fleet; trip times "~26t · 2.9 Myr"; forecast turns follow
  pace; galaxy view centring fixes; event pivot checkbox. (121/300)
- `c6fb6da` Kin settle lists by habitability; worlds by system; Stillness pace fix. (124/300)
- `2c5afc8` Edge-of-map long-baseline scans (probe 3 stars, other ships 1, up to 60 kly);
  probes see 3× range; honest "Nearby" heading. (600 games: 232 vs 251 without)
- `8aa21ed` Save slots (gzipped, ~74 KB); events carry their place; disc-aware clicking of
  focused worlds; collectors named for what they gather (Solar Arrays / Glow Arrays / Infrared
  Nets / Beam Arrays / Disk Arrays); a dead-star eyeball shown as a frozen world. (121/300)
- `e4817d6` Collision stars head every chart in the Degenerate Age (✦ on the map).
- `226abaf` Other civilizations a little closer (first within the 2 nearest clusters, second
  within 5); heard from 25× star range or on survey; first contact announced; ◈ names in their
  colour. (112/300)
- `3dca9ed` First contact is its own event ("We Are Not Alone"); start with Vigil (a Warden on
  Hold); the first swarm near one of our ships (60 ly) can come for it; one nest moved into the
  2 nearest clusters. (119/300)
- `044b5e2` The first swarm only attacks 55% of the time ("It paid X no attention. Yet.").
  (116/300)

## This stretch of the session (28 Sep, late)

- `278f529` **Raid order.** A warship parked at a contacted civilization's star can Raid it
  (click twice). All warships there join; success takes part of their reserve (≈5 + 40% of it,
  max 60 energy) and matter; failure hurts our ships. Always: their disposition −35, every other
  contacted civilization −10, Resolve −3, Dissent +4; once per 5 turns per civilization. A
  civilization raided into deep hostility may come back for it.
- `4108d98` **The Last Flare + Canon.**
  - When a settled red dwarf leaves the main sequence the turn stops there (`turnStep` clamps to
    `blueAt`) and an event gives the numbers: ≈174× brighter for ≈4 Gyr; homeworld mean
    298 → ≈1,080 K, day ≈1,290 K, night 187 → ≈680 K.
  - Nobody can live on the surface while even the night side is above 340 K. Kin retreat into
    Night-side Shelters (3 Kin each, 10 matter, max 4, dug as matter allows; buildable only at a
    blue dwarf); unsheltered Kin are lost one a turn per settlement.
  - Choice: keep time with the flare (6 turns at ⅙ of it each, lived in full; collectors there
    ≈3×) or let it pass within the next turn. Seas boil away either way (vitality −0.6, water
    −90% over the flare); scorched worlds die as bare rock.
  - Blue-dwarf light now follows the share of a turn the flare covers. Pace panel shows
    "Flare clock · turn N of 6"; forecasts warn of the heat.
  - Music: Pachelbel's Canon in D (public domain), arranged and synthesised by
    `tools/music/canon.py` in a dark, slightly bit-crushed tracker style after Barry Leitch's 1991
    Utopia Amiga module; plays once as the Degenerate Age's overture. (116/300)
- `07cb1ba` **Hiss fix.** The procedural score's tape hiss bypassed the synth fader and kept
  playing under recorded tracks; it now fades out with the synth.
- `a43816b` **Any ship surveys**; Ruins "Read again" and clickable find chips reopen survey
  reports (choices kept in `Body.lore`, else looked up in the Record); **thawed oceans** (a frozen
  wet world melted to 273–340 K by a flare has room for 5 Kin without domes; 340–373 K is a hot
  sea). Loading a save surveys systems where our ships already sit. (115/300)
- `a666f37` Flare event names every settled world it heats (and airless locked worlds' cold
  night sides); shelters only where the surface becomes unlivable.
- `c6edc66` **Settle by what each mind needs.** Sorts Habitable/Room/Power/Matter/Lasting in
  Surveyed worlds; settler lists rank by their kind (Kin livable ground, Echoes/Chorus power,
  Lattice matter, Coldminds how long a world lasts). **Echo archive:** Echoes from events go to
  free substrate (capital first), the rest wait at no cost until a core has room. (126/300)
- `384e5ca` Settler list sort buttons (Best for them / Livable / Power / Matter / Lasting /
  Nearest); power tooltip lists its parts.
- `aff6571` **Inverse-square sunlight for surface Solar Arrays** (×(a_std/a)², 0.05–2.5; the
  homeworld at 0.031 AU is ×1; remnants use the system's middle orbit; orbital collectors
  unaffected); Sunlight row on planet panels; "Best for Echoes: Power" label. (900 games: 341
  vs 347 without)
- `e123522` Loading a save switches the music to its age (the Canon never started otherwise).
- `8ea231b` **Ask for help** (Signals): request and answer travel at light speed (round trip);
  gift ≈ pop × health × (0.4 + disposition/100) + reciprocity (≤60), costs them health;
  failing civilizations have nothing; hostile ones refuse and, if our reserve is under 40, may
  raid (`tempted`); goodwill −6 per ask (−12 if asking again soon); one in flight; once per 8
  turns. **Music track picker** in Settings (any track, or Automatic).
- `09cdd8c` **Other civilizations live on a world of their own** (worked out from their way:
  biological → most livable world; sleepers → warmest core; minds on substrate → the Deep or the
  largest world). Shown in the system and planet panels; cannot be settled over; Seize takes it.
  (114/300; the full playtest was run later, on `1e8a321`, and passed.)
- `d9848dd` **Quieter noise.** The synthesised score's tape hiss is 12 dB lower and its vinyl
  crackle sparser and softer (about 60% fewer grains, half the level). The Canon was re-rendered
  with its tape hiss 13 dB lower (quiet passages −71.8 → −84.5 dB in the 3–9 kHz band), with the
  music and bitcrush unchanged (still −15 LUFS).
- `1e8a321` **A little more Amiga crunch in the Canon.** Glass plucks held at 12.5 kHz (was
  16.6) with 75% crushed mix (was 65%), pads at 14 kHz with 55% (was 45%), bass 35% (was 30%),
  final low-pass 6.8 kHz (was 6.2). Aliasing shimmer (8–14 kHz) in the runs +11 dB, slow lines
  +2.5 dB; still below the old hiss level; key purity, loudness (−15 LUFS) and the quiet hiss
  unchanged.
- `0815fe4` **Other civilizations are drawn in the system view.** Those living on a planet
  (still biological, or a Thread that left us) light its night side with cities in their colour,
  with a thin ring in their colour; sleepers show only a few faint lights that breathe slowly.
  Minds on substrate live in the Deep (or orbit their world where there is no Deep): uploaded
  minds as a flotilla of archive stations, a merged Chorus as one ring-station whose lights
  pulse together, the Lattice as a glowing lattice of identical cells; each with a soft glow in
  their colour. Their world's label reads "‹world› · ◈ ‹name›" in their colour. Rendering only.

## The review of 28 Sep (new session)

On branch `claude/epic-wozniak-lyhulf`, stacked on `0815fe4`. Live since the player had
`claude/lucid-newton-30cbpk` (which Pages builds, with `main`) fast-forwarded to it; the artifact
belongs to another organization.

- `231b7fb` **Handoff.** `npm run savecompat` with a 71-turn save regenerated from `551fb1a` in
  `tools/saves/`; `CLAUDE.md`; notes and design brought up to date. No game code.
- `0b49601` **Interface fixes.** Loading another game's save while looking inside a system no longer
  throws and leaves the view black: a system the loaded game lacks sends the view back to the
  galaxy, and the music follows the loaded age. η stays lowercase in capitalised text (the Dark
  Era chronometer, the ending screen), where uppercase made it Η. The Long Sleep tooltip says
  what it does: four dormant turns, then waking on the fifth with +30% output.
- `f8a2cd6` **Flare clock: six turns, never a seventh.** Six additions of a sixth of the flare
  could land an ulp short of its end, and a seventh micro-turn followed that counted as a full
  flare turn (24 of 163 flares in 100 games). Now every flare takes six. (122/300)
- `a5debf5` **Crossing protocols; black-hole vaults.** Each protocol halves its own crossing only:
  they multiplied across all three, and Last Horizon Protocols did nothing. At the Last Horizon it
  halves the Continuity shortfall and the energy drain. A leptonic vault on a planet of a black
  hole moves into the hole's Deep at the Great Decay instead of losing its Hearth for good.
  (121/300)
- `fa5737d` **Despair counts once a turn;** the Last Horizon's turn counted it twice. (121/300)
- `07459f0` **Small fixes.** A civilization or settlement named "__inf" or "__-inf" is kept as
  "_inf" / "_-inf" (the save format reads those as ±Infinity); `tools/sim.ts` takes its flags
  anywhere.
- `eebeefa` **Other civilizations with no health left fade** at once, not only on a turn we can
  converse with them (some lingered 155 turns, still paying joint income). Their last
  transmission comes only if we can follow their clock; otherwise the Record says their lights
  have gone out. A civilization we never met leaves a hidden tomb. (107/300; 900 games: 325,
  against 358 without this change and 341 at `0815fe4`. Not the lost last transmissions:
  sending them always still gives 327.)
- `b583dff` **Centre on a ship.** A fleet's panel has Centre beside Follow: it puts the fleet in the middle
  of the view and keeps it there as it moves, at the zoom you have (Follow flies in close).
  Clicking the lit button lets go, as the manual already said.
- `b583dff` **Why pace stops mattering at a flare.** When a settled star is about to begin its last flare,
  the Pace panel says the turn stops then, whatever the pace (a slower one cannot take you past
  it); the manual says so too, and that the flare, not the pace, sets the length of its turns.
- `dde4e58` **Last transmissions always reach us.** A fading civilization we know sends its last
  transmission even if we cannot follow its clock: it is an archive, not a conversation (the
  player's choice). About 150 more insight a game in the harness. (111/300; 900 games: 327.)
- `b591f50` **What the Deep is for.** Its panel read as empty (0% habitable, no room, no matter). It now
  says what it holds: orbit (collectors, and the Dyson Swarm, Stellar Lifter and later power
  sources that only live there, buildable by any settlement in the system), and minds on
  substrate; Kin in domes (in the Dusk after Orbital Industry). The manual explains it too.
- `3c56967` **Swarms catch ships.** A ship stopped at a star where a swarm is feeding, with no settlement
  of ours there, is attacked on 70% of turns (20% by a swarm still asleep, half that under
  Blackout). A warship may beat off a small swarm and salvage it; a probe caught by a grown one is
  lost, though its survey gets out first. Exploring probes and the autoplayer steer around the
  swarms we can see, and a ship's list of destinations marks them. (123/300; 900 games: 357,
  against 327. Blind to swarms, the autoplayer gets 116/300 and loses 0.31 ships a game; steering
  around them, 0.15.)
- `a26c428` **Forecasts count the flare clock's turns.** Under a flare clock a forecast counted
  turns at the pace as if the clock were not there ("in 4.5 billion years · ~1 turns" while each
  turn lasted 753 million years). Forecasts, trip estimates and a message's round trip now count
  the turns as they will fall: the flare's six, and the stop when a settled star begins to flare.
  "~1 turn" in the singular. (123/300: estimates only, all 300 games identical.)
- `1a72718` **Worlds named for the heat they are in.** A flare heats an ice world to 435–1,219 K;
  its panel still said "Ice world" and "ice on the night side" with that side above boiling. The
  water line now follows the temperatures shown (steam even on the night side, or a sea left
  there; an ice shell or icy rubble only while even the warmest ground is below freezing), and an
  ice world or ice-shelled ocean with no ice left is a Steam world, Thawed ocean or Hot sea, as is
  an eyeball world boiled to steam. In 40 games the water line or the name disagreed with the
  temperatures 22,647 times; now never. (123/300: display only, all 300 games identical.)
- `7b52ab4` **Living worlds freeze when their own star dies.** In the Dusk a living world froze
  only at the Last Light, so one whose star had died kept its life and its room for Kin at
  8–19 K (about 33 a game, for about 22 turns each). Now surface life whose star is dead begins
  to freeze once even its warmest ground is below 195 K: 5% of its vitality a turn, half with
  a Core Stimulator, none under Orbital Lamps. A white dwarf just collapsed is hot, and early
  in the Dusk it keeps a close world warm for up to about 30 turns; late in the Dusk its worlds
  begin to freeze within a turn. Life under an ice shell lasts until the Last Light, as before.
  The collapse forecast and the Record name our worlds that will freeze, the Record again when
  one begins to, and the panel shows Cooling, then Freezing with the turns left. Orbital Lamps
  hold their world at 285 K, so a world they keep alive no longer reads 8–19 K; a frozen
  terrestrial world or super-Earth is a Frozen world. The autoplayer lights Lamps over a
  freezing settlement. (122/300; 900 games: 358, against 357; 85 of 900 outcomes change, both
  ways. The refactor into `vitalityLoss` alone left all 300 games identical.)
- `b950f24` **Flare pacing, young white dwarfs, cold worlds, the relic engine.** Flare turns paid by
  the pace chosen though the flare sets their length (1,696 matter at Slow ×100 against 14 at the
  Tide; the turn that stops for a flare paid 24,534 at Slow ×1000): a flare-clock turn now pays one
  Tide turn whatever the pace, and the stop turn one at most. A white dwarf's light is averaged
  over the turn (the first turn after a collapse got the newborn glow for 2.5 trillion years), and
  its temperature follows its light (12,000 K at the collapse, about 600 K a trillion years on,
  where it read 3,800 K). Living worlds generated below 195 K (about 10 a game) start as ice or
  rock, with no random draw, so seeds are otherwise unchanged; any surface life that cold freezes.
  A restarted relic engine can draw the nearest swarm (it only left a rust mark). (133/300; 900
  games: 390, against 358. Reverting the pace and light fixes together gives 123/300; either alone
  132. The autoplayer used to chase the flare bonus: 84 of 390 flare turns at a Slow pace in 40
  games, now 16.)
- `5d53356` **Look before settling.** Where to settle: a Look button turns the view to a site
  without sending the ship, and each site warns of a swarm feeding there or within its reach; a
  freezing or cooling world no longer ranks by the room it is about to lose. The Nearby list rates
  each charted star for every kind of settler (`27dae58`: Kin room, power, matter, time). Rust is explained (tooltip, manual); a boiled-dry eyeball world
  is a Scorched world; a charter book full at nine no longer says it is full "until the Assembly
  of Threads".
- `5332440` **Rust and feeding swarms on the worlds.** Rust (still permanent) spreads over a world the
  longer a swarm has fed at its star: dull pitted oxide, a haze on giants, a tint on belt rocks.
  While a swarm feeds there, each world it eats has harvesters circling low over it, sparks where
  they cut in, and a stream of motes carrying the harvest to the swarm's cloud. Rendering only.
- `1981611` **Recorded music for every age, and swarm plates** (Krea). Tracks for the title, the Black Hole
  Age and the Dark (ElevenLabs Music v2.5, made to loop by `tools/music/loop-track.py`) replace the
  synthesised fallbacks; the procedural score still covers any track that fails to load. The
  Hunger's panel shows a plate: a swarm stripping a world, or a tamed one at work (Nano Banana Pro,
  graded by `tools/process-art.mjs`). The Krea balance ran out before the plates for the other
  civilizations' six ways of life.
- `8d40caa` **Plates for the other peoples, second tracks and an ending theme** (Krea). A civilization we
  have contacted shows a plate for its way of life on its Signals card and in its star's panel:
  domed gardens under a red sun (clinging to biology), a moon cut into server spires (uploaded),
  a web of linked habitats (merged into one mind), frosted cold-sleep halls with one keeper
  awake (asleep). The Tessellate and any Fork show the generic plate until theirs are made. The
  Long Dusk, the Degenerate Age and the Black Hole Age each have a second track, and an age's
  tracks take turns: one fades out over its last 4 s, the next fades in over 3 s (a lone track
  still loops). The ending has its own theme (G minor, looped; Settings → Music track → The
  Ending). The new tracks are levelled to their age's first track by integrated loudness
  (`tools/music/loudness.py`): Dusk −12.7 and −13.3 LUFS, Degenerate −14.7 and −14.7, Black
  Hole −19.7 and −19.7, the ending −14.2 like the title. No rules change.
- `a16f928` **Event plates, ship hulls, the last two peoples, and a playlist** (images by Codex's built-in
  image tool, on the player's ChatGPT subscription). Sixteen events that showed their era's
  general painting now have their own, over it: the dynamo failing, the census of the dark,
  the last rain, the sea freezing, the mantle settling, the comet, the cryo hall, the prophet,
  the first upload, the new star, the white fire, the supernova, a system cast out, a world
  unmoored, a world falling into its dead star, and a black hole's last burst. The Tessellate
  and the Forks have their own plates. The System Lighter, Seedcore, Lattice Spore, Vault Ship,
  Aegis and Swarm Tender each show their own hull on the map and in the lists, where they
  borrowed the Ark's, the Warden's or the hauler's. Settings → Playlist: each age plays any mix
  of its recordings and the game's own synthesized score, in turn (a synthesized piece plays for
  about a recording's length, 170 s), and the Canon can be left out of the Degenerate Age's
  opening. Fixed: saved settings (volumes, graphics, interface size) were ignored on every load
  since `9ca1edc`; they now come back. No rules change.
- `30c3c7f` **Kinds of structure** (2 Oct; the player: the list "is becoming very long"). Every structure
  has a kind, worked out from what it does: energy (13 of the 44), storage (4), matter (4),
  industry (2), insight (2), accord (1), people (13: room for each kind of mind, cold sleep, the
  conversions, continuity), the world (4: shields, lamps, core heat, volatiles) and defence (1).
  The Build tab groups its list under a heading for each kind, and a row of buttons shows one
  kind at a time (the choice stays across settlements). Each kind has its own coloured icon,
  on the build rows, in the queue (ships get the fleet icon) and on the Overview's
  structures, which are now sorted by kind. Interface only: no rules change.
- `55ff2da` **Charters can be repealed** (2 Oct; the player had filled all nine places in the book during
  the Stelliferous era, so the rest stayed out of reach). In the Charters screen a law in force
  has Repeal…, and then a confirmation that says what the repeal does. A repeal costs the law's
  Accord again, turns every Thread's opinion of it around (those it pleased lose that standing,
  those it hurt get theirs back) and adds 3 dissent; the law's ongoing effects stop at once,
  and Thread demands it answered open again. What it did once stays done: enacted again, Salvage
  the Dead pays no second windfall. Repealing the Overdrive Protocols takes every Hearth off
  overdrive. The ways of the Hunger cannot be repealed (they take no room in the book). Saves are
  unchanged in shape (a repeal is remembered in `civ.flags`); the autoplayer never repeals, and
  the harness gives 133 of 300, the same games as before.
- `c622a14` **Look from the survey message** (2 Oct, as asked). "Survey complete" now has a Look button that
  goes into the surveyed system with its panel open (the first one, when several finish in one
  turn), and "Living world found" one that goes to that world. A message with a button stays up
  12 s instead of 4.5. Interface only.
- `7d0806d` **Systems, and a tab for the collision stars** (3 Oct; the player asked for Settlements to become
  Systems, with "a separate category in the menu for collision stars in the degenerate era
  because they're precious"). Settlements on the rail is now Systems (S still opens it): Our
  settlements and Surveyed worlds as before, and in the Degenerate Age a third tab, Collision
  stars, with every one on our map, the longest-burning first: the light a collector there gets
  this turn, the turns it has left at this pace and the years, and whether it is settled,
  unsurveyed, has a swarm feeding or people living there; a click goes to it. W now also
  switches an open Systems window to Surveyed worlds (it did nothing while the window was open).
  Found on the way: a Degenerate Age turn often outlasts a collision star's whole life (one to
  ten trillion years). In 20 autoplayed games 228 lit, and 203 had already gone out, inside
  the turn they lit in, before anyone could see them; 25 were seen burning, 20 of them for one
  turn only. Such a star kept its name until the next turn, so the map gave it a ✦, every list
  put it first, and its panel showed "Burns until" with a date already past. Now the ✦, the
  lists and the tab count only stars that still burn; the tab lists the others apart, without
  light, and their panel says they are out. The tip no longer calls brown dwarfs dead stars
  "burning again": they never burned hydrogen until they merged. The A New Star and White Fire
  events still describe such stars as burning (left for the player to decide). Interface and
  labels only: the harness gives the same 300 games (133).
- `4fe2404` **New stars burn for six short turns, like the flare** (3 Oct; the player: "make them burn for a
  few turns like the flare with the turns getting shorter as in taking less time"). A collision
  star or a helium star now lights as the turn it forms in ends, so it is always seen alight (a
  bend: the two may have met at any moment of that turn; the draw that placed its birth inside the
  turn is still made, so every later draw is unchanged). Its event offers to keep time with it, as
  the Last Flare does: what is left of its life in six turns, whatever the pace, each lived in full
  and paying as one turn at the Tide. The Pace panel counts them ("Star clock · name · turn 2 of
  6"), the Collision stars tab marks the star, and the forecasts and trip estimates count the
  short turns. A New Star: Race for it, and keep time with it (the system is charted too); Race
  for it at our own pace; Tell the others. White Fire: Keep time with it, or Let it pass (its
  "Quicken while it burns", pace +1, could not catch a star already gone). One star at a time: a
  new star lights about as often as one goes out, so a clock passed from star to star would hold
  the age still. A clock turn must be at least a trillionth of the age, or the calendar's
  doubles round it away (a first version stalled games at 10^23 years for exactly that): late in
  the age a helium star is too brief to keep time with. Saves: two optional `civ.flags`. Balance:
  the autoplayer keeps time with every new star it can, about 12 a game, so the Degenerate Age runs
  127 turns on average instead of 44 and a game 276 instead of 183; 167 of 300 survive instead of
  133, with 117 victories instead of 18 (74 games now survive, 40 no longer do). In 20 games every
  collision star was seen burning, 217 of 352 for the full six turns.
- `d005b05` **Keeping time with a new star has a price, unless we are in tune with it** (3 Oct; the player
  found the free clock "a bit of a cheap shot … every time you can keep pace, even when you're
  deep in the degenerate era", and wanted a civilization that is too slow unable to catch the
  moment, yet able to "keep pace with even the much shorter lived stars" with enough energy
  reserves, for "a one-time energy payment"; White Fire "should be costing some energy for
  everybody"). Measured first: collision stars light through the first two thirds of the age
  (turns 3–31 of about 45), and the typical one lives a fifty-thousandth of a Tide turn; helium
  stars live about a ten-billionth. Keeping time is now free while our next turn is within a
  hundredfold of what is left of the star's life (2.3 stars a game at the Tide, all in the first
  13 turns); beyond, our minds must quicken to it: 250 energy, once, for each further tenfold,
  never more than a full store. A quicker pace pays less, a slower one more, and a White Fire
  usually costs all the energy we hold. The price shows in the event and on its button, and the
  choice is shut when we cannot pay. New choices for anyone, however slow: A New Star's Study it
  and White Fire's Watch the flash (which replaces Let it pass), each Insight +25 and Resolve +2.
  Asked whether a new star's light from light-years away could feed a slow civilization instead:
  no. At 10 ly it is 4×10⁻¹² W/m², against 6×10⁻³ for collectors 100,000 km from a 60 K black
  dwarf, and over a 10¹⁷-year turn a star 5 ly away adds a twenty-millionth of that dwarf's
  output; only in the star's own system would its light outweigh an ember's. The calendar's limit
  for a clock turn is now a ten-trillionth of the age (it was a trillionth), so helium stars can be
  kept up to about η 20.5. The storage cap moved to `sim/storage.ts`. The autoplayer pays only
  while half its store would remain. Balance (300 games): 147 survive, 52 victories, a Degenerate
  Age of 68 turns, against 167 / 117 / 127 with free clocks and 133 / 18 / 44 before any clock.
  Of the rise, Study and Watch alone give none (130 / 26 / 45) and the free in-tune clocks most
  (146 / 44 / 55); at 100, 150 and 400 a tenfold it was 165, 160 and 154 (ages 88, 79, 61), and
  at 20, 40 and 60 without the cap 161, 171 and 163 (114, 104 and 99 turns).
- **Collision stars end with the galaxy** (3 Oct; the player: "collision stars should stop
  happening after the death (gravitational relaxation) of the galaxy"). Brown dwarfs meet only in a
  bound galaxy: their collisions now grow rarer as it evaporates (η 18.4 to 21) and stop once it
  has. They used to go on at the full rate until η 23 among the brown dwarfs not yet thrown out:
  37% of collision stars lit during or after the evaporation, 15% after it. Helium stars come from
  white-dwarf pairs that spiral together by their own gravitational waves, galaxy or not, and still
  light until η 25. The chronometer's Last collision stars moves from η 23 to 21, and the Codex and
  the Collision stars tab say why. In 30 games: 10.7 collision stars a game, none after η 21, and
  5.7 helium stars. Asked whether a slow civilization that pays should only harvest the flash (one
  turn) rather than get time to settle, the player kept the six turns; the price stays 250 energy a
  tenfold, capped at a full store (they suggested 100 or more). Balance: 140 of 300 survive (52
  victories), a Degenerate Age of 67 turns; 241 of the 300 games end as before.
- **White dwarfs keep cooling** (3 Oct; the player: "the ones that capture the WIMP particles …
  should stay at 63K yes but the rest should continue cooling though I don't want to break the
  game"). In the Degenerate Age a white dwarf no dark matter warms sat at 20 K and ×0.05 for the
  whole age. It now cools by Mestel's law (L ∝ t^-1.4, so T ∝ t^-0.35): 20 K at η 15, about 9 K
  at η 16, 5 K at η 16.7 (5.2 × 10^16 years), when it becomes a black dwarf. The player asked why
  a 5 K white dwarf was not simply a black dwarf: no reason, only the name changes, so now it is.
  Its light to collectors falls with T⁴ from ×0.05 (times the galaxy's free energy, as before) to
  the black dwarf's ×0.01; its luminosity for planet climates follows its temperature and size
  (2.3 × 10^-14 L☉ at 20 K, 8.8 × 10^-17 at 5 K, against a flat 10^-15; worlds there move by at
  most about a kelvin). Embers keep 63 K and exactly their light. While the halo thins (η 22 to
  25) their shown temperature now falls with their warmth (T ∝ share^¼: 53 K at half, 35 K at a
  tenth) where it read 63 K to the end, and a spent ember turns black at η 25 (was 25.5). A
  rekindled white dwarf reads 300 K and shows orange on the map, as a rekindled black dwarf does.
  Unwarmed dwarfs grey toward the black-dwarf look as they cool (map colour; surface, glow and
  light in the system view). Plains of Glass can be found at black dwarfs too (the glass stays
  whatever the star becomes). The Codex gains a Black dwarfs entry. Bends, plainly: the 20 K start
  (a real dwarf this old is probably colder already); Mestel's law is gentler than real cooling
  once the core crystallises; 5 K and ×0.01 are floors the game keeps (a real one would go on
  cooling); and the light falls fivefold where the physics says 256-fold. Asked how long the embers
  last: the game's η 22 to 25 is the right order (at about 10^15 W an ember eats some 350 tonnes of
  dark matter a year, and a galaxy's white dwarfs would need around 10^25 years to eat its halo),
  but a white dwarf flung out of the galaxy leaves the halo, and the game keeps it warm. Tested,
  not shipped: cast-out embers losing their warmth, 900 games 430 survive, 145 victories, a
  Degenerate Age of 64 turns, against 425 / 159 / 68 without; the player decides. Balance of the
  cooling itself, 900 games: 425 / 159 / 68 against 432 / 159 / 68 at `6d734aa` (300 games: 135 /
  53 / 67 against 140 / 52 / 67).
- **Following a new star on; Study charts it; the Record names it; ships from the Systems
  window** (3 Oct, from the player's screenshot of turn 93, keeping time with one star when
  another lit: "the text half reflects a civ too slow, half it not being necessary to keep pace,
  should have an option to extend the fast time period"; "observing but not revealing on map
  doesnt make sense but i dunno how to make the choices balanced"; "record should say collision
  star name"; "the selection of stars to go with spaceships should offer the systems menu if one
  wants to see more not just nearby stars"). While we keep time with one new star, another that
  outlasts it can be followed on: its six turns begin as the first clock runs out, priced as a
  fresh clock would be then, from our own pace, and never below 250 energy (still at most a full
  store). One may wait at a time; the Pace panel's chip says "then …" and the Collision stars tab
  marks it "next". The event says plainly why there is no clock: we keep time with it already,
  another star waits, it burns out within our clock (or inside one of its turns: one clock at a
  time), our turns are short enough to see it burn, or it is too brief to count; "Faster minds
  would feast on it" only when it will burn for less than two of our turns and we cannot keep
  time. Study it and Watch the flash now chart the system ("in its light we find its worlds, by
  their shadows as they cross it"), so Race for it at our own pace, which only charted it, is
  gone; keeping time with a White Fire charts it too. The Record names the system of every event
  about one ("A New Star (BD 26·347): Study it.") and links to it. A ship's Nearby list has More
  in Systems…, and the ship prompt From Systems…: the Systems window opens with a Send button and
  the trip on every star in it, any tab. Balance, 900 games: 453 survive, 166 victories, a
  Degenerate Age of 77 turns (the cooling alone: 425 / 159 / 68). Chained freely at the fresh
  price the follow-on gave 461 / 214 / 88 (2.8 follow-ons a game, chains of up to six stars,
  41 of 91 Degenerate turns on a clock); with the floor, 1.7 a game at 311 energy on average, 34
  of 82 turns on a clock; adding one follow-on per chain, 300 games, 150 / 55 / 73; without any
  follow-on 146 / 54 / 67. The Study change alone moves nothing measurable.
- **Cast-out embers dim; Quickening works during a star clock** (3 Oct, the player's decisions:
  an ember flung out of the galaxy "goes cold but of course gradually, not right away"; and
  Quickening should let the pace buttons work while keeping time). An ember cast out by the
  evaporation (or any other way) records the year (`haloLeft`) and dims over the next tenfold of
  years, one decade of η (about two turns at the Tide), then turns black. The bend, plainly: its
  own stored heat would last only some 10^11 to 10^13 years, a sliver of one of these turns; what
  is slow is the leaving, a climb through the thinning outer halo over about a relaxation time
  (10^19 to 10^20 years), and the game starts the dimming at the Cast Out event where really it
  would begin a little before. Its panel says "Ember, dimming"; the Cast Out event and the Codex
  say why. The autoplayer now scores a system +2 only while its ember is warm (it valued spent
  ones). With Quickening, Quick ×10 also works while we keep time with a new star: each of the
  clock's six turns splits into ten, each lived as a tenth of a Tide turn, so the star gives the
  same light over sixty turns and every turn pays its upkeep (never finer than the calendar can
  count; the Pace chip counts "of 60"). A turn that begins between two clock steps (the pace
  changed) now runs to the next step rather than to the nearest. Balance, 900 games: 447 survive,
  136 victories, a Degenerate Age of 68 turns (300 games: 144 / 44 / 68), against 453 / 166 / 77
  before; the dimming alone gives 448 / 144 / 71. Asked why worlds around collision stars are
  always hot: brown dwarfs' worlds orbit very close (0.004 to about 0.05 AU; in one galaxy 29
  worlds, median 0.009 AU), and a collision star (about 0.1 M☉, 1.2 × 10^-3 L☉) is temperate only
  near 0.034 AU, so most of them (23 of the 29) end up above boiling, a few temperate, the
  outermost frozen. That is the inverse-square law; the bend is that they keep their orbits
  through the collision, which would really scatter or swallow such close worlds.
- **Impossible paces greyed out** (3 Oct; the player: "make the 100x, hell, every impossible
  speed, greyed out in situation when its not possible"). A pace button is greyed (and its
  tooltip says why) when it would give the same turn as the next pace toward the Tide: during a
  new star's clock (all but the Tide, or the Tide and Quick ×10 with Quickening), slower than a
  flare's sixth while we keep time with it, slower than a flare that will cut the turn short,
  and beyond tenfold in the Dark Era (where Quick ×100 used to give Quick ×10's turn at a
  hundredth of the yield). The Tide is always open; the pace you are on stays marked even when
  greyed, and returns when it can. Interface only: all 300 harness games identical.
- **Zoom keeps what is in focus in the middle** (3 Oct; the player: zooming in and out of
  objects in focus, "they don't zoom out centered in the screen, but they instead go to the
  side"). On the galaxy map a clicked star is centred, but the wheel and the pinch still zoomed
  toward the pointer, which usually rests where the star was clicked, so the star slid toward it
  or away; a wheel turn during the short centring flight bent where it ended. On touch, every
  pinch also panned by the drift of the two fingers' midpoint, which nudged a followed world
  aside. Now, while the view is centred on something (a clicked or listed star, a system's star,
  a followed world or fleet), zooming keeps it in the middle, and a pinch pans only when it is
  clearly a two-finger drag (its midpoint has moved more than 24 px and more than the pinch has
  opened or closed). Once you pan the map yourself, the wheel heads for the pointer again, as
  before. While a star is centred, the wheel no longer heads for a different star under the
  pointer: click that star (it becomes the centre, and zooming in enters it), double-click it,
  or pan first. Camera only: no rules, saves or seeds touched.
- **Worlds look as hot or wet as they are** (3 Oct; from the player's screenshots: an
  ice-shelled ocean whose text says "open sea on the day side" drawn as a plain ice ball, a world
  reading 476 to 5,550 K beside a helium star drawn as grey rock, and a helium giant drawn blazing
  while "already out" with no light to give). The planet shader picked a world's look from its
  kind alone; temperature reached it only in Thermal view. Now every light follows the climate,
  ground by ground (day side to night side on a locked world): ice melts into open sea from about
  270 K (everywhere on an ice-shelled ocean; on an ice world in its low ground, as far as its
  water reaches), seas go up as a veil of steam past boiling and leave pale, salt-crusted floor,
  rock glows dull red from about 800 K (the Draper point), turns to a dark basalt crust cracked
  with glowing lava from 1,400 to 1,700 K (basalt erupts at 1,370 to 1,520 K), becomes a sea of
  magma past about 3,000 K and hazes its limb with boiling rock from 2,600 K; a giant too hot for
  its clouds glows dully, and hot rubble glows like hot rock. Terrestrial worlds had been drawn
  frozen whatever their warmth since `8aa21ed`; they are seas and continents again, all round
  when they turn (their cities spread over them rather than along a terminator ring). Labels
  follow: "Lava world" for a dry world whose warmest ground is past 1,500 K, and terrestrial
  worlds can now be "Scorched" or "Steam" worlds as eyeballs could. A new star whose life a turn
  outlasted (a helium giant, which lights and burns out inside one long turn) is drawn, and its
  temperature and light read, as the cold dwarf it is becoming until it converts as the turn
  ends. Display only: the 300 harness games are identical (144 / 44 / 68), and a pixel comparison
  shows the opening map and the homeworld unchanged in all three lights. The Dusk flare's day side
  (about 1,290 K) now glows faint orange under its steam, as the flare's own text ("hot enough to
  soften rock") says it should.
- **Worlds boil away near helium stars; a giant swallows what orbits inside it** (3 Oct; the
  player: worlds around helium stars "should be either evaporated or at least lava or gas", and,
  asked, "boil away when hot enough unless a gas giant" and "swallowed too"). About 45% of a
  42,000 K helium star's light is ionising ultraviolet: it strips the rock vapour off a molten
  world long before the star dies. So as each turn a helium star shines in ends, every world
  whose warmest ground passes 3,000 K under it boils away (rock vapour reaches 0.18 bar at
  3,000 K and 1 bar near 3,350 K), and rubble goes from a mean of 1,600 K (laboratory rates for
  forsterite). A helium giant (1,000 L☉ at 6,500 K) is about 25 times the Sun's size, 0.116 AU:
  everything orbiting inside it is swallowed, gas giants too; outside it only rubble evaporates
  (from 1,800 K under its softer light), and the rest outlast its 120,000 years as lava worlds.
  A settlement on a world that goes is evacuated as for a world that falls into its star: three
  in four of its people get off to the Deep. White Fire names the worlds the star will boil, a
  forecast warns of ours, a doomed world's panel and name say "Boiling away" (or "Being
  swallowed", "Vaporising rubble"), and nobody can settle it. Relics are no longer found on
  worlds that are gone. Bends, plainly: gas and ice giants are spared outside a giant (real ones
  would lose much of their gas to the ultraviolet); worlds that only steam keep their water; and
  a world boils within the turn its star first shines on it, however short that turn. Collision
  stars never come near (at most about 850 K on their worlds). Old saves: worlds round a burning
  helium star boil on the next turn; a giant already out (from before this change) boils nothing
  and converts. Over 150 harness games: 811 helium stars and 400 giants, 458 worlds boiled, 72
  belts evaporated and 41 worlds swallowed; 20 of our settlements lost so, in 7 games. Balance,
  900 games: 430 survive, 145 victories, a Degenerate Age of 68 turns (300 games: 146 / 54 / 69),
  against 447 / 136 / 68; 614 of the 900 games end exactly as before.
- **Helium giants shine through a turn of their own, and can be caught in a flash** (3 Oct; the
  player, of a giant drawn blazing that gave no light: "if I hurry up, I should be able to at
  least gather one turn of light"; asked, they chose to catch the flash). A helium star that
  swelled into a giant had it lit inside the same turn, so its whole 120,000-year life was over
  before anyone could look (it then lingered a turn, already out). Now a giant lights as its turn
  ends, as every new star does, shines through the next one and burns out as that ends; it comes
  with an event, A Helium Giant, which names the worlds it will swallow. A star too brief for a
  clock of six turns (every giant from about η 17.3, and late in the age a helium star) can now
  be caught in one turn: keep time with it and that turn ends as it burns out, lived in full in
  its light, for the clock's price (usually most of a full store); the Pace panel says "Star flash
  · X · one turn", and every pace but the Tide is greyed. Past about η 18.1 even that one turn
  cannot end with the star, since the calendar counts no shorter turn than a ten-trillionth of
  the age: the flash turn is then that long, and the star's light still counts in full (a bend).
  A new star that burns out inside the coming turn says so in its panel: "burns 120,000 years of
  a 10^18.4-year turn". Over 150 harness games: 407 giants, each with its event; the autoplayer
  caught 10 flashes (about 690 energy each). Balance, 900 games: 444 survive, 152 victories, a
  Degenerate Age of 68 turns (300 games: 148 / 58 / 68), against 447 / 136 / 68 before the
  boiling and 430 / 145 / 68 with it alone; 620 of the 900 games end as they did before the
  boiling.
- **Rogue worlds never fall in** (3 Oct; the player: "It still displays spiral in time even for
  rogue planets. I don't think that's correct."). A world flung loose from its star kept the
  gravitational-wave fall-in date it had while it orbited, but that inspiral needs a bound orbit:
  a rogue world has no star to fall into (the rules already knew it; only the display did not).
  Its panel now says "Falls inward: never: adrift", its Coldminds "Lasting" reads "never falls
  in" (they rank it first), and, of the same mistake, its Orbit reads "none: adrift" and it no
  longer wears a "Tidally locked" chip. Display only: all 300 harness games identical (148 / 58 /
  68).
- **Tamed swarms look tamed on the galaxy map** (4 Oct; the player: "are the swarms supposed to
  stay red on the galactic map because in the solar system they're blue"). The map drew every
  swarm's motes with one red; each mote now carries whether its swarm answers to us, and a
  tamed swarm's flash the system view's teal. The rust ring a swarm leaves where it fed stays
  red, as before. Display only.
- **Removing a queued build hands back everything paid** (4 Oct; the player: "even when you queue
  a building and then you cancel your selection, you don't get the upfront cost back"). Removing
  an item from a build queue returned half the materials, at that day's price. It now returns all
  of what was paid when it was queued, recorded on the item (`QueueItem.paid`, optional: an item
  from an older save comes back at today's full price); the industry already put into it is still
  lost. The autoplayer removes queued items only to make room for re-encoding before the protons
  go. Balance, 300 games: 148 survive, 58 victories, a Degenerate Age of 68 turns (unchanged).
- **A halo quake on a lifeless world cracks the hearth** (4 Oct; the player: "when it happens in
  the Black Hole era, there is nothing to lose really"). A misread answer to the Unlit can shake a
  settlement's world, costing it 10% of its life; but every settled world is lifeless by the time
  they answer, so it did nothing. A world with life left still loses it; on one without, the
  quakes crack the settlement's hearth instead (hearth damage +30%, healing 2% a turn out of
  overdrive). Being pulled loose is unchanged. Balance, 300 games: 148 / 58 / 68 (unchanged: the
  autoplayer never answers them).
- **Spare work and a Matter focus** (4 Oct; the player: "instead of producing a building … you
  could … produce matter instead of energy. But it should be also tailored to the realities").
  A settlement with nothing queued has always turned its spare industry into matter (0.1 a point;
  a little energy once the protons are gone), unannounced. Its panel now has **Spare work**:
  Recycle (that, unchanged: matter is conserved, and reusing it needs nothing new), Study
  (insight), Tend (energy from its own collectors and hearth, at most a quarter more than they
  make: nothing to tend, nothing gained) or Morale (resolve). Each turns spare industry into
  about as much as the others, a tenth of what a building of that kind makes, so the choice is
  what you need, not more of it; the panel shows what it is making. Focus gains **Matter** (+25%
  matter from mines, skimmers and lifters; energy, industry, insight and accord −10%); the other
  focuses leave matter alone, as before. Balance, 300 games: 148 survive, 58 victories, a
  Degenerate Age of 68 turns (identical). Variants with every settlement on one choice: Study 152,
  Tend 147, Morale 150 (all within noise); mining settlements on Matter 133.
- **Accord holds the Threads together** (4 Oct; the player: "I never had even a hint of a shortage
  of Accord, but resolve is constantly going down … Accord can both have more uses and be a way to
  support resolve"). Accord only bought laws, so it filled to its 999 cap. The Threads window now
  spends it: **Rally** (resolve +3, 80 accord), **Calm** (dissent −4, 60) and **Hear them** (one
  Thread's standing +5, 50). Each once a turn; its price doubles with every use and eases back over
  about ten turns, so a full purse lasts but cannot be spent at once. Making accord useful made the
  game easier (first prices: 170 of 300 survive), and no price alone undid it while accord was so
  plentiful, so its income is halved at every source; it is now something to choose how to spend.
  Saves keep their shape (the counters live in `civ.flags`); a game in progress keeps its banked
  accord. Balance, 300 games: 151 survive, 58 victories, a Degenerate Age of 68 turns, The Will
  Fails 63 (was 148 / 58 / 68, 70); 900 games 452 / 152 / 68 (was 444 / 152 / 68).
- **Choose what to work on instead of building, in the Build tab** (4 Oct; the player: "it still
  doesn't let me focus on a given thing instead of producing a building or a ship"). The choice
  of spare work sat in the Overview tab, while the Build tab still said "Idle. Choose something
  below." and the reminder still counted such settlements as idle. It now lives in the Build tab,
  under the queue, as **When nothing is queued** (Recycle, Study, Tend, Morale, each with what it
  would make here); with nothing queued the queue reads "Working on: Study · +1 insight a turn".
  Only a settlement with nothing queued and nothing chosen is called idle, and the reminder opens
  its Build tab; the Systems list says what each is working on. Interface only: the rules and the
  harness are unchanged.
- **A swarm can be clicked anywhere on its cloud** (4 Oct; the player: "It shows me it on the map,
  but I cannot really click it"). A swarm was picked only at one point just above its star, so on
  the galaxy map the star nearly always won. Now a click anywhere on its cloud picks it, on the map
  and inside a system; a star, ship or world right under the pointer still wins. (A star's panel
  also lists its swarms under In orbit.) Interface only.
- **Settlements outlive their black hole** (4 Oct; the player: "when a black hole evaporates,
  suddenly everything around it disappears, even when I had storage rings and everything on it.
  That's a mistake"). An evaporating hole wiped its system off the map and destroyed every
  settlement there that was not decay-proof. A hole loses its mass so slowly that the orbits
  around it widen until nothing holds them, and its final burst, huge by that age's standards
  (about 2×10²² J in the last second), is under a tenth of a joule a square metre 1 AU out. Now its
  worlds drift on as rogue worlds, settlements keep every structure (Burst Catchers still bank the
  burst), and only an empty system is gone. What lived on the hole goes with it: its spin, Hawking
  light and glow, and Horizon Vaults (which keep their charge in its spin) hold nothing. The
  Last Horizon now does the same to the holes it removes, which also ends a phantom: settlements
  there, and decay-proof vaults at any evaporated hole, had gone on drawing its spin and Hawking
  light. The forecast and the Last Burst event say what happens; the Codex gives the numbers.
  Balance, 300 games: 150 survive, 54 victories, a Degenerate Age of 68 turns (was 151 / 58 / 68);
  900 games 431 / 146 / 68 (was 452 / 152 / 68). Keeping the phantom energy would have made it
  461 / 156 / 68: the game is a little harder for losing it, which the player accepted.

## Tests in the repository, honest cooling, the fates of matter (7 Oct)

The player (6 Oct) asked for the scratch test scripts to go into the repository, then for honest
cooling, an honest crossing screen, three fates of matter, dismantling, the Long Flow and living
neighbours. Plan agreed 7 Oct; parts land one at a time.

- **The checks live in `tools/checks/`** (the player: "add the test scripts to the repository").
  The rules and interface checks written for each change since 28 Sep sat in the session
  scratchpad, which a new container loses. Now `npm run check` runs 19 unit checks (about 15 s):
  one for each change (accord, boil, castout, clock, cooling, evap, flash, focus, follow,
  old-saves, pace, quake, quick, refund, repeal, rogue, spare), plus 12 whole games checked every
  turn (`invariants`: no NaN, no negative stocks or people, no settlement on a vanished world
  unless decay-proof, survivors' health within 0..1) and a save round trip that must play on
  identically (`determinism`). `npm run check:browser` runs 20 interface checks against a served
  build (about 10 min); any console error fails a check. Three that had gone stale were brought
  up to date: a second new star can now follow the first one's clock on, a White Fire too brief
  for six turns can be caught as a flash, and "Race for it at our own pace" is gone. Four saves
  from this week join `tools/saves/` (seed 1000, Degenerate Age, turns 85 to 120, one with a star
  clock running and two around a white-dwarf merger), so `npm run savecompat` plays five saves to
  their end. `tools/sim.ts` takes `--from=N` (to split a run) and prints the halo civilization's
  stage; `tools/tally.sh` counts a run.
- **Survivors' health never reads below zero.** The invariants check found it: a crossing or a
  swarm could leave a civilization at negative health for a turn, so help sent right then (Tell
  the others, aid) first had to fill the hole before it counted. Now it stops at zero and the
  civilization fades as before unless help reaches it. Balance, 300 games: 149 survive, 55
  victories, a Degenerate Age of 68 turns (was 150 / 54 / 68); 5 of 300 games play out
  differently.
- **The calendar and the age part ways in the code** (no change in play). Physics, the Tide and
  everything physical read `calendarEra()` (`src/game/fate.ts`); what belongs to an age opens with
  `ageReached()`, when either the calendar or the age reaches it. The same today; it is what lets
  the fate of matter move a boundary between ages. 300 harness games identical, line for line.
- **Dead stars and worlds cool honestly, and the cold gives nothing** (the player: "Black dwarves
  never cool below 5 Kelvin and planets never cool below 1 Kelvin … at those low energy scales,
  the amount of usable energy they give off is actually drastically different").
  - Temperatures: a body nothing warms keeps its last heat in its electrons and cools as
    T ≈ K·t^-½, so a white dwarf with no dark matter is about 3 mK as the Degenerate Age opens
    (the game had it at 20 K, falling to a 5 K floor); embers hold 63 K while the halo lasts,
    neutron stars about 900 K and brown dwarfs about 4 K; worlds lose the 1 K floor; black holes
    show their Hawking temperature; nothing goes below the horizon's 2.4×10⁻³⁰ K. If protons decay,
    their warmth shows (a white dwarf near 0.05 K, a neutron star near 1.5 K) once we know they
    do. Every temperature reads at its scale: 63 K, 4.0 K, 3.2 mK, 225 µK, 2.2 nK, 2×10⁻³⁰ K. No
    rule reads a temperature below 195 K, so this alone changes no game.
  - Energy: usable energy goes as T⁴. Cold white and black dwarfs give collectors nothing (no
    ×0.01 floor, no early ×0.05 glow), unless a world falls in; a brown dwarf's faint light fades
    with the halo; an ember's light follows its warmth (×1.05 at full, fading to nothing). A
    light collector cannot be built where its star gives no light, and one already there says
    "nothing to gather". Worlds' core heat runs out after the Last Light, a fifth a turn
    (Geothermal Taps wind down with it): it used to last for ever, into the Dark. One honest gift
    of the cold: erasing a bit costs kT ln 2 (Landauer), so under a dark sky Coldminds and Cold
    Vaults keep for half. The black-dwarf name keeps its date, η 16.7.
  - Balance: 300 games 128 survive, 40 victories, a Degenerate Age of 68 turns (was 149 / 55 /
    68); 900 games 397 / 119 / 67 (about 430 / 147 before). By step, 300 games: honest
    temperatures and no light floors 137 / 55; core heat gone within seven turns 106 / 31; with
    the dark-sky discount 126 / 36; the gentler fade it has now (×0.8 a turn) 128 / 40 (×0.9:
    134 / 39). Most of the cost is the core heat that had lasted into the Dark Era: The Fade
    (continuity lost in the dark) rises from 9 to 28 games in 300.
- **Three fates of matter, and ages named for their warmest thing** (the player: three paths,
  "decay 50, curvature 25, stable 25"; "the timeline stays ambiguous" until research or the
  universe shows it). Matter's fate is now one of three, chosen at the start or drawn (the same
  single draw as before, so no galaxy changes; seeds whose draw falls in 0.5–0.75 now get
  curvature radiation, which were decay below 0.7 and stable above). Saves go to version 3 and
  keep their fate.
  - The Degenerate Age ends when the neutron stars, the last things warm of their own accord,
    fall below the faint glow of the black holes: at the Great Decay (η 39) if protons decay, as
    before; near η 30 if matter is stable (the Last Warmth: nothing dissolves, no "Great Decay"
    screen any more); near η 68 under curvature radiation (Falcke, Wondrak & van Suijlekom,
    arXiv:2410.14734), when the neutron stars burst and whatever is settled at one is lost. The
    calendar does not move: the Tide still turns at 10⁴⁰ years (η 39) in every fate.
  - Curvature radiation goes on unmaking matter: white dwarfs fade at η 78.5 to 85 by mass,
    brown dwarfs at η 87, their worlds drifting loose; at η 89.5 the Great Evaporation, a storm
    inside the Black Hole Age, takes every world as the Great Decay does. A Curvature Collector
    (Curvature Harvest) gathers a neutron star's faint glow from η 30 until it bursts.
  - With the fate unknown nothing gives it away: the forecast asks "The end of the Degenerate
    Age?" at the earliest date, the Chronometer hatches η 30 to 68 with its dates as questions,
    temperatures leave out decay and curvature warmth, and the autoplayer plans for decay. Near
    η 30 the neutron stars show it (Not for Ever; The Stars That Would Not Cool; or, if matter is
    stable, the Last Warmth itself, which then says so). The check plays three such games to
    η 29 and finds them identical in every field but the fate.
  - Texts by fate: the Black Hole Age's intro (and the Dark Era's, if matter is stable), the
    crossing names and screens, The Proton Question's three answers, forecasts, milestones, the
    Manual and a Codex entry, The fate of matter. A garden civilization declines faster only once
    proton decay takes hold (η 37.5; it was from η 15, a tell before anyone knew). Events: the
    halo-thin news no longer arrives after η 39, and atoms of positronium need positrons, which
    stable matter does not make.
  - Also: the Hearth says "stored fuel and salvage" where nothing local is left to draw on (the
    same small floor as before); a hole we live on no longer has two forecasts in the Black Hole
    Age.
  - Balance, 300 games: 124 survive, 52 victories, a Degenerate Age of 70 turns (was 128 / 40 /
    68); 900 games 386 / 142 / 69 (was 397 / 119 / 67). Decay games are as before, line for line
    (148 of 300). By fate in the 900: decay 163 of 450 survive (4 victories), stable 143 of 239
    (89), curvature 80 of 211 (49). With the fate chosen, 300 games each: decay 110 / 7 / 68,
    stable 184 / 114 / 55, curvature 113 / 65 / 89 (98 / 56 before the autoplayer prepared for
    the Great Evaporation as many turns ahead as for the Great Decay). Stable matter is the
    kindest fate; curvature games trade endurance for victories (more time with matter), and
    lose most at the Great Evaporation and in the Dark that follows soon after.
- **Any structure can be taken apart** (the player: "dismantle for mass … at an energy cost").
  The × on a structure in a settlement's Overview says what comes back and what it costs, asks,
  and takes one apart: the matter it cost comes back (its energy, once matter is gone), for a
  fifth of its industry cost in energy, at least 5; the work that built it is lost. Not while it
  houses people or sleepers with nowhere else to go there, or while ships in the queue need the
  Shipyard. What a building does once when finished (Volatile Shepherding's water, a Core
  Stimulator's heat, a new Confluence Node for the Chorus's wish) it does the first time only at
  a settlement, so taking apart and rebuilding farms nothing. The autoplayer, short of matter
  (under 40), takes apart one collector a turn whose source is gone for good (a star gone cold, a
  spent core, a hole gone): in 30 games 5.6 a game, 170 matter back (Geothermal Taps most,
  then infrared and glow collectors at cold stars and ember collectors after the halo).
  Balance, 300 games: 135 survive, 48 victories, a Degenerate Age of 69 turns (was 124 / 52 / 70);
  900 games 406 / 143 / 69 (was 386 / 142 / 69). By fate in the 900: decay 179 of 450 (163
  before), stable 144 of 239 (143), curvature 83 of 211 (80). Matter given back helps most where
  it runs out soonest, before the Great Decay. (Taking Decay Harvesters apart before they started
  gathering, then building them again, was a waste the autoplayer no longer makes.)
- **The Long Flow** (the player: "it's actually going on right now. It's just so slow that we
  never notice it … the timestep of the civ in question may determine if its a threat to their
  own integrity vs just something affecting the environment very slowly"; chosen: once, at 10⁶⁵,
  with unexcavated relics lost, unmanned structures flowing, worlds smoothing into spheres and
  sleeping aliens at risk). If matter lasts that long (stable, or curvature radiation until the
  Great Evaporation), at η 65 even iron flows, its atoms tunnelling out of place (Dyson 1979).
  - Who keeps a settlement: Kin, the Lattice, or any mind thinking faster than once in 10⁶⁵
    years. Minds that all think more slowly keep watchers awake between their thoughts, at half
    again their upkeep (still cheaper than the tempo strain of thinking faster than they can). A
    settlement where no one is awake, only sleepers or no one, loses a structure a turn, the
    cheapest first and Cryo Halls last, their sleepers with them, until it is gone; the panel
    says "flowing away" and a forecast names it. Leptonic structures are not atoms and never flow.
  - Sleeping costs 0.3 of upkeep instead of 0.1, unless The Long Watch keeps someone awake (0.05
    as before). Ruins no one is digging run into smooth lumps, found or not (a manned Relic
    Excavation keeps its ruin). Neighbours who sleep through the ages fade twice as fast.
  - An event, The Long Flow; a forecast from the moment the fate is known; a milestone at η 65 on
    the timeline ("Long Flow?" while the fate is unknown); a Codex entry with the physics and the
    bend (by the same crude formula lighter atoms go far sooner; the game takes iron's date). On
    screen every world's ground runs smooth and the stones of the belts turn round.
  - The autoplayer, from three turns before, wakes a sleeper where no one is awake and takes
    apart what would flow and gives no power, never with energy it needs.
  - Balance, 300 games: 129 survive, 47 victories, a Degenerate Age of 69 turns (was 135 / 48 /
    69); 900 games 400 / 142 / 69 (was 406 / 143 / 69). Decay games are as before, line for line.
    By fate in the 900: stable 140 of 239 (144 before), curvature 81 of 211 (83). Chosen, 300
    each: stable 184 / 119 / 56, curvature 106 / 57 / 88. The cost is outposts nobody keeps, whose
    collectors fed a dwindling civilization, and watchers' upkeep at settlements of slow minds;
    with the autoplayer taking apart the dearest things first, power collectors included, it was
    399 / 142.

## Living neighbours (Part C, built on the work branch; it goes live all at once)

The player chose "Pacts, then expansion", war against "Any, at a high price", and to see it "All
at once". Built in phases, each with its checks and harness numbers.

- **Phase 0, honesty.** Energy we send to another civilization now travels as a beam at the speed
  of light and helps them when it arrives (Send says how long; their card shows what is on its
  way); a plea we answer goes the same way, and nothing is sent to the dead. What we do to one
  civilization (a raid, a seizure, devouring) changes how the others feel when its light reaches
  each of them, not at once, and a great wrong is answered. The Hunger in us shows: with Taint T no
  one thinks better of us than 100 − 1.5 T, sinking toward it two a turn. A civilization we raided
  into the dark leaves us no last transmission. Asking for help needs our clocks within reach of
  theirs; a beam sent out of step helps them but earns no trust. Seize and Devour ask first.
  Refugees come only as far as we have room (the capital first, Kin into free berths). A Thread
  that forks away with no settlement of its own goes to the nearest star no one lives at, not to
  ours. Also: every neutron star bursts under curvature radiation, even one flung out of the
  galaxy (a lingering neutron star could be left in a system with nothing left in it). The harness
  prints, for each neighbour, the stars it settled beyond its first.
  Balance, 300 games: 136 survive, 52 victories, a Degenerate Age of 71 turns (was 129 / 47 / 69);
  900 games 406 / 146 / 69 (was 400 / 142 / 69); by fate decay 175 of 450, stable 154 of 239,
  curvature 77 of 211. 430 of 900 games play as before.
- **Phase 1, pacts.** Three pacts, proposed from a civilization's card in Signals (a new Pacts
  row) or offered by them when they think well of us (over 30):
  - **Mutual Aid:** whichever of us is in trouble, the other beams help unasked, at most once in
    six turns each way. We send 15 to 50 energy when their health is under 0.35 and we hold more
    than 30% of our reserve; they send up to 60 when our reserve is under 15% and falling, and it
    reaches us after the light of our trouble has reached them and their beam has come back. A
    partner in Mutual Aid no longer needs to ask.
  - **Shared Watch:** we see what they see (their stars are eyes on the Hunger for us), we stand
    half a point stronger against a swarm for each partner, and a swarm at their stars hurts them
    30% less. Eyes and a little strength, never a shield.
  - **Open Archives:** 0.5 + 0.02 × their people × health insight a turn, and every ten turns their
    notes on what we are researching, worth 30% of it.

  A proposal crosses at the speed of light and they weigh it when it arrives: Mutual Aid needs
  their goodwill at 10, Shared Watch 20, Open Archives 0 (the Tessellate enters any agreement
  15 sooner; a civilization in trouble takes Mutual Aid 15 sooner; no one binds itself to us
  with Taint 60 or more). Their answer takes as long again to come back. A pact costs accord, the
  Threads' consent to bind us: 30 for the first, and every pact in force or proposed makes the
  next 1.6 times dearer; a refusal gives it back. Ending a pact is heard: −25 with them and −10
  with everyone else, each when the light reaches them; a civilization whose goodwill falls
  below −10 renounces every pact with us. The autoplayer proposes and accepts pacts while it
  keeps 30 accord in hand.
  Balance, 300 games: 138 survive, 50 victories, a Degenerate Age of 69 turns (was 136 / 52 / 71);
  900 games 440 / 150 / 69 (was 406 / 146 / 69); by fate decay 190 of 450, stable 145 of 239,
  curvature 105 of 211. Fewer games end in the Black Hole Age or fade in the Dark. 792 of 900
  games sign at least one pact: a game averages 1.2 Mutual Aid, 1.4 Open Archives and 0.9 Shared
  Watch. Also: a proposal is weighed once, even in deep time, where every light has arrived.
- **Phase 2, refuge.** A dying civilization (health under 0.2) that trusts us asks, once, to
  come to us: a partner in any pact, or, while Sanctuary stands, any that think well of us (20
  or more). If we take them in, they set out when our answer reaches them, minds as light and
  flesh by ship at a fiftieth of the speed of light; on the way nothing drains them, and if they
  go dark before our answer arrives it was too late. A third of their people come (8 of 24),
  with their archive (60 + 4 × their people in insight): where we have room, Kin also asleep in
  free Cold Sleep berths, Echoes in the archive until there is substrate; the rest crowd in at
  the capital, where without more room not all of them last. Their fate is saved, and every other
  civilization hears of it (+8). The Choir asks to join our Chorus instead, if we merge minds
  too (even without a pact, at goodwill 10): its minds join where a Confluence Node has room, the
  rest as memory (20 insight each), and its fate is absorbed. Sanctuary keeps its promise of
  trust: every civilization hears of it when the light arrives (+10, a repeal −10), and while it
  stands those who are not against us trust us more, half a point a turn up to 25. Their card in
  Signals says when they will arrive; the Manual's Other minds section now covers pacts and
  refuge. The autoplayer takes the dying in.
  Balance, 300 games: 147 survive, 57 victories, a Degenerate Age of 68 turns (was 138 / 50 /
  69); 900 games 426 / 162 / 70 (was 440 / 150 / 69); by fate decay 177 of 450, stable 156 of
  239, curvature 93 of 211. Of 2,906 neighbours 714 were saved and 326 absorbed, in 710 of the
  900 games. Also: the fates checks stop short of a boundary with room for a turn twice as long
  as the last (the autoplayer may slow down just before it).
- **Phase 3, expansion.** A thriving civilization (health over 0.5, 12 people or more) sends
  settlers, about one turn in seventeen, to the nearest free star of its own cluster (within 100
  ly) that suits its way of life: gardens to a living world, uploads and the Choir to a white
  dwarf, neutron star or black hole, the sleepers to a cold world by a new star, the Tessellate to
  a brown dwarf or a belt. Never to a star we live at, or another civilization's; if we settle it
  before their ships arrive (at 0.02 c), they look again. Up to three stars beyond their first,
  each easing the universe's drain on them (÷ 1 + 0.25 each) and lifting them a little (+0.05)
  when they arrive. We see a star is theirs when the light of their arrival reaches us: a dashed
  ring in their colour on the map, the system panel's Others section, their card's Stars row.
  The Hunger smells them as it smells us (their people and health warm their stars), and when a
  swarm feeds at one of their stars they ask us for warships, at most once in ten turns. We can
  promise: if our warships fight it there within ten turns they think better of us (+10), and if
  none come while the swarm still feeds, worse (−10). Every fight our warships win at their star
  is worth +5 with them, breaking the swarm +20, and everyone hears of it (+5). The autoplayer
  makes no promises. Also: Mutual Aid beams only what we can spare, keeping 30% of our reserve
  (it could drive our energy below zero).
  Balance, 300 games: 144 survive, 55 victories, a Degenerate Age of 68 turns (was 147 / 57 / 68);
  900 games 396 / 158 / 68 (was 426 / 162 / 70); by fate decay 169 of 450, stable 145 of 239,
  curvature 82 of 211. Without the Hunger smelling them, 410 / 167; without expansion (the rest
  as it is), 409 / 150: each part costs a little, and together the drop is within about 1.5
  times the noise between two runs of 900. Serein and the Choir hold 2.7 stars beyond their first
  by a game's end, the Tessellate 1.0, gardens none (no living world near them), the sleepers
  almost none (a new star must burn near them). 313 of 2,906 neighbours are alive at the end
  (244 before).
- **Phase 4, war, narrow and costly.** Seize is no longer one warship and no fight. Declaring
  war needs the Threads' consent (60 accord) and costs resolve (−5), calm (dissent +8) and every
  Thread's standing (−3); our pacts with them end, as broken pacts; they hear it when the light
  arrives (−40), and so does everyone else (−15). While we fight anyone, a civilization that
  hates us (below −20) joins against us and raids us half the time it can, and the one we fight
  strikes back the same way. Dissent rises half a point a turn of war. A siege is warships held at
  their first star turn after turn (each turn costs them 0.03 of their prospects, and their guns
  answer ours), while they arm (+15% strength a turn of war); after three turns we can try to
  take the star, a battle (our attack × 0.6 to 1.4 against their strength) we can lose, which
  sends the siege back to the start. Its heat draws the Hunger, to the siege and to our capital.
  No pacts, offers, asking, aid, refugees, trade, shared works or refuge with them while it
  lasts; Make peace stops it (heard, +10). Against our own people who left us (a fork), or a
  neighbour who has raided us twice within twenty turns, the Threads mind less (−1), others
  hardly blame us (−5, and −10 rather than −30 for the taking), and taking it carries no Taint:
  a fork comes back with every settlement it took. Signals: Declare war (asks first), a War row
  with the siege, Make peace, and Seize waiting for the siege; the Manual's Other minds section
  covers expansion and war.
  Balance: the autoplayer never goes to war, and its 900 games are the same as phase 3's, game
  for game. A test strategy that wages the wars with a cause (building Wardens, declaring at
  twice their strength, holding the siege, seizing; peace after 30 turns) fought 21 wars in 900
  games, 8 ending with a fork retaken: 397 / 158 / 68 against 396 / 158 / 68, and in those 21
  games 14 survived against 13 in peace. Worth it only in the narrow case, and not by much.
- **Phase 5, ways that meet.** Each way of life wants its own things.
  - The sleepers wake when a new star lights within 100 ly of their stars with a cold world by it,
    and set out for it at once (health over 0.25 is enough), telling us so: a race, for if we
    settle there first it is not theirs.
  - The Tessellate keeps agreements to the letter: it never renounces a pact, whatever it thinks
    of us; it pays its side of Mutual Aid even while failing; and it holds us to ours: each time
    its Mutual Aid falls due and we cannot spare 5 energy, a breach is logged, and at the second
    every agreement ends (−15).
  - The Choir, healthy and thinking well of us (over 20), asks at most every 25 turns for those of
    our Echoes who wish to join it. Letting two go raises the Echoes' standing (+3), and the
    Choir grows and hears of it (+12); asking them to stay costs the Echoes' standing (−3) and
    the Choir's goodwill (−5). The autoplayer lets them go.
  - A partner (any pact) living at a new star keeps its clock with us: half the price.
  - In the Black Hole Age a hole's spin is a commons: a civilization living at a hole draws
    0.04 × its people × health a turn from it (a partner half), which slows its own decline;
    the system panel's Spin row names who shares it.
  - Our own people who left us are retaken without Taint (phase 4).

  Balance, 300 games: 146 survive, 60 victories, a Degenerate Age of 67 turns (was 144 / 55 /
  68); 900 games 435 / 179 / 68 (was 396 / 158 / 68); by fate decay 179 of 450, stable 163 of
  239, curvature 93 of 211. With the autoplayer asking its Echoes to stay rather than letting
  them go: 439 / 163 / 71. Of 2,906 neighbours 684 were saved, 186 absorbed and 307 alive at
  the end; Serein and the Choir hold 2.7 stars beyond their first, the Tessellate 1.0, the
  sleepers 0.6 (none before).

  Part C as a whole, against the Long Flow's 900 games: 435 survive (400), 179 victories (142);
  the steps between phases moved by up to 30 either way, about the noise between two runs of
  900, but the rise from cooperation (pacts above all) holds. A player who keeps to themselves
  plays much as before; one who binds neighbours to them, takes in the dying and stands with
  them against the Hunger does better.
  Also: the evaporation, Long Flow and survey checks no longer depend on what one seed's game
  happens to hold, or on how fast the camera flies.

## Beacons that need feeding, and neighbours who deal sensibly (7 Oct)

- **Decoy beacons burn only while we feed them.** The player: "can you instead make the beacons
  temporary? I think that would be more realistic than having them last literally trillions and
  trillions of years." Chosen: a beacon burns while we keep feeding it, and lighting one turns the
  nearest swarm toward it.
  - Lighting one still costs 30 energy, from a ship at a star where none of our people live. The
    nearest awake swarm within reach (90 ly in the Dusk) turns toward it at once.
  - Keeping it burning costs 3 energy a turn at the Tide, scaled by the turn's lived share as all
    upkeep is.
  - It goes dark when we put it out (Put out, on its star's panel) or cannot feed it; energy never
    drops below zero, and the Record says which went dark.
  - The coming turn's projection and the HUD's energy tooltip count the upkeep.
  - A beacon from an older save is fed like any other, and can be put out.
  - Balance: the autoplayer never lights a beacon; 300 games identical to before, game for game.
- **Neighbours deal sensibly.** The player: "the other players CONSTANTLY wanted 40 matter for an
  unspecified knowledge amount." In 30 autoplayed games trade offers were 17 a game (about one
  every 13 turns), the same 40 matter each time, and shared works were asked for again after
  every refusal (67 of 91 refused).
  - Each way of life deals in what it lacks, at its own rate and rhythm:

    | Way | Asks for | Insight per unit | Offers every |
    |---|---|---|---|
    | Gardens | matter | 2 | 22 turns |
    | The Archive (uploads) | energy | 3 | 16 |
    | The Choir | energy | 2.5 | 18 |
    | The sleepers | energy | 2 | 40 |
    | The Tessellate | matter | 2.5 | 18, exactly |
    | A fork | as its Thread | | 24 |

    Matter-wanters ask for energy once matter is gone.
  - An offer says exactly what it asks and gives: their notes on what we are researching, worth a
    share of it (a fifth to three tenths), for its price at their rate, never more than half of
    what we hold, and none at all when there is nothing left to learn or the deal would be too
    small to bother with. The insight goes to that project while it is open.
  - After a refusal they wait twice as long before offering again (up to eight times); a yes
    brings them back to their rhythm. Shared works too.
  - Raiders our defences turned away wait 15 turns before trying again.
  - They offer the pact they need most: Mutual Aid while failing, a Shared Watch while the Hunger
    feeds near them, else Open Archives.
  - They remember why they feel as they do: the last 8 things they heard of us or saw us do, with
    what each did to their regard, shown on their card (hold the pointer over Toward us), with
    the standing reasons (our Taint's ceiling, Sanctuary). Everything that moves their regard is
    remembered, telling them of a new star included; a Thread that leaves us remembers that it
    left, and sleepers we woke against their will remember that too.
  - Offers from older saves keep their old terms.
  - In the same 30 games: trade offers 5.3 a game (127 of 158 taken by the autoplayer), at 1.9
    to 3 insight for each unit asked; shared works 1.7 (25 of 50 taken).
  - Balance, 300 games: 154 survive, 59 victories, a Degenerate Age of 69 turns (was 146 / 60 /
    67); 900 games 437 / 183 / 69 (was 435 / 179 / 68): as before, within the noise. By fate:
    decay 173 of 450, stable 162 of 239, curvature 102 of 211.
- **Checks:** `evap`, `star-clock` and `dealings` set up their own situation instead of riding
  a seeded game's course, which the dealings had moved (DEV-NOTES, Gotchas).

## One ring per world (7 Oct)

- The player, looking at Aster in the system view with two rings around it (the flat selection
  circle and the tilted ring that marks a settled world): "how about making the big flat circle
  teal instead of having 2 circles/rings?" Chosen: one ring per world.
  - Selected, a world someone lives on shows only the selection circle, in the colour of its own
    ring: ours (the age's colour for us, teal in the Dusk) or a neighbour's. Its tilted ring
    steps aside while it is selected and comes back when it is not.
  - A world no one lives on (and a belt, the Deep, or a world whose minds live in stations around
    it) keeps the pale selection circle.
  - Close up the circle still dims so it does not glare over the planet, but on a lived-on world
    only to an opacity of 0.35 (0.12 elsewhere; 0.8 from afar), so its colour still reads.
  - Display only; check `browser/ring-select`.


## Readable type, steady music, terraforming (7 Oct)

- **Larger type.** The player: "make some of the fonts a little bit larger, especially the ones
  that mention years … I really need to basically squint to see the numbers, especially properly
  the exponents", and on a 1440p screen "make it somewhat larger please".
  - Every font size up to 14 px is 1.5 px larger (the root 14 → 15.5 px), in the stylesheet and
    in the components' own sizes.
  - Exponents (10¹⁵·³ years) are drawn as the font's own digits, raised and a little smaller
    (`src/ui/sup.ts`). The game's fonts carry only ¹ ² ³, so ⁰ and ⁴–⁹ had come from a system
    fallback font, smaller and unlike the digits around them. Only the drawing changed: saves,
    the Record and tooltips keep the text as it was.
  - The layout keeps its shape at 1400×900 and 2560×1440: the bottom-left stack's height queries
    move to 950 and 790 px, the turn box widens to 320 px, the research grid's field column to
    124 px, the drawer leaves 318 px, and the chronometer's lines sit at the top.
  - Settings → Interface size (Large ×1.2, Huge ×1.4) goes further on big screens.
- **Selection rings hold still.** "please make it not pulsate": the selection circle around a
  world, and the galaxy map's ring around a selected star. Display only.
- **Music.** "the sound stops when I switch between tabs … then it starts the soundtrack from
  the very beginning", and, in Firefox, the synthesized score played before the recording: "it
  should be the same in all browsers".
  - A hidden tab no longer suspends the sound: the recording plays on, and is the same one at a
    later point when the tab comes back.
  - While a recording is due, the synth stays silent. It plays only if no recording will: one
    that fails, or one that has not started within 8 s.
  - Check `browser/music-hidden`.
- **Terraforming.** "please add some terraforming structures to increase habitability of
  planets while they're still in the late stelliferous era", with seeding "conditional on some
  minimum habitability, so you cannot just seed complete wastelands with microbes", and of little
  use "with worlds that are already habitable … Think terraforming Mars ideas IRL."
  - The research is Terraforming (Stewardship, 130, after Volatile Shepherding). It unlocks three
    structures, on rock and ice worlds:

    | Structure | Cost | Upkeep | What it does |
    |---|---|---|---|
    | Orbital Mirrors | 100 industry, 40 matter | 1 | twice the light for a cold world, half for a hot one; habitability up to +20 points |
    | Atmosphere Works | 120, 50 | 1 | greenhouse air (×1.15 warmth up to 288 K), carries a locked world's heat round, water to 10%; up to +25 |
    | Biosphere Seeding | 60, 20 | none | needs 30% habitability, 5% water and no life of its own; vitality +4% a turn, to 80% |

  - Each lift counts in full where the warmest ground ends up between 250 and 330 K, falling to
    nothing at 200 K and at 400 K. Terraforming stops at 55%: a world already that habitable gains
    nothing, and where even both would leave it frozen hard or too hot, neither can be built.
  - Room for Kin follows as on any world, 12 × habitability × vitality, so a bare rock made 45%
    habitable and seeded holds 4 Kin without domes, and Kin grow faster there.
  - It runs only by a red dwarf's steady light, in the Dusk. When the star flares or dies, or at
    the Last Light, the world is as it was and the seeded life freezes, 5% a turn; it freezes
    too if both the mirrors and the works are taken apart. A new star boils what it would have
    boiled anyway.
  - In four galaxies, of 383 dead and marginal worlds around red dwarfs (ice, bare rock, ice
    shells, super-Earths), 240 can be brought to life (at 80% vitality, room for 3 to 5 Kin), 92
    can't be helped (frozen hard or too hot), and the rest can be raised but not above 30%. Of 128
    living eyeball and terran worlds, 109 are already past 55%.
  - Grounded in McKay, Toon & Kasting 1991, Zubrin & McKay 1993 and Joshi, Haberle & Reynolds 1997.
    Bent: Mars has too little carbon dioxide to thicken its air (Jakosky & Edwards 2018), so the
    volatiles are brought in; and the work keeps the game's turns, far longer than it would take.
  - Saves: no new fields. Old saves have none of the structures and play on exactly as before
    (checked on the saves in `tools/saves/`), and generation is untouched.
  - Balance, 300 games: 147 survive, 59 victories, a Degenerate Age of 71 turns (was 154 / 59 /
    69); 900 games 434 / 183 / 70 (was 437 / 183 / 69): within the noise. By fate: decay
    173 / 450, stable 162 / 239, curvature 99 / 211. The autoplayer researches it last among the
    Dusk's projects and never builds it: its Kin live on living worlds. Researched early it costs
    the autoplayer victories (900: 424 / 166), from the delay to the projects that win.
  - Checks `unit/terraform` and `browser/terraform`.

## Every measure in the settle lists; settlements' yields; twilight seas (8 Oct)

- **Where to settle shows everything.** The player: show "not just livability or matter, but …
  all of them, but sorted by the highlighted most important property … And add those things also
  into the Nearest Worlds."
  - Under each world in a settler's Where to settle list: livable ground (habitability ×
    vitality, room without domes), power, matter and lasting, with the trip on its first line.
  - The list is sorted by the measure picked (Best for them is the settler's own), and that
    measure is outlined in every row, like its button. Nearest outlines the trip.
  - A settler's Nearby list follows the same sort: charted stars by their best world for the
    measure, the unsurveyed after them, the same measure outlined. A probe in the fleet keeps the
    unsurveyed first until a measure is picked.
  - Surveyed worlds (Systems, W) shows the same line under each world, or each star's best
    world for each measure, with its sort outlined (the distance for Nearest). Its Systems view
    also gives each star's room for Kin in all.
  - Icons: people for livable, energy for power, matter, a clock for lasting.
- **Our settlements shows each one's yields**, as in Civilization's city list. Energy and matter
  net of what it uses, industry, insight and accord, each turn, in columns under their icons. These
  are the same figures, and the same breakdown on hover, as the settlement's own panel. On a phone
  the columns take a line of their own.
- **Twilight seas.** The player found an "Ice world" with a sea along its terminator and a boiling
  day side.
  - The generator picks a world's kind from its orbit, by fixed distances that do not follow the
    star's light, and one branch for red dwarfs makes ice worlds at any orbit. Of 217 ice worlds
    around red dwarfs in six galaxies, 91 lie inside 0.06 AU, and 92 are not frozen at their warmest:
    46 boil on the day side and freeze on the night side, and 36 have an open sea on the day side.
  - The temperatures, water and look were already right, from the star's real light. Only the
    name was wrong.
  - Such a world (an ice world or ice-shelled ocean, day side past boiling, night side below
    freezing) is now named a Twilight sea. Its note says what astronomers call it, a hot eyeball,
    with water cold-trapped on the night side (Leconte et al. 2013).
  - Its water reads "ice on the night side, open water along the terminator, the day side boiled
    dry", where it said "boiled off the day side, ice on the night side".
  - Generation is unchanged, so every seed's galaxy stays as it was; the climate names the world.
- **Display only.** Saves are untouched, and 300 games play out identically, line for line.
- Checks `unit/twilight` and `browser/settle-measures`.

## Ice worlds by starlight (8 Oct)

- Asked whether new galaxies should place ice worlds by each star's light, the player chose: "Fix
  it for new games".
- **The pass.** A new galaxy's ice worlds and ice-shelled oceans that are not frozen even on their
  warmest ground (at or above 273 K) now start as bare rock, about 15 a galaxy. Inside a star's
  snow line ice never gathers, and a close world's water is lost in its red dwarf's long, bright
  youth (Luger & Barnes 2015).
- **What they become.** They take bare rock's figures: richness from 1.0 to 1.7 (from where their
  own lay), a trace of water, no habitability, life or buried ocean.
- **Exceptions.** A star already in its last flare is judged by its light before it, so its
  frozen worlds still thaw in the flare. The home system keeps its fixed layout.
- **Seeds and saves.** The pass runs after generation and takes no random draw. Every other world,
  every star and every name in a seed's galaxy stay as they were. Saves are untouched: games
  begun before keep their ice worlds (named twilight seas where they are).
- **Balance.** 300 games: 135 survive, 60 victories, a Degenerate Age of 70 turns (was 147 / 59 /
  71). 900 games: 426 / 184 / 68 (was 434 / 183 / 70), within the noise. 108 of 900 games play
  out as before. The outcomes that change go both ways: 116 endurance → defeat and 104 back, 50
  defeat → victory and 46 back. By fate: decay 168 / 450, stable 170 / 239, curvature 88 / 211.
- **Checks.** New: `unit/icy`. `unit/twilight` now builds its own twilight sea, and checks that new
  galaxies start without any and that old saves name theirs rightly.

## Water-rich worlds and steam worlds (8 Oct)

- **Request.** The player, on the ice-world fix: "I don't think it's realistic for all planets that
  are closer than the early snowline to be water-free. I think there should be steam worlds as well
  … as well as worlds that were boiling at that time but didn't lose all the water and then they
  froze … some planets can be up to 50% water." Chosen: the version with steam worlds. On the
  report: "Runaway limit should be 1.4x insolation not the ones quoted but yes put it live"; keep
  1.9× for locked worlds; a flare makes steam worlds as any light does; life under boiled ice:
  "Make that life die", and "If the world is dry on the dayside, a nightside under ice ocean
  should survive actually."
- **Water-rich worlds keep their water.** A new galaxy's icy worlds are sorted by the water they
  formed with.
  - Ice-shelled oceans, and ice worlds with half their surface or more under water (the wetter
    half), keep it, marked Water-rich. They may be up to half water by mass, like the ocean
    planets of Léger et al. 2004, more than their star's bright youth could boil away.
  - Only the warm water-poor ones dry to bare rock, as before.
  - Cold ice worlds stay as they were: they are the ones that boiled young, kept their water and
    froze.
- **Steam worlds.** A water-rich world past the runaway greenhouse has a sky of steam hundreds of
  bars deep. It holds the ground at 1,500 K or more by night as by day (Kasting 1988).
  - The limit is 1.4 times Earth's sunlight, the player's figure: Kasting 1988's runaway, where
    the oceans evaporate entirely, from the paper that gives the 1,500 K. Later models start the
    runaway sooner, at 1.06 (Kopparapu et al. 2013) to 1.1 (Leconte et al. 2013, Nature). As a
    mean from starlight it is 276.6 K.
  - For a tidally locked world it is 300 K, nearly twice Earth's sunlight, because clouds over the
    star-facing side shade it. Yang, Cowan & Abbot 2013 kept such worlds habitable to 1.6 times
    Earth's sunlight around a red dwarf and 1.9 around a K star, where their runs stopped.
  - It is live: with less light (the star's remnant cooled, or mirrors shading it) the steam rains
    out into seas.
  - Nothing lives on a steam world. Life on one dies with the turn, and the Record says so for a
    world we know ("Nothing lives on X now: its seas have boiled into a sky of steam."). A new
    galaxy's steam worlds start lifeless.
  - The world is named Steam world, with a note and a Water-rich chip. Survey finds of ice, of an
    ocean under ice or of dried seas do not fit it.
  - On the map it is a veil of steam: the shader never draws lava under an icy world's sky.
  - A flare can do it too. A water-rich world that its star's last flare takes past the limit is
    a steam world, not a Thawed ocean refuge, until the light falls back below the limit after
    the star collapses. Water-poor icy worlds still thaw into refuges, and so does a water-rich
    one the flare leaves between freezing and its limit (277 K, or 300 K if it is locked).
  - Mirrors can undo it. In six galaxies 14 of the 30 steam worlds are only a little past the
    limit, and Orbital Mirrors would shade them back below it and let them be terraformed (to 34
    to 41% habitability, the warmest ground at 344 to 356 K).
- **The flare before turn 1 counts.** The scorch rule already took 60% vitality over a whole flare
  from any world it heats past 340 K even on the night side, by the share each turn lives
  through, which kills most. But it counted only from turn 1.
  - Before, in six galaxies, 15 living worlds in flaring systems started with all their life,
    though their flares were 29 to 100% through.
  - Now a new galaxy starts with the flare so far behind it (`scorchedFromTheStart`, by the same
    rule in one share). Of the 15, 14 start dead: 11 with surface life as bare rock, and 3
    ice-shelled oceans. One keeps 13% of its life.
  - A world dry on its day side that keeps ice, and an ocean under it, on its night side is not
    scorched, and keeps its life, as the player said.
- **The buried-ocean chip** shows only while ice is left over the ocean, not on a flare's open sea
  or a steam world. A twilight sea keeps it.
- **Per galaxy** (six seeds): about 5 steam worlds, 3 with a sea on the day side and ice beyond, a
  rare twilight sea, 7.5 dried to bare rock; the rest stay frozen. Twilight seas are now mostly a
  water-poor world's state, as in Leconte et al. 2013 (A&A), and the water-poor warm ones dry out.
- **Saves and seeds.** No random draw: every seed keeps its stars and orbits. Saves are untouched:
  old games have no water-rich worlds, their climates are as they were, and the start passes run
  only in a new game. The steam rule acts in any game, but an old game has no steam world.
- **Balance.** 300 games: 143 survive, 60 victories, a Degenerate Age of 73 turns. 900 games: 429
  / 185 / 69, against 423 / 188 / 69 at the first limit (1.09 times Earth's sunlight, no boiled
  life rules), within the noise: 784 of 900 games play out exactly as before, and the outcomes
  that change go both ways (16 defeat → endurance, 10 back; 8 victory → defeat, 8 back). By fate:
  decay 171 / 450, stable 157 / 239, curvature 101 / 211. Against the dry pass that is live (426
  / 184 / 68) the whole batch is within the noise too.
- **Checks.**
  - `unit/icy` is rewritten: water-rich worlds kept and marked; steam worlds, and only they, past
    the limit, and lifeless; rain-out with less light; no icy finds on them; mirrors and flares
    against the limits; old saves.
  - New `unit/scorch`: the flare before turn 1 in six galaxies, world by world; a steam world's
    life dying at the turn, with its line in the Record; a twilight sea keeping its life in a flare.
  - `unit/twilight` audits naming without assuming none at the start.
  - `unit/clock` compares the insight from Study and Watch with a tolerance: the new course gave
    25.000000000000057.

## The audits of every world and star; outer worlds; dwarfs that cool; attacking swarms (8 Oct)

Two audits went through every kind of world and star, in six new galaxies, two autoplayed games
to their end, the saves in `tools/saves` and the player's turn-77 save. What was wrong is fixed
live, so games in progress get it; what changes a galaxy is for new games only, as the player
asked ("the wrong stuff please fix even though I have a game in progress … the more radical
changes … apply them to a new game").

- **Live: temperatures.**
  - Nothing sits at the horizon's 2.2 × 10^-30 K while the galaxy glows: about 1 K in the Dusk
    (its red dwarfs' light; today's starlight gives 3.2 K) and 10 mK from the embers after the
    Last Light, to η 25. A world with no star shows it, and Sunlight and Orbit read "none: no
    star".
  - A black hole's disk warms its worlds with what it gives collectors: 5 to 14 K in the Dusk
    (a disk of about 6 × 10^-5 L☉), 0.04 to 0.1 K at η 16.
  - Giants show a temperature, and keep their own heat (Jupiter's 100 K today, by Burrows et
    al.'s slope): 2 to 5 K in the Dusk.
  - Steam worlds stand on ground by their star's colour (Selsis et al. 2023): about 600 K by a red
    dwarf, 550 K by a TRAPPIST-1 and 1,250 K by a Sun-like star at the limit, warming slowly past
    it, not 1,500 K everywhere.
  - Only the starlight divides a locked world into day and night; its own heat and the glow warm
    both sides (a world warm from inside had a day side 40% warmer for no reason).
  - Dead stars, one law per kind, the same in every age, each from its own age (a hash of its
    mass for one the galaxy began with), so nothing jumps at the Last Light. White dwarfs by
    Mestel's law, then faster once crystallised (the player's choice): 48 to 89 K in the Dusk,
    13 K at η 15. Brown dwarfs by Burrows et al. (2001): 28 to 63 K in the Dusk, 420 K at 59
    billion years. Dark matter warms them from the Dusk on: embers 63 K, neutron stars 900 K (no
    longer 30,000 K in the Dusk), brown dwarfs 4 K. A dwarf a world falls into reads 50 to 110 K,
    not 300 K; a red dwarf's remnant is never hotter than its flare's peak. No white dwarf the
    galaxy began with is above 2,000 K: one is, physically, only for its first 64 billion years.
  - A neutron star's panel shows curvature warmth once known; the Heart's disk goes dark once
    matter is gone.
- **Live: what the panels say.**
  - Airless bare rock and rubble hold no liquid water: frost below 110 K (Vasavada et al. 1999),
    cold-trapped on a night side, boiling off where warm.
  - Names by where the water is: Eyeball sea and Eyeball world (Pierrehumbert 2011), Terminator
    world for a living world with a dry day side and a frozen night side (Lobo et al. 2023), a
    Scorched world only with its night side thawed, a Twilight sea for a locked icy world in a
    flare whose night side is still frozen; "Once …" only for a world that changed, from its past.
  - Room for Kin is the real rule (none where a flare scorches, five by a thawed sea).
  - Chips only while true: a buried ocean only with tides (and core heat after the Last Light),
    water-rich only with the water, vent life and warm-under-hydrogen only while alive, clathrates
    not on a steam world, resonance and locking not for a world alone; belts are never locked.
  - Sunlight "none: its star gives none", "(most)" or "(least)" where surface arrays are capped;
    Falls inward only where worlds fall in; masses and small lights to two figures (×0.05, not
    ×0.1); a feeding world's orbit; truer tips and finds (a primordial hole's mass by the age,
    fossils and flare glass).
  - Cold white dwarfs (below 780 K) are drawn as embers are, a little more copper.
  - Rust fades, a tenth a turn where no swarm is, and is gone below 1% (the player's call).
- **Live: rules.**
  - No Kin room on a world frozen hard (warmest ground below 195 K), unless Orbital Lamps warm it.
  - A system that falls into the Heart takes its worlds (they had stayed behind as phantoms, some
    feeding a star that was gone); older saves are cleared as they load.
  - A flare boils a dead world's seas as a living one's; a water-rich world keeps its own; life
    dies at once where even the night side is past 395 K. A world dead of its decline under a
    burning star is said to keep its open sea (Aster's message had it frozen at 336 K).
  - The sea-freezes event and the comet bring nothing back to a dead homeworld; vent life on a
    world with no star freezes as a rogue's does; Kin cannot settle ice giants.
  - Brown dwarfs give collectors all their own light: next to nothing in the Dusk, worth one to
    thirty embers at the Last Light, fading as they cool. Ordinary collectors gather nothing there;
    **Infrared Shrouds** (Ember Harvest, the Deep, three) do.
  - **Attack the swarm** (the player's ask): every warship at its star together, once a turn, at
    plain strength, by the odds it has when it comes for them, shown on the button; a win tears
    0.3 × the attack out of it and salvages twice that, a loss tears into the ships, a sleeper
    that survives wakes. Choose on map takes a swarm for its star.
- **New games only.**
  - Outer worlds: one red dwarf in three has one to three cold worlds at 0.3 to 8 AU, one brown
    dwarf in eight one (18 to 34 a galaxy: 47% ice worlds, 37% ice giants, 10% gas giants, 6%
    belts), each system from a draw of its own after generation: every other world as before.
  - A locked water-poor world with a frozen night side keeps its water there (35 in four
    galaxies: eyeball and twilight seas) instead of starting as bare rock.
  - The home ice moon is locked, as everything inside 0.08 AU is.
  - The physical flare (the player's choice, new games only): a 0.10 M☉ star peaks at 5,800 K and
    1% of the Sun, about 9 times its light (4 to 80 times by mass), not 174. Aster's night side
    reaches 323 K, not 681 K. Older games keep 8,200 K.
- **Balance.** 300 games: 143 survive, 56 victories, a Degenerate Age of 69 turns. 900 games:
  435 / 184 / 71, against 429 / 185 / 69 live, within the noise (no game plays out as before, as
  the galaxies differ). By fate: decay 166 / 450, stable 165 / 239, curvature 104 / 211. The
  audit's rule fixes on their own gave 455 / 194 / 69.
- **Checks.** New `unit/worlds`, `unit/deadworlds`, `unit/outer`, `unit/attack`, `browser/worlds`
  and `browser/attack`; `unit/cooling` rewritten for the laws; `unit/scorch`, `unit/icy`,
  `unit/evap` and `unit/dismantle` updated.

## Our clock on the Signals screen; the pace reaches other minds (8 Oct)

- **Talk at any rhythm we can keep** (the player's ask: "by adjusting your turn speed, it should
  be possible to talk to civilizations that you otherwise would not be able to"; their choice,
  "Any rhythm from mind to turn"). Our clock is now a span, from how fast our dominant minds think
  to how long a turn is, since a reply can always wait for the next turn. A mind can talk with us
  if its clock lies within a thousandfold of any point of the span (a millionfold for a
  civilization of processes and protocol, such as the Tessellate; 2.5 tenfolds for the Slow
  Ones). Before, only our dominant minds' clock counted. So slowing the pace reaches slower
  minds, and quickening it, past how fast our minds think, reaches faster ones. Slow turns still
  cost minds that cannot slow themselves (tempo strain, unchanged). Live: games in progress too.
- **Our clock on the Signals screen:** a card at the top, "Our clock 10^1.6 to 10^2.4 yr", saying
  what sets each end; each civilization's Clock row says in reach, too slow for us or too fast for
  us, and its tip the nearest pace we can choose that would reach them (each pace tried with its
  own coming turn, as flares and new stars set some), or how many tenfolds longer or shorter our
  turns would have to be, and which other Thread of ours would reach them were it the most of us
  (Coldminds for the slow, Kin or Echoes for the fast); the Slow Ones' card the same. The Manual
  explains it.
- **Balance.** 300 games: 148 survive, 72 victories, a Degenerate Age of 71 turns (143 / 56 / 69
  before). 900 games: 439 / 203 / 71 (435 / 184 / 71): survival within the noise; victories up
  19, as more neighbours are saved (775 of 2,894, against 688 of 2,899; The Long Thought 133
  against 118, The Aeon Seed 70 against 66). 426 of 900 games play out as before. By fate: decay
  167 / 450, stable 165 / 239, curvature 107 / 211. The autoplayer changes its pace only for
  energy, never to reach anyone: the gain is the wider span alone.
- **Checks.** New `unit/clocks` and `browser/clocks`. `browser/swarm-click` measures a winning
  pick as the picker does (its distance and drawn disc): it had listed what was near each point
  only up to 12 px, while a world wins over a swarm's haze within 13 px in a system, so a world
  orbiting 12.6 px from the cloud's centre, rightly picked, failed it one run in three.

## A settlement where a star was; curvature warmth; stars sorted by type (8 Oct)

- **Live: a settlement where a star has gone shows on the map** (the player's Uluvacaluth Deep).
  A black hole that evaporated while only others lived in its Deep (our own people who left us)
  was marked gone, as nothing of ours was there; taking them back settled that Deep, in a system
  still marked gone: no node or name on the galaxy map, nothing to click, ships refused ("Nothing
  is left there."), a "gone" chip. A settlement now keeps its system (`createColony`), and a game
  in progress is repaired as it loads (a starless system holding a settlement of ours; one that
  fell into the Heart stays gone). Its panel reads "No star left" (was "Empty"), "No star is left;
  what was around it drifts on" (was "Nothing remains"), and no longer gives the mass of a star
  that is gone.
- **Live: curvature radiation warms everything a little** (the player's catch: "everything is at
  horizon temperature. Even though curvature radiation would heat it above"). Under that fate,
  known by the Black Hole Age, the particles made inside a body are absorbed and warm it (Falcke,
  Wondrak & van Suijlekom 2025, JCAP 05, 023: 25 nK for a neutron star, 5.5 pK for a 1.3 M☉
  white dwarf). One law, T ∝ (Mc²/τ ÷ 4πR²σ)^¼ scaled to those two figures, with the game's own
  lifetimes: white dwarfs 0.3 to 3 pK, brown dwarfs about 3.5 fK, worlds 0.1 to 0.3 fK, where
  they read the horizon's 2 × 10^-30 K (only neutron stars glowed before, at 30 nK). Shown, never
  gathered: no rule reads a temperature this low, and collectors gather the same at every star.
  The game's white-dwarf radius (R ∝ M^-1/3) is too large for the heaviest: a 1.3 M☉ one reads
  3.1 pK.
- **Live: stars sorted by type** (the player's ask, "without cluttering the UI"): one more sort in
  the Surveyed worlds list, Type: the Heart and the black holes, neutron stars, white, black and
  brown dwarfs, the living stars, the starless, nearest first within each. Its Systems view now
  lists every surveyed star, those with no worlds too, "no worlds, only its Deep" (10 of the 12
  black holes in seed 1000, and the Heart); in Planets view each world names its star's kind
  while sorted by it.
- **Balance.** 900 games identical to the last run, line for line: the autoplayer never takes a
  star by force, and no rule reads the new warmth.
- **Checks.** New `unit/settled` (fails without the fix: the system stays gone, ships are refused,
  an old save is not repaired), `unit/curvature`, `browser/settled` and `browser/startype`;
  `browser/evap` reads "No star left".

## A magnifier mode, and the game for everyone at any size (9 Oct)

Live: PR m1omg/Steliterate#4, merge commit `d9bd6e5`.

For the player's friend, who has low vision and plays through a screen magnifier with the page made
bigger and translated by the browser (into Czech, the tool at hand: she and the player are Slovak):
"the menus are often inaccessible, especially the build menus".
No rule changes; saves are untouched (the mode is a setting, kept in the browser).

- **For everyone, unseen at usual sizes.**
  - *The panel scrolls whole when short.* Made bigger by the system or the browser (1080p at
    200% leaves the page about 960×460), a settlement's head alone (206 px) filled its panel
    (142 px): the Build list had no room at all. Below 150 px for its body the panel now scrolls
    as a whole, head and all, and keeps its head again above 190 (a11y.ts `useWholeScroll`); the
    event and survey-report windows do the same with their plates. At 1400×900 and on a phone
    (390×844) nothing changes.
  - *The rail stops above the forecasts and scrolls*: on a short screen they covered its last
    buttons, Save and Menu. The research and ship prompts and the guide keep within the screen.
  - *Every clickable row works from the keyboard*: Build rows, destinations, In-orbit rows, list
    rows, forecast cards, the Insight and Accord figures, Record entries (Tab, then Enter or
    Space). A mouse click leaves no focus on them, so Enter still ends the turn and never queues
    a second structure.
  - *A focus ring once Tab is used* (inside the edge, where the chamfers no longer cut it); none
    for the mouse.
  - *Windows take the focus on their title and give it back*, the HUD behind them out of Tab's
    reach (inert). An event takes it on its title, never a choice.
  - *Keys.* Enter no longer ends the turn under an event, its result or the survey report, nor
    while a button or row has the focus (Enter on a focused world row used to select it and end
    the turn). Escape cancels choosing a destination, or clears the selection, whatever has the
    focus (with a button focused it did nothing, though the banner says "Esc cancels"); under an
    event it does nothing; it closes the survey report.
  - *A page translated by the browser stays live.* Chrome's translation swaps each text node for
    `<font>` elements; Preact went on updating its own text nodes, out of the page, so under
    translation the turn count, η, every panel's title (each star chosen kept the first one's
    name) and every tooltip froze at their first value. Once a translation shows, each text node
    and its stand-in are kept paired: an update puts the text node back, for the translator to
    translate again (translateGuard.ts). Untranslated, nothing runs but one observer.
- **The magnifier mode** (Menu, or Settings on the main menu; or a link, `?lowvision`):
  - the HUD in one scrolling column beside the map, on the right or the left: the age and time,
    resources, prompts and the guide, End Turn with the pace and the to-do chips, the menu with
    its words, every forecast and the Record, the view buttons, and last the selection's panel
    at its full height, so nothing else moves when it changes; Hide the panel (M) folds it away;
  - the camera keeps what is selected in the middle of the free part of the screen (a sideways
    view offset, eased on elapsed time like the phone's);
  - two more sizes, 1.6× and 2× (capped only by the column's 360 px); turning the mode off brings
    a larger size back to 1.4×;
  - faint text 7.7:1 on the panels (was about 3.5:1), dim text 11.9:1, the edges of controls
    over 3:1, solid panels without grime, scanlines or glow, a plainer and wider sans in place
    of the condensed faces, no all-caps; what cannot be used now dashed, not faded; a chosen tab
    marked by a bar as well as colour; a heavier two-tone focus ring;
  - the focus, which a magnifier can follow, goes to what opens: a window's title, the panel of
    whatever is chosen, the Build list (from N, B or the idle-settlement chip), a prompt or the
    guide (their titles: a stray Enter presses nothing);
  - tooltips for the focus as well as the pointer, beside the column and level with what they
    explain, readable with the pointer on them, put away with Esc;
  - messages kept until closed (a button on each) or the turn ends;
  - N: what needs attention, one thing at a time (research, each idle settlement's Build tab, each
    settler, each idle ship, the signals); B: the chosen settlement's Build tab;
  - windows over the whole screen, scrolling in one piece where they have a plate;
  - the map: names at 15 px times the interface size, kept further apart and fewer (24 nearest,
    not 36), in stronger colours; stars, rings and fleets drawn 1.5×, the selection ring thicker,
    the pointer's reach 1.5×; no film grain, vignette or colour fringes; the Enhanced view when
    the mode is turned on; whatever is under the pointer named beside it in large type;
  - the Systems window gains "Seen from afar": every star on our map not yet surveyed, nearest
    first, to look at or send a ship to without finding it on the map; a probe's More in Systems…
    opens on it.
- **Manual.** A part on low vision and the keyboard; the keys line names N, B and M.
- **Balance.** No rule changes: 900 games identical to the last run, game for game (148 of 300
  survive, 72 victories, a Degenerate Age of 71 turns; 439 and 203 of 900; decay 167 / 450,
  stable 165 / 239, curvature 107 / 211).
- **Checks.** New browser checks `a11y` (at 960×460: the panel scrolls whole and every Build row
  can be reached; rows from the keyboard, no focus from a click; windows and events take focus
  and give it back; Enter and Escape; nothing changes at 1400×900 or on a phone), `translate`
  (turns played under a stand-in translator: it fails without the guard, on the turn count, η, the
  panel titles and the tooltips) and `lowvision` (the mode at 1280×720 and 2×, 25 checks).
- **Not in this batch.** Read-aloud, moving the camera from the keyboard, a translation of our own.

## A phone interface that leaves the map usable (10 Oct)

The player, on a phone: "No year turn info on mobile + selecting stars on map is frustrating AF
as the whole screen is covered by windows which need to be closed first." The phone width hid the
turn, its span and the forecasts; the selection's panel covered half the screen, the idle-ship
card popped up over the map, and a tap left tooltips standing. Held sideways, a phone got the PC
layout, which overlapped everything (the sideways layout is for touchscreens only: a short window
on a PC keeps the PC layout). Interface only: no rules, saves or seeds touched.

- **The turn on the top bar.** A line under the era's name: "Turn 63 · this turn 2.5 Tyr · next
  3.1 Tyr", with the number of forecasts. A tap opens the timeline across the ages, the forecasts
  (closable, as on a PC) and the latest of the Record under the top bar. The era's numeral line
  wraps instead of being cut.
- **The selection in a sheet.** Upright, the panel is a sheet over the bottom of the screen with a
  handle and three sizes (about a third of the room; about three quarters, as tall as the old panel;
  all of it). What is tapped on the map opens it small, so the map stays in view; anything chosen
  from a list or a button opens it at the size last set with its handle (kept between sessions).
  Touching the map (turning, panning, zooming) lowers it to small; tapping empty map closes it, as
  before. The map's centre slides into what the sheet leaves, as before, now for every size. Held
  sideways, the panel is a column on the right and the map's centre moves into the space to its
  left.
- **No card over the map.** The idle-ship card does not pop up on a phone: the "ships idle" chip
  opens the ship's panel, with the same orders. The to-do chips sit at the top left of the map,
  under the top bar, where the sheet does not reach (only the chips take touches), and step aside
  while a destination is being chosen.
- **Touch.** A tap no longer opens a hover tooltip (it stayed over the screen); a press held half a
  second shows it until the next touch, and presses nothing. A finger reaches 28 px on the galaxy
  map and 36 in a system (the mouse 16 and 26), a press may wander 12 px and still be a tap (the
  mouse 6), and a star's or world's name on the map counts as the star.
- **Choose on map, by touch.** The panel folds away; the first tap on a star shows the trip in the
  banner (distance, turns, cosmic time, energy) with a Send button; a second tap on it, or Send,
  sends. While a destination is chosen, the fleet's own star (and the fleets parked there) cannot
  be picked, so a finger's reach no longer takes the ship itself. The mouse keeps hover and click.
- **A compact HUD.** Resources in two rows (Resolve, Dissent and Free energy as a small name over
  the value); the rail with a name under each of its 8 buttons, all fitting at 360 px (Codex and
  Save are under Menu, which gains a Codex button everywhere); the pace as one button whose list
  explains each choice (Long Sleep in it too), beside Sleep; the view switch a small column at
  the map's right edge (a row held sideways), with the thermal key beside it; messages, the map
  banner, prompts and the guide hang from the top bar.
- **Fewer messages.** "The browser paused the graphics" (and "restored") only when the graphics
  stay away more than two seconds: a phone drops them at every switch to another app.
- **The guide** points at the turn line and the pace button on a phone, with words for them.
- **Manual.** A paragraph on phones under Controls.
- **Short panels: a Build row's description shows two lines** (its tooltip, or a long press, has
  all of it), where the panel is too short and scrolls whole. Measured in the game's real fonts,
  the friend's 960×460 screen had one row (Night-side Shelters, four lines of description) 145 px
  tall in a 142 px panel, so it could never be seen whole; `main` was the same. The checks had
  measured in fallback faces, where it was 130 px.
- **Unchanged:** the PC layout and the magnifier mode (its own column, also on a phone).
- **Checks.** New browser check `mobile` (upright at 390×844, 360×740 and 625×1000, and sideways at
  844×390, with a touchscreen; the magnifier mode on a phone; a PC screen). Browser checks can open
  touch pages (`ck.phone`), and with `STEL_FONTS` serve the game's fonts from a local copy, so text
  is measured in the real faces where the browser cannot reach Google (DEV-NOTES). The playtest
  clicks the rail's buttons shown (on a phone Codex and Save through Menu).
- **Balance.** No rule changes (nothing under `src/game` changed): 300 games identical to `main`,
  game for game (148 of 300 survive, 72 victories).

## What a Thread makes, in words (11 Oct)

- The Threads window's "Works: 1 ind · 0.8 ins · 0.3 acc" now reads "Each makes: 1 industry, 0.8
  insight, 0.3 accord", like the Upkeep row above it ("Works" could be taken for the Great Works).
  The words are in the narrow face and only the numbers in mono, and a line breaks only between
  items, so the row takes no more room than before (two lines in a PC card, one on a phone). Its
  tooltip says what each is for: industry builds, insight drives research, accord goes to the
  Charters and the Threads.

## Research: no "???" once the fate of matter is known (11 Oct)

- A few research projects exist only under one fate of matter. Until the fate is known they show
  as "???", with the hint that the Proton Question would tell. After it was answered, a project of
  another fate still showed as "???" with that same hint, as if more research would reveal it (the
  player, with the Proton Question done). Now, once the fate is known, the other fates' projects
  are left out of the grid: they will never exist in this universe. Interface only.
- New browser check `research-fate`.

## Swarms go for ships near them; ships share a settlement's losses (11 Oct)

The player: "swarm never really attacks my ship", with their ship at a star near a swarm. By the
rules a swarm struck only ships stopped at the very star it was eating, where we had no
settlement (70% of turns awake, 20% asleep), so a ship one star away was never touched; nor
were ships at a settlement it broke into. Chosen with them: both changes below.

- **Swarms hunt ships stopped nearby.** An awake swarm of size 2 or more notices the nearest of
  our ships stopped at a star within 25 ly of it, where we have no settlement and no swarm sits,
  and on 30% of turns (15% under the Blackout) sends part of itself after it (size 1 to 1.6,
  taken from the swarm). We are told, naming the ship; the ship's panel says it is coming and what
  it will do, the swarm's panel whom it is after, and the map shows it on its way (swarms cross
  space at a twentieth of light speed, so it can take a few turns). Where it finds the ship
  stopped it strikes, every turn the ship stays, by the same fight as any swarm (a Warden beats
  it off; a probe rarely survives two strikes). A ship under way is safe from it. Once the ship
  has moved on or is lost, the part goes back to its swarm and rejoins it, following it if it has
  moved on. Not before the first swarm's own moment, nor under the Communion Charter. The reach
  is 25 ly rather than the "about 20" offered: neighbouring stars are about 17 ly apart, and at 20
  a quarter of swarms had no star in reach (5 of 60 at 25).
- **Not on to our settlements.** As offered, a part whose ship was gone would have gone on to our
  nearest settlement, as the first swarm's part does. That cost 18 to 30 of 300 harness games
  (118 of 300 survived; 130 with the autoplayer bringing its idle probes home, where none is
  hunted): a part of size 1 to 1.6 at an undefended outlying settlement strips a structure every
  turn. Going back to its swarm keeps the threat to the ship.
- **Ships share a settlement's losses.** When a swarm breaks through a settlement's defences, the
  ships there are hurt too, 0.2 to 0.6 of the swarm's size each (before, they came through a lost
  fight untouched, while a won fight scratched them). A fleet that loses ships, there or anywhere
  a swarm fights it, says so.
- **Messages.** A swarm going for one of our ships (coming for it, striking it, losing it) shows
  as a message at End turn, with Look to go to the ship, not only as a line in the Record.
- **Saves.** Three optional fields (a part’s ship and its swarm, a log line’s fleet): saves load as
  before.
- **Checks.** New unit check `hunt` and browser check `hunt`. The browser check `cooling` now
  plays its game to η 17 rather than 16: with these rules seed 1000's game stopped at η 16.4, where
  the first cold dwarf it found, a white dwarf born late from a red dwarf (0.09 M☉), honestly read
  1.4 K, not the millikelvins the check expects (`main` reached η 17.3 and the same 578 mK star).
- **Balance.** 154 of 300 survive (148 before), 69 victories, Degenerate Age 72 turns; 900 games
  443 / 191 / 70 (439 / 203 / 71 before), within the noise. By fate: decay 180 / 450, stable
  166 / 239, curvature 97 / 211. In 30 games a part goes after one of our ships 1.07 times a game,
  every time an idle survey probe (the autoplayer leaves its probes where they stop once nothing is
  left to chart); ships lost to swarms 0.57 a game (0.20 before); structures stripped from
  settlements 1.80 a game (1.67), settlements lost to the Hunger 0.17 (0.17). Sharing a
  settlement's losses alone: 146 of 300.

## Halo Siphons can be shut; the halo empties sooner while they run; the Unlit's messages wait (11 Oct)

The player: "how do i actually stop draining the halo?" They couldn't. Halo Siphons is a research,
and research is never undone, so the Unlit's request ("Requires not using Halo Siphons") was refused
for good once it was researched. Their request also lapsed 8 turns after it came, like any message,
and the research's "the halo empties sooner" was not true: the halo's end never moved. Chosen:
shut for good, messages that wait, and "make it true", with "only count the emptying from point of
continuing, so, for existing saves NOT retrospective … so i won't load into an empty halo". Then:
"where do i actually shut the siphons? … i just can't agree due to the siphons", so the button is
under their request.

- **Shut the Halo Siphons** (`shutHaloSiphons`, `civ.flags.siphons_shut`, the turn), under the
  Unlit's request while the siphons run and on their card (Signals, Other minds), with a yes
  first ("Shut them for good" / "Not now"). For good: they cannot be started again. From the next
  turn ember light no longer doubles; their request can be answered with Help (the refusal names
  the button); and the siphons no longer move the Unlit to fling worlds loose (being refused still
  does, `dark.flags.hostile`). The quest's own texts and choices are unchanged.
- **The halo empties sooner while the siphons run** (`physics.ts`: `haloDrawn`, `drainHalo`).
  The game lets the whole halo fall twice as fast while they run: its clock runs ahead of ours by
  the years they have drawn (`civ.flags.halo_drawn`, each turn's length while they run, until the
  halo is spent), and every ember, brown dwarf, neutron star and the galaxy's glow reads it
  (`drawn`, a trailing parameter of `emberShare`, `backgroundK`, `ownTemperature`,
  `primaryTemperature`, `primaryLuminosity`). Running from early on, the embers go out by about
  η 24.7 instead of 25 (doubling the fall halves the time: log₁₀ 2 ≈ 0.3), about a turn sooner at
  the standard length. Shut, they draw no more; what was drawn stays drawn. **Not retrospective:**
  the counter starts at none in every save, whatever it had researched, so each save loads into
  the halo it had. (Each Degenerate turn is longer than all the years before it, so a save before
  η 25 that keeps them running catches up within a turn or two.) Where the game bends physics, in
  the Codex: a few dozen embers among hundreds of billions of white dwarfs could never empty a
  galaxy's halo.
- **The siphons double what an ember burns, not a world falling into it.** `SourceInfo.dark` is
  the dark-matter part of an ember's light; a rekindled dwarf's light from an infalling world (and
  a collision star at a halo dwarf's place) is no longer doubled. Ember restraint (×0.75) is as it
  was.
- **The moved date shows:** the embers forecast, the Chronometer's "Embers fade" ("Our Halo
  Siphons are bringing it sooner."), and The Embers Dim (when it can come, and its hint). With no
  siphons, all as before.
- **The Unlit's messages wait for an answer** (`waitsForAnswer` in `signals.ts`): they never
  lapse, and the 160-message cap keeps an open one. One that lapsed in an older save opens again
  as it loads (`migrate`). Other messages keep their 8 turns. An unanswered one keeps its "signal
  to answer" chip.
- **Texts:** the Codex (Degenerate Age: Halo Siphons, and the bend), the Manual (the Unlit), the
  research's description ("They can be shut for good later, but not started again.").
- **The player's save** (turn 134, η 32): it loads with nothing drawn and the same light (its
  halo has been spent since η 25, as in every game; the siphons give it nothing there: +215.3
  energy a turn with or without them); its request, open since turn 133, is still open after turn
  141; shut, then Help takes 200 matter and 100 energy, and the quest goes on.
- **Checks.** New unit check `siphons` and browser check `siphons` (the button under the request
  and on the card, Not now, the keyboard, Help after; the magnifier mode).
- **Balance.** The autoplayer researches Halo Siphons in 151 of 300 games, 109 of them before η 25
  (its fallback, the cheapest open project, ignores `noAuto`), and never shuts them, so the drain
  and the undoubled rekindled light reach the harness. Against the swarm batch: 151 of 300 survive
  (154 before), 69 victories (69), Degenerate Age 71 turns (72); 900 games 442 / 195 / 70 (443 /
  191 / 70), within the noise: 802 of 900 games play out as before, and the changes go both ways.
  By fate: decay 178 / 450, stable 167 / 239, curvature 97 / 211. Alone, against `main` before the
  swarms: 146 / 67 / 71 in 300 (148 / 72 / 71), 900 games 441 / 202 (439 / 203), 807 of 900 as
  before.

## The Last Star shines when it lights, and can be kept time with, free (12 Oct)

The player: "when will i see the new star?" In their game (turn 149, a save uploaded to the session
that wrote the plan) they shut the Halo Siphons on turn 134 and pressed Help on 135; on turn 139 the
Last Star lit and burned out inside that same turn, and the Unlit's message about it came on turn
140. They never saw it shine, and no turn drew on its light. It lit in step 6 of the turn (as the
turn began) and lived until the universe was three times as old: a Degenerate turn at the Tide is
1.82 times the universe's age, ten times that for each slower pace, so at pace −1 or slower it died
in the turn it lit, and at the Tide the next turn got about 3% of its light. Only a quest finished
before about η 24.5 got turns of it, from its floor of 10^25 years. Reproduced with `main`'s code:
lit at η 26 at pace −1, out the same turn (the save is now in `tools/saves/`). The plan, written by
the other session, is `docs/plans/last-star.md`. Asked, the player chose "Like other new stars",
"Free", "Relight it on load", and, for where the clock is offered: "there should be an event about
it, also keeping time with this particular one should be free for the player regardless of his
timescale".

- **It lights as the turn ends**, as every new star does (`gatherTheLastStar` in `minds.ts`, called
  in step 7 after the universe moves on), and burns until the universe is three times as old as
  then, never before 10^25 years and never less than the turn after it at the Tide
  (`lastStarDies`). So it shines through the whole next turn at the Tide (×10 light where anyone
  lives by it), and at a slower pace through part of it. The Unlit's message, its gift and
  everything the quest says are word for word as before; the check compares the message with the
  one `main` wrote.
- **Its own event, Light in the Halo:** how long it burns and what keeping time with it gives, with
  Keep time with it (six turns of its light, each lived in full as one Tide turn) or Watch it burn
  (insight +25, resolve +2, as for every new star).
- **Free, whatever our pace:** the Last Star is the Unlit's gift to everyone who can see it, so its
  clock costs nothing at any pace, following on from another clock too (no floor), and no partner
  halves it. It is a new star for the clocks (`isNewStar`), and may be kept time with in the Black
  Hole Age's calendar too, where it can light in the stable and curvature fates (the calendar turns
  at 10^40 years without the age); collision and helium stars are unchanged.
- **Where protons decay** the Great Decay dissolves it with the rest of matter, and a clock kept with
  it ends there (`starGoneEarly` in `endOfMatter`). Lit in the very turn the Great Decay comes, its
  event says what took it.
- **In the Dark Era** (one harness game in 300 finishes the quest there, at η 2,370) the calendar no
  longer counts years: it lights and goes out within the turn, as it always did there, and the
  Record says so. (Lit as the turn ends with infinite years, its light would have read NaN.)
- **Old saves:** a Last Star the old rule lit too late to shine (after about η 24.5), out within the
  turn after it lit (or burning but going out within the coming turn), lights again as the save
  loads, while matter lasts, as this turn begins, and its event waits. Marked once
  (`civ.flags.last_star_lit`), so it never lights twice. The player's own game is past the Great
  Decay (η 40.6): there it cannot shine, so it will show in a future game.
- **On the map** its name keeps its ✦ while it burns, as a collision star's does; its panel says
  "Burns until", and the forecasts say when it burns out.
- **Texts:** the Codex (Degenerate Age: dark stars, Spolyar, Freese & Gondolo 2008, and the bend: a
  dark star in the far future, and how long it burns, are the game's choice), a source, and a line
  in the Manual's paragraph on new stars.
- **Not changed:** the neighbours' rules for new stars (sleepers waking for one, claims), which stay
  as they were for other civilizations.
- **Checks.** New unit check `last-star` (paces 0, −1, −2; free at every pace where a collision star
  would cost 240; six turns kept, each in full; Watch; the Great Decay; the Black Hole Age's
  calendar; the Dark Era, which fails without its guard; an old save made with `main` relit once and
  played on; four cases not relit) and browser check `last-star` (End turn lights it, its event,
  Keep time from the keyboard at no cost, the Pace chip through six real turns, its panel, the
  magnifier mode). A sixth save in `tools/saves/`: `98139af-seed1000-turn121-last-star-out`.
- **Balance.** 300 games: 150 survive, 67 victories, a Degenerate Age of 72 turns (151 / 69 / 71 on
  `main`). 900 games: 445 / 199 / 70 (442 / 195 / 70), within the noise; 721 of 900 play out as on
  `main`, and all 179 that changed light the Last Star, the outcomes moving both ways. By fate:
  decay 177 / 450, stable 166 / 239, curvature 102 / 211. In the first 300: 75 games light it, from
  η 15.0 to 2,370 (median 23.1); 40 before η 24.5, where the old floor already held it for turns;
  19 in the Black Hole Age's calendar and 1 in the Dark Era; the autoplayer keeps time with it in 32.

## A second track for the Dark (12 Oct)

The player, with Krea topped up (1,504 credits) and connected to this session: "do the music and
the event plates too", then "go to town".

- **The Dark Era has two recordings** taking turns, as every other age does: "Recorded II" (Settings
  → Playlist), a steady low drone on E, from the prompt that waited in DEV-NOTES (ElevenLabs Music
  v2.5 via Krea, levelled to the first Dark track, −19.3 LUFS). The first is now "Recorded I".
- **A recorded Canon was tried and not shipped.** It came out a D–G vamp over an E♭ drone a semitone
  against it, without Pachelbel's ground bass or voices in canon (measured: DEV-NOTES, Music
  tooling). The arranged Canon stays the overture.
- **Event plates: not yet.** Krea's API had no units left for images after the two tracks (0 of
  the 111 one plate needs), as on 29 Sep. Fifteen plates are planned, prompts written, in
  `docs/plans/plates.md`.
- No rules changed.

## The second Dark track out again; a measure for generated music (12 Oct)

The player: "Recorded Canon isnt canon but a monotonous drone" and "The dark era track is monotonous
AF too...". Right on both: the new Dark track was a steady drone, as my own measurement had said,
and it went live without them hearing it first.

- **The Dark Era plays its first recording alone again,** as before PR m1omg/Steliterate#18 (the
  build is the one that was live before it, byte for byte). Asked, the player chose to remake both
  Dark tracks with movement: chords, a melody, sections. One comes first when Krea has units again,
  then the event plates, then the other.
- **How much a track moves:** `tools/music/movement.py` measures the share of a track's pitch
  energy on one note, how much its harmony moves, its notes a minute and the spread of its level.
  The tracks the player likes sit at 20–25% on one note, with harmony that moves; both Dark tracks,
  Degenerate II and Black Hole II are drones, at 56–78% (the player: leave those two, each takes
  turns with one that moves). From now on a generated track is measured, and heard by the player,
  before it goes in.
- **The Canon:** the arranged one stays as it is. Krea's music models take words only, so they
  cannot follow Pachelbel; no more recorded Canons.
- No rules changed.

## The Embers Dim only while the halo thins (12 Oct)

The player, reloading their turn-137 save, with the Record's "137 The Embers Dim: Understood.": "what
happened here?" The Embers Dim ("The dark-matter halo is running thin … Whatever we are going to
live on next, we need to find it now", resolve −2) is a chance event, and could come any time from
η 22.3 to 39. It came to them at η 35.9, eleven tenfolds after the halo was spent (η 25), and its
hint said ember yields "keep falling until η 25".

- **Now it comes only while the halo thins:** from η 22.3 until the embers go out at η 25, both by
  the halo's own clock (Halo Siphons run it ahead, so the news comes sooner where they drew). A
  chance event, it may not come at all.
- **Their save** keeps the event it already had. In it, Help was answered on turn 135, so the
  gathering is under way, and the Last Star lights as turn 139 ends; turn 140 brings Light in the
  Halo and the Unlit's message (checked by playing the save on).
- **Check:** new unit check `embers-dim` (fails four times on the old rule).
- **Balance.** 300 games: 157 survive, 69 victories, a Degenerate Age of 72 turns (150 / 67 / 72 on
  the live rules). 900 games: 449 / 202 / 70 (445 / 199 / 70), within the noise: 534 of 900 play
  out as before, and the others move because the pool of chance events changed, outcomes going both
  ways (35 defeat → endurance, 31 back). By fate: decay 181 / 450, stable 169 / 239, curvature
  99 / 211.

## Export all saves (12 Oct)

The player: "Also, please let me export all the saves from the browser, not just one."

- **Export all saves** (Save and load, under Files; also from the title screen's Save and load): one
  file, `steliterate-all-saves-<day>.json`, holding every save slot, the quick save and the
  autosave, each the same JSON a single save file holds.
- **Import save file…** reads such a file too: each save comes in as a slot of its own, keeping its
  name and the time it was saved; the quick save and the autosave arrive as slots named for them
  ("Quick save: The People, turn 151"), so this browser's own quick save and autosave are never
  overwritten. A save already here (the same name, turn and time) is skipped, so importing a file
  twice adds nothing. The message says how many came in, were already here, or could not be read or
  did not fit in the browser's storage. A single save file loads, as before.
- **Manual and README** say so.
- **Check:** new browser check `save-all` (two slots, a quick save and the autosave; the file and
  what it holds; a browser emptied of saves; the import, then a second one; an imported slot loads).
- No rules changed; saves unchanged.

## Rogue worlds leave their star behind; black holes by lifetime; the late sky as it is (12 Oct)

The player, in the Black Hole Age: "There should be an option to see black holes by their lifetime.
It may come in handy during the late black hole era, for instance. Also, please check if Stellar
lifters work on Rogue Planets too, because they should not. … does matter harvesting take away from
the mass of the planets or other objects? and stars in enhanced mode in bh era isnt accurate,
describing brown dwarfs at 13". Then, at turn 204 (η 90.9), with the Aeon Seed at 2,122 of 1,700:
"resume? i invested more energy than needed already", and "also positronium forming did NOTHING …
no event etc".

- **A world flung loose from its star has left behind everything built around that star.**
  Stellar Lifters did work there: a settlement on a rogue world could build one at the star it had
  left and draw its matter, and at a black hole draw its spin and Hawking light and store energy in
  a Horizon Vault, while its Hearth fed on the hole. Now a rogue world can build none of the Deep's
  structures (Stellar Lifter, Hydrogen Siphon, Dyson Swarm, Ember Collectors, Infrared Shrouds, Disk
  Skimmer, Pulsar Brake, Decay Harvester, Curvature Collector, Accretion Engine, Penrose Harvester,
  Hawking Collector, Horizon Vault: "Out of reach: this world has drifted loose from its star"), nor
  any light collector (Orbital Collectors too, as Solar Arrays before; their light was already
  nothing there). What it built there before gives it nothing: its line says it is out of reach,
  and so does its chip in the settlement's panel. Its Hearth no longer feeds on a hole it has left.
  A lifter left behind drains no free energy, and does not stop a settlement still at the star from
  building its own. The settle lists' Power and Matter count none of it for a rogue world, and the
  autoplayer takes apart what it left behind when short of matter.
- **Black holes by their lifetime.** In the Black Hole Age the Systems window has a ● Black holes
  tab: every black hole on our map, the longest-lasting first, with its years left and its turns
  left at this pace ("goes this turn" for one evaporating in the turn), its mass, its spin, what a
  Hawking Collector gathers there and who lives there. Choosing a ship's destination from the
  Systems window opens on it in that age. A hole's panel has an Evaporates row, in years and in
  turns at this pace.
- **Lasting at a black hole** (the Coldminds' measure, and so a Vault Ship's Best for them) read "∞"
  at every hole. A place at a hole now lasts until the hole evaporates (what is settled there drifts
  on after it, with nothing there to draw on), so the longest-lived hole comes first. A world of a
  brown dwarf read its gravitational-wave date, which never comes there (only a dead star of
  ordinary matter takes its worlds in): it never falls in.
- **Brown dwarfs.** At 13 K one read "still glowing with the heat of its youth": its light to
  collectors, counted in the age's tiny units, decided the words. Now they follow what warms it:
  "long cold by any star's measure, still giving off the last of the heat it formed with" while
  that is most of its warmth (some tens of kelvin early in the Degenerate Age, a few by η 17), then
  "nearly cold, faintly warmed by dark matter", then "gone cold". Its mass reads in figures (0.07
  M☉; it read "0"), and masses from ten thousand Suns in powers of ten (3×10⁸ M☉, not 3.0e+8).
- **The pictures after the Dusk.** Brown dwarfs kept their warm red, and neutron stars their
  blue-white blaze and beams, in every age, in the natural view and the enhanced alike, though by
  the Black Hole Age both are far colder than anything a picture can show. Now a brown dwarf greys
  as it cools (at a few kelvin, as dark as a black dwarf), on the map and inside its system, and a
  neutron star dims with its spin, as its collectors' light always did: beams in the Dusk, half at
  η 21, none from η 27. The Dusk looks as before; the thermal view always showed their temperature.
- **A finished Great Work cannot be resumed.** A Work stops taking insight once its progress
  reaches its cost, but its card still offered Resume, its bar running past its end, and resuming
  poured a turn's insight (and the labs' energy) into it again. The autoplayer did that every turn
  after finishing one, and never began another. Now a finished Work says Complete ("Complete: waits
  for the Heart" for the Aeon Seed, which is written when the Heart evaporates, if its condition
  still holds then), and cannot be resumed.
- **Positronium.** The chronometer marks "Positronium forms" at η 85, and nothing came of it. Now,
  where protons decayed or space unmade matter, the turn that passes it brings The Widest Atoms,
  once, as news (Study them: Insight +40; Let them be: Resolve +1). A game already past η 85 in the
  Black Hole Age hears it at its next turn. Stable matter leaves no positrons, and none forms.
- **Asked:** harvesting never changes a mass. Mines and skimmers lower a world's richness and
  hydrogen; a Stellar Lifter drains the galaxy's free energy, not its star; the Heart grows only
  from what falls into it.
- **Checks:** new unit checks `rogue-reach`, `great-works` and `late-sky`, and browser check
  `holes`; `cold-energy` and `evap` take a world still bound to its star (close passes had flung
  theirs loose, which they now meet as rogue worlds).
- **Balance.** 300 games: 154 survive, 72 victories, a Degenerate Age of 72 turns (157 / 69 / 72
  before). 900 games: 456 / 203 / 71 (449 / 202 / 70), within the noise: 406 of 900 play out as
  before, and the outcomes that moved went both ways (43 defeat → endurance, 38 back; 8 defeat →
  victory, 6 back). By fate: decay 189 / 450, stable 168 / 239, curvature 99 / 211. Aeon Seed
  victories 67 → 71.

## A third track for the Dusk (12 Oct)

The player, that evening: "i bought krea credits, you got access?" The connector answered, and the
API's balance had them. Asked what to make first, they chose the Dark track that moves, from the
prompt that waited in DEV-NOTES. It came out in A minor at about 64 BPM, its chords coming round
about every 30 s, with a melody (21% of its pitch energy on one note, its harmony moving 0.18, 104
notes a minute; the Dark's drone 78%, 0.001 and 4). Sent to them before anything went in: "that
track sounds good but tbh belongs in Dusk, add it as a Dusk track once you are done - for Dark a
darker remix of it may be good".

- **The Long Dusk has three recordings** taking turns: "Recorded III" (Settings → Playlist), after
  the other two (ElevenLabs Music v2.5 via Krea, `force_instrumental`, 180 s asked). Made to loop
  with a 6 s crossfade, so it also loops cleanly when it is the only one picked; 160 s long;
  −13.8 LUFS, held back by the −1.5 dBFS peak limit as Recorded II is (−13.3; Recorded I −12.7).
  A file never served before, `music/dusk3.mp3`.
- **`tools/music/loop-track.py`** takes an optional fifth field, how far in from each end it may
  trim (12 s by default, as before): this track ends in 15 s of reverb dying away, beyond the old
  reach.
- **A darker remix for the Dark:** `tools/music/darken.py` plays a track slower and lower together,
  as a tape run slow (4 semitones: about 51 BPM in F minor), takes its brightness off (a low-pass
  at 3 kHz) and lays a long dark reverb under it (6 s). Krea's music models take words only, so a
  remix of the same music is made here. Sent to the player to hear; it goes in only once they like
  it.
- No rules changed.

## A darker remix of it for the Dark (12 Oct)

The player heard the remix (the entry above): "add em yes pls".

- **The Dark Era has two recordings** taking turns, as every other age does: "Recorded II"
  (Settings → Playlist), the darker remix of the Dusk's Recorded III, made with
  `tools/music/darken.py` (4 semitones lower and slower, about 51 BPM in F minor; a low-pass at
  3 kHz; a 6 s reverb at 0.35). Looped with an 8 s crossfade, 201 s, and levelled to the first
  Dark track (−19.3 LUFS). It moves: 25% of its pitch energy on one note, its harmony moving 0.15
  (the first Dark track 78% and 0.001). The first is now "Recorded I". A file never served before,
  `music/dark3.mp3`.
- No rules changed.

## A burst reaches only what is still there (12 Oct)

The player, of the neutron stars' burst at the Last Warmth (curvature radiation, η 68) and the offer
to catch it from other systems: "yes please but regarding destruction of planet around it or
capturing BH evaporation flashes, consider rogue planets are no longer bound so should not get
destroyed OR any benefit from a BH/stellar remnant evaporation flash, so only Deep settlements
would benefit or be destroyed (or bound planets but by that point i don't know how likely THAT
is)". Asked how far the flash reaches: "By distance".

- **A neutron star's burst** destroys only what is in its Deep or on a world it still holds. A
  settlement on a world flung loose from it long before is far away by then, and stays; the
  crossing report says so. (Every settlement in its system was lost, rogue worlds too. By η 68
  most worlds are rogue: in the turn-121 test save 7 of our 9 settlements already were.)
- **Burst Catchers in other systems** bank a share of the flash: 250 each within 10 ly of the
  nearest burst, then less with the square of the distance (63 at 20 ly, 10 at 50), once each
  however many burst in reach; nothing on a rogue world, and nothing in a system cast out of the
  galaxy. It comes after the crossing's cost to saved energy (×0.6), and the report says how much.
- **A black hole's final burst** pays Burst Catchers in its Deep and on the worlds it held until
  then, 250 each as before, and no longer on worlds flung loose before. The Record says how much.
- **Texts:** "‹System› will burst" says our settlements there are safe when they are all on worlds
  flung loose, and is no longer a danger then; the Last Warmth's forecast, the Burst Catcher, the
  Manual and the Codex say who is lost and who catches the flash. The Codex states the bend: how
  much a catcher banks, and that the flash spares the systems around it, are the game's choice.
- **Check:** `unit/burst-reach`.
- **Balance.** 300 games: 154 survive, 72 victories, a Degenerate Age of 72 turns, all 300 as
  before. 900 games: 456 / 203 / 71, and 896 of 900 as before; the 4 that moved are curvature
  games with the same outcomes, three of them ending with more people (settlements on rogue worlds
  spared: 92 → 106, 174 → 195, 180 → 188) and one with fewer (78 → 74). By fate: decay 189 / 450,
  stable 168 / 239, curvature 99 / 211.

## Lighter on phones and tablets (13 Oct)

The player: "The game definitely needs performance optimization. Preferably something at no visual
cost. I know it's possible, because it worked better before." Asked what feels slower: "Everything
to the point that on my phone, when I had some things running in the background, even the audio
stuttered and had crackles. This does not happen on computers", on "Phone and Tablet".

- **What was measured** (an emulated phone, 390×844 at 3×, its CPU slowed 4×, seven builds from
  29 Sep to now, the same seed): nothing in the code grew heavier. Each frame's own work on the
  galaxy map stayed at 0.6 to 0.9 ms of script (0.2 ms of it the engine's frame), with 20 draw calls
  and about 97,000 points, and as little at turn 200 as at turn 40; an End Turn costs 40 to 50 ms
  of the main thread in every build. Only the system view's style work grew, 0.17 to about 0.4 ms
  a frame, with the phone interface (10 Oct). What weighs on a phone is what the game always asked
  of it.
- **Nothing runs unseen or unheard** (no change to what is seen or heard):
  - Under a recording, the synthesized score's drone (six sawtooth oscillators through filters
    swept by a low-frequency oscillator), its tape wobble and its hiss kept running at zero volume,
    every sample, since 7 Oct. Now they run only while the synth can be heard: started when it wakes,
    stopped once a recording has faded it out. On a busy phone that unheard work was the likeliest
    cause of the crackles.
  - The canvas is no longer multisampled. Every frame is drawn into the post chain's own buffers,
    and only its last full-screen pass reaches the canvas, where multisampling changed no pixel (the
    same frozen frame drawn to the multisampled canvas and to a plain buffer: 0 pixels differ, on
    the map and in a system) but cost memory and a resolve each frame.
  - On the galaxy map the labels are laid out again only when the camera, the state, the page or
    the interface's size changes; idle, they are left as they stand, exactly as a fresh layout would
    place them (their own work each frame 0.22 → 0.10 ms).
- **Phones and tablets, as the player chose** (each with a small cost, said when asked):
  - "No panel blur on touch": on a touchscreen the panels no longer blur the map behind them. They
    are 90% opaque, so the blur showed only in the last tenth: stars behind a panel there are sharp
    now instead of soft. Re-blurring the moving map under every panel each frame weighs on a phone's
    GPU. With a mouse the panels keep it.
  - "Touch devices start at Medium": graphics at medium on a touchscreen, 1.5 pixels to the point
    instead of 2 (about 44% fewer pixels drawn); bloom stays. Settings saved before at high move to
    medium once, unless the graphics are then picked by hand (`qualityChosen`); High is one tap away.
  - Offered and not taken: a 60 fps cap on 120 Hz screens.
- **Check:** `browser/lean`.
- No rules changed: the harness imports none of it (`tools/sim.ts` runs `src/game` alone).

## A backup of the game as it is, and the positronium bend (13 Oct)

The player, before the new version: "please backup the entire game as it is, because even though
yes we have Git, I may want an easy way to get to the older build even without it." And, from the
reading list: "yes add the positronium line to the codex pls".

- **A playable copy that never changes,** at https://m1omg.github.io/Steliterate/archive/2026-10-13/:
  the build of PR m1omg/Steliterate#27's merge commit `4aaaa2a` (`npm run build`, nothing changed;
  its script is the live one's, `index-B4EKBtSN.js`), committed as plain files under
  `public/archive/2026-10-13/`, which Vite copies into every build as they are. It keeps the
  storage keys of its time, so it opens the saves made on the main address: checked locally, a
  game autosaved at the root continues there at the same turn. Its source, without Git:
  https://github.com/m1omg/Steliterate/archive/4aaaa2a996b5d4bd62587931737858d76b7f8706.zip
  (`public/archive/README.md`). `.gitattributes` marks the copy generated and out of diffs;
  `.ignore` keeps its minified script out of searches.
- **Not done, and why:** the planned tag `snapshot-2026-10-13` and a GitHub Release with a zip of
  the build. This session's GitHub access refuses tags and releases (HTTP 403), so the commit's
  own zip stands in for the tag.
- **The Codex,** the Black Hole Age: the dates of positronium are for a universe whose expansion
  slows down; with dark energy like ours, the cosmological constant included, Chiba & Sugiyama
  (2004, arXiv:astro-ph/0405273) find that electrons and positrons drift apart faster than they
  can pair, so it may never form. The game lets it form: a bend. The paper is in the Sources.
- No rules changed.

# The new version (from 13 Oct; on `claude/epic-wozniak-lyhulf`, not live until all of it is done)

The plan the player approved is `docs/plans/new-version.md`. Each part below is validated and
pushed on the work branch; nothing goes into `main` until the whole version goes up at `/next/`.

## Its own storage (13 Oct)

"For the new version, don't worry about saves. It will have so many changes that I will start
from the beginning."

- **Every key starts with `steliterate2.`** (`src/keys.ts`): the save, the autosave, the slots,
  the settings, the HUD and the reload-resume flag. The new version never reads or writes the
  older build's games, which play on at `/archive/2026-10-13/` on the same origin.
- **Its first save format is 4** (`FIRST_OF_THIS_LINE` in `save.ts`). A save, save code or file of
  all saves from before is refused, with "That game is from the older build, before the new
  version. It plays on there, with your other games from then." and a button to open it
  (`fromOlderBuild`). The title screen says the same, with a link, while the older build's games
  are in this browser.
- **Settings and HUD preferences** start from the older build's the first time (the magnifier
  mode, sizes and volumes carry over); the older build's are never written.
- **The checks' fixtures** in `tools/saves/` are from the older build: the checks still read them,
  through the old migrate steps, as `legacy` (`loadSave`, `readSave(text, true)`). `savecompat`
  now checks that the player's path refuses each of them.
- **Checks:** `browser/older-build` (new); `save-all`, `lean`, `lowvision` and `mobile` use the new
  keys; `unit/fates` expects version 4 after a legacy read.
- No rules changed.

## A few young, glowing dwarfs (13 Oct, item 8)

"Make somewhat fresh/hot, hot enough to glow in the visible spectrum, white and brown dwarfs a
little bit more common in the early game", and "I'm not asking you to change the cooling physics."

- **One dwarf in ten the galaxy begins with is a straggler of the last star formation**
  (`YOUNG_SHARE` in `physics.ts`). `formedAt` maps the same hash as before differently: about a
  tenth of the dwarfs land in a young window, the rest keep the old spread, as many in each
  tenfold of time from 10⁹ years to the Dusk (before, 99% were over 10¹³ years old: white dwarfs
  at 47 to 89 K, brown dwarfs under 63 K).
  - White ones formed 1 to 12 billion years before the Dusk: about 7,500 to 3,400 K at 0.6 M☉.
  - Brown ones 0.4 to 2 billion years before: 2,100 to 1,200 K at 0.05 M☉, 1,400 to 810 K at 0.03,
    2,900 to 1,700 K at 0.075.
  - Over 30 galaxies: 127 of 1,392 white dwarfs young (9.1%, 3,391 to 7,668 K) and 97 of 810 brown
    dwarfs (12%, 859 to 2,763 K).
- **The cooling laws are untouched** (Mestel's for white dwarfs, Burrows' fit for brown ones): a
  young one simply formed later, and cools by them from then. A 10⁹-year-old white dwarf is down
  to about 130 K by the Dusk's end.
- **Collectors:** a white dwarf the galaxy began with gave a flat 0.02 in the Dusk, whatever its
  age. Now it gives what a red dwarf's remnant gives at the same age (`youngDwarfLight`, from when
  it formed): an old one still 0.02, a young one 0.02 to 0.2 (0.20 at a billion years, 0.085 at
  three, 0.021 at twelve). Its label says "Young white dwarf, a straggler of the last stars,
  still glowing as it cools".
- **The map:** a brown dwarf in the Dusk blends to its blackbody colour as it gets hot enough to
  glow (`coolDwarfShine`), as the system view already drew it.
- **Seeds are safe:** generation never reads a temperature, and the passes that do run after it
  and draw nothing, so every seed keeps every star and world (`unit/young-dwarfs` compares
  fingerprints of four galaxies with main's). Only the worlds of young dwarfs start warmer.
- **A bend, in the Codex** (the Dusk): a star formation fading as 1/t leaves far fewer so young.
- **Balance:** 300 games: 155 survive (154 before), 72 victories (72), a Degenerate Age of 72
  turns (72); 283 of 300 games identical. 900 games: 455 survive (456), 202 victories (203), 70
  Degenerate turns (71); 860 of 900 identical. By fate: decay 189 of 450 (189), stable 168 of 239
  (168), curvature 98 of 211 (99). No change beyond noise.
- **Check:** `unit/young-dwarfs` (new): the share, the ages and temperatures, the light, the laws
  unchanged, and generation identical.

## One rulebook (13 Oct, part 2a-0)

The first step toward civilizations that play the same game as ours (items 1 to 4): the game can
now hold several civilizations, each playing its part of every step of the turn under its own
perspective, with the universe moving once between. Today's light neighbours stay as they are;
part 2a gives them a civilization of their own. This part changes nothing in play, and the 900
harness games prove it.

- **What belongs to one civilization is in its Civ:** its messages, forecasts, waiting events,
  Record, crossing report, outcome and fired events (a codemod put `civ.` before 263 references
  in 55 files).
- **The civilizations and a pointer.** `state.civs` holds every civilization by id, `player`
  names ours ('us'), and `state.civ` points at the one whose turn or view it is (`civs.ts`). The
  pointer is a property JSON leaves out, so a save holds each civilization once and a load points
  it again. A plain JSON copy loses it and fails at once rather than writing quietly to a
  duplicate.
- **Owners.** Every settlement and fleet names its civilization. `colonies(state)` and the new
  `fleets(state)` give the active civilization's, `allColonies` and `allFleets` everyone's; every
  walk over them now says whose it means.
- **Flags where they belong.** The universe's: the halo drawn down, the end of matter, the Long
  Flow. A civilization's own: its first swarm, its people lost to decay, the free energy its
  forecast last saw, the guide, the forecasts put away. (`hunger_woke`, the swarms woken, stays
  the universe's; `star_flash`, the flash a civilization paid to catch, stays its own.)
- **One civilization's part of a turn** (`asCiv`): the pointer at it, back afterwards whatever
  happens, never nested. In the checks every other civilization is read-only meanwhile, so a
  write that crosses over throws where it is made. The interface, saves and the player's actions
  check that they see the player's view.
- **Its own dice.** Every civilization but the player draws from a random stream of its own, from
  the seed and its id, so what another does never moves the player's draws.
- **Between civilizations, an outbox.** What one sends another waits until every civilization has
  played that step (`deliver`, `flushOutbox`); a save between turns holds none.
- **The turn in parts.** `endTurn` plays every step for each civilization, the player first, and
  the universe moves once between: the stars scorch and wear down the worlds, the swarms hunt and
  move, the universe evolves, time advances. The time is the player's, its pace and clocks, so
  everyone lives the same turn. The crossings split the same way: the universe changes once, each
  civilization loses what its preparation could not keep, and each gets its own report, the
  universe's lines in it where they fall (the player's reads as before). A world's steam,
  freezing and death are told to whoever lives there as its loss, and to whoever surveyed it as
  news.
- **Still the player's**, for part 2a to give everyone (DEV-NOTES, "One rulebook"): the swarms'
  hunting and strikes and the defence against them, Communion and Blackout, the Long Flow's
  arrival and the end of matter's news, the Deep (one per system), the events, the light
  neighbours and the claims.
- **The gate:** all 900 harness games play out exactly as before, line for line (outcome, turn,
  age, η, turns per age, people, techs, Taint, the halo, free energy, every crossing, every
  neighbour's fate): 455 / 202 / 70, as the young dwarfs left them. The six fixture saves play to
  the same endings, turn for turn. 30 games take as long as before (20.4 and 20.0 s before, 19.3
  and 21.4 s after).
- **Checks:** `unit/civs` (the pointer, the save format, owners, `asCiv`, the guard, the streams,
  the outbox), `unit/civ-turns` (a second civilization, played by the autoplayer under its own
  perspective, lives a whole Dusk beside ours and crosses the Last Light under the guard: nothing
  crosses over, it settles eight worlds, its Record, forecasts and report are its own),
  `unit/rulebook-lint` (whose walks, flags, messages and pointer, read from the source). The
  checks copy states with `copyState`; `burst-reach` reads its report by civilization;
  `browser/save-all` expects `civs` in a saved game; the hand-made fleets in `attack`, `hunt` and
  `settled` have owners.
- **The JavaScript checks** (34 browser checks and the playtest) read the civilization's lists
  too (74 references): the codemod had followed tsc, which does not read them.

## Owners everywhere (13 Oct, part 2a-1)

Every rule that still took "ours" for granted now asks whose, so that every civilization can play
by it. With one civilization nothing changes in play.

- **Time is the player's.** The clock (the pace, the flares and new stars kept time with) is read
  from the player whoever's part of the turn it is, so everyone lives the same turn.
- **The swarms meet each civilization by its own rules.** They go for anyone's ships stopped at
  their star and hunt anyone's nearby, strike each one's settlements by its own defence (the
  player's first), spare a civilization under Communion and hide one under its Blackout. A tamed
  swarm works for whoever tamed it; salvage goes to whoever fought. Each hears of its own losses
  in its own Record, and news of a swarm goes to whoever knows the star.
- **Each its own.** A lost settlement takes its own civilization's capital; every action acts only
  on the actor's own settlements and fleets; a decoy beacon is fed and put out by whoever lit it;
  each civilization builds its own Deep beside another's, where its evacuees, its vaults at the
  end of matter and its settlers go; each sees to its own settlements when a world falls, boils
  or is flung loose.
- **The Long Flow** comes once, for the universe (each dig kept by its own civilization's mods),
  and every civilization hears of it.
- **The player's alone:** events (each now has a scope; none is marked for everyone yet), the
  Aeon Seed, a survey's ruins, sleepers and finds, the Unlit's gestures and the Forks; another
  civilization's research never falls back on a deliberate choice such as Halo Siphons.
- **Checks:** `unit/civ-turns` gains the swarms (every civilization's ships hunted, Communion
  sparing only its own, a tamed swarm working for its tamer, each told in its own Record) and the
  Deep. Its second civilization now lives in another reach, as the others will: set down next
  door, the two civilizations' warmth drew both reaches' swarms onto them both, and both fell.

## The others become civilizations (13 Oct, part 2a-2)

Each neighbour is now a civilization of its own, playing the same game as ours: its own reserve,
matter, accord and research, its settlements and ships, its own turn. Who it is to us and how we
stand stays its record, read from its civilization every turn.

- **A start like ours, by the same rules** (`sim/others.ts`, `foundCiv`). Made after everything
  else is generated and drawing nothing, so every seed's galaxy is as it was. Its capital is on a
  world of its home: the most livable for a garden, the warmest for the sleepers, and for minds
  and the Lattice, which need no air but by our rules need ground to mine and warmth to tap, the
  richest and warmest rock, or failing any, the Deep. Its people are of its way, as many as our 8
  Kin scaled by its size (a Chorus is many minds merged two to one, with Echoes still to gather;
  the sleepers keep two awake). Every structure it begins with stands where a player could build
  it, its research known: room for its people, a shipyard, an Archive Spire, a Commons, mines,
  then its world's and star's sources of energy (its core's warmth, its sun's light, or fusion)
  until it has about what we begin with to spare. A home with nothing to mine brings matter in
  store instead. Before this, the first attempt gave them solar arrays and mines in the void and
  shrouds without their research; the Tessellate starved at its brown dwarf by turn 45 and the
  Choir, with no ground to mine, ran out of matter.
- **It plays every turn,** by our autoplayer under its own perspective, at our pace (time is the
  player's). Pacts and war stay the player's until relations come (2a-3). Where its way needs
  other choices than ours, it makes them, it alone, so that our own play and the harness's numbers
  are what they were: no domes or lamps where no Kin live; room for its own (Confluence Nodes,
  Lattice Foundries; the Tessellate, which is not conscious, builds no substrate, since empty
  substrate fills with Echoes); defences, and Orbital Defence first, when a swarm is near;
  settlers of its own Threads; the Chorus gathers its Echoes; the sleepers sleep, all but two.
- **What passes between us is real.** A beam fills its reserve, aid we ask for leaves it, a trade
  pays it what we pay, a shared work feeds it as it feeds us, refugees and Echoes leave its
  settlements, its raids carry home what they take, ours and a siege take from it, and seizing,
  devouring and refuge end its game with its story.
- **A dealing weighs a neighbour as before.** The dealings were made for neighbours of 19 to 38 on
  the old scale of size (the light ones' 10th to 90th percentile; 59 at most), and many scale with
  it: the aid it spares, Open Archives' notes, its last transmission, the knowledge refugees
  bring, its defence against raids and war, what a raid or devouring takes. A real Tessellate
  grows past 400. So a dealing reads a civilization of its own up to 40 (`dealSize`), and what it
  gives comes out of its real reserve (never more than half); a raid takes from its real stores.
- **Living neighbours share for longer.** Real neighbours are as healthy as their economies and
  often outlive the light ones, which were mostly gone by the Black Hole Age (3 to 14% alive at
  the end of our games, against 18 to 54% now). What reached us in a game, light against real
  (45 games each): joint works 1,500 energy against 6,300, Open Archives 1,530 insight against
  2,930, trades 280 insight against 690, beamed aid 29 energy against 116; swarm strikes on us
  about one against two. Our late defeats fall most (Silence in the Black Hole Age, The Fade, The
  Will Fails there), and the harness's numbers rise (below). Grounding the dealings in real
  economies comes with relations (2a-3).
- **Asleep, as before:** `civsAsleep` (`--asleep` in the harness) keeps the neighbours as they
  were, simulated lightly: 40 games with it are line for line those of 2a-1.
- **Faster to decide.** The settler logic worked out its projection, the dearest of a turn's
  decisions, every turn; now only when a ship could be built (the same results). A turn with
  three neighbours playing costs about 7 ms here on average, 14 at the 95th percentile and 43 at
  worst, against 12.7, 33 and 195 before.
- **The numbers.** 900 harness games: 618 survive and 266 win (455 and 202 with the light
  neighbours of 2a-1), a Degenerate Age of 73 turns (70). By fate: decay 255 of 450 (189), stable
  219 of 239 (168), curvature 144 of 211 (98). Alive at the end of our games: the Lattice 55%,
  the uploaded 50%, the Chorus 45%, the gardens 19%, the sleepers 15% (0, 8, 10, 3 and 14% light).
  The balance reference starts again here; 2a-3 grounds the dealings in what is really there.
- **The interface** takes a settlement for ours only if it is ours.
- **Checks:** `unit/others` (new: the starts by the rules, generation untouched and the same each
  time, every turn played at our pace, the record read from them, refugees, trade, a shared
  work, the end). `civs`, `civ-turns` and the checks that set a neighbour's record by hand run
  with the neighbours asleep. `browser/terraform`'s hand-made settlement has an owner (since 2a-1
  every action acts only on the actor's own); `browser/swarm-click` waits for the system view
  rather than a fixed 3 s (on a loaded machine the fade took longer).

## Relations (13 Oct, part 2a-3)

What passes between civilizations is kept where it belongs and grounded in what is really
there, and the others now deal with each other.

- **Our dealings with a neighbour are kept in its record** (`Survivor.marks`): when it may offer a
  trade or a shared work again and how often we refused, a shared work built, its raids on us,
  Mutual Aid paid each way, the Choir's wish, the Tessellate's breaches, a plea against the Hunger.
  Until now they were our flags, named by its id. Nothing changes in play (40 games with the
  neighbours playing and 30 asleep, line for line).
- **A shared work gathers starlight.** The joint collector field sits around their star and
  gathers its light, up to a red sun's: it fades as the star does and gives nothing in the dark.
  Before, it gave a flat 6 a turn for as long as they endured. This holds for every neighbour,
  light or real.
- **Open Archives with a real neighbour** shares 3% of what it really learns a turn, and its notes
  only on research it knows.
- **The others among themselves** (`sim/ties.ts`):
  - Each pair's regard begins from how their ways see each other and from the seed, never the
    dice. Kin and kin, minds and minds, the Lattice and the Lattice think well of each other; the
    Chorus unsettles the rest. Regard drifts back slowly and moves with what passes between them.
  - They make the pacts we can make (Open Archives, Mutual Aid, Shared Watch):
    - proposed and answered in each one's own turn, at the speed of light both ways;
    - paid in each one's own accord, and sealed when the answer is home; a refusal gives the
      proposer's accord back;
    - real in effect through the outbox: a part of what each learns, energy beamed to a partner
      in trouble (seen at light speed, the beam as long again), a little strength against the
      Hunger.
  - We hear of a pact between two others when its light reaches our capital. A neighbour's card
    lists the pacts with others that we have heard of.
- **Checks:** `unit/ties` (new); `unit/others` gains a shared work by its star's light, and Open
  Archives by what a real neighbour learns and knows.
- **The numbers** (with 2a-4, `a6cb1a5`). 900 harness games: 364 survive and 142 win (618 and 266
  after 2a-2), a Degenerate Age of 74 turns (73). By fate: decay 132 of 450 (255), stable 137 of
  239 (219), curvature 95 of 211 (144). Alive at the end of our games: the Lattice 46%, the
  uploaded 29%, the Chorus 26%, the gardens 18%, the sleepers 9%.
  - Most of the fall is the shared work: a flat 6 energy a turn for as long as the partner lived
    (and the partners now live) becomes its star's light, which fades with the star. The rest is
    Open Archives and the dealings grounded in what each really has.
  - So our survival is now below the light neighbours' (455 of 900 in 2a-1). The balance
    reference is set at the end of part 2a; whether to tune back toward the old numbers is the
    player's call.

## Seen at light speed (13 Oct, part 2a-4)

- **Their settlements:** the system view draws every settlement of a neighbour's at a star we
  can see, in its colour, once the light of its founding has reached our capital
  (`Colony.foundedAt`, `settlementSeen`). Labels and the world's panel name it only then.
- **Their size:** a neighbour's card shows its people as its light left it, kept a turn at a time
  until a later one has reached us (`Survivor.seen`, `asSeen`), and says how old that light is.
- **Their stars** were already seen at light speed (`seenThere`).
- **Their fleets** (`fleetSeen`, `others.ts`): on the galaxy map in their colour, on the other side
  of a star from ours, and in a system's view on an orbit of their own going the other way round,
  never ours to pick.
  - We see each where it was when the light that reaches our capital now left it.
  - A ship of theirs made since is not seen yet; one that set out is seen waiting where it was
    until the light of its leaving arrives, then along its way, behind where it really is; one
    that has arrived is seen on its way until the light of its coming reaches us.
  - Only at or between stars we know of. A fleet of theirs keeps the times of its leg for this
    (`Fleet.departed`, `since`, `cameFrom`); ours do not need them.
- **Check:** `unit/others` gains a neighbour seen as its light left it, a new settlement seen
  only once its light arrives, and their fleets seen at the speed of light (made, setting out, on
  the way, arrived, and only where we know the stars).

## The Lattice thinks a little (13 Oct, part 2a-5)

The player's choice, for everyone: until now the Lattice made neither insight nor accord, so a
civilization led by it, as the Tessellate is, could research only through others, and could
never pay for a pact or a law of its own.

- **The Lattice Thread** yields 0.3 insight and 0.1 accord a Lattice (brute-force search,
  agreements kept to the letter).
- **A Search Foundry** (Autonomous Replicators) sets the Lattice to brute-force and evolutionary
  search: it turns up to 8 industry a turn into insight at 4 to 1. **A Protocol Registry** turns up
  to 6 industry a turn into accord at 10 to 1. Both scale with the settlement's output, as every
  work does, and run only where a Lattice is; without one the panel says "no Lattice here to run
  it".
- **The Tessellate** builds both where it has four Lattice or more.
- **The harness** gains a Lattice-led strategy (`tools/sim.ts 300 standard lattice`): it plays as
  `competent` but led by the Lattice, as the Tessellate plays (Lattice Foundries and Spores, no
  substrate or Cold Vaults, Autonomous Replicators first and Archive Theory as soon as it can), and
  builds only the Archive of Everything.
- **Check:** `unit/lattice-search` (new).
- **The numbers** (`6b6c04e`, the Tessellate still building both wherever it had four Lattice).
  900 games: 376 survive and 147 win (364 and 142 before), a Degenerate Age of 73 turns (74),
  within the noise. By fate: decay 144 of 450 (132), stable 131 of 239 (137), curvature 101 of 211
  (95). Our own Lattice is a small part of us, so its thinking barely shows in our numbers. The
  Tessellate: alive at the end of our games 38% (46%), but it now builds the Archive of Everything
  itself in 53 of 558 games (12), and is taken in by us in 40 (24); faded 255 (265).

## Minds of their own (13 Oct, part 2a-5)

Each of the other civilizations now plays its own way, not ours with a few needs of its own.

- **Each way learns its own first**, as soon as it can, then the common order (`WAY_RESEARCH`,
  `auto.ts`): gardens Hardy Lineages, Deep Warrens, Terraforming and Garden Arks; the uploaded
  Slow Instancing, Reversible Logic, Cold Computation and Glacial Cognition; the Choir the
  Assembly of Threads; the sleepers Hibernation Protocols and Fusion Drives; the Tessellate
  Archive Theory. Each also learns the theory of its own Great Work first.
- **Each builds toward its own Great Work only** (`WAY_WORK`):
  - gardens and the sleepers, the Last Garden;
  - the uploaded, the Long Thought;
  - the Choir, One Voice;
  - the Tessellate, the Quiet Lattice.

  Before, every civilization tried ours, in our order.
- **The sleepers sleep through hard times**, as the light sleepers did.
  - With Hibernation Protocols known and the reserve down to twelve turns of loss, the Long Sleep
    for eight turns: upkeep a tenth, and the collectors still gather.
  - A new star lit within 100 ly, with a cold world free by it, wakes them. An Ark for it goes to
    the front of their queue, and sets out for it when built.
  - When it sets out, they tell us, if we know them and can talk (at most once in 20 turns).
- **A temperament for each** (`temperament`, `util.ts`): caution, generosity and ambition, 0 to 1,
  from the seed and its id, never the dice.
  - Caution: how much energy it keeps in hand before it builds (a net of 2 to 4 a turn, a reserve
    of 15 to 35%; ours stays at 3 and 25%).
  - Generosity, between the others: Mutual Aid from 100 to 140 energy in hand, sending 30 to 70%
    of what is beyond 100 (120 and half before, the same on the whole); a proposal at 5 to 15
    beyond what the pact needs (10 before).
  - Ambition: it spreads to one star fewer than we would, as many, or one more.
- **A Fork from another civilization** leaves it, taking the settlements where it is the
  majority, and goes its own way: it becomes no neighbour of ours. (Until now another
  civilization's Threads never forked.)
- **The events of ordinary life come to everyone** (`EventDef.scope`): who sleeps first, the
  prophet of stillness, a derelict ark, the first upload, drift, an invitation to merge, and in the
  Dark Era forgetting, the widest atoms and the false vacuum. Each civilization answers its own
  in its own part of a turn, by its own dice, and keeps them in its own Record. The stories that
  are ours stay ours: the Lattice's, the Hunger's, the stranger minds', the star clocks, the news
  of the universe, and our homeworld's (a world born with a failing dynamo and a substellar sea,
  which the others' capitals were not).
- **A hole's spin is a commons** for a civilization of its own as it is for us: it draws on it
  with Penrose Harvesters of its own, in any age, and the world panel says so (the half a light
  partner took is for neighbours asleep).
- **The numbers** (`b299f6a`, before the events of ordinary life). 900 harness games: 410 survive
  and 143 win (376 and 147 before), a Degenerate Age of 72 turns (73). By fate: decay 178 of 450
  (144), stable 147 of 239 (131), curvature 85 of 211 (101). The others, at the end of our games:
  - the sleepers alive in 21% (11% before), sleeping through what killed them;
  - the Chorus 30% (27%), the uploaded 27% (31%; the Long Thought their own in 16), the gardens
    17% (19%);
  - the Tessellate alive in 20% (38%), but it builds the Archive of Everything itself in 196 of
    558 games (53): aiming for it, it gets there in a third of all games.
- **With the events of ordinary life** (part 2a's reference, `3678301`, End Turn in slices
  included): 900 games, 397 survive and 131 win, a Degenerate Age of 71 turns (410, 143 and 72
  without them), within the noise. By fate: decay 164 of 450, stable 136 of 239, curvature 97 of
  211. The others alive at our end: the uploaded 30%, the Chorus 28%, the Tessellate 20% (the
  Archive of Everything its own in 198 of 558), the sleepers 19%, the gardens 17%.
- **The Quiet Lattice is far the easiest ending, and was before.** A Lattice-led player of ours
  (`tools/sim.ts 300 standard lattice`) wins it in nearly every game where matter lasts: on the
  rules before the Lattice thought, 78 of 81 stable games and 65 of 71 curvature games; now 70 of
  81 and 52 of 71. Under decay it never can (the Lattice is matter). Our usual
  mixed strategy wins 40% of stable games and 20% of curvature games, by any ending. How to make
  it harder is for the player to decide (asked, 13 Oct).
- **Checks:** `unit/minds` (new). `browser/prompt-systems` picks research until its prompt closes
  (a pick that stored insight covers is learnt at once, and the prompt stays) and passes over
  another of our ships asking first; `browser/refuge` plays with the neighbours asleep, as it sets
  a neighbour's record by hand (`start(name, { asleep: true })` in `lib.cjs`).

## End Turn in slices (13 Oct, part 2a-6)

- **The turn comes in slices** (`turnSlices`, `sim/turn.ts`): it yields after each civilization's
  part of a step, never inside one, about 40 times a turn. `endTurn` plays it at once, so the
  harness and the checks are unchanged (24 games identical).
- **End Turn lets the browser breathe** (`playTurn`, `turnflow.ts`): whenever the slices have run
  for 12 ms, a message to itself (no timer's clamp) lets the music's scheduler, which looks only
  0.3 s ahead, and the screen have their turn. Nothing may act on the game meanwhile (`act`
  refuses while `busy`), and the views are refreshed only when the turn is done.
- **Timing** (`tools/turn-timing.cjs`: Chromium with its CPU slowed four times, 40 turns of seed
  8919, the End Turn button clicked in the page):
  - the turn's own work: 29 ms at the median, 72 at worst; the longest it runs without the browser
    getting its turn, 16 ms at the median and 34 at worst (before, the whole turn was one block);
  - turns with a task over 100 ms: 2 of 40, against 13 before;
  - from the click to the next frame drawn: about 0.9 s here, before as after. That is drawing the
    map in software (this machine has no GPU): only the first End Turn after a load compiles
    shaders (two), and a phone's GPU draws a frame far faster. A real phone cannot be measured
    from here.
- **Check:** `unit/slices` (new: the same game slice by slice as at once, the swap never across a
  slice, a turn in many slices).


## The Hunger among the civilizations (13 Oct, part 2b)

Taint is for everyone now, and heard of: every step toward the Hunger is news that travels at the
speed of light, judged as it arrives.

- **A Hunger act** (`hungerAct`, `sim/judge.ts`): learning a Hunger technology, enacting a dark
  charter, taking a swarm in or communing with one (a point of Taint at a time), devouring a
  civilization, seizing a star without cause, taking their notes on Hunger knowledge, and the
  events' Taint choices (Hear the promise, stripping an archive or a tomb under Consume the Dead,
  devouring a vault). Its Taint is the taker's at once; its news sets out from where it was done.
  A fall in Taint (Hear the warning) is the taker's alone.
- **Judged by how desperate the taker was** (the player: "desperate players adopting SOME hunger
  tech should not be viewed as badly as prospering ones"): each hearer thinks less of it by
  0.6 × Taint × (1 − 0.7 × plight), so Hunger Engines cost a prospering civilization 7.2 with
  each hearer and a desperate one 2.2. Devouring (−40) and seizing without cause (−30) cost what
  they did. Plight (`sim/plight.ts`, 0 to 1): how few turns the reserve would last at the present
  loss, how many settlements starve, how fast the people fall, how low the will; the worst counts
  most.
- **What they decide by our Taint is what they have heard of it** (`Survivor.heardTaint`), not
  what we carry: the most they can think of us (100 − 1.5 × heard), and:
  - past 30 heard (`SANCTION_AT`), those not on that path themselves shun us: no new pact, trade
    or joint work, and Open Archives closed (the Tessellate keeps even that agreement), and they
    say so (before, every civilization refused new pacts at our true Taint of 60, and nothing
    else changed);
  - among the others the same: what one has heard of another's Hunger lowers its regard for good
    (`Tie.taintHeard`), and past 30 it makes no pact with it and closes its archives to it.
- **The others take Hunger steps too** (`hungerSteps`, `auto.ts`), only when desperate (plight
  from 0.6) and bold (caution under 0.5): Hunger Studies, the Command Language and Hunger Engines
  first, Consume the Dead, and the events' Taint choices. We hear of each when its light reaches
  our capital (`Survivor.taintSeen`, on its card):
  - at 60 heard of, the Hunger in one is a just cause (`HUNGER_CAUSE`): a war on it costs us
    nothing in anyone else's eyes;
  - at 60 of its own (`CORRUPT_AT`) it turns on the weak, and raids anyone it does not count a
    friend;
  - at 100 its game ends as ours would: it becomes the Hunger, its capital buds a swarm, and it
    sends no last transmission: we hear its silence (fate `hungered`).
- **Trade** (`dealings.ts`, `pacts.ts`): a civilization of its own offers notes only on what it
  knows, and on Hunger knowledge only once on that path itself, the offer marked; taking them, or
  reading them from Open Archives, is a Hunger act of ours (a quarter of the technology's Taint).
  (Before, the notes followed whatever we were researching: that is how Hunger Engines and
  Communion came to be offered.) Our autoplayer declines Hunger notes, as it declines every
  Hunger step.
- **On the card** (Signals): Shun us, The Hunger in them (with the just cause), and the regard
  tooltip's ceiling from what they have heard. The war button says no one blames a war on the
  Hunger in them. The HUD's Taint and a Hunger technology's tooltip say the others hear of it.
- **The numbers** (900 harness games, against part 2a's reference): 411 survive and 167 win
  (397 and 131), a Degenerate Age of 76 turns (71). By fate: decay 163 of 450 (164), stable 148 of
  239 (136; 102 victories, 78 before), curvature 100 of 211 (97; 59 victories, 45). Survival is
  within the noise. The victories are not, and the reason is the honest trade: in 40 games a
  neighbour offered 159 trades (355 before), we took 110 (251) and paid 1,260 energy and 1,432
  matter for 6,788 insight (5,927, 2,999 and 22,720). Our autoplayer keeps that energy, quickens
  the pace when its reserve is full (3,182 turns of Degenerate Age in those games against 2,815,
  its reserve there 1,032 on average against 888), and finishes the Long Thought in 130 of 900
  games (99) and the Aeon Seed in 37 (32). Only 6 of the first 300 games play out as before: once
  the others take Hunger steps, nearly every game goes its own way.
- **The others on the Hunger's path**, in the 900: of 2,700 civilizations, 895 took a step: 673
  only Consume the Dead (Taint 15), 158 Hunger Engines too (27), 64 Communion as well (45). None
  went past 45, none became the Hunger, and the sleepers almost never take one (25 of 530: they
  sleep through hard times instead). No one shunned us (once in 900 games before our autoplayer
  declined Hunger notes). Alive at our end: the Chorus 29% (28%), the uploaded 28% (30%), the
  Tessellate 23% (20%; its Archive of Everything in 188 of 558), the gardens 20% (17%), the
  sleepers 19% (19%).
- **Checks:** `unit/hunger-judgement` (the same step by a desperate and by a prospering
  civilization, our acts heard, shunning, an event's step, the ties' lasting grudge, becoming the
  Hunger and its silence), `unit/hunger-trade`, `unit/just-cause` (heard at light speed, the
  cause, no infamy, the corrupted raid). `unit/neighbours`: the ceiling reads heard Taint.
  `unit/rulebook-lint`: Taint changes only in `judge.ts` (`hungerAct` up, `easeTaint` down).
  `unit/dismantle` and `browser/fates` no longer lean on how one seed happens to play: the first
  picks a settlement of ours under a dark star (it had picked a neighbour's), the second keeps a
  refuge at our capital through the end of matter (seed 48514 had one of its own until the
  others played the same game).

## Ships by role (13 Oct, parts 2c-0 and 2c-1)

- **One strength per role** (`60d0617`): what a fleet fights with goes through
  `strength(cls, against)`, against ships, settlements (raids, sieges) or swarms (defence,
  hunts, attacks): a class's own figure where it has one, its attack otherwise. 30 harness games
  identical, line for line.
- **The first new ships:**
  - the **Picket** (Orbital Defence; 25 industry, 8 matter): attack 1, half a point against
    settlements, hull 4; it sees twice as far from where it waits, and turns half the raids away
    from its star;
  - the **Hunter** (Hunger Studies; 70 industry, 25 matter): attack 3, 6 against swarms, hull 12.
  - The Breacher and the Kinetic Lance come with what they are for (taking settlements, 2c-3).
- **Every warship has an upkeep** (Picket 0.1 energy a turn, Warden 0.3, Hunter 0.4, Aegis 0.8),
  charged like a structure's: a pace slower than the Tide costs as much more as its turn is
  longer, and asleep a tenth. The reserve's tooltip shows it.
- **Screens**: each ship stopped at a star has its own chance of turning a raid away from it
  (Picket 50%, Aegis 30%, Warden 20%, Hunter 10%), on top of what a Defence Grid or warships
  fortified over the capital always did. An Aegis dug in fights at three times its attack (other
  warships twice, as before).
- **A Shipyard mends** a tenth of a hull a turn, for every ship of its civilization stopped at its
  star (hulls never mended before).
- **The build list** gives each ship's figures; the Wardens' Oath takes a quarter off every
  warship, as its text says (it named the Warden and the Aegis).
- **The autoplayer stands idle warships down** (ours and the others'): after the Dusk, with no war
  and no swarm in reach of a settlement, once its warships cost more than 15% of what a turn
  gains. Without that, our one escort, Vigil, cost about 0.4 energy a turn in the Dusk, 2 in the
  Degenerate and Black Hole Ages and 24 in the Dark Era, as much as the whole net there: 361 of
  900 games survived and 146 won.
- **The numbers** (900 games): 409 survive and 152 win, a Degenerate Age of 75 turns (411, 167 and
  76 after part 2b), within the noise. By fate: decay 175 of 450 (163), stable 140 of 239 (148),
  curvature 94 of 211 (100).
- **Check:** `unit/battle-roles` (new: strengths by role, defence against a swarm, dug in, upkeep
  by pace and asleep, mending, screens, a Picket's eyes, the Oath).

## War between civilizations, and conquest (13 Oct, parts 2c-2 to 2c-4)

- **War between any two civilizations** (`ab6bd75`, `sim/conflict.ts`). The others declare war on
  each other and on us by our rules: the Threads' consent (60 accord) and what it costs, the
  pacts between them ended, and infamy at the speed of light, none for a war on the Hunger in
  them. Their causes are few:
  - the Hunger they have heard of in someone (60 Taint heard), if they are not on that path
    themselves;
  - or, far down it themselves (60 Taint of their own), the weakest they know.

  They arm first, and go when their warships are half again what stands at the front, their
  enemy's settlement nearest their capital. They make peace after 30 turns, or once their warships
  are gone. A war on us arrives as a signal at the speed of light, only they can end it, and our
  autoplayer gathers its warships at the front, dug in.
- **Battles once a turn, everyone at once.** Wherever warships of two civilizations at war meet,
  or warships stand at an enemy's settlement:
  - each side fires with what stood at the start of the turn: its warships' strength against
    ships (dug in, a fortified ship's own bonus) and its settlements' defences;
  - each side's luck is drawn from the seed, the turn, the star and the side, never the dice, so
    the order of the fleets decides nothing;
  - warships that hold a settlement's star, with none of its owner's left there, besiege it: its
    owner's stores and will run down.
- **Conquest, a settlement at a time** (2c-3), by the same rules for everyone. The war is fought
  at the enemy's settlement nearest the attacker's capital.
  - **Storming it:** hold the siege there three turns with none of its warships left. Then storm
    it with the warships' strength against settlements, on a draw (0.6 to 1.4), against what it
    holds: 2, plus 0.3 a person, plus its Defence Grids (8 each), plus 10 for a Bastion Shell.
    Either way it costs hulls, more for a failure; a failure begins the siege again and costs 2
    resolve.
  - **Taken:** three tenths of its people flee to their own nearest settlement, the rest stay and
    are the conqueror's. Its structures keep 70% (rounded down), its hearth takes 0.25 damage, its
    queue is lost and its overdrive stops. A Deep beside the conqueror's own at that star joins it.
  - **Razed:** it is gone.
  - **Either way:**
    - the galaxy's free energy pays 0.0003 for every person and structure it held;
    - the conqueror's people pay 3 resolve and 4 dissent (8 and 10 without a cause);
    - everyone hears of it as its light arrives (taking −5 with the Hunger in them as cause, −10
      with another, −25 with none; a razing half as much again, a Lance's strike twice);
    - without a cause it is a Hunger act: 5 Taint for a taking, 8 for a razing.
  - **After it:** the war goes on at the enemy's next settlement, and a war whose settlement is
    lost to anything else moves on the same way.
  - **The last settlement** ends that civilization ('Conquered'; 'Seized' when it was ours, its
    fate 'seized' or 'destroyed'). When it is ours, a defeat of its own: **Conquered**.
  - Our Seize on a civilization of its own is the same assault, at the settlement the war is
    fought at, a raze if we choose. The light neighbours and our own people who left us are
    seized as before.
  - In a war the other side began, the defender fights where they come and cannot storm theirs.
- **The Breacher** (Aegis Lattices; 120 industry, 50 matter): attack 1, 10 against settlements, 2
  against ships, hull 20, upkeep 0.6. Without one, a settlement behind a Defence Grid or a Bastion
  Shell cannot be stormed. The others build one when the front is walled.
- **The Kinetic Lance** (Relativistic Arks; 200 industry, 120 matter, upkeep 0.2): one strike at
  an enemy's settlement we can see, from anywhere.
  - It flies alone at 99% of light. One leaves its fleet, and only one is in flight at a time.
    Driving it spends 0.005 of the galaxy's free energy.
  - It strikes as it arrives, in the turn's battles, and is spent. It is neither surveyed from nor
    caught by a swarm there.
  - The screens of the target's own ships waiting at that star may turn it aside, on a hashed
    draw.
  - Unless they do, a settlement on a world is struck down whole, and one in the Deep loses half
    its people and half of everything it built.
  - Everyone hears of it, turned aside or not; without a cause it is a Hunger act of 10.
  - The bend, stated in the Manual: near the speed of light a strike would be very hard to stop.
    The others do not use the Lance yet (part 2d).
- **The Codex** says that one pool of free energy for the whole galaxy is the game's own device,
  and that war spends it too.
- **The harness** marks each neighbour with `*N`, the wars it began; `#N`, the settlements it took
  or destroyed; and `%N`, those it lost in war. Our own line adds `took N` and `lost N`.
- **The interface** (2c-4):
  - **The card** of a civilization of its own at war shows where the war is fought, the siege and
    what that settlement holds (walled or not).
  - **Storm** and **Raze** replace Seize there. Each shows the odds before it is pressed (our
    warships' strength against settlements against what it holds, the draw from 0.6 to 1.4), says
    why it must wait (warships at its star, the siege, a Breacher), and asks first. The light
    neighbours keep Seize.
  - **A fleet with a Kinetic Lance** lists the settlements of those we are at war with that we can
    see, nearest first, each with its distance. Its tip gives the flight at 99% of light, what the
    strike would do there, and the screens we see of their ships at that star. Strike asks before
    it sets out.
  - **While it flies**, the Lance is marked `striking`, with its target, and its trip is reckoned
    at its own speed, in the Fleets list too.
  - `browser/war` is rewritten for all of it.
- **The numbers** (900 games): 409 survive and 152 win, a Degenerate Age of 75 turns, identical to
  part 2c-1 game for game, after 2c-2 and again after 2c-3. No war starts in any of the 900, ours
  or the others': no one hears of 60 Taint in a neighbour, and no one reaches it (part 2b: none
  past 45). The war is checked by `unit/civ-war` (2c-2) and `unit/conquest` (2c-3, new), and the
  desperate's wars come with part 2d.

## The AI's judgement in war (13 Oct, part 2d)

- **The desperate's war.** Another civilization desperate five turns running (plight from 0.6) and
  bold (caution under 0.4) looks to the richest neighbour within its reach, us included once we
  have met. The target must:
  - hold at least three times its stores, and 100;
  - be desperate itself not at all (plight under 0.3);
  - not be a friend (regard under 20), and be bound to it by no pact;
  - have a front within five turns of its capital or of a fleet of its warships;
  - and the galaxy's free energy must not be down to a fifth: a taking spends it, and what is left
    is too little to spend.

  It goes only once its warships outweigh half again all they would meet there: what stands at the
  front, and every warship of the target's elsewhere, counted dug in, since a defender gathers
  them there. One of its fleets must also be able to pay the launch. Until then it arms (Wardens,
  while it has the energy and the knowledge). It goes without a cause, so with infamy, and says
  why ("We are dying, and you have what we need."). It takes and never razes, and makes peace once
  it has taken a settlement or its plight has eased below 0.4. One that is not bold pleads, as
  before.
- **Why so strict** (followed turn by turn in 60 games): with only the first conditions, wars came
  in 15 of 60 games and were empty. 12 of 15 attackers could not pay their fleet's launch to the
  front, and those that came brought one warship against a defender that dug in at home, and lost
  it.
- **A siege carries off what its blockade drains**, for everyone (ours too): the 12 energy a turn
  the besieged lose goes to the besiegers, as much of it as the besieged have.
- **Against the Kinetic Lance:** while an enemy knows Relativistic Arks, a civilization keeps a
  Picket at its capital (our autoplayer too). A fleet of Pickets alone keeps its watch where it is,
  and is never sent to a front.
- **The corrupted strike** (60 Taint of their own, at war): a Kinetic Lance built at the capital,
  then launched at the enemy's most peopled settlement.
- **Each war's motive** is on the war and in the harness: `*hcd`, one letter for each war begun
  (h: the Hunger in another; c: its own corruption; d: desperation), and `^N` for Lances launched.
- **Census first** (40 games): the others are desperate in 15% of their turns, about 4.5 spells a
  civilization a game.
- **Check:** `unit/desperate-war` (new): the bold and the cautious, desperate since this turn only,
  a friend, a front out of reach, the galaxy's free energy too low, arming when too weak, plunder,
  peace on taking and on easing, the Picket at home, the corrupted's Lance.
- **The numbers** (900 games):
  - our survival: 407 survive and 151 win, a Degenerate Age of 75 turns (409, 152 and 75 after
    2c), within the noise; 863 of 900 games play out as before;
  - by fate: decay 175 of 450, stable 138 of 239, curvature 94 of 211;
  - wars: one in 6 games of 900, every one begun by the desperate (gardens 3, the Chorus, the
    sleepers and the uploaded 1 each). Settlements were taken in 3, and one civilization was
    conquered.
- **End Turn on a slowed CPU** after part 2 (`tools/turn-timing.cjs`: CPU four times slower, 40
  turns of seed 8919): the turn's own work 31 ms at the median and 72 at worst; the longest it
  runs without the browser getting its turn, 14 ms at the median and 34 at worst (16 and 34 after
  2a-6). From the click to the next frame, about 1 s at the median, as before: drawing the map in
  software here.

## The end of matter, fixed (13 Oct, part 3-0)

Before life after matter (Part 3) is built on it, what the end of matter already did is put right:
- **Each loss is counted once.** The protocols' minds were counted as lost at the old settlement
  and never taken off it; a carried Chorus, with no room for it at its host, was cut a second
  time there. The report now says exactly how many went.
- **The protocols carry minds only as far as there is room** for them on the settlement that goes
  on (35% of the Echoes, Coldminds and Chorus of each settlement still made of matter, taken off
  where they were). Their text now says what they do: before, they promised to halve the losses.
- **A Horizon Vault is kept** with a settlement that goes on at its black hole: its charge is the
  hole's spin (`StructureDef.keptAtHole`). It holds nothing once its hole is gone, as before.
- **What held the reserve was matter too:** what no longer fits goes at once, after the crossing's
  own cost, and the report says how much. Before, it was thrown away on the next turn with no word.
- **The forecast** no longer promises survival to those merely living around black holes: only
  minds on leptonic substrate go on.
- **The Bastion Shell** can be built only at a black hole, as its text says.
- **After matter, a black hole has no disk** in the system view, whatever harvests its spin (it was
  drawn at full heat).
- **The autoplayer re-encodes in time under curvature.** It had come through the Great Evaporation
  on Bastion Shells built at every settlement, wherever it stood (a Shell costs no matter). With the
  Shell at black holes only, it came through with nothing: it began on Leptonic Substrate at η 62,
  and by then a settlement's matter has run out (near η 45 to 55; it knows Leptonic Computation from
  η 15). Now, from η 27 under curvature, Leptonic Substrate is an ordinary project, two to a
  settlement, after what it needs for energy and from matter to spare (over 200); the urgent
  preparation, at the front of every queue and rushed, still begins at η 62. Put at the front from
  η 27 instead, it took the place of the collectors a starving civilization needed.
- **Check:** `unit/end-of-matter` (new).
- **Harness (900 games):** 416 survive, 124 win, a Degenerate Age of 75 turns (407 / 151 / 75
  after 2d); the first 300: 149 survive, 37 win (147 / 47). By fate: decay 175 / 450 with 11 wins,
  as before; stable 141 / 239 with 95 wins (138, 95); curvature 100 / 211 with 18 wins (94, 45).
  The wins lost are all under curvature, the Long Thought's (31 to 6; 20 of those games now end in
  Recurrence): Bastion Shells everywhere had carried whole populations through the Great
  Evaporation. With the Shell at black holes only and the old preparation, curvature had fallen to
  60 survivals and 16 wins. 533 of 900 games play out as before.
- **Validated:** 66 unit checks, the playtest and 53 browser checks pass.

## What a settlement is made of (13 Oct, part 3-1)

Each settlement now has a form, `Colony.form` (`data/forms.ts`), which decides who can live there:
- **Matter** (baryonic): every settlement until the end of matter, with the room it always had.
- **Leptonic:** what goes on past the end of matter, on decay-proof substrate. Echoes, Coldminds,
  the Lattice and the Chorus can live there; Kin, made of matter, cannot, awake or asleep: no room
  for them at all, and nothing that only houses them can be built there (Habitat Domes, Garden
  Arks, Cryo Halls, an Upload Clinic). The settlement's panel shows the form, with what it means.
- **The Leptonic Confluence** (Leptonic Computation; 110 industry, 60 matter, up to 3, upkeep 0.5):
  a Confluence Node re-encoded, room for 3 Chorus, decay-proof itself. Before, the Chorus had room
  nowhere after matter, so it was always lost and One Voice could not happen after it. Echoes merge
  there, and building one counts for the Chorus's wish for room, as a Confluence Node does.
- **What is under way** at the end of matter stays in the queue if it is decay-proof too.
- **The autoplayer** builds a Leptonic Confluence where its Chorus lives before the end, as it
  builds substrate (and under curvature from η 27, from matter to spare).
- **Left to the Thinning (3-3):** a settlement re-encoded in a system that dissolves before the
  Great Decay (from η 37.5) still goes on with all it had until the end strips it. Tried here, it
  went leptonic at once and lost its sources of energy a few turns early, stranded in an empty
  system until the Migration: 15 fewer decay games of 450 survived (175 to 160, most to The Will
  Fails), the last turns' net energy falling from +154 to −21 in one of them. With the Thinning it
  should drift to a black hole at once.
- **Check:** `unit/forms` (new).
- **Harness (900 games):** 421 survive, 124 win, a Degenerate Age of 75 turns (416 / 124 / 75 after
  3-0); by fate decay 179 / 450, stable 141 / 239, curvature 101 / 211, the wins as before. 745 of
  900 games play out as before.

## The Lattice lives on energy after matter (13 Oct, the player's word)

"There should be a way to continue with Lattice even with just energy." Until now each Lattice
mended itself with matter (0.3 a turn) and grew from it (4 in hand, 3 a new one). Once matter was
gone nothing yielded it and the stock was set to nothing, so every turn one Lattice wore out
somewhere ("Without matter for repairs") and none ever grew: twenty Lattice lasted twenty turns.
- **After matter, its repairs are paid in energy:** 0.45 a turn each, the 0.3 of matter at the rate
  construction already pays after matter (`MATTER_AS_ENERGY`, 1.5 energy for each unit). The
  settlement's yields say so on the Lattice's line.
- **It grows from energy:** 4.5 for a new Lattice, while the reserve holds more than 15, as Echoes
  grow.
- **Only an empty reserve wears one out** (one a turn: "Without energy for repairs"), as an empty
  stock of matter does while there is matter.
- While there is matter, nothing changes. The Manual says all of it.
- **Check:** `unit/lattice-energy` (new).
- **Harness (900 games):** 431 survive, 133 win, a Degenerate Age of 75 turns (421 / 124 / 75
  before); the first 300: 144 survive, 39 win. All of it after matter: decay 190 / 450 with 14 wins
  (179, 11), curvature 100 / 211 with 24 (101, 18), stable unchanged (141, 95). The wins are the
  Long Thought's (decay 7 to 10, curvature 6 to 12). Our autoplayer never goes for the Quiet
  Lattice; the Tessellate finishes the Archive of Everything in 194 games of 558 (190).
- **Validated** (3-1 and this together): 68 unit checks, the playtest and 53 browser checks pass.

## The Passage (13 Oct, part 3-2)

A settlement can now be rewritten whole, before matter ends, instead of only building Leptonic
Substrate and losing everything else at the end.
- **Some structures have a leptonic form** (`StructureDef.leptonic`): Energy Vaults are Field
  Stores there and Deep Storage Rings Deep Field Stores (where the reserve lives after matter);
  Substrate Cores (Leptonic Cores), Cold Vaults, Lattice Foundries (Field Foundries) and Confluence
  Nodes house the same minds; Burst Catchers, Horizon Vaults, Penrose Harvesters, Hawking
  Collectors, the Search Foundry and Protocol Registry, Defence Grids and the Dark Era's structures
  work as before. Mines, domes, collectors, plants, foundries and shipyards are matter.
- **Begin the Passage** (a settlement's Overview, once the end of matter can be foreseen and
  Leptonic Computation is known; it asks once more): a project in its queue, 40 industry and 15 for
  each structure that crosses over, 5 energy for each structure there paid at once (given back if
  it is taken off). While it is worked the settlement makes 70% of its energy, matter, insight and
  accord. Done, the settlement is leptonic: what has a leptonic form crosses over, the rest is taken
  apart with its matter back, its Kin and sleepers go into the archive (20 insight each), and the
  Lattice re-encodes at half (a quarter under the protocols). From then on it builds only what has
  a leptonic form, and nothing there flows.
- **At the end of matter** a settlement that made the Passage keeps all it has, the Field Stores
  and the reserve they hold too; one that only built Leptonic Substrate keeps only that, as before;
  the rest are lost, and the report names each one with who was in it ("Lost with the matter they
  were made of: …"). A settlement founded after matter is leptonic.
- **The autoplayer** begins it where its own industry would finish it about two decades of η
  before the end at the Tide (or at the player's pace, if that is quicker), and no sooner (what it
  takes apart gives nothing after); nothing else is built there meanwhile, and no substrate is
  needed. It counts decades, not turns: a slower pace makes a turn cover ten times as many
  decades, and minds put a turn's worth of work into it whatever the turn's length. It rushes a
  Passage only in the last three decades, when it would not be done in time, with matter that
  will soon be gone; the general rush (matter over 600) passes it by.
  - As first built (`4ac99aa`) it counted turns at the coming turn's length, three to spare, and
    the general rush finished a Passage the turn after it began: at a slow pace one began at
    η 20.5 was done at η 24, fifteen decades early, and settlements stripped of their collectors
    starved before the end and carried more minds across than they could feed. 900 games:
    372 survived, 172 victories (431 / 133 before the Passage); decay 138 / 450.
- **The Migration** goes to the nearest black hole with spin left (at least a Penrose
  Harvester's turn of it), past one drained of it: before, to the nearest, where a vault could
  find nothing to draw on.
- **A starving civilization cools its Echoes:** the autoplayer, its reserve to last fewer than
  five turns, cools Echoes into Coldminds (which cost a fraction as much) as many as it takes to
  pay its way and its vaults have room for; in the Dark Era, where nothing refills the reserve,
  as many as it takes to make it last the age. Before, it cooled two a turn, and only under tempo
  strain.
- **And after matter it keeps the pace that costs least for the ground it covers:** when no pace
  pays, after matter or in the Dark Era, the autoplayer takes the one that drains the reserve
  least a decade (in the Dark Era, a decade of its ruler), not whichever costs least a turn.
  Before, a game that had quickened twice on a full reserve after a burst found the next pace
  costing about as much a turn once nothing came in at its hole, and starved at turns a hundred
  times short for 110 turns until its will failed: a decade there cost 27 times the Tide's.
  Tried at every age first: short of energy in the Dusk it took long turns and lost the turns it
  grows by (of 295 games, 107 ended in Silence where 60 had, and 44 won where 66 had).
- **The forecasts and the crossings say what goes on:** what was re-encoded, a settlement that
  made the Passage whole and one on Leptonic Substrate with only that; and the Passage's panel,
  under decay, when matter begins to dissolve (η 37.5) as well as when it is gone.
- **The Passage section shows what is** (`void rev.value`), as do the Kinetic Lance's strike
  section, a warship's attack button and the Halo Siphons' shut button: a component with state of
  its own is not re-rendered by `@preact/signals` while its props are the same objects, and the
  game's state changes in place. After the Passage the section still said "Under way: 0%".
- **Checks:** `unit/passage` and `browser/passage` (new; the browser check found the stale
  section), `unit/starving-cool` (new), `unit/end-of-matter` (the Migration past a drained hole);
  `unit/invariants` accepts a leptonic settlement on a world that is gone; `unit/flow` plays the
  first seed from 1000 whose stable game lives to the Long Flow (seed 1000's now fails its will at
  η 54.7, as it nearly did before: resolve 20 at η 50); `browser/fates` keeps to the Tide in the
  last four decades before each crossing (short of energy, the autoplayer took a turn ten times
  longer at η 37.8 and crossed the Great Decay before its screen could be seen).
- **Balance:** with the timing, the Migration and the cooling (before the pace and the Dark Era's
  cooling), 900 games: 428 survive, 210 victories (431 / 133 before the Passage); decay 160 / 450
  (190), 55 wins (14); stable 159 / 239 (141), curvature 109 / 211 (100). The decay games lost
  were mostly Recurrences (176 to 105) that now fade in the Dark Era, or lose their will in a
  starving Black Hole Age, with many more minds carried across than before (one game 101 to 83
  where it had been 86 to 45). With the pace and the Dark Era's cooling, as it stands: 175 of 300
  standard competent games survive, 62 victories, a Degenerate Age of 73 turns; 900 games 530 /
  219 / 74 (431 / 133 / 75 before the Passage). By fate: decay 221 / 450 (190), 65 wins (14);
  stable 169 / 239 (141), 112 wins (95); curvature 140 / 211 (100), 42 wins (24). Of the 900,
  456 end as before. The Long Thought wins 174 (98 before), the Aeon Seed 45 (35); Silence 164
  (211), the Fade 143 (161), the Will Fails 63 (97), Recurrence 311 (298). Survival rises far
  past the noise: most of it is the autoplayer living through the end of matter and the Dark Era
  that it used to starve in (stable and curvature gain as much as decay), not the rules growing
  kinder. Whether the game is now too easy is the player's call (the survival question was open
  already). Lattice-led (`tools/sim.ts 300 standard lattice`): the Quiet Lattice in 86% of stable
  games, 76% of curvature ones and 57% of decay ones (5% before: the Passage carries the Lattice
  through the Great Decay); 236 of 300 survive (146).


## The Thinning (13 Oct, part 3-3)

The last decades of ordinary matter now thin what is still made of it.
- **When:** if protons decay, from η 37.5, as matter begins to dissolve in earnest (systems already
  dissolve one by one from there), to the Great Decay at η 39; under curvature radiation from η 87,
  the brown dwarfs gone and the worlds evaporating, to the Great Evaporation at η 89.5; never if
  matter is stable. The share of matter gone runs evenly over those decades (`thinShare`): a third
  by η 38 under decay.
- **Structures still made of matter fail**, each with the chance that keeps the share standing at
  the share of matter left, and the Record names what went, a line a settlement ("Aster: the
  matter is thinning. Deep Mine and 2 × Solar Array have decayed away."). Decay-proof
  structures do not fail, nor anything at a settlement that made the Passage.
- **Mines and skimmers bring in less:** what they make, times the share of matter left.
- **A system dissolving before the Great Decay** (decay only): what was re-encoded there goes on as
  leptonic at once (its Kin, its sleepers and half its Lattice lost, counted once for the Great
  Decay's report) and drifts to the nearest black hole with spin left, with a harvester for its
  spin, as the Migration takes the rest at the end; what made the Passage drifts whole. Before, it
  stood on its dissolved world, its mines still working, until η 39. (Tried in 3-1 without the
  drift, stranded with nothing to draw on: 15 decay survivals of 450 lost.) It joins a vault of
  ours there only of its own form: first built, a passed settlement merged into one of ours still
  made of matter in a hole's Deep, which kept nothing of it at the Great Decay (one game lost 107
  minds that way; 900 games lost 25 victories of 219).
- **The forecasts** name what of ours is still made of matter, with nothing to go on, or around
  what will (Leptonic Substrate, a Bastion Shell), before the Thinning and during it, with the
  share gone.
- **The Codex** says where it bends: it spreads the decay evenly over a decade and a half, where a
  real decay with one lifetime would be exponential. The Manual describes it under both fates.
- **Checks:** `unit/thinning` (new).
- **Balance:** 173 of 300 standard competent games survive, 58 victories, a Degenerate Age of 73
  turns; 900 games 522 / 205 / 74 (530 / 219 / 74 with the Passage): decay 210 / 450 (221), 53 wins
  (65); stable as before, game for game; curvature 143 / 211 (140). 760 of 900 end as before. The
  Thinning costs what it should, a little: settlements that had not made the Passage lose their
  matter before the end.

## Leaving a hole, and the Horizon form (13 Oct, part 3-4)

After matter the black holes are the only sources, and they do not last: harvesters drain their
spin, and the small ones evaporate first. The Black Hole Age's "move as small holes evaporate" now
has a way to happen.
- **Drift** (a leptonic settlement's panel, where its hole is failing it or it is at none): to the
  black hole with the most spin to give (100 at least) that will not evaporate within 5 decades,
  the nearest of equals, for 5 energy for each structure it takes along (at least 10), once a
  turn. It joins our vault there (only one of its own form), with a harvester for the hole's spin
  if we know how. What is leptonic gathers energy only at a hole (Penrose Harvesters, Hawking
  Collectors), so a settlement that made the Passage on a world can go before the end. The forced
  moves keep their rule (the nearest hole with spin left): the Migration at the Great Decay, and a
  system dissolving before it. The first try sent a drift to the nearest hole with spin, and vaults
  hopped between small holes they drained in a turn or two.
- **The Horizon form** (Horizon Writing, 900 insight after Horizon Cognition; speculative): a
  leptonic settlement in a hole's Deep is written into its horizon as a project in its queue, 40
  industry and 4 for each mind, 5 energy for each structure paid when it begins; while it is
  worked the settlement makes 70% of its energy, matter, insight and accord. Written in, its minds
  cost a tenth of their upkeep and do a quarter of their work, with no tempo strain, and each
  Thread that can live there has room for 6 more, and 6 again for each decade of the hole's mass
  in Suns (15 at a hole of 28 Suns, 42 at one of a million). It is bound to its hole: it cannot
  drift, and a hole drained of spin or within 5 decades of evaporating cannot take the writing.
  When its hole evaporates it is written back out, leptonic, the Lattice re-encoding at half (a
  quarter under the Last Horizon Protocols), and drifts on; if no hole will take it, it stays,
  leptonic. At the Last Horizon every horizon settlement is written back out, and the report says
  so.
- **The autoplayer** leaves a hole drained of spin, gone, or within 5 decades of evaporating
  (staying at one soon to evaporate while its Burst Catchers wait for the final burst), and a
  world once it has made the Passage. In the Black Hole Age it writes a vault into the horizon
  where its reserve would not last the turns left in the age at its net, at a hole with ten
  decades or more to go. It researches Horizon Writing only once something of ours is leptonic, and not in the age's
  last ten decades, when no hole could hold a settlement long enough (research draws on the
  reserve).
- **The forecast** of a black hole evaporating says a leptonic settlement can drift first, and
  what becomes of what we wrote into its horizon.
- **The Codex** says what is real (a hole's entropy, a quarter of its horizon's area in Planck
  units, about 10⁷⁷ bits for a hole of the Sun's mass; the holographic principle, 't Hooft 1993,
  Susskind 1995) and what is the game's: writing a mind there, its numbers, and room that grows far
  more slowly than the area does. The Manual describes both; the Sources add Bekenstein, 't Hooft
  and Susskind.
- **End Turn** (interface): a breath waits for the timers due at least every 40 ms. A breath was
  always a message to ourselves, which can run ahead of them: under load `browser/turn-slices`
  saw no timer tick in a whole throttled turn, and the synth's lookahead timer runs every 40 ms.
- **Checks:** `unit/leave-hole`, `unit/horizon-form` and `browser/horizon` (new);
  `browser/turn-slices` reports how long the timers waited. The harness line counts `horizon N`
  (settlements written in) and `drift N` (chosen drifts).
- **Balance:** 217 of 300 standard competent games survive, 69 victories, a Degenerate Age of 73
  turns; 900 games 639 / 226 / 74 (522 / 205 / 74 with the Thinning): decay 330 / 450 (210), 77
  wins (53); stable 170 / 239 (169), 235 of 239 ending as before; curvature 139 / 211 (143), within
  the noise. Drifts in 384 games, the Horizon form in 4. Under decay the vaults now drift to a hole
  with spin, the Heart above all; before, they starved at the small hole the Migration had found,
  slowed the pace to stretch the reserve, and came into the Dark Era short. Of the 450 decay games
  125 were saved (72 had faded, 41 had lost their will) and 5 lost. Survival is now 71% of games,
  up from 59% at 3-2 and 48% before the Passage: the player is asked whether that is too easy.

## The widest atoms (13 Oct, part 3-5)

Positronium now does something in the late game.
- **The window:** where protons decayed or space unmade matter, positronium forms from η 85 and
  decays near η 141 (Page & McKee's reference case): 14 Black Hole Age turns and 5 Dark Era turns
  at the Tide; 8 and 4 at a pace ten times slower, whose last Dark Era turn jumps from η 139.5 to
  192. Never under stable matter.
- **Positronium Weaving** (Black Hole Age, mind, 1,000 insight after Horizon Cognition;
  speculative): a leptonic settlement is woven through the positronium as a project in its queue,
  40 industry and 4 for each mind, 5 energy for each structure, 70% of its yields while worked;
  inside the window only, and not a settlement written into a horizon (bound) or still of matter.
  Woven, its minds cost a fiftieth of their upkeep and do a tenth of their work, with no tempo
  strain, and each Thread it houses has room for 30 more; it is bound to no hole. In the Dark Era
  Continuity falls half as fast for the share of our minds in the weave. A tech rather than the
  event's choice the plan gave: an answer given once would have closed it for good. It is there
  only where matter does not last (a new gate, `needsUnstable`: a question mark until the fate is
  known, then gone if matter is stable).
- **Leave the weave** (its panel; no research, no event): leptonic again at once, for 2 energy a
  mind, or what the reserve has left: never refused for want of it. (First built it was, and a
  vault woven in because its reserve was short could not afford to come out: one harness game
  ended in Silence at the decay.) Whoever is still woven through the atoms when they decay ends
  with them, the Record naming each settlement; one with no one left goes.
- **The countdown:** a forecast of the decay in turns at our pace (the HUD counts it in the Dark
  Era too), a danger while anything of ours is woven; the turn before, "The Widest Atoms End"
  asks once more (Leave the weave, all of it; Watch them end).
- **Positronium Nets** (the same research; in a settlement no longer of matter, inside the
  window): 40 energy each over the window, little at first and most near the end, the same
  whatever the pace; then the never-ending annihilation, 20 more, half the turn before each turn.
- **"The Widest Atoms"** no longer says that nothing we do can touch them.
- **The autoplayer** researches the weaving only in the Black Hole Age's part of the window once
  matter is gone, where its reserve would not last to the decay at its net (six turns or more
  before it); weaves a vault in on the same test (four turns or more before it, and before η 130);
  leaves when the decay is within two turns; strings nets before η 130 from spare energy (its
  reserve above four fifths of its room), after the room its minds need: they pay back mostly
  near the decay, after the Last Horizon, whose Continuity counts the reserve saved. Research that can never be of use in a game (Horizon Writing where matter is stable or in
  the age's last ten decades; the weaving where no positronium forms, after the decay or in the
  Dark Era) is never taken, even when its list is done, and is put down if it was, its progress
  kept. First built, it went on researching the weaving into the Dark Era after the atoms had
  decayed, the Great Work getting half the insight meanwhile: five Long Thought victories of 450
  decay games lost. Refusing what is only not yet of use, its list done, cost curvature games
  too: insight left idle is banked at half.
- **The Codex** gives the spread of the dates, says that minds woven through the atoms are the
  game's speculation and that taking the positrons from unmade matter is a bend; Adams &
  Laughlin's book is in the Sources. The Manual describes it all.
- **Checks:** `unit/positronium` and `browser/weave` (new); `browser/research-fate` counts the
  weaving among the projects that depend on the fate (four before it is known; three go where
  matter is stable). The harness line counts `weave N`.
- **Balance:** 217 of 300 standard competent games survive, 69 victories, a Degenerate Age of 73
  turns; 900 games 636 / 226 / 74 (639 / 226 / 74 at 3-4): decay 330 / 450 and stable 170 / 239
  ending exactly as before, game for game; curvature 136 / 211 (139), its wins as before; 893 of
  900 end as before, the rest knife-edge curvature games that the research's timing tips. The
  weave in 2 games: it is a refuge for a civilization short of energy in the window, which the
  black holes now seldom leave one. The first builds lost 5 to 9 victories, all the autoplayer's
  research and its nets (above).

## Harder (14 Oct, the player's word)

Asked whether the game should be harder now that 71% of autoplayed games survive (since 3-4 the
vaults drift to the Heart and live off its spin, where before they starved at small holes), the
player: "make it harder pls". Two changes, each grounded, neither undoing the drift or the Passage:

- **The dark costs what it should** (`sim/continuity.ts`, new). In the Dark Era an empty reserve
  costs Continuity 10 a turn, not 5: with nothing to spend, nothing is left to correct the errors
  with (erasing a bit costs at least kT ln 2, even at the horizon's 10⁻³⁰ K; Landauer 1961, now in
  the Codex with Dyson and Krauss & Starkman). Error-Correction Arrays keep the pattern of their
  own settlement's minds and sleepers: our loss is the mean over our settlements, weighed by who
  is where. Before, every array anywhere multiplied the whole civilization's loss, so arrays in
  many settlements took it to nothing: in harness games with ten settlements Continuity stopped
  falling altogether. A turn still costs 2.2 before anything keeps it; the Long Sleep leaves 0.35
  of that, the weave half for its share. The HUD's Continuity tip says what a turn costs now, and
  the Manual has the rules. On its own, 300 games: 186 survive (217), 68 victories (69); The Fade
  23 → 56.
- **Swarms go on to our settlements.** A part sent after one of our ships, finding the ship gone
  (moved on or lost), goes on to the nearest settlement of the ship's people, as the first swarm's
  part does, a swarm of its own from then on, which feeds there and strikes the settlement as any
  swarm (where they have just settled the very star, an ark come down, it turns on them there);
  back to its swarm only if they have no settlement (or live in Communion). This is the
  harsher version offered on 11 Oct, which then cost 18 to 30 of 300 games. The ship's and the
  swarm's panels and the Manual say so. On top of the first, 300 games: 167 (186), 67 victories;
  Silence in the Degenerate Age 12 → 23, The Will Fails 5 → 14.
- **Checks:** `unit/continuity` (new: a turn's cost, the arrays by settlement, the sleep, an empty
  reserve, a whole turn in the dark); `unit/hunt` for the new rule, the old one where we have no
  settlement, and a part turning on a settlement founded where it was. `browser/systems-tab` sets
  the Tide before it places its collision stars: the game it autoplays now slows to the slowest
  pace just before, and the next turn, a hundred times longer, outlasted its "long" star.
- **Balance:** 167 of 300 standard competent games survive, 67 victories, a Degenerate Age of 71
  turns; 900 games 520 / 218 / 72 (636 / 226 / 74 at 3-5): decay 251 / 450 (330), stable 164 /
  239 (170), curvature 105 / 211 (136). Victories as before (the first Last Garden among them).
  Games now end across the ages: of the 380 defeats, 39 in the Dusk, 73 in the Degenerate Age,
  139 in the Black Hole Age and 129 in the Dark Era. For comparison, the Harsh setting had 198 of
  300 before these changes, and `main`'s game 456 of 900.

## The stable fate's late game (14 Oct, part 3-6)

Where protons are stable, matter outlasted the black holes and simply stayed, cold, for ever: the
ruler showed iron stars and tunnelling collapse, and nothing came of them. Now the matter has
three more things to do, with the dates checked against the papers: Caplan 2020 (MNRAS 497, 4357;
black dwarfs of 1.16 to 1.35 M☉ explode as their cores turn to iron, 10^1100 years at 1.35,
10^1600 at 1.24, 10^32000 at 1.16, about 1% of stars, if protons do not decay) and Dyson 1979
(everything iron by 10^1500 years; matter tunnelling into black holes between 10^(10^26) and
10^(10^76)). New: `sim/deeptime.ts`.

- **A few heavy dwarfs.** The galaxy's white dwarfs were 0.45 to 0.9 M☉, and none could ever
  explode. Now about one in 30 is born 1.16 to 1.35 M☉ (about 1% of the galaxy's stars, as Caplan
  counts), by a hash of its mass draw: nothing drawn, so every seed's galaxy is otherwise as it was
  (the check compares the generator's random state).
- **Black dwarf supernovae** (matter stable, in the Dark Era): each heavy dwarf explodes in the turn
  that passes its date, the heaviest first (between Caplan's three masses the dates follow a smooth
  line in log η): its worlds are blown away, and whatever we had in its system with them; an
  iron-cored dwarf is left (Caplan's likelier remnant). Burst Catchers elsewhere bank a share of
  the flash by distance, all of it within 10 ly, once a turn each from the nearest. The first is an
  event ("The Last Flashes"); each known one is forecast with its date.
- **Iron stars** (10^1500 years): nothing is left to fuse or burn. Fusion Plants make nothing and
  can no longer be built, and a Hearth with nothing local to draw on loses its "stored fuel and
  salvage". An event; a forecast. A stable Dark Era had lived on fusion for ever; now, as in the
  other fates, it lives on what was saved.
- **Tunnelling collapse** (10^(10^26) to 10^(10^76) years): each system's matter, its dead star and
  its worlds, tunnels into black holes that evaporate within the turn, at a time of its own in that
  span that no one can foresee (a hash per system: which of Dyson's estimates holds is not known,
  and the game spreads them, which the Codex says). What is of matter there is lost; a leptonic
  settlement on a world goes on in the system's Deep; Burst Catchers bank the flash. By 10^(10^76)
  no matter is left. The first is an event ("The Matter Goes"); the forecast names what is still
  made of matter.
- **The Passage opens where matter is stable**, once the fate is known: matter does end, if
  unimaginably late. Its panel says when the collapse can begin.
- **Forecasts in deep time:** a date too large for years carries its η (`Forecast.dueEta`); the
  HUD counts the turns to it at our pace on the deep-time calendar and writes "at 10¹⁵⁰⁰ years" or
  "at 10^(10²⁶) years".
- **The autoplayer** (stable, in the Dark Era): begins the Passage two turns before everything is
  iron (until then matter still pays its way), rushes it the turn before with matter about to be
  worth nothing, builds Leptonic Substrate in time for the collapse, and Burst Catchers. Its old
  rule counts decades, which cannot work where one turn spans so many.
- **Texts:** the stable fate's introduction to the Dark Era, the deep-time ruler (black dwarf
  supernovae added), the Codex (the physics and where the game bends it; Caplan in the Sources),
  the Manual.
- **Checks:** `unit/stable-dark` (new); `unit/scorch` builds its galaxies with the heavy dwarfs,
  as a new game does.
- **Balance:** 144 of 300 standard competent games survive (167 at "Harder"), 61 victories (67),
  a Degenerate Age of 71 turns; 900 games 460 / 209 / 72 (520 / 218 / 72). Decay is as before
  game for game (449 of 450 identical, all 450 the same outcome); curvature 106 / 211 (105; the
  heavy dwarfs are there in every fate, which moves a few games); stable 103 / 239 (164). Where
  matter is stable the dark is now a finite budget, as in the other fates: of its 239 games The
  Long Thought 80 (89), Recurrence 5 (57), The Fade 79 (37), Silence in the Dark Era 21 (2). The
  autoplayer never sleeps and reaches the dark on whatever reserve it happens to hold; a player
  can prepare (stores, Coldminds, the Long Sleep, the Passage before the iron). The new version
  as a whole now stands where `main`'s game does (456 / 203 of 900).

## The look of what is not matter (14 Oct, part 3-7)

What outlasts matter had looked like what it replaced: a small lit box in the Deep, the habitat
ring round a world, the same ring on the map. Display only (no rule changes; the harness is not
run). New: `render/fields.ts`, `browser/leptonic-look`.

- **A leptonic settlement is drawn as its fields:** thin glowing filaments along the lines of a
  tilted dipole field, a standing wave round its middle in the colour that says whose it is (the
  selection circle takes its place, as it does the habitat ring's), and motes caught in it that
  bounce between the mirror points and drift round, as charged particles do in a planet's
  radiation belts. Additive, breathing slowly on elapsed time, in the age's accent. In the Deep it
  replaces the box hull; round a world (a settlement that made the Passage before the end) it
  replaces the habitat ring, and the world's city lights go out: the settlement is not on it any
  more. What stands there shows in it: more shells for what houses minds, a current loop for each
  Field Store, a wide cage for Burst Catchers, lines strung far out for Positronium Nets; a
  Bastion Shell is a cage of field lines round its hole. Another civilization's, in its colour: a
  Chorus's lines breathe as one, the Lattice's are laid out exactly.
- **Minds written into a horizon** ride the hole's photon ring: marks like glyphs travelling round
  just outside it, and two thin arcs further out, in the colour of whose they are.
- **The positronium** (from η 85 to its decay): a few vast, faint ellipses about a centre far
  outside the system, the middle ones crossing it, barely moving; brighter, in the age's neon,
  where our minds are woven through it.
- **The galaxy map:** our settlement ring takes a style by what the settlement is made of: a
  standing wave for fields, travelling arcs for a horizon, a wide soft ellipse for the
  positronium (`aForm`).
- **The Thinning:** what is still made of matter (the Dyson swarm's panels, the habitat ring, the
  Deep's hull, a magnetic shield) is eaten away in blocks as the share of matter gone grows, with
  glowing edges, and motes drift off the worlds and the collectors.
- **The stable fate's deep time:** past 10^1500 years the worlds are iron grey, faintly metallic,
  and so are the dead stars (and the core a black dwarf supernova leaves); the turn's black dwarf
  supernovae and collapses ring on the map (16 at most).
- **Quality:** the system view reads the setting for the first time: fewer filaments, motes and
  ellipses on Low (a vault's field, 5,952 / 3,696 / 1,080 segments and 220 / 110 / 40 motes on
  High / Medium / Low), and colour past white, for the bloom, only on Medium and High.
- **Texts:** the Manual ("How they look"), the Codex (the look is invention, borrowed from
  magnetospheres and current loops).
- **Checks:** `browser/leptonic-look` (each tier; the horizon, the veil, the map's forms, the
  Thinning, a Passage world, iron, a supernova's ring on the map, the fields at the same moment
  after two seconds at 30 and at 144 frames a second).

## The films (14 Oct, part 4)

A film as each age begins and as a game ends, every frame drawn by code: the player's
"programmatic beautiful ones". New: `src/film/` (`draw.ts`, `films.ts`, `cue.ts`, `player.ts`,
`export.ts`), `film.html`, `tools/film-render.mjs`, `ui/screens/Film.tsx`, `browser/films`.

- **The look:** an ink line that draws itself, a timecoded reel (frame corners, mono labels, a
  shot counter, a timecode in η and years, cut on the beat), and hatched, stippled, grained
  illustration; the game's black skies, each age's accent, Big Shoulders Display titles, Spectral
  narration, IBM Plex Mono figures. Each film is laid out once for its size and quality (fewer
  strokes and dots on Medium and Low), then draws any moment from its time alone: the same moment
  is the same picture at any frame rate.
- **The set (16):** the Long Dusk; the Last Light; into the Black Hole Age, the Great Decay and the
  Last Warmth (its words and its first shot by the fate: a world coming apart, a neutron star
  cooling, or bursting); the Great Evaporation; the Last Horizon (the dark's iron or its
  positronium, by fate); and one for each ending: the Long Thought, One Voice, the Quiet Lattice,
  the Aeon Seed, the Last Garden, the Hunger, Recurrence, Silence, the Fade, the Will Fails. The
  words are the game's own, each age's introduction and each ending's epilogue, and nothing more.
- **Its sound:** a cue for each, made as it plays: a drone on the film's root and its fifth, a bell
  on each cut, the reel's tick on each beat, a chord under the title. The film keeps time with
  the cue's audio clock (with no sound, with elapsed time); the music steps back under it.
- **Where they play:** beginning a game (then the age's introduction), each crossing (then its
  report), each ending (then the outcome, whose music waits for the film). In a layer of its own,
  outside the interface's zoom; the game's view stops meanwhile. A click, Space, Enter or Escape
  skips one, or its Skip button, which has the focus; Enter under a film ends no turn. Settings:
  Films on or off (off to begin with where the system asks for less motion). The Codex's "Films
  seen" plays again any film seen in any game.
- **Videos:** `tools/film-render.mjs <film> <out.mp4> --size= --fps= --ffmpeg=` draws every frame
  at its exact time from the Vite dev server's `film.html` (never built into the game), renders
  the cue offline and encodes H.264 and AAC; videos are never committed. The 10-second test piece
  (the Long Dusk, 1920×1080 and 1080×1080) went to the player.
- **Fixes along the way:** the crossing, outcome and introduction screens take the focus on their
  titles; a game loaded with a crossing's report unread opens it again.
- **Checks:** every check runs without films (`?nofilms`, the default in `lib.cjs` and the
  playtest) unless it asks for them; `browser/films` (the film on a new game, its words as text,
  Skip with the focus, Enter skips it and ends no turn, the Codex plays it again and Escape
  returns there, off in Settings, the same frame after two seconds at 30 and at 144 frames a
  second, all 16 films drawn).
- **Two checks made sure of what they measure** (`turn-slices` failed in the full run, `a11y`
  twice in four runs after it):
  - `browser/turn-slices` needs a turn longer than the 40 ms after which a breath waits for the
    timers. Six times slower through the DevTools protocol, its turn had come down to about 40 ms,
    and a CPU slowed so is paused in windows (one turn took anything from 4 to 158 ms), so a
    timer in its middle was luck. Now every slice is made to take 4 ms (`__stel.slowSlices`): the
    turn takes about 170 ms, the timers get 8 turns in it, and they never wait more than about
    35 ms (now checked: under 100).
  - `browser/a11y` read where focus was 400 ms after a window closed. Focus comes back a frame
    later (`useFocusOnOpen`), and a frame of the map drawn in software here can take 600 ms; on a
    device with a GPU it takes a few. It now waits for the focus, up to 3 s, on opening too.
- **End Turn on a slowed CPU** after Parts 3 and 4 (`tools/turn-timing.cjs`, CPU four times
  slower, 40 turns of seed 8919): the turn's own work 20 ms at the median and 85 at worst; the
  longest it runs without the browser getting its turn 13 ms at the median and 20 at worst (31,
  72, 14 and 34 after part 2). From the click to done, 0.8 s at the median: drawing the map in
  software.

## The survey reveal (14 Oct, part 4)

Looking into a system our ships have just charted, its worlds come in one by one, as in Endless
Space 2: display only, no rule changed. New: `ui/hud/RevealCard.tsx`, `browser/survey-reveal`.

- **What it shows:** a ring of light leaves the star; then each world in orbit order (the one the
  view was entered to look at first): its orbit fades in, it stands as a silhouette, and a line of
  light sweeps down it, leaving its real look behind (`uReveal` in the planet shader); its rings,
  fields and the habitats round it come with it, a belt's rubble as the line passes. Only then do
  its name and the pointer find it. A card names the world being charted: its kind, temperature,
  water, how habitable, room for Kin, and last what the survey found there, with its plate. About
  1.2 s a world and all of them within about 8 s (a world with a find takes two turns, for its
  card). Its clock is the view's elapsed time: the same at any frame rate.
- **When:** on entering such a system by any way in (the survey's Look, the map, a list), once
  each; never by itself after a turn. Leaving it, another system, or another game ends it.
- **Controls:** Skip, and Skip all (the other systems just charted then open with their worlds);
  Enter and Escape skip it and never end the turn underneath it; a world picked from a list
  before its turn brings them all at once. Settings: Survey reveals on or off (off to begin with
  where the system asks for less motion). The card sits low in the middle, the messages stacking
  on from it; on a phone it hangs under the top bar, the messages below it; in the magnifier mode
  it has its place in the column, with the prompts.
- **Checks:** `?nofilms` turns the reveals off too (every check but those that ask for films);
  `browser/survey-reveal` (Look plays it; the worlds and their names wait; the card names each
  world; Enter skips it and ends no turn; Escape skips it; Skip all; off in Settings; the same
  2 s in at 30 and at 144 frames a second; its place in the magnifier column).

## Up at /next/ (14 Oct, part 5)

The new version goes up beside today's game: https://m1omg.github.io/Steliterate/next/.
- **The `next` branch** is a copy of `claude/epic-wozniak-lyhulf`. Its Pages workflow
  (`.github/workflows/pages.yml`) checks out `main` and `next`, builds each, and puts the new
  version's build at `/next/` without its own copy of the archive, which the root already serves;
  it runs on a push to either branch (no longer on the old live branch). `main` keeps its own
  workflow until the player says: until then a push to `main` builds `main` alone and takes
  `/next/` down until the workflow runs on `next` again (HANDOVER, Traps).
- **Saves:** the new version's first saves go into `tools/saves/` (`*-next.json.gz`), and
  `savecompat` loads them by the player's path and plays them to the end of time, as it plays the
  older build's through the checks' legacy path. "Saves are sacred" holds for them from here.
- **The design** (`DESIGN.md`) says what the new version is: the other civilizations playing the
  same game (section 8, without the "light simulation" and "not rivals on a scoreboard" of
  before), the free energy every civilization spends, the reserve's home, life after matter and
  the stable fate's deep time, the Conquered defeat, the films and the survey reveal.
- **The films' cost, measured** (the plan's last measurement; `__stel.filmFrames(id, times, w, h,
  quality, true)` gives each moment's drawing time, a pixel read back so the drawing is done):
  at 1920×1080 a frame takes 17 to 23 ms at the median on every quality, Medium 22 to 32 ms at
  the 95th percentile (four films, 96 moments each; software rendering here, no GPU). The quality
  barely matters: the cost is the full-screen work (grain, glow, vignette), not the strokes; in
  the game Medium also draws at most 1.25 pixels a point to High's 2. A film's first frame takes
  up to 0.3 s while its layers are made, and the first in a page up to 2 s.

## The new hulls in their own paint (14 Oct)

- **The player's picks** from the Higgsfield sheet ("Picket A. Breacher B. Hunter A, Lance B."),
  cut out by `tools/process-sprites.mjs`, which can now cut only the ones named.
- **Which hull a fleet wears:** its heaviest warship's (Aegis, Breacher, Hunter, Warden, Picket);
  a Kinetic Lance shows its own only with no other warship to escort it. In a system's view every
  warship now draws as one (it had looked for a Warden or an Aegis only).
- Display only. `unit/hulls` is new.

## The Archive of Everything dearer (14 Oct, the player's choice)

- **Why:** the Quiet Lattice was far the easiest ending. A Lattice-led player (`lattice` strategy)
  won it in 214 of 300 games (stable 89%, curvature 73%, decay 61%). The player chose "Dearer
  Archive": it costs 6,000 insight (was 1,500). The other Works are unchanged.
- **At 6,000:** 74 of 300 (stable 65%, curvature 21%, decay 4%), about as often as the competent
  player wins anything (23%).
- **The competent player:** 900 games 461 / 214 / 72 (460 / 209 / 72 at 3-6), within the noise;
  by fate decay 248 / 450 (73 wins), stable 107 / 239 (101), curvature 106 / 211 (40).

## Ships see what they pass (14 Oct, part 1b)

- **The rule:** a fleet under way sees, with the eyes it has when stopped, every star near the
  stretch it flew this turn (a survey ship three times as far, a Picket twice). A survey ship under
  way at the edge of what is known takes one long-baseline look a turn: the three nearest stars no
  one has seen. Each civilization's fleets see for its own map.
- **Seen is only seen:** charting still needs a stop, nothing is found on the way, the void's
  outliers stay hidden, and a Kinetic Lance has no eyes. One message a turn names what was seen.
- **How much:** in 12 autoplayed games about 34 stars a game were first seen under way, all in the
  Dusk (of about 145).
- **Checks:** `unit/en-route` is new. `unit/evap` and `unit/fates` watched the universe through one
  seed's game and broke with no rule wrong (a swarm striking during the evaporation; a curvature
  game ending before the Black Hole Age): the first clears the swarms, the second plays the next
  seed when a game ends early or its turn runs past the moment checked.
- **Balance, and the harness's noise.** 900 games 420 / 164 / 70 (461 / 214 / 72 before); by fate
  decay 237 / 450 (65 wins), stable 86 / 239 (78), curvature 97 / 211 (21). That looked like a
  cost, so the noise was measured: the same rules with only the neighbours' dice reshuffled (their
  streams seeded under another key, `civX`) give 429 / 179 / 71 at `9516abc` and 440 / 177 / 69
  at `d92849a` (444 / 160 / 70). Two runs of the same rules differ by up to 32 survivors and 37
  victories in 900, and only 313 to 333 of the 900 end the same way (this change: 371). So
  survival is unchanged (445 on average before, 442 after), and victories may be about 3 points
  lower, at the edge of the noise. The sight for our own ships only: 439 / 195 / 71.

## The event plates, all fifteen (14 Oct)

- **Painted with Krea** (Nano Banana Pro, each with one of our graded plates as its style
  reference; prompts in `docs/plans/plates.md`), looked over for letters and physics, and graded
  by `tools/process-art.mjs` like the rest: Superflare, A Derelict Ark, Rust in the Belt, The Last
  Flare, We Are Not Alone, The Embers Dim, The Proton Question, Not for Ever and The Stars That
  Would Not Cool (one plate), The Long Flow, Whispers at the Horizon, An Archive of the Dead, A
  Cold Engine, Ghosts in the Archive, A Tomb and Light in the Halo.
- **Retaken:** A Tomb (its first was lit like daylight under a dim red sun: now red twilight, the
  slabs rimmed toward the sun, long shadows toward us); Light in the Halo, three tries to give the
  dead galaxy below its true shape, an elliptical (the merger remnant the game's galaxy is), not a
  spiral.
- **Check:** `unit/plates`, every event's own plate and its age's painting are there (a missing
  plate would show only the age's painting, so nothing else would notice).

## The stable fate, a little softer (14 Oct, the player's word)

The player asked to soften the stable fate a little, back toward half surviving, by a lever true
to the physics. Since its late game (3-6) the iron ends all income, and most of the new losses
came between the iron and the collapse: civilizations arriving with almost nothing stored, at a
fast pace, their Passages unfinished.

- **Substrate outlasts the collapse.** A settlement still of matter with Leptonic Substrate or a
  Leptonic Confluence goes on when its system tunnels into a black hole, as it does at the end of
  matter in the other fates: its minds on the substrate kept, leptonic, in the Deep; its Kin,
  sleepers and whatever has no leptonic form lost. The collapse takes baryons (Dyson 1979), and
  field-held electron–positron structures are not baryons, the game's own reason they outlast
  proton decay; the collapse forecast already said such minds go on.
- **Earlier warnings.** The iron, collapse and heavy-dwarf forecasts appear from the Black Hole Age
  on, once the fate is known, with how many turns into the Dark Era each falls at the Tide; the
  iron's says nothing comes in after it.
- **The autoplayer takes the Long Sleep** (Dyson's hibernation, already in the game) once
  everything is iron, if its reserve would not last the age and no Great Work would be done first.
  A player could always do this; the harness's player did not.
- **A bug:** a Great Work finished in the turn Continuity reached nothing was announced, and then
  the game was lost to The Fade anyway. The Works are now checked first, as the turn did them.
- **Checks:** `unit/stable-dark` (the collapse with and without substrate; when the autoplayer
  sleeps), `unit/great-works` (a Work finished as Continuity runs out). Texts: the collapse event
  and the Manual's stable paragraph.
- **Balance:** 900 games 444 / 160 / 70 (420 / 164 / 70 with the sight under way): stable 110 /
  239 (86; 74 wins), 46% (69% before 3-6); decay and curvature identical game for game. 300 games:
  153 / 63 / 72. With the neighbours reshuffled: 440 / 177 / 69, stable 105 / 239.

## The films, second cut (14 Oct, the player's word)

The player on the first cut: "A GOOD START but they need a LOT MORE work", with a video as the
level to reach and not a style to copy: "create something as sophisticated and as pretty, but in
the game's art style". All sixteen films are rebuilt.

- **The reel** (`src/film/reel.ts`, `reel2`): scenes on a beat grid crossfading or zooming into
  one another; notes placed anywhere in the frame as real text (a diagram's labels; aria-hidden,
  the narration says what they show); heavy paintings made a slice a frame while a film plays
  (`Lazy` jobs) or at once when a moment is drawn on demand, so every moment draws the same picture
  however it is reached.
- **The painting kit** (`src/film/paint.ts`): stars' discs with limb darkening, granulation,
  faculae and spot groups; worlds painted from a map (warped continents, a locked world's baked
  face and frozen far side, cloud, towns as points of light on the night side); skies by
  temperature with the galaxy's band; an old elliptical galaxy by its de Vaucouleurs profile with
  streams and globulars; a banded brown dwarf; a black hole lensing what is behind it (the
  point-lens equation); and what is too cold to see by its faint heat, in a thermal camera's
  magma-like palette (`heatOf`), said so on screen. `src/film/hr.ts` grows a generation of stars on
  the Hertzsprung–Russell diagram (Kroupa's masses, the textbook's relations, Mestel's cooling);
  `src/film/holes.ts` holds what the films of the holes and after share (rings and paths bent
  round a shadow, quanta, settlements of fields, the pairs curvature makes).
- **The Long Dusk** (48 s, eleven scenes): the embers going out; the galaxy round the Heart; its
  star-making as a curve; the H–R diagram from η 7 to now; a red dwarf's flare up close; the locked
  world, its towns at the night's edge; a ship leaving.
- **The Last Light** (47 s, nine): the last red dwarf turning blue and shrinking to a white dwarf;
  the corpses as specimens; dark matter warming an ember; two brown dwarfs into a new star, two
  white dwarfs into a helium star; the galaxy casting its remnants out; the proton's lifetime.
- **The Black Hole Age** (49 s, in three versions by fate): matter decaying (a loupe on one
  proton: p → e⁺ + π⁰, π⁰ → γγ), the last neutron star cooling below a hole's Hawking glow (η 30.1
  for ten Suns, by the game's law) and the nuclei sliding to iron, or a neutron star bursting by
  curvature; then the holes: our collectors' light bent round one, Kerr's ergosphere and the
  Penrose process (up to 1.21 back for 1; up to 29% of a hole's mass is spin), lifetimes ∝ M³, a
  small hole's last flash as its people leave, a Bastion Shell of fields.
- **The Great Evaporation** (32 s): the last world unmade by the pairs space's bending makes; every
  world and dead star going in turn; a settlement of fields going on; the holes left; the Heart.
- **The Last Horizon** (45 s, two versions): the last hole's last flash; settlements of fields and a
  reserve nothing fills; a photon of that flash stretched as space grows; positronium, one atom
  with the old observable universe a dot at its middle, spiralling in until about η 141; a ruler of
  η rescaled again and again. With stable matter: dead stars as cold as the sky (2 × 10⁻³⁰ K),
  nuclei settling into iron, a black dwarf supernova (Caplan 2020), the matter tunnelling at last.
- **The ten endings** (26 s each, `src/film/endings.ts`), on their epilogues' words: the Long
  Thought (thoughts spaced ever further apart; Dyson's chart, a finite store and the thoughts
  adding up past it); One Voice (five Threads braided over and under into one gold strand; the
  crowd's upkeep coming together as one mind's); the Quiet Lattice (the others writing and letting
  go; the record a turning lattice, repairs walking along it; one record opened that nothing asked
  for); the Aeon Seed (the pattern cut round the Heart like a record; rings carried out past every
  scale; Penrose's aeons with their light cones, the last light crossing the seam at 45°; the next
  universe's first light, mapped as ours is, with faint rings in it, as Penrose looked for in
  ours); the Last Garden (an iron world; the garden under its dome, the Kin awake, frost and the
  cold berths, green again); the Hunger (a murmuration crossing a world's night side, the lights
  going out behind it; ember to ember); Recurrence (a star, a dead star, a hole, a bound atom and a
  clock going out; Arnold's cat map bringing a star and its world back after twelve steps, labelled
  a toy that does exactly what Poincaré says; a red sun come round again); Silence (the network
  going dark; a settlement cooling by its heat with no answer to our calls; our light going out,
  redder and fainter); the Will Fails (a full Field Store and its gauge; the Threads stopping one
  by one); the Fade (the pattern thinning, cycle by cycle, to something small still going round).
- **Sound:** every film's cue rings a bell on each scene's cut with a soft chord under each scene
  (`SPECS`, and `FATE_SPECS` keyed `id:fate` where a fate's version cuts on other beats);
  Recurrence's comes back to the note it began on.
- **Tools:** `tools/film-render.mjs` takes `--fate=` and `--jpeg`, and waits out a page reload by
  the dev server (a frame depends on its time alone).
- **Videos sent:** the Long Dusk and the Black Hole Age (decay), 1920×1080. No ending's video goes
  out unasked.

## The Degenerate Age's film: darker as it begins, its remnants cooling (14 Oct, the player's word)

The player on the second cut's Degenerate Age: "this looks absolutely awesome", with two asks:
"maybe a little bit more dimming when the era starts in that cutscene" and "the glowing remnants
should be visibly cooling with stated temps lowering as the time goes by", and "Save the current
version as well in case if I don't like the slightly changed one".

- **Saved:** the version first sent is `src/film/saved/lastlight-v1.ts` (commit `4e1e80e`), not
  imported and so not in the game; one import in `films.ts` brings it back. Its video went to the
  player. (A tag would not reach GitHub from this session: no tag has.)
- **Darker as the age begins:** the last red dwarfs elsewhere in the sky go out one by one while
  the last one burns out in the middle, and the sky of the dead darkens from the Dusk's end to a
  third of it. The dark that is left stays dark, and the rest of the film keeps to it.
- **The corpses cooling:** in the dark that is left, the white and brown dwarfs redden and fade as
  we watch. Among the specimens a clock runs their age from a million years to a hundred trillion,
  and each cools by the game's own laws (`dwarfCoolingK` for a white dwarf of 0.6 Suns: Mestel's
  cooling, then the crystallised core's; `brownCoolingK` for a brown dwarf of 0.05, Burrows' fit;
  the residual 7 × 10⁶ K / √t for a neutron star): its colour is a blackbody's at its temperature,
  and once it is too cold to see, its faint heat in the thermal palette, stepping down from cream
  to violet as it goes on cooling. Their temperatures are stated under them as they fall (the white
  dwarf 16,300 K to 47 K, the brown dwarf 3,200 K to 39 K, the neutron star 7,000 K to 0.7 K); the
  pulsar's beams fade as it spins down; the black hole stays at 6 × 10⁻⁹ K.
- **A check made sure of what it measures:** `browser/films` waited a fixed 3.8 s after Begin for
  the Long Dusk's first narration (at beat 2.5, 1.7 s in), but the film's first frame takes 2 to 3 s
  here while its paintings are made: the line came 2.8 to 4.9 s after Begin on this build and the
  one before alike, so it had passed by luck. It now waits for the line, up to 10 s.

## The films on a tablet: smooth, with the music silent under them (15 Oct, the player's word)

The player: "cutscenes are very slow on tablet and sound crackles at times especially during them
plus regular background music plays during cutscenes, pls fix".

- **What was measured** (a tablet's screen, 1280×800 at 2× with touch, so Medium: a frame of
  1600×1000; the CPU slowed four times through the DevTools protocol):
  - The films' pictures (skies, galaxies, stars, worlds) were painted on the thread that draws
    the frames: the Long Dusk's took 0.8 s before its first frame and 6.2 s more as it played, up
    to 2 s at a time as a scene began (1.3 s at 7 s, 2.0 s at 24 s, 1.7 s at 31 s); the Last
    Light's 1.8 s and 1.9 s. The warming between frames (3 ms a frame on Medium) could not keep
    up on a slow device, so each scene stopped the film while its pictures were made.
  - The music did not stop under a film: it only stepped back to an eighth of its volume
    (`duckMusic` 0.12), the recording playing on.
  - A film's sound made all its voices at once as it began: the Long Dusk's 119 oscillators,
    waiting in the sound's graph from the first second.
  - A turning world painted itself pixel by pixel every frame: 11 ms for a world 500 pixels
    across here, 15 ms for one seen by its heat (four times that on the slowed CPU).
- **Painted in a thread of their own** (`src/film/paintWorker.ts`): the game lays the film out as
  before but leaves its pictures to a worker, which lays out the same film at the same size and
  paints them in the order the film needs them, sending each as it is done (a bitmap, or a world's
  tables and picture; `src/film/transfer.ts`); the page takes each as it comes and draws frames
  meanwhile. The film begins once its first scene's pictures are there, its sound and its clock
  together on the next frame drawn; the dark screen says "PREPARING THE REEL" if that takes a
  moment. The frames are the same as before: all sixteen films drawn from pictures painted there
  hash the same as from pictures painted on the page. A world's tables are handed over whole,
  not copied (copied, they had stopped the page for half a second on the slowed CPU). Where a
  browser has no workers with canvases of their own, the page paints as before.
- **Turning worlds about twice as fast:** each map point's colours in the star's light, the
  towns' light and the sea's glint are worked out once, only the disc's own pixels are kept, and
  each is written as one word: 5.8 ms for the 500-pixel world (from 11), 6.0 ms by its heat (from
  15). The pictures are the same (stills of four films against the build before: no pixel differs
  by more than 1 of 255).
- **A device that cannot keep up** (frames more than 45 ms apart for a second) draws the film with
  a fifth fewer pixels each way, as many times as it needs, down to three quarters of a pixel a
  point; its words are text over it and stay sharp.
- **The music is silent under a film:** it fades out, the recording pauses, the synth schedules
  nothing and a recording due to start waits (`music.hold`); after the film the recording carries
  on from where it was and fades back in.
- **A film's sound makes each note three seconds before it sounds** (`playCue`), not all at once:
  34 voices by the Long Dusk's second second, of its 119. The exported videos' sound is made the
  same way, all at once (`renderCue`), and is unchanged.
- **Checks:** `browser/films` waits for the film to begin (its pictures come from their thread
  now), and checks that the music is silent and paused under it and back after it, that its
  voices come as they are due, that slow frames bring the resolution down, and that pictures
  painted in their own thread draw the same frames as on the page, in all sixteen films.
- **Measured after** (the Long Dusk played through on the same tablet's screen, the CPU slowed
  four times): the page stopped for a third of a second or more 10 times during the film before
  (up to 0.45 s, as scenes began), and not once now; the film's last second is the game's map
  drawn after it, the same in both. Receiving the pictures costs the page no long task (a
  DevTools trace). Frames came 200 ms apart at the median before and 67 now, mostly the fewer
  pixels: this container draws in software, so its frame rates measure the software, not a
  tablet's GPU, which was not measured.
- **A check made sure of what it measures:** `browser/survey-reveal` gave the switch into a
  system's view 2 s to show the reveal's first moment; drawn in software here the switch takes
  0.8 to 3.3 s (the build before alike), so it failed on both. It now waits up to 15 s; the
  reveal's clock is the view's, so its first moment is still caught.

## The purple oval: its source, and the galaxy's own light (15 Oct, the player's word)

The player, with a screenshot of the map: "why this weird purplish blob around most of the
playfield?", then "oh it doesnt dispay in firefox and its in orig version too, i get it was
supposed to be for ambient light likely? implement something but...prettier pls" and "pls do
track down the source".

- **The source:** the post chain's grade (`post.ts`) added a lift to every pixel, `(0.004,
  0.0035, 0.004)`, a little less green than red and blue. The renderer's neutral tone mapping
  takes the darkest channel of a dark colour off all three (a dark grey becomes black), so what
  was left of the lift was red and blue only: a dark magenta, and the vignette made it an oval
  over the middle of the screen. Read from the frame (Chromium): the empty sky 2,0,3 in the
  middle and 1,0,2 at the edge as it was; 0,0,1 everywhere without the lift; 2,0,3 everywhere
  with the lift and no vignette. It had been there since the first rendering (28 Sep), in the
  galaxy and in every system; Firefox likely loses the small difference between the channels on
  its way to the screen (not checked here: there is no Firefox in this container).
- **Gone:** no lift. The empty sky is black, in the galaxy and in a system.
- **The galaxy's own light** (the player picked it: "The galaxy's own light"): the glow of its
  billions of red dwarfs too faint to be seen one by one, warm, lying where its stars are: the
  shared envelope and its brighter middle, each ancestral galaxy's remnant, the streams as faint
  arcs, the globular clusters. Each glow is flattened as the stars are and looks flatter as the
  view tilts toward edge-on. Seen from close by, among the stars, there is no glow: it fades in
  as the view draws back. It dims as the stars go out, as the stars drawn above it do (full in
  the Dusk, a tenth in the Degenerate Age, barely there in the Black Hole Age, none in the Dark),
  in their tint. A few dozen soft sprites (`galaxyView.ts`, `buildGlows`), made from the world's
  own layout without a random draw: nothing to slow a phone, and no seed's galaxy changes.
- **In both versions:** today's game at the main address (on a branch of its own from `main`, at
  the player's word) and the new version at `/next/`.
- **Check:** `browser/sky`: the empty sky black in every channel, far out and in a system; the
  glow there and warm when the view is drawn back; none close by among the stars; none in the
  Dark.

## Smoother films in every browser, and sound that does not stutter (15 Oct, the player's word)

The player, after the films on a tablet: "it's much better in Chrome. Thing is, Firefox runs it
very slow. Well, I mean the cutscenes. The game itself is choppy but playable in Firefox, but
smooth in Chrome. But there is a little bit of choppiness in Chrome and Vivaldi as well. And the
sound does crackle". Asked what the crackle is like: "Irregular pops or stutter", and "Also
outside the films". Asked about today's game: "Yes, fix main too".

There is no Firefox in this container. Chromium drawing its canvases without the graphics chip
stands in for it, as Firefox often draws them.

- **The judder in every browser: the film's clock.** A film took its time from the sound's clock
  (`currentTime`), which moves in steps of its buffer: 23 ms here, with the large buffers that
  keep the sound whole. Frames come every 17 ms, so one frame in four showed the same moment as the
  one before and the next jumped (34 of 120). The film now keeps time with the sound being heard:
  the output's timestamp, carried on by the page's clock to the moment each frame is shown
  (`audioClock`, `player.ts`). No frame repeats one before it, and from frame to frame the film's
  time moves with the page's to a tenth of a millisecond (the median). It is also the time of the
  sound reaching the ears: before, the picture ran ahead of it by the output's latency (72 ms
  here).
- **The vignette and the grain where they cost least.** Drawn into the canvas, they were two
  passes over every pixel of every frame. Without the graphics chip at 1920×1080, a frame of the
  Long Dusk took 38 ms with them and 17 ms without; the Last Light 39 and 11; the Last Warmth 35
  and 13 (medians). In the game they are now layers of the page over the canvas, which the
  browser puts together for nothing where it composes on the graphics chip: the same gradient,
  and the same grain tile blended the same way, stepping 24 times a second, held still where the
  system asks for less motion. Where the browser composes without the chip too, as this container
  does, each layer costs more than its pass did (frames 233 ms apart against 50). So a film whose
  frames come slowly tries them in the canvas for half a second and keeps whichever way came
  quicker. The exported videos and the checks' frames draw them in the canvas, as before.
- **A slow device comes down sooner.** It judges every half second (it was every second), by how
  slow the frames are: a fifth to two fifths fewer pixels each way a step, down to half a pixel a
  point (it was three quarters). The words are text and stay sharp.
- **Measured after:**
  - Drawn without the graphics chip at 1920×1080, the Long Dusk's frames came 50 ms apart at the
    median, 33 ms over its last six seconds, 960 pixels across. Before: 50 ms (67 at the slowest
    tenth), 1440 across.
  - On a tablet's screen with the CPU slowed four times: 33 frames a second, 33 ms apart at the
    median. Before: 12 a second, 83 ms apart.
  - The film's two long pauses at 47 s (0.7 s, the film ending and the game's map drawn after it)
    are the same before and after.
  - This container draws in software, so these numbers measure the software, not a real
    graphics chip or Firefox.
- **The music's stutter: played by the audio element itself.** The recordings went through the
  sound's graph (a `MediaElementSource`). Their samples crossed into it on the sound's own thread,
  resampled, and gave out when the browser was busy, in the films and out of them; this is known
  to be worst in Firefox. Now the element plays them through the browser's media pipeline, with
  buffers and decoding threads of its own (`src/audio/trackOut.ts`). Its loudness is its volume:
  the piece's level, fading in and out on a timer, times the music's volume (the slider, on the
  same curve), times the master's gain, so they play about as loud as before. The master's
  compressor no longer touches them (they are mastered already). Under a film they fade out and pause as
  before. Where a page cannot set an element's volume (iOS Safari reads it back as 1), the graph's
  route stays. The synthesized score stays in the graph, as before.
- **A lighter reverb.** The room's impulse was 5.5 s of stereo noise that every interface sound
  with an echo fed, heavy work for the sound's thread. It is now 3 s, with the same decay; past
  3 s the tail was 22 dB down and more, and it now fades out over its last fifth of a second.
  The interface's sounds share one way into it, made once, instead of two new nodes for every
  sound.
- **The stutter itself was not measured:** a sound card's buffer running dry cannot be heard or
  counted in this container. What was measured is the work taken off the sound's thread.
- **In both versions:** the sound in today's game at the main address too, on a branch of its
  own from `main` (at the player's word); the films are only in the new version.
- **Checks:**
  - `browser/films`: the film's time moves with the page's frame by frame, with no frame
    repeated; the vignette and grain layers lie over the frame, under its words; with frames as
    slow as here, it tried them in the canvas and kept the quicker way; slow frames bring the
    resolution down; under the film the recording's volume is 0.
  - `browser/music-route` (new): the recording plays by its element, and no sound makes a
    `MediaElementSource`; its volume follows the music's slider (70%, 35%, 0); ten sounds with
    an echo make only their tones' own nodes; under a film it is silent and paused, and plays
    again after.
- **Validated:** tsc and the build clean; the playtest passes; savecompat on the 8 saves; all 79
  unit checks; all 61 browser checks (`mobile` measured in the game's real fonts, `STEL_FONTS`).
  No rule changed, so no harness run.

## The project check (15 Oct, the player's word)

The player, after two compactions of this session: "please, do a comprehensive project check to
compensate". So everything was checked again from the ground up: the branches and what is live,
every check and the harness on both versions, and today's three batches read again from their
code by two reviewers, each finding confirmed in the code before anything was changed.

- **Found sound:** every branch's work is in `main` or here, nothing pushed is left out; no open
  pull requests or issues; the last Pages run put both versions live; the builds here make the
  very scripts the two addresses serve; `public/archive/` is untouched since it was made; the
  Pages workflow is the same on `main` and `next`.
- **No rule has moved:** 300 standard competent games play out game for game as at `d92849a`,
  all 300 (153 / 63 / 70), and `main`'s 300 as at its last rules change, all 300 (154 / 72 / 72).
- **Fixed in the films** (the new version):
  - **A film's clock ran on without its sound.** Where the output's timestamp is not to be
    trusted, the context's clock is carried on by the page's between its steps; it was carried
    on without end, so a sound that stopped (a suspended or interrupted context, a stalled audio
    thread) left the film running on in silence, then frozen until the sound caught up. Now it is
    carried on 250 ms at most, more than any buffer's step, and only while the sound runs.
  - **The grain moved under reduced motion** on a device slow enough to draw it into the canvas;
    the page's layer held still. Now both do, in the game's films (the exported videos as before).
  - **A film the painter thread could not lay out would wait for ever** ("Preparing the reel"):
    the thread's handler is async, so its error reached the page as no error at all. It says so
    now, and the page paints that film itself. No film does this today; it is a net for one that
    might.
  - **A film screen taken down by another way than its own exit** could still begin its sound
    after it was gone.
- **Fixed in the sound:**
  - **The synth's echo went into the reverb at full whatever the music's slider**, and on under a
    film. It now follows the slider (as loud as before at 70%, the default, so the mix is the same
    at every volume) and falls silent with the music under a film. Only heard where the synth
    plays: chosen in Settings, or where a recording fails or is slow to start. In both versions.
  - **A hold taken again within 0.7 s of one let go** (a film skipped at once, then another) was
    cut short by the first one's pause, part-way through the second's fade.
  - The graph's route (iOS) left its element's source connected when done. In both versions.
- **Fixed in the sky:** the galaxy's own light showed in the Dark in the enhanced and thermal
  views (the magnifier mode uses the enhanced one), a lavender haze at those views' floor for the
  stars drawn, and fifteen times its natural level in the Black Hole Age. It follows the natural
  light in every view now, as the CHANGELOG said it did. In both versions.
- **Seen and left as they are** (each a choice for the player, not a fault):
  - a slow device steps a film's resolution down and never back up, so a slow first few seconds
    (its pictures still being painted on a two-core tablet) can leave the whole film at half
    resolution;
  - one build tool (`source-map-js`, used only to build, never shipped to the player) has a
    reported flaw, a slow parse of a hostile source map; nothing here reads one.
- **Checks:** `unit/film-clock` (new): no frame repeats without a timestamp; a stopped clock holds
  the film within 250 ms, a suspended one stops it, and it goes on from there; the timestamp
  trusted, zeros and one ahead of the clock not. `browser/films`: the grain in the canvas held
  still changes a frame far less over one of its steps; the painter answers "failed" for a film it
  cannot lay out. `browser/music-route`: the synth's echo follows the slider and falls silent
  under a film; held, let go and held again, the recording still plays 0.35 s into the second
  hold and pauses once it has faded (the steps made without timers between them: see DEV-NOTES,
  "A check about timers' order"). `browser/sky`: no glow in the Dark in the enhanced and thermal
  views. The new parts of `music-route` and `sky` fail on the build before the fixes.
- **In both versions:** the three fixes that apply to today's game (the synth's echo, the iOS
  route, the glow in every view) went to `main` by PR m1omg/Steliterate#33, from a branch of
  its own (`claude/check-main`), and `main` was then merged into this branch, keeping this
  branch's code where the two differed, so that the PR from `next` into `main` the player will
  one day ask for merges cleanly (it would have clashed in the sound's code and the notes).
- **Validated:** the new version: tsc and the build clean; the playtest passes; savecompat on
  the 8 saves; all 80 unit checks; all 61 browser checks (in the game's real fonts). Today's
  game: tsc and the build clean; the playtest passes; savecompat on its 6 saves; its 49 unit
  checks; all 53 browser checks (in the real fonts).

## The game keeps its word (19 Oct, both versions)

The spec of today's game (`docs/REPLICATE.md`) noted every place where the game's text promised
one thing and its code did another, and a few rules no text told of. The player: "what are those
things? In regular version or /next?" All were in both. Asked, they chose to fix them in both,
the code made to keep each promise ("Code matches the text"); worlds to fall into brown dwarfs
and black holes as physics says, in new games ("Yes, new games only"); the ship discount's
missing charter made ("Make the charter"); for the unwritten rules, "Fix the bugs, document the
rest"; and one step of a hidden storyline that could not be reached made reachable, without
being told how.

- **The Long Record gives +1 Accord at each settlement**, as its description has said since the
  first version (it gave 0.5, then 0.25 from 4 Oct, when every source of Accord was halved). Its
  own line in the settlement's yields.
- **Hunger Studies reveals swarms within detection range and forecasts their paths**, as it says
  (it did neither: it only opened two dark charters and Decoy Beacons).
  - What we see, in every game: an awake swarm at a star we know, as ever; one under way only
    within the range our eyes chart stars at (settlements, Shared Watch stars, ships stopped).
    Until now every swarm under way showed, anywhere in the galaxy.
  - With Hunger Studies a sleeping swarm in range shows too: faint and slow on the map, "asleep"
    in its star's panel, a "nest asleep" chip on settling sites. Each swarm we see under way has
    its way drawn to where it is going, its panel says where and when it arrives (at 0.05 c in
    the Dusk, 0.5 c after), and the forecast of one coming for us has its date. Without it the
    forecast still warns, undated, of a swarm we see coming for us.
- **The Communion Charter: swarms merge into our Lattice instead of attacking us.** A swarm that
  comes to a settlement of ours under it, or sits at one when it is enacted, merges in as an
  absorbed swarm does, with no taming (Lattice as its size over 1.5, a Lattice Foundry), and
  Taint +8; the first swarm lets a ship under it be. (They already spared our ships and
  settlements; they never merged.)
- **Harsh: crueller crossings.** Each crossing takes a quarter more at Harsh: the Last Light's
  Kin, Echoes and Lattice, the Last Warmth's Kin beyond room, the Great Decay's Lattice and the
  minds the protocols carry over, the Last Horizon's Continuity and energy. The protocols still
  halve it.
- **Worlds fall into brown dwarfs and black holes too, in new games.** Gravitational waves drain
  every orbit, whatever it circles; the game had only dead stars of ordinary matter take their
  worlds in, a bend.
  - A new game carries a flag (set without a draw: every seed makes the same galaxy). In it a
    brown dwarf's world reaches the dwarf's tidal limit on the date its orbit's decay gives with
    the dwarf's true mass (about 10^16 to 10^20 years for its close, small worlds, in the
    Degenerate Age), is torn apart outside it (the Roche limit, some 0.003 AU) and rains onto it:
    a warmth a 120th of a white dwarf's (GM/R), over 10^14.8 years. A black hole's world (2 to 20
    AU; about 10^22 to 10^27 years) is torn apart far outside the horizon and gone within the
    turn ("one flash, then nothing"). A settlement on either gets off to the Deep, three in four,
    as from any world that falls in; the forecast warns ahead, a place lasts until then, and the
    Codex says so.
  - Saved games keep the bend: there such worlds never fall. The forecast no longer warns in them
    that one will (it did, after the Dusk, and nothing came), nor of a world around a star still
    burning (a collision star's falls when it dies).
- **Rules no text told of:**
  - a met demand lifts a Thread toward 80, and no longer pulls one above it down to 80;
  - a grown point is paid for only when it becomes a person (it was paid for and lost where
    there was no room);
  - what spare work makes counts in the coming turn's figures and in the energy net the turn
    reports (it went into the stores unreported);
  - in today's game, once matter is gone its upkeep is paid in energy, 1.5 a unit, as building
    is (a Lattice wore out each turn for want of it; the new version did so since part 3);
  - written into the Manual: starvation strikes three settlements a turn at most, those with the
    deepest deficit; without Merge Consent merges can repeat within a turn.
- **The Expansion Mandate**, a charter the code named (ships 20% less industry) and the book never
  had: Fusion Drives, 20 Accord, Kin +6, Coldminds −6, resolve +2. The autoplayer does not take
  it.
- **Small things:** the energy reading's low-reserve edge (energy under 15% of the reserve and
  falling) has its style, an amber edge; two tech flags nothing read are gone; the sleeper vault
  of a white dwarf with no worlds, in its Deep, reads "In orbit around …".
- **A hidden storyline:** one of its steps could not be reached as coded, since the first
  version; now it can (docs/spoilers). Its painting, unused since the first plates, is on its card.
- **Left as they are:** choosing the fate of matter at setup skips one draw, so the Hunger's nests
  of a seed differ from its "Unknown" game (changing it would move them in every such seed);
  today's game's unused `holdElements`; one way of life's clock drift, which comes to the same
  formula either way.
- **Checks:** `unit/promises` (the Long Record's accord; what is seen of the swarms, with and
  without Hunger Studies, and the dated forecast; a swarm merging under Communion; Harsh's
  crossings), `unit/fall-in` (a brown dwarf's world at its date, a black hole's within the turn
  and its settlement evacuated, the old rule in old saves), `unit/unwritten` (standings, growth,
  spare work in the figures, the Expansion Mandate), `unit/slow-ones`, `browser/hunger-sight`
  (the ways drawn and the "asleep" marks with the tech). `unit/late-sky` and `unit/evap` check
  both fall-in rules; `unit/evap` and `unit/ways` take the first of a few seeds the autoplayer
  brings to the Black Hole Age, as the rules move which one does.
- **Balance, the new version:** 156 of 300 survive (153 before), 65 victories (63), a Degenerate
  Age of 71 turns (70), within the noise; by fate decay 82 / 148, stable 44 / 81, curvature
  30 / 71. At Harsh, 300 games: 124 / 35 / 66 (114 / 29 / 66).
- **Balance, today's game:** 160 of 300 survive (154 before), 81 victories (72), a Degenerate Age
  of 72 turns; 900 games 476 / 244 / 71 (456 / 203 / 71). By fate: decay 193 / 450 (189), stable
  165 / 239 (168), curvature 118 / 211 (99). At Harsh, 300 games: 147 / 62 / 68 (140 / 52 / 70).
  Survival is within the noise. The victories come from the hidden storyline's step alone:
  without it the same 300 games give 160 / 72 / 72, victories as before (details in
  `docs/spoilers`).
- **In both versions:** today's game got the same fixes through its own code by PR
  m1omg/Steliterate#34 (`e827e2f`), from a branch of its own (`claude/promises-main`), and `main`
  was then merged into this branch, keeping this branch's code (`-s ours`, `11862d4`), so that the
  PR from `next` into `main` merges cleanly. Live on 20 Oct: the main address serves
  `index-B8kR8ow_.js` and `/next/` `index-BqvW8Zy9.js`, the builds validated here.
- **Validated:** the new version: tsc and the build clean; the playtest passes; savecompat on the
  8 saves; all 84 unit checks; all 62 browser checks (in the game's real fonts). `browser/fates`
  takes the first of the harness's seeds whose game lives to the Great Decay: seed 48514's now dies
  out at η 38.3, just short of it (a seeded check rides its game's course). Today's game: tsc and
  the build clean; the playtest passes; savecompat on its 6 saves; all 53 unit checks; all 54
  browser checks (in the real fonts).

## Falling worlds: rubble, flashes, shelters, and more worlds at black holes (20 Oct, both versions)

The player, 19 Oct: "make the black hole flashes harvestable"; a world falling into its star
"should then break up into asteroids and eventually be… accreted"; "even something that seems
like it's just a few years… can also be very energetic… So it should present an opportunity for
the civilization." And on what a giant's flash would do: "please calculate the effects because
I'm pretty sure that this would destroy the planets around the objects", with "molten planets
still stay molten" and "perhaps some measures may need to be taken to shelter from the big
injection of energy". From the list of 16 Oct, item 2: "Please, add more black hole planets and
find a way to quantify black hole accretion disk brightness." Both versions, new games only, as
the player answered; every answer is in the plan of 19 Oct
(`docs/plans/2026-10-19-falling-worlds-and-the-list.md`, part B).

- **A world of rock or ice breaks up.** At its dead star's or brown dwarf's tidal limit it
  becomes a ring of rubble (as the fragments around WD 1145+017 are today): an asteroid belt,
  drawn as one, named as it was, its core laid open (richness ×2), thinning as it rains in
  (1/(1 + t/τ) of it left: half at t = τ). It feeds its star exactly as before (the same draws,
  the same warmth for Disk Skimmers), and at 30τ the last of it falls in. Its panel calls it a
  rubble ring.
- **A World Falls** tells of the rubble. A third choice, **Take them apart**, is offered only to
  a civilization far down the Hunger's path, at Taint 60 and more (in the new version where one
  turns on the weak, `CORRUPT_AT`; in today's game where the others will no longer bind
  themselves to it): its people are not taken off; Matter +5 for each, Lattice +1 for every 3 at
  the capital (as it has room), Taint +8, Resolve −6, Kin standing −10. Not for the capital. (A
  choice can now be not offered at all, rather than greyed: the story screen leaves it out, the
  turn refuses it, the autoplayer skips it.)
- **A rocky world torn apart by a black hole** feeds the hole within the turn, a tenth of its
  mass-energy (5 × 10^40 J for an Earth), far too faintly to harm anything; Burst Catchers bank
  it: 250 each in its own system and out to about 2 light-years, less with the square of the
  distance beyond (`flashReach`: 10 ly × √(E / 10^42 J), a neutron star's burst being the
  yardstick).
- **A giant falls in a flash.** Its gas pours onto the star at the star's limit, the Eddington
  luminosity (32,000 Suns for each Sun of mass), until it is gone: a Jupiter onto a 0.6-Sun white
  dwarf 1.7 × 10^40 J, 19,000 Suns for 75 years; into a 10-Sun hole 1.7 × 10^43 J, 320,000 Suns
  for 4,400 years.
  - Worlds where a tenth of the energy they take in could drive off their whole mass boil away
    (an Earth within 1.9 AU of that hole's flash, 0.06 AU of the white dwarf's; rubble anywhere
    inside the melt line). The rest inside the melt line (where the ground passes 1,500 K under
    the flash, as `boilsUnder` judges a new star's light: about 4 AU at the white dwarf, 16 at
    the hole) melt: their air and seas boil off (a water-rich world's rain back), nothing lives on
    them after, and they freeze again as bare rock ("Flash-melted").
  - Settlements inside the melt line live only if sheltered. A tidally locked world shades its own
    night side: a **Flash Shelter** (50 industry, 20 matter; Deep Warrens or Night-side Shelters
    do as well). A turning world, a giant's clouds, a belt or the Deep: a **Shadow Shield** (140,
    70), a hollowed rock between it and the star, which also spares the world it stands over.
    Nothing on a world the flash boils away lives. One per settlement, no upkeep, only in such a
    game. They come from the Dusk, the Flash Shelter with the Deep Warrens research, the Shadow
    Shield with Orbital Industry: the plan had them with Burst Capture, in the Degenerate Age, but
    a white dwarf's close giant can fall in before the Last Light, when that cannot be researched
    yet. The giant's own settlement gets off to the Deep, three in four, into the flash.
  - Beyond the melt line nothing is harmed. Burst Catchers bank the flash: 250 each in its system,
    others out to its reach (a white dwarf's Jupiter about 1.3 ly, a hole's 41).
  - The forecast warns ahead: the date, how far out the ground melts, and what each settlement of
    ours there needs (with the research it comes with, if not yet done). A giant's flash pings
    the map.
- **More worlds at black holes.** In a new galaxy two holes in three get one to three more
  worlds, after everything else is generated, each hole from a draw of its own: every seed's
  galaxy is as it was with these added (10 seeds compared, 0 differences). Two in three close in
  (0.05 to 1 AU, as the pulsar PSR B1257+12's), the rest at 1 to 40 AU, widened by √(M/10) around
  a heavier hole; rock and ice, now and then a super-Earth (frozen from the start), a giant in
  four. With the world in three holes had before, about three holes in four have worlds. The
  Heart gets none (its crowded core flings worlds loose, and it would swallow one whole), the
  Wanderer keeps its own. A hole's worlds are drawn out by distance.
- **Disk luminosity**: a black hole's panel gives its disk's light in Suns, from what its
  collectors gather (a stellar hole about 6 × 10^-5 L☉ in the Dusk, 2 × 10^-13 after).
- **Texts:** the Codex on how a world comes apart, what a flash does, what lights a disk, and the
  bend: a neutron star's slow stream warms it only as a white dwarf's would (physics gives some
  1,700 times more). The Manual; the descriptions of the Deep Warrens research and Orbital
  Industry in such a game; the falling row of a world's panel says what becomes of it.
- **Census, 30 autoplayed games:** some 72 worlds break up in a game, a giant flashes about 3.4
  times (most at white dwarfs whose close giants' dates fall in the long first turn of the
  Degenerate Age, η 14 to 15), a rocky world at a hole about 1.3 times; the autoplayer lost a
  settlement to a flash in 3 games of 30. It does not build the shelters.
- **Checks:** `unit/falling-flash` (rubble, half at t = τ; a hole's rocky flash banked by
  distance, and in a system cast out; a giant's flash at a white dwarf: the boiled, the melted,
  every shelter and its lack, the Deep, the catchers near and far; a hole's giant's figures; the
  dark choice only at Taint 60; the shelters' build rules; an older save keeps today's rule),
  `unit/hole-worlds` (two holes in three, one to three each, two in three close, a giant in four,
  generated last, named on, drawn by distance, the old world's sunlight kept, none at the Heart or
  the Wanderer, none in an older save), `browser/rubble` (a world torn apart is drawn as a belt;
  its panel; a hole's Disk luminosity). `unit/young-dwarfs` leaves the new worlds and the holes'
  display orbits out of its fingerprint of generation (taken again on `7c0c763`, whose galaxies
  are `75efadc`'s, and equal there and here); `unit/outer` lets the hole worlds come last;
  `unit/dealings` keeps the raiders' clock in step, as the check's first game now plays out
  differently.
- **Balance, the new version:** 147 of 300 survive, 63 victories, a Degenerate Age of 68 turns
  (156 / 65 / 71 before). The new worlds re-roll every game from its first turn (0 of 300 the
  same), so a control run, the same new worlds with the old falls, measures the rules: 157 / 65 /
  69, against which they cost 10 games (44 lost, 34 won), within the noise; the autoplayer builds
  no shelters. By fate: decay 74 / 148, stable 39 / 81, curvature 34 / 71. At Harsh, 300 games:
  145 / 52 / 73 (124 / 35 / 66 before; the control 135 / 56 / 71, so there the rules gave 10).
  Moving the shelters to Dusk research afterwards changed no game (10 replayed, all the same).
- **Balance, today's game:** 149 of 300 survive, 80 victories, a Degenerate Age of 72 turns (160 /
  81 / 72 before), every game re-rolled, within the noise. By fate: decay 57 / 148, stable 51 /
  81, curvature 41 / 71. At Harsh, 300 games: 154 / 58 / 68 (147 / 62 / 68 before). 12 games
  replayed after the shelters moved: all the same.
- **Found on the way:** a turn in which many worlds fall at once (a check that leaps to the Dark
  Era) filled the map's few flash pings with giants, and a black dwarf exploding that turn went
  unmarked (`browser/leptonic-look`): each kind now has its own few.
- **Validated, the new version:** tsc and the build clean; the playtest passes; savecompat on the
  8 saves; all 86 unit checks; all 63 browser checks (in the game's real fonts).
- **Validated, today's game:** tsc and the build clean; the playtest passes; savecompat on its 6
  saves; all 55 unit checks; all 55 browser checks (in the real fonts). Its `browser/rubble`
  counts the belt's rocks itself: this game has no survey reveal to keep the count.
- **In both versions:** today's game got the same through its own code by PR
  m1omg/Steliterate#35 (`e4c77d7`; code `8133d7f`), from `claude/promises-main`, and `main` was
  then merged into this branch, keeping this branch's code (`-s ours`, `179e4ab`). Live on 20
  Oct: the main address serves `index-CnbCeqhO.js` and `/next/` `index-BForJQDi.js`, the builds
  validated here.

## Finds where they can be, and one sea for the text and the picture (20 Oct, both versions)

From the player's list of 16 Oct, items 7, 1 and 6: "I think I got a sub-ice geothermally driven
life event...about a planetless system, once, unsure."; "Should show open terminator seas."; and
"„All frozen“ water and cold but with visible seas?" The plan of 19 Oct (part C) had the causes.
Both versions, the same code.

- **Life Under the Ice only under real ice.** Every ice-shelled ocean is made with a buried ocean,
  the starless Drifts' too, and the find asked no more: in forty galaxies it fitted 178 worlds in
  Drifts whose Water row says "frozen through" at a few kelvin (seed 7's Drift 5167 II among
  them). It now asks for a buried ocean the Water row calls liquid (`buriedOcean`: around a star,
  not in a Drift, not on a world flung loose, not frozen through), on a world not falling into its
  star: none in the Drifts, 787 worlds around stars as before.
- **A find about a world that changed is dropped.** The survey finds things as ships arrive,
  before the universe moves on in that same turn, which can tear the world apart, swallow it,
  fling it loose or boil it, and a waiting find was never looked at again. Now, once the universe
  has moved, a waiting find whose world no longer fits it is dropped: the world loses its mark,
  and the find can still be made elsewhere. The survey offers nothing about a world already
  falling into its star. Worlds flung loose stay among its candidates (the plan left them out, but
  Warm in the Dark is found only on them).
- **Kept Warm by Its Neighbours** counted the Deep as a neighbour, so three worlds drifting in a
  Drift would do (181 in forty galaxies). It counts the worlds bound to a star: none in the
  Drifts, and a world needs three real neighbours (2,704 worlds still fit; 1,469 with only two no
  longer do).
- **One sea for the Water row and the picture.** The picture drew seas by rules of its own: an
  eyeball's by a ramp from 150 to 240 K and by its vitality, an ice world's from 263 K, a
  super-Earth's never. So a world the row called all frozen showed open seas (item 6: an eyeball
  at 95 to 224 K around a star just dead), and a hot locked super-Earth whose row read "open water
  along the terminator" was bare rock (item 1). Now one band, `seaBand`, gives both:
  - Under its star a locked world's ground is at its day side's figure, its warmest; away from it,
    as warm as the starlight falling there keeps it, T_day·f^¼, f the sine of the star's height
    (local radiative balance), and never colder than its night side. Water is liquid from 273 to
    373 K: ice where colder, boiled off where hotter.
  - The Water row reads it as before, and says when a sea under the star covers less than half of
    the day side: "a small open sea under its star, ice all round it" (253 of the 468 such seas in
    twenty galaxies). Our homeworld reads as it did: its sea reaches out to where its star stands
    20° up.
  - The picture draws it: open sea where liquid (in the low ground, as far as the water reaches,
    on a super-Earth and on rock given an atmosphere too), ice where colder, a pale crust of salt
    where boiled. Life colours the land only: a world that has died keeps its sea while it is warm,
    its land grey. A veil of steam only where all of a world's water has boiled (thinner the less
    there was); where part of the world is cooler, the water has gone there, and the hot ground
    lies bare. A world with air is lit a little past its terminator, so the seas of its twilight
    are not black. The thermal view and the lava follow the same profile.
  - The worlds of the two pictures: the super-Earth at 178 to 480 K shows ice on its night side,
    open sea where its star stands 6° to 21° up and salt flats beyond; the eyeball at 95 to 224 K
    is all ice. A hot eyeball (an ice world at 150 to 420 K) shows its ring of sea round a bare,
    boiled day side, no longer under steam.
  - Where it bends physics: a world's air and seas carry heat from under its star toward the
    terminator and flatten that profile; the game takes the day side's figure as the warmest
    ground and lets the starlight alone shape the rest.
- **Checks:** `unit/finds` (each wrong path: the Drifts, a world flung loose, one falling, the
  survey, a find whose world changed, and the same in a whole turn; on the code before it fails 12
  of its 14 steps, the other two being the controls), `unit/seas` (over 8,878 climates the band is
  where the ground is 273 to 373 K, its edges where it crosses them, and the row names it; the
  pictures' two worlds; the homeworld; every world with water in twenty galaxies). `unit/fates`
  plays the next seed when the stable fate's game crosses η 30 in a turn too long to show where
  the age begins, as it already did when a game ended before the moment it checks; today's game's
  copy learnt both, as its seed-1000 games now end early.
- **Balance, the new version** (300 standard competent games: survive / victories / Degenerate Age
  turns): 165 / 77 / 72 (147 / 63 / 68 before). The finds' tests change which find a survey turns
  up, and so nearly every game from its first finds on (30 of 300 play out as before); at Harsh
  the same re-roll went the other way, 136 / 38 / 68 (145 / 52 / 73 before; 32 the same). Both
  within the noise of real neighbours. By fate: decay 80 / 148, stable 43 / 81, curvature 42 / 71.
- **Balance, today's game:** 165 / 77 / 70 of 300 (149 / 80 / 72 before; 36 of 300 the same), at
  Harsh 150 / 59 / 71 (154 / 58 / 68; 43 the same): within the noise. By fate: decay 67 / 148,
  stable 63 / 81, curvature 35 / 71.
- **Validated, the new version:** tsc and the build clean; the playtest passes; savecompat on the
  8 saves; all 88 unit checks; all 63 browser checks, in the game's real fonts. The full run had
  both versions' suites and the harness on the machine at once, and a server restart: `films`,
  `music-route` and `lowvision` failed then and pass alone. `survey-reveal` failed on the build
  before this batch as well: the hundreds of frames its frame-rate step draws by hand hold up the
  browser's own frames for over 20 s on this machine now, so it waits for five of them before
  timing the next switch. `browser/fates` plays the harness's seeds in turn for every fate, as it
  did for the Great Decay, and takes up to twenty turns at the Tide to reach a crossing (the
  autoplayer's last slow turn can leave it far short).
- **Validated, today's game:** tsc and the build clean; the playtest passes; savecompat on its 6
  saves; all 57 unit checks; all 55 browser checks in the real fonts (`a11y` failed once with two
  suites running at once and passes alone; `browser/fates` as the new version's).
- **In both versions:** today's game got the same through its own code by PR
  m1omg/Steliterate#36 (`981e0f0`; code `b48562d`), from `claude/promises-main`, and `main` was
  then merged into this branch, keeping this branch's code (`-s ours`, `f08a951`). Live on 20
  Oct: the main address serves `index-Gsu1nkEh.js` and `/next/` `index-CSak4cHM.js`, the builds
  validated here.

## The pace: ten turns to a Tide turn (20 Oct, both versions)

From the player's list of 16 Oct, items 3 to 5: "Quick 10x is not Quick 10x here:" (two
screenshots of a flare clock, where Quick ×10's turn was a fifth shorter than the Tide's and paid
as much), "Worlds die in same amount of turns regardless of pace.", and "If a given pace becomes
unavailable the UI still stays with that pace highlighted instead of switching to the next possible
one." The plan of 19 Oct (part C) had the causes, and the player chose "Ten per Tide turn". Built
so, it showed what the plan had not: one Slow ×100 turn could cross the whole Dark Era, and the
victories had leaned on the old slow turns' overpay. Asked, the player chose "Dark keeps its
clock" ("one slow x 100 turn should not cross the entire dark era") and, for the victories, "Bring
them back". Both versions, the same code but for the size of the late yield (×1.125 here, ×1.4
in today's game).

- **One rule: a turn's share is the Tide turns of time it covers.**
  - The Tide's turn is 1, Quick ×10's exactly 0.1, Slow ×10's exactly 10 (`stepTime`,
    `tideTurnsAt`, `paceShare`). Each Tide turn is g times the one before (1.27 in the Dusk, 2.82
    in the Degenerate Age, 12.6 in the Black Hole Age), so a Quick ×10 turn splits the Tide's
    ladder in ten, `Tide × (g^0.1 − 1)/(g − 1)` (0.09 of the Tide's length in the Dusk, 0.06 in
    the Degenerate Age, 0.025 in the Black Hole Age), ten of them one Tide turn in years; and a
    Slow ×10 turn is ten Tide turns (in the Degenerate Age some 17,500 times the current one).
  - Until now a Quick turn was a tenth of the Tide at its date and a Slow one ten times, so the
    paces were never ten to one over any stretch: over the Degenerate Age Quick ×10 gave 6.1 times
    the turns, and Slow ×10 paid 10 for a turn covering 2.9 Tide turns of time (Slow ×100 paid 100
    for 5, Slow ×1000 1,000 for 7).
  - Over a whole age the shares add up to the Tide turns it holds, at every pace: 104.3 in the
    Dusk (105 turns at the Tide, 1,044 at Quick ×10, 15 at Slow ×10), 67.2 in the Degenerate Age
    when protons decay, 56.1 in the Black Hole Age, 37.7 in the Dark Era.
- **The Dark Era keeps its own clock** (the player's word). There a pace only halves or doubles
  the turn, as it always did, so the dark takes 76 turns at Quick, 38 at the Tide, 19 at Slow; but
  a turn now pays and costs the half or the two Tide turns it covers, where Slow ×10 paid ten and
  Slow ×100 a hundred (item 3's mismatch in the dark). Continuity is lost a turn at a time, as
  before.
- **No slow turn ends an age** (the player's word). On the ladder Slow ×100 is a hundred Tide
  turns, more than any age after the Dusk holds, so one turn could have ended it. A slow pace whose
  turn would reach the end of the age is now greyed out, and our turn is lived at the nearest pace
  toward the Tide that would not: Slow ×100 at most early in the Dusk, Slow ×10 until ten Tide
  turns are left. The forecasts count the turns the same way.
- **No turn runs past the end of its age** (the Dusk at η 14, the Degenerate Age where its fate
  ends it, the Black Hole Age at η 100, the Dark Era where its ruler reads 122), the calendar's
  turn at η 39 under a fate other than decay, or the Great Evaporation: it stops there, paid for
  the Tide turns it covered. So the Tide's own last turn of an age is a short one now.
- **Clocks and flares pay for the time they cover.** A flare's clock keeps its own sixths whatever
  the pace, each paying and costing the Tide turns it covers (a quicker pace cut them shorter,
  "turn n of 6" came round again, and each was paid as a whole Tide turn: the player's
  screenshots). So does a turn cut short as one of our stars begins its last flare (it paid 0.1
  with Quick ×10 chosen, 1 at the Tide). A new star's clock stays as it was, each turn lived in
  full, or a tenth of one when Quickening splits it: that clock is bought.
- **Upkeep:** a turn at our pace costs its machines and sleepers (and, in the new version, its
  warships) a whole Tide turn at least, and a slower one as much more as it is longer, as before;
  a turn a clock, a flare or the age's end sets costs the Tide turns it covers, as it pays.
- **The worlds wear by time (item 4).** Decline, freezing, core heat (the homeworld's in the Dusk,
  every world's after), seeded life, a swarm's bite, its rust and the rust's fading, the galaxy's
  free energy it drains, and what a tamed swarm brings (and its Taint under Communion) are each
  taken by the turn's share. So a world dies in ten times the turns at Quick ×10, in the same
  years; until now in the same turns at any pace. The Dusk wears worlds faster by its Tide turns,
  not its turns (at Quick ×10 that counted ten times as fast), and the freezing forecast counts
  turns at our pace.
- **The pace lit is the one the turn is lived at (item 5).** While ours is greyed (a clock, a
  flare or the end of the age sets the turn, or a slow turn would reach the end of the age) the
  nearest pace toward the Tide that is not is lit, and the turn is lived at it; ours keeps a dashed
  outline and is lit again by itself when it can, and the phone's pace button names the one in
  use. Every greyed pace says why. "Sleep deeper" no longer slows past what research allows.
- **The late ages richer** (the player: "Bring them back"). The autoplayer's victories had leaned on
  the old slow turns' overpay: in trouble it took the pace that paid most a turn, the slowest, and
  in the stable Degenerate Age of seed 1000 it was paid 1,383 Tide turns' income for about 20 of
  time. With honest turns it won 49 of 300 (77 before); held to the Tide, the old rules and the new
  win alike (21 of 113 games, 22 of 118), and in 62 games it no longer won, it had the Slow Ones’
  trust, but most lacked the 300 energy that begins the Aeon Seed, a settlement at the Heart, or
  Conformal Mathematics in time. So after the Last Light every source gives an eighth more energy
  and matter (`LATE_YIELD` 1.125: structures and the Hearth, and where to settle counts it), at
  every pace. Tuned on the harness: ×1.13 gave 84 victories of 300, ×1.2 91, ×1.4 122; a line
  through them puts 77 at ×1.13. Today's game had leaned on the overpay harder (49 victories at
  ×1.2, 105 at ×1.6): there two fifths more, ×1.4. A player at the Tide never had the overpay, so
  for one the late ages are now that much richer than before.
- **The autoplayer sleeps through the dark.** Where matter decays or space unmakes it, the stores
  built of matter are gone by the Dark Era: in 8 of 10 such games that faded (of 16 faded games
  looked at) the reserve could hold only 125, what the stores not built of matter hold, against 6
  to 95 energy of upkeep a Tide turn over the dark's 38. A Slow ×100 turn there had paid a hundred
  Tide turns' trickle (in seed 8919 of today's game 51 energy a turn from Halo Siphons giving
  0.5), so it never needed to sleep; on honest turns it faded (83 of 300 games at ×1.13, where 50
  had; 26 now). Now, where the reserve would not last the age and no Great Work would be done
  first, it takes the Long Sleep (a tenth of the upkeep, about a third of the Continuity lost)
  under every fate (`planDarkSleep`; until now only with matter stable once all of it was iron,
  and never in today's game). Of those 16 games, 11 now last or win. An autoplayer change, not a
  rule: the Long Sleep was always there for a player, and slept through, the dark costs a reserve
  a tenth as much.
- **Texts:** the pace tips ("10 turns for each turn at the Tide … each gathers and wears the worlds
  10× less, but its machines and sleepers still cost a whole turn’s upkeep"; in the Dark Era "a turn
  can only be halved … doubled"), the Manual's pace, flare and positronium paragraphs and the late
  yield in its Income paragraph, the flare chips, and every "a turn" of decline, freezing, seeded
  life, core heat and rust that means a Tide turn now says so.
- **The autoplayer.** In trouble it now weighs only the paces open, by what each nets for the Tide
  turns it covers, and goes no slower than the Tide before the Dark Era (in the new version, unless
  nothing pays at all once matter is gone): a slow turn now covers ten Tide turns with one turn's
  research and industry, and the first harness run of the batch, before this, had 139 of 300
  surviving and not one victory.
- **Checks:** `unit/ladder` (the ladder in every age and length; the Dark Era's own clock; shares
  and their upkeep; every age's shares adding up to its Tide turns at five paces, no slow turn
  ending one; the stops and the greyed paces at the end of each age, the calendar's turn and the
  Great Evaporation; the Tide's last turn; the forecasts' turns; the flare clock and the flare stop;
  the declines, the Dusk's acceleration, the Hunger; the dark's 76, 38 and 19 turns with Continuity
  a turn at a time; the late yield, and where to settle counting it; the autoplayer's Long Sleep in
  the dark under decay and curvature, and none with a reserve that lasts; Sleep deeper);
  `browser/pace-grey` (the lit pace, the dashed outline, ours coming back, and Slow ×100 greyed
  where its turn would end the age, the check now setting the fate of matter so that it knows).
  Updated: `unit/pace` (a flare clock now `--o--`; in the Degenerate Age Slow ×100 greyed, `oooo-`),
  `unit/clocks` (Slow ×10's first turn is 10^3.17 years), `unit/follow` (the follow-on star sized by
  our own turn), `unit/terraform` (seeded life at Quick ×10, 200 turns to 80%), `browser/terraform`
  (its tip now "+4% a turn at the Tide"), and in the new version `unit/battle-roles` (fleet upkeep
  by the share charged) and `unit/positronium` (a Net's share of the window with the late yield).
  `unit/fates` failed until a turn stopped at the Great Evaporation.
- **Balance** (300 standard competent games): 187 of 300 survive, 77 victories, a Degenerate Age
  of 103 turns (165 / 77 / 72 before); by fate decay 107 / 148 (42 victories), stable 39 / 81
  (29), curvature 41 / 71 (6), where 80, 43 and 42 survived, with 28, 32 and 17 victories; Harsh
  147 / 51 / 98 (136 / 38 / 68). The Fade ends 26 games (50 before), The Will Fails 3 (6). On the
  way: the honest turns with the Dark Era's own clock and no late yield gave 113 / 49 / 99; the
  late yield at ×1.13 138 / 84, ×1.2 150 / 91, ×1.4 180 / 122, all without the dark sleep. The
  Degenerate Age is longer in turns because the autoplayer no longer takes slow turns in trouble
  there: it lives the age at the Tide (67 Tide turns of time where protons decay, 47 where matter
  is stable, 131 where space unmakes it) and keeps time with new stars; a player at the Tide lives
  the same turns as before.
- **Validated, the new version:** tsc and the build clean; the playtest passes; savecompat on its
  8 saves; all 89 unit checks; all 63 browser checks in the real fonts (`films` and `music-route`
  failed once with two suites running at once and pass alone).
- **Validated, today's game:** tsc and the build clean; the playtest passes; savecompat on its 6
  saves; all 58 unit checks; all 55 browser checks in the real fonts (`a11y` failed once with two
  suites running at once and passes alone).
- **In both versions:** today's game got the same through its own code by PR
  m1omg/Steliterate#37 (`d2abd2a`; code `bd86639`), from `claude/promises-main`, and `main` was
  then merged into this branch, keeping this branch's code (`-s ours`, `95353de`). Live on 20
  Oct: the main address serves `index-huAXd3rX.js` and `/next/` `index-B8OkbgIN.js`, the builds
  validated here.

## Combat: battles fought out, tactics, and neighbours who fight back (20 Oct, the new version)

The player, 20 Oct: "right now I can literally be at war with a civilization, send spaceships into
their system and they won't even attack. Let's make a combat system. For now it can be an auto
resolve one, tho let's do custom tactics choosable as modifiers that would modify the damage
inflicted and damage received." Asked, the player chose a set of tactics to pick from, per fleet;
the new version only (today's game keeps its siege); "strike back" (in a war we begin, they come
for our settlements too, and the same in the others' wars); and tactics in every fight, swarms
too. The plan: `docs/plans/2026-10-20-combat.md`.

- **Why they did not attack.** A civilization we went to war on never built a warship (it armed
  only for a war of its own), and gathered what it had, dug in, at its one settlement nearest our
  capital; a settlement without a Defence Grid could not fire at all; and only warships took part
  in a battle, so a probe or a settler at an enemy's star was never fired on. A side's fire was
  spread over the other's hulls by what each had left, so every ship lost the same share each turn
  and all of them were lost in the same turn. And `state.battles` was written every turn, never
  shown and never trimmed.
- **Tactics** (`data/tactics.ts`, `Fleet.tactic`): every fleet with a warship fights by one, in
  every fight it is in, until told otherwise (Tactic, on its panel). Hold the line ×1 dealt, ×1
  taken (as every fleet fought before; a fleet from before holds it); Close in ×1.5, ×1.5; Stand off
  ×0.5, ×0.5, holding no siege, unable to storm or raid, and not dug in; Escort ×0.75 dealt, its
  warships taking the fire meant for its unarmed ships. A fleet without a warship holds the line.
  Built, Stand off first took ×0.35 (as offered): it then won every fight, four Wardens standing
  off beating five holding the line, so it takes ×0.5 like what it deals. Between two fleets Close
  in and Stand off set how fast a fight goes, not who wins it (six Wardens beat four in 4 turns
  closing in, 6 holding the line, 11 standing off); what makes them matter is what no battle
  silences (a settlement's guns hit a fleet closing in half again as hard), a swarm's odds, a
  siege, help on its way, and luck (fewer turns, fewer draws).
- **A battle, a round a turn** (`battlesTurn`, as before, everyone at once and the luck from the
  seed): every ship stopped at the star is a target, armed or not (a Lance in flight is not);
  every settlement fires with what it has, its people's mining lasers and mass drivers (0.5 and
  0.075 a person, at most 6) and its Defence Grids (8 each); a ship's fire is its strength against
  ships, dug in if fortified, by its fleet's tactic, and what reaches it its own fleet's share; fire
  falls on ships one at a time, the least hull left first (an Escort's unarmed ships last), so
  ships are lost one by one and a side fires less as it loses them. Each battle we are in is a line
  in the log ("Battle at X with Y: we dealt 7.3 and took 4.9. We lost a Survey Probe. They lost a
  Warden."), on the record with both sides' fleets, tactics, fire and losses (`Battle.sides`), and
  the map marks the star ✕. The record keeps 20 turns.
- **Sieges at any settlement, by either side** (`Colony.siege`): warships of a civilization at war
  with its owner holding its star (not standing off), with none of its owner's warships there,
  besiege it, whoever began the war; three turns, and it can be stormed (behind a Defence Grid or a
  Bastion Shell only with a Breacher), one settlement at a star a turn; the blockade drains its
  owner 12 energy once a turn for the star, however many settlements are there. Until now only the
  side that began a war besieged, and only at its front. Format 5 moves a war's siege onto the
  settlement it was held at; `tools/saves/70c2d07-seed1000-turn43-siege-next.json.gz` (a war of ours
  under way, made with the build before) is the save for it.
- **They fight back** (`fightWar`, the others' and our autoplayer's): at war, whoever began it,
  they arm (one that cannot build a warship learns Orbital Defense first) while their warships are
  under half again what threatens them; go for our ships at their stars once they and what stands
  there are at least half of them (holding out, standing off, keeps a siege from holding), else
  gather at their capital; with nothing at their stars, carry the war to the front of a war they
  began or strike back at our settlement nearest them once half again what stands there, and keep
  on once under way; pick a tactic for each fleet where it fights (escort with settlers aboard,
  close in at half again the enemy's fire, else hold the line where they must hold a siege or are
  dug in at home, and stand off anywhere else); bring a fleet outmatched two to one home; and
  storm at even odds or better. One that began a war makes peace once it has lost a settlement in
  it or cannot break a siege of ours, as well as after 30 turns or with its warships gone. What the
  side a war fell on takes is no Hunger act ("They began this war."). After a war both sides'
  warships go home, holding the line again.
- **Every other fight:** a swarm's (our attack × dealt, the hurt × taken, an Escort's warships taking
  its unarmed ships' hurt; the same draws whatever the tactic), a raid and an assault (force ×
  dealt, losses × taken, none standing off), and a siege of a neighbour without a civilization of
  its own (an older game's: their fire × taken, Stand off holding none).
- **What the player sees:** the fleet's panel has a Tactic row (each button's tip: what it does, in
  figures, and with an enemy at the star what it would deal and take there this turn at an even
  draw, `battleForecast`) and a Battle section (both sides' ships, tactics and guns, last turn's
  exchange, our siege of a settlement of theirs there with Storm and Raze, asking first); a star's
  panel has War here; a settlement under siege a chip; the fleet list a fleet's tactic; the war
  card our siege and theirs, and Storm and Raze in a war they began too. The Manual's fleet, war
  and raid paragraphs, and a new one on tactics.
- **Fixed on the way, by a forced war** (`--war=N` in `tools/sim.ts`: at turn N we go to war on our
  nearest neighbour; warlike fights it): the first run ended four games in twelve with every
  settlement of ours taken within twenty turns. Early on they are all at one star: they were
  besieged together, each drained 12 energy a turn, and all were stormed in one turn; the attacked
  side's fleet flew home and back as its odds changed; and its takings were Hunger acts. Hence one
  blockade and one storm a star a turn, a counter-attack that keeps on, the defender's cause, our
  warlike autoplayer making peace when it is losing, and fleets coming home after a war.
- **In games already under way** (the player: "make these changes apply to existing saves btw
  pls, my last one is pretty young so it's just 1 build behind"): all of it does, none of it waits
  for a new game. A fleet from before holds the line until given another tactic, the others take
  up their wars as `fightWar` says from the next turn, and a siege under way moves onto its
  settlement as the save loads (format 5); `tools/saves/70c2d07-seed1000-turn43-siege-next.json.gz`,
  made with the build live at `/next/` before this one, loads that way and plays to the end.
- **Checks:** new `unit/combat` (the tactics' figures; one ship at a time; every settlement fires,
  at a probe too; Escort; how fast, not who; a settlement's guns and Stand off's siege; sieges in a
  war either side began; one blockade and one storm a star; a format 4 save's siege; the others
  arm, research, hunt, close in, come home outmatched, strike back, make peace and go home; our
  competent and warlike autoplayers; swarms; the order of the fleets) and `browser/tactics`.
  Updated: `unit/civ-war` and `unit/conquest` (the siege is the settlement's; in a war they began
  we strike back), `browser/war` (the card's siege).
- **Balance** (300 standard competent games): 187 of 300 survive, 77 victories, a Degenerate
  Age of 103 turns, as before: our outcome is the same in all 300 games, and 299 are the same in
  every detail (in the other a neighbour no longer begins a war it could not win, now that a
  settlement fires back); Harsh 147 / 51 / 98, all 300 the same. Wars are rare in these games (a
  neighbour's in 4 of 300, ours never), so a forced war shows the system: at turn 40, warlike, 300
  games, 160 survive and 56 win, where under the old rules 121 and 47 did (76 of those died in the
  Dusk, a war they could not end for 30 turns, against 11 now); we took 66 of their settlements in
  40 games and lost 3 in 3 (4 and 2 under the old rules), and no game ends with us conquered (four
  in the first twelve did, before the fixes above). Without a war 84 games of 300 end in Silence;
  with one, 153 under the old rules and 101 now.
- **Validated:** tsc and the build clean (`index-CNIblMZ3.js`); the playtest passes (30/144 Hz parity
  2e-15); savecompat on its 9 saves; all 90 unit checks; all 64 browser checks in the real fonts;
  and a game saved by the build live before, continued from the title screen as a player's browser
  keeps it: its siege carried over, the Tactic row and the Battle section, and its next turn fought
  by the new rules (a scratch script, not kept). Today's game does not change.

## The survey reveal as a flight of the camera (21 Oct, the new version)

The player, 21 Oct, with a clip of Endless Space 2 showing a newly explored system world by
world: "this is how i imagine the reveal planetary system sequence...not ur version". Ours kept
the whole system in view while each world was scanned in, a card naming it. Now the camera flies.
Display only: no rule changed, and nothing saved changes.

- **The flight** (`SystemView.startReveal`, `REVEAL`): a look at the star while its ring of light
  goes out (1.5 s); a flight down to the first world (1.35 s), then from world to world (1 s,
  0.8 s with more than six), dust streaking past; and a while at each (10 s shared among them, 1.6
  to 2.3 s each, 1.1 s more where the survey found something). There the world is close and three
  parts lit, its star off to the left, as big on the screen as it is big, beside the caption (low
  in the middle on a phone held upright; in the middle of what the magnifier mode's column
  leaves), the camera turning and closing in a little while its scan sweeps it in. At the last
  world, where the star shines, the camera comes round its night side until the star rises over
  its right edge (1.8 s more; where a belt or the Deep is outermost, the outermost world comes
  last). Then back out to the whole system (1.7 s), its orbits drawn in from the star outward, the
  worlds' names back. The Deep is the star with its ring, seen from above; a belt a stretch of its
  ring with the star beyond (its rocks are drawn unlit: specks, not to be seen close up). About
  12 s for two worlds, 19 for four, 25 for eight.
- **Grounded, and where it bends:** each world is lit as it would be by its star (the sunrise from
  its night side is how it would look). The dust streaking past is for the sense of speed: real
  interplanetary dust is far too thin to see. The camera crosses a system in a second; it is a
  camera, not a ship.
- **The same at any frame rate:** where the camera is comes from the time into the reveal and the
  worlds' places alone (`cinePose`), and the rig is put exactly there every frame
  (`OrbitRig.setPose`). A flight goes round the star, never through it, and midway keeps out of
  its glare. The dust is motes fixed in space, each drawn back along the camera's way between two
  poses a thirtieth of a second apart.
- **The caption** (`RevealCard.tsx`): top left over the view, like a film's titles, the rest of the
  interface stepping aside until the flight is over (in the magnifier mode it stays, and the
  caption has its place in the column). At the star its name, its kind and how many worlds; at
  each world its name, then its kind, how it is to live on (room for Kin, or domes), its
  temperature, its water and what the survey found there, typed in line by line, then four bars
  filling for what each kind of settler would make of it (Livable, Power, Matter, Lasting, the
  lists' measures: Power and Matter against the best world charted, Lasting against the
  universe's age now), and a find's picture; on the way out how many were charted. A whoosh for
  each flight and for the way out, two soft tones as a world is charted.
- **Controls:** Next (the caption's button, Space, or a click or tap on the view) goes on to the
  next world (in a flight, the world it flies to is left as soon as it is scanned). Skip, Enter or
  Escape shows every world at once, the camera flying back out to the whole system (or to the
  world the view was entered for); Skip all, the other systems just charted too. A drag, a pinch
  or the wheel takes the camera from it where it is; picking a world from a list goes to it.
  Settings, Survey reveals, still turns it off (off to begin with where the system asks for less
  motion).
- **A backlit world's air** (`PLANET_FRAG`): seen from its night side with its star behind it, a
  world with air shows a bright ring round its edge, its air scattering the light forward (as
  Titan's and Pluto's hazes did, seen from behind by Cassini and New Horizons); none on airless
  rock. It shows in the sunrise, and wherever the view is turned toward the star past a world.
- **Checks:** `browser/survey-reveal` rewritten for the flight: the camera is the reveal's and the
  interface steps aside; the camera close to the world being charted (under 30% of the whole
  system's distance); the caption's lines and four bars; Space and a click go on to the next
  world; Enter skips, ending no turn, the interface back; at 30 and at 144 frames a second the same
  2 s and 6 s in, the camera's place too (the worlds where they were at the start in both runs:
  the switch into the view comes a frame sooner or later at one rate); Escape, Skip all, reveals
  off; a drag takes the camera where it is; in the magnifier mode the caption in the column and
  the interface staying.
- **Validated:** tsc and the build clean (`index-C9puCHR0.js`); the playtest passes (30/144 Hz
  parity 2e-15); savecompat on its 9 saves; all 90 unit checks; all 64 browser checks in the real
  fonts. Live at `/next/` since 21 Oct (`5890f97`, `index-C9puCHR0.js`). Today's game does not
  change.

## Four fixes from the player's screenshots, and a rush that finishes at once (24 Oct, both versions)

The player sent three screenshots named for what was wrong ("why is my warship yellow?", "the
planet exploration popup occurs while it's showing all the planets", "The world looks barren, but
it says two without domes even though its max temperature is less than freezing"), then a fourth
("Why is there even an option to rush a building which will complete in one turn?"), and asked
for all of it "to apply to existing saves without breaking them". It does: nothing saved changes
shape, so every change is in saved games the moment they load.

- **Our ships in our own teal** (`galaxyView.ts`, `systemView.ts`): on the galaxy map and in a
  system's view every ship of ours is drawn in the teal our systems are marked in, whatever its
  kind; what kind it is shows in its hull. Warships had an amber rim and an amber drive (settlers
  teal, the rest pale blue), and amber is a neighbour's colour (the Vaelun Hold's). The player:
  "All ours in our teal".
- **A find's card waits for the flight** (`Story.tsx`, the reveal signal now in `store.ts`): while
  a survey reveal flies through a system, an event's card does not open over it, nor swing the
  view away; it comes as the flight ends or is skipped. The flight's caption already names what
  was found on each world. (The card's own "Show <system>" had been opening the system and so
  starting the flight under it.) Space, Enter and Escape now always reach the flight while it
  plays.
- **Room for Kin without domes needs warmth** (`OPEN_AIR_K`, `tooColdForOpenAir`, physics.ts):
  only where even the warmest ground (the day side of a locked world, the mean of one that turns)
  averages at least −14.9 °C, 258.25 K, the yearly mean of Oymyakon and Verkhoyansk, the coldest
  towns people live in the year round. The player: "Oymyakon and Verkhoyansk … with yearly
  average temperatures around -14.9°C … So that should be the limit." It was 195 K, the line
  where a world is frozen hard, so a world of 97 to 235 K, every sea ice, offered "2 without
  domes".
  - Colder, nothing grows outside: Kin live there under domes, in the Warrens (Abandon the
    Surface keeps its six tenths of the world's room below ground), or under Orbital Lamps and the
    warming works, which lift a world over the line as they warm it.
  - The panel says "none: too cold outside, domes needed", its tip and the Manual give the line
    and where it comes from.
  - In a saved game a settlement whose room this takes loses Kin as from any shrinking of room,
    one at a time, or into cold sleep under the Lottery; no homeworld is under the line (60
    galaxies: the warmest ground of every one 356 K). At the start about one living world in five
    is (401 of 1,915 in 60 galaxies).
  - The look: the player's world is ice all over, lit by a 2,820 K red dwarf, so its ice is the
    colour of rock; "Keep the true light", so the ice now glints a little (a third of open
    water's), to read as ice.
- **A rush finishes at once** (`finishQueued`, `sim/queue.ts`, used by the turn's industry and by
  `rushBuild`): Emergency shifts said they "finish the first project now", but left it a breath
  short of done, to finish at the turn's end like anything else, so rushing a project due that
  turn bought only the industry it freed for the next. Now the building stands, or the ship
  leaves the slips, the moment it is rushed, and this turn's industry goes on to the next in the
  queue. The price is the same (the work left, in matter and a little energy).
- **Checks:** `unit/open-air` (no room in the open at 236 K, room at 307 K; the warrens' share;
  lamps over it; a rush done at once, one a turn); `browser/fleet-colour` (every fleet of ours
  teal on the map and in the home system); `browser/survey-reveal` (a find's card waits while the
  camera flies, Enter still skips, the card then). `unit/passage` and `unit/stable-dark` expect
  the rushed Passage done at once (the settlement leptonic before the turn ends).
- **Balance** (300 standard competent games, and 300 at Harsh): 184 survive, 79 victories, a
  Degenerate Age of 104 turns (187 / 77 / 103 before); by fate decay 108 / 148, stable 33 / 81,
  curvature 43 / 71; Harsh 141 / 51 / 97 (147 / 51 / 98). Within the noise: the autoplayer
  settles warm worlds first, and builds domes.
- **Validated:** tsc and the build clean (`index-vY0YBpb0.js`); the playtest passes; savecompat on
  its 9 saves; all 91 unit checks; all 65 browser checks in the real fonts.

## Warships: a list to send them from, and their attack against both (25 Oct, both versions)

The player, 25 Oct: "pls add the ability to choose systems from a list to military craft too and
a description of the damage vs both other civs and swarms as rn i have to choose stars to go to
for military craft on the map + the ship descriptions only describe the damage theyre better at,
dont be too verbose"; then: "for military ships also include a list of stars where friendly other
civs requested help". No rule changes and nothing saved changes.

- **Choose from list** on a warship's panel (and From Systems… on its idle card) opens the Systems
  window on a new tab, **Swarms and civilizations**: every star on our map with a swarm we can see
  (its size; asleep or awake) or a civilization we know (its name, at war, their first star), the
  nearest first, each with Send. Above the list, the fleet's attack against swarms, other
  civilizations' ships and their settlements. Without one on the map, the window opens as before.
- **Asked for help** heads that tab: every star where a civilization at peace with us asked for
  warships against a swarm (their plea, `swarm_plea`, still unanswered: "asks for help"), or
  where we promised them and have not yet fought ("help promised · 7 turns left"), with their name.
  Such a star is listed even off our map, as their message names it.
- **Every ship's figures** (the build list, and the tip of each ship on a fleet's panel) now begin
  with its attack against both: "Attack 3 against swarms and other civilizations" (Warden, Aegis
  8); "Attack 6 against swarms, 3 against other civilizations" (Hunter); "Attack 1 against swarms,
  2 against other civilizations' ships, 10 against their settlements" (Breacher; the Picket 1, 1,
  0.5). The others say Unarmed; the Lattice Spore hits back at 1 if a swarm comes for it; the
  Kinetic Lance is one strike at a settlement, in a war. In today's game, where a war is a siege
  and every warship strikes all three alike: "Attack 3 against swarms and other civilizations".
- **Checks:** `browser/warship-list` (the tips; Choose from list opens the tab with the swarm's
  star, its size and the fleet's attack; a plea's star under Asked for help, then promised with
  the turns left; Send gives the order).
- **Validated (the new version):** tsc and the build clean (`index-CfvQcZvC.js`; with Asked for
  help `index-D5FJQU1r.js`: `warship-list`, `systems-tab`, `prompt-systems`, `a11y` and
  `translate` again); savecompat on
  its 9 saves; all 91 unit checks; the browser checks `warship-list`, `prompt-systems`,
  `systems-tab`, `attack`, `follow-send`, `a11y`, `lowvision`, `translate`, `build-kinds`, `war`
  and `tactics` pass in the real fonts. `mobile` fails at 390 and 360 px wide on "Research" on the
  rail, cut by a pixel, the same on the build before this change (`index-vY0YBpb0.js`), here.
  No harness run: no rule changed.

## Star types in the Systems window, and its Black holes tab in every age (26 Oct, both versions)

The player, 26 Oct: "without breaking saves, but applying to them, pls add options to systems menu
to select different star types + black holes, dont run the whole test suite after". Display only:
no rule changes, nothing saved changes, so every save has it at once.

- **Star types**, a new tab of the Systems window: a button for each kind of star on our map
  (seen from afar or surveyed), with how many there are: the Supermassive black hole, black holes,
  neutron stars, white, black, brown and red dwarfs, and in their ages the collision and helium
  stars. Pick one for every such star, the nearest first: settled, not surveyed, a swarm, its
  worlds, its distance, and Send when the window was opened from a ship. It opens on our
  capital's kind, and keeps the kind picked while the game runs.
- **Black holes**, the tab with each hole's lifetime, mass, spin and Hawking light, is there in
  every age once a black hole is on our map, not only in the Black Hole Age.
- **Helium stars in the Collision stars tab** (the player: "collision stars should show in the
  list even if theyre one turn helium burnouts or am im missing something?"): it listed only the
  collision stars of brown dwarfs merging, never the helium stars and helium giants of white dwarfs
  merging, though the game keeps time with them the same way, so one that lit and went out within
  a turn was in no list. Now every new star is there, alight (counted on the tab) or under Already
  out, its kind named where it is not a collision star. The map's ✦ and the lists of destinations
  still mark only the collision stars, as before.
- **Checks:** `browser/star-types` (the tab, its kinds, black holes too; Black hole lists the one
  on our map; the Black holes tab in the Dusk); `browser/systems-tab` adds a helium star gone out
  within the turn, under Already out. Validated as asked, not the whole suite: tsc and the build
  clean (`index-CBZr0ri8.js`); `star-types`, `holes` and `systems-tab` pass.

## Two Wells of one name, and a brief star's light explained (26 Oct, both versions)

- **Two Lanthe Wells** (the player, 26 Oct: "lanthe well for whatever reason shows as unsurveyed
  after multiple surveys"). The two globular clusters draw their names apart from six, and in one
  galaxy in eight (26 of 200) both drew the same, and so did the black holes at their hearts: two
  Lanthe Wells, at opposite ends of the galaxy, one charted and the other not, under one name. Now
  the later cluster takes the first name no cluster has ("Cluster Ossa", "Ossa Well"), and a
  catalogue number drawn twice (5 of 200 galaxies) the next free number (`distinctNames`,
  `src/game/names.ts`). It draws nothing, so every seed's galaxy is the same, and it runs on every
  load, so a saved game has it at once: the Well already charted keeps its name. A Well's first
  worlds, and the Wanderer's, kept the catalogue name their star had before it was named ("Evyorul
  Deep" at Umber Well): they take its name now too.
- **"No light to collect", by a blazing helium giant** (the player: "no light to collect, really
  ninja xD?", with a screenshot: a helium giant of 120,000 years in a turn of 290 billion years,
  while the star clock kept time with another star). A collector gathers the turn's average, and
  120,000 years are 4×10⁻⁷ of that turn: the rule stands, but the build list now says why: "Its
  star shines only 120,000 years of this turn's 290.4 billion years: too brief to gather, unless
  we keep time with it" (`noLight`, `src/game/sim/projection.ts`).
- **Checks:** `unit/names` (60 galaxies with no two stars or clusters of one name; every Well's
  worlds bear its name; a save with two Lanthe Wells loads with the charted one as it was, and
  loading again changes nothing). Validated as asked, not the whole suite: tsc and the build;
  `unit/names`, `unit/determinism`, savecompat on its 9 saves.

## Our settlements sorted by a yield, and Star types by Livable, Power, Matter and Lasting (26 Oct, both versions)

The player, 26 Oct: "please make player systems sortable by the economic aspect the player clicks
on, like in civilization, sort by matter output, industry, insight etc..."; and, on the plan:
"make it shows matter/energy/lifetime etc when sorting by star type in system too". Display only:
no rule changes, nothing saved.

- **Our settlements**, the Systems window's first tab: each yield's icon above the columns is a
  button (Energy, Matter, Industry, Insight, Accord). Click once: the systems by their
  settlements' total of it, most first, each total beside the system's name, and within each
  system its settlements by their own; again, least first; a third time, as founded. The head
  says how ("Each turn · by matter, most first"). On a phone the icons stay, now over the rows'
  columns (they were hidden). Kept while the game runs (`yieldSort`, `Lists.tsx`).
- **Star types**: each surveyed star shows its best world's Livable, Power, Matter and Lasting,
  the strip the fleet's Nearby list shows (`starSites`, `SiteStrip`), and the list sorts by any of
  them (Nearest, the default; the best first, the unsurveyed last), the sorted one outlined.
- **Checks:** `browser/settlement-sort` (new: by matter most first with totals, least first, as
  founded; on a phone); `browser/star-types` (each surveyed star's four measures; Matter, the most
  first and the unsurveyed last); `browser/settle-measures` counts the head's buttons. Validated:
  tsc and the build clean (`index-BuZ4epBX.js`); `settlement-sort`, `star-types`,
  `settle-measures`, `systems-tab`, `a11y` and `lowvision` pass in the real fonts. No harness: no
  rule changed.

## Storage that says what it holds, brief stars caught, star states, a combat report, scrollable forecasts (26 Oct, both versions)

The player, 26 Oct, on a screenshot of the build list: "can you explain how much these actually
increase my storage capacity?", then, one after another on the plan: the notes fixed ("do burst
catchers actually catch bursts then? If they do, that should stay in their description"); "they
should also be able to capture events like a helium star and helium giant whose life is shorter
than 1 turn", applied to current saves; "systems view should show if white dwarf is cold, still
cooling, or an ember etc."; "there also should be popups for combat, rn often you defeat a swarm
or get your fleet destroyed with just tiny text footnote in events, forecasts should also be
scrollable".

- **Storage notes:** the build list said "Energy reserve +150" and "Catches final bursts: reserve
  +100" for a Deep Storage Ring, but the reserve is one sum (`reserveCapacity`): 100 and every
  storage building's figures, a quarter more with Deep Storage. Each says it in one line now, with
  the quarter (`structureEffect`, `projection.ts`): a Ring +312 (it was +250, and its "catches
  final bursts" was never so: a Ring catches nothing), a Burst Catcher +375, an Energy Vault +100.
- **Burst Catchers** say what they do catch: up to 250 energy each into the reserve, even past
  its limit until the next turn ends, from a black hole's final burst in its own system, a
  neutron star's burst, a world falling into a dead star, and now a brief star. Their description
  no longer names flares (nothing catches those).
- **A new star too brief for its turn** (rule): a collision star, helium star or helium giant
  whose whole life is shorter than the turn it goes out in lit and went out inside it, its light
  next to nothing averaged over the turn. Now it is a flash for the Burst Catchers, by all the
  light it gave (`briefStarLight`, `physics.ts`: 1,000 Suns for a giant's 120,000 years,
  1.45×10⁴² J, filling a catcher out to 12 ly; a helium star about 10⁴⁴ J, about 100 ly; a
  collision star, a thousandth of a Sun for 10¹²⁻¹³ years, 35 to 110 ly), banked as the turn's
  other flashes are (`catchFlashes`): all of it at its own star, less with distance past its
  reach. Not from a star whose clock we kept: its light was lived in full. Worked out as each
  turn ends, so a saved game has it from its next turn; a star that went out before is a white
  dwarf now, its dates gone, and cannot be paid back. The bend, as with bursts: a catcher takes a
  share of a flash as it happens.
- **Star states:** the Star types tab says how each star is, in a word, from its light's own
  label (`starState`, `Lists.tsx`): a white dwarf cooling, nearly cold, an ember (warmed by dark
  matter), fading or dimming, cold, or rekindled by a world falling in; a brown dwarf's last heat;
  a neutron star spinning down; a new star burning, going out this turn, or out.
- **The combat report:** every fight's outcome went only to the Record. Now each line of a fight
  is marked good or bad for us (`combatLog`, `util.ts`, an optional `tone` on the Record's line,
  saves safe), and after a turn with any, a Combat window lists them, the losses first, each with
  Look (to the ship, or its star); over a Long Sleep, all of them once it ends. The turn's events
  wait behind it. Siege progress and a Lance setting out are not fights' outcomes and open
  nothing; the first swarm's own event card stays as it was. The Record colours those lines too.
  (In today's game the fights are the swarms', raids and sieges: it has no battles or Lances.)
- **Forecasts scroll:** the HUD showed three (one or two on a shorter screen) and no way to the
  rest. Now every forecast not closed is in a list that scrolls, about three in view (two below
  950 px high, one below 790); on a phone the open sheet and in the magnifier mode the column hold
  them all.
- **Checks:** `unit/storage-notes`, `unit/brief-star-catch`, `browser/combat-report`,
  `browser/forecasts-scroll` (new); `browser/star-types` (states), `browser/hunt` (the report, not
  a toast).
- **Balance** (300 standard competent games): today's game 228 survive, 78 victories, a
  Degenerate Age of 113 turns (227 / 79 / 113 before); by fate decay 88 / 148, stable 79 / 81,
  curvature 61 / 71. The new version 183 / 78 (184 / 79 before); by fate decay 108 / 148, stable
  33 / 81, curvature 42 / 71. The same within the noise in both (the autoplayer builds few Burst
  Catchers).
- **Validated**, in each version: tsc and the build clean; all unit checks (62 in today's game,
  94 in the new version); savecompat (6 saves and 9); the playtest (30/144 Hz parity 2e-15); the
  browser checks `combat-report`, `forecasts-scroll`, `star-types`, `build-kinds`, `attack`,
  `hunt`, `war`, `a11y`, `lowvision`, `translate` and `systems-tab` in the real fonts. In the new
  version `unit/young-dwarfs` fingerprints generation without names now: PR
  m1omg/Steliterate#42's `distinctNames` renamed a twin in seed 24757, so its fingerprint moved;
  taken again without names on 7c0c763, the four seeds give the same fingerprints there and here,
  so generation draws exactly as before.

## Each building's real effect, and a film for a game's first supernova (26 Oct)

The player, 26 Oct, with a screenshot of a settlement's Structures: "the buildings should show what
their current real effect/benefit or lack thereof is"; and, with one of the Supernova card: "this
warrants a cutscene like the ages ones, make a kickass one pls :D", "i mean supernovae in
degenerate era, not this particular one". On the plan: the first supernova of each game, "and for
old saves it should play on the next supernova that occurs". A film for the Heart's evaporation was
asked too, then set aside ("we won't be doing the Heart film for now"); the player was sent a video
of the Last Horizon film to see what is there now.

- **Each building's real effect** (both versions, display only): a built structure's chip on the
  settlement's Overview gave only its description. Its tip now says what all of that kind there
  give it now, per turn: the economy run with them and without them (`builtEffect`,
  `projection.ts`), so the figures are this settlement's, with its light, richness, focus, morale
  and pace ("Now, all 3: +18.6 energy"; a Protocol Registry run by the Lattice "−0.3 energy, −6.4
  industry, +0.6 accord"). Where they make nothing, it says so and why, in the economy's own words
  ("Now: −0.3 energy, and nothing made (no Lattice here to run it)", "nothing made (nothing to
  gather)"), and the chip is dimmed, as an out-of-reach one is. What they do that is not a yield is
  said for all of them together (the reserve, with Deep Storage's quarter; defence; Resolve; what
  they enable), from the same notes the build list gives (`standingNotes`, one helper for both). A
  building whose work is not a yield or a note (a Shipyard builds ships) is never called idle.
- **The Supernova film** (the new version: today's game has no films): `src/film/supernova.ts`,
  60 beats at 90 (40 s), Reel II. Two white dwarfs of 0.9 and 0.7 Suns, each the size of a world
  (the lighter the larger, as degenerate matter is), spiral together as gravitational waves carry
  their orbit away (their separation falling as (t_c − t)^¼, their period from 30 minutes down,
  Peters 1964); the lighter is torn apart and heaped on the heavier; the remnant passes the
  Chandrasekhar limit, 1.4 Suns; carbon ignites in its core; it detonates, about 10⁴⁴ J in a second
  or two, the frame shaking, its ashes flying at 10,000 km/s in layers (nickel and iron inside,
  silicon, sulphur and calcium, unburnt carbon and oxygen outside); for a few weeks about five
  billion Suns, brighter than all that is left, its light finding dust (light echoes) and drifting
  worlds; its light curve, peaking near 19 days, powered by nickel-56 (6 days) and cobalt-56 (77
  days) decaying to iron-56; its shell centuries on, nothing at its centre. The words are the
  event's own. Its sound (`cue.ts`, three new parts only it uses): the gravitational waves' chirp
  rising through the spiral, a heartbeat quickening as the remnant nears the limit, a swell and a
  deep boom at the detonation. Where it bends things: millions of years of spiralling and the
  weeks of light are shown in moments, the gravitational waves (invisible) are drawn as rings, and
  the ashes' colours stand for their elements.
- **When it plays** (`turnflow.ts`): after a turn that leaves a Supernova card waiting, if the game
  has no `civ.flags.sn_film`; the card waits behind it (`film` now holds the turn's events back, as
  the combat report does, `App.tsx`), and a combat report the same turn follows the film. A game
  saved before has no mark, so its next supernova plays it. With films off it waits for one that
  plays. The Codex's Films seen keeps it once seen.
- **Checks:** `unit/built-effect` and `browser/structure-tips` (both versions),
  `browser/supernova-film` (the new version); `browser/films` draws every film, this one too.
- **Validated:** the new version: tsc and the build clean; all 95 unit checks; savecompat on its 9
  saves; the playtest (30/144 Hz parity 3e-16); the browser checks `supernova-film`,
  `structure-tips`, `films`, `combat-report`, `build-kinds`, `a11y`, `lowvision` and `translate`.
  Today's game: tsc and the build clean; all 63 unit checks; savecompat on its 6 saves; the
  playtest; `structure-tips`, `build-kinds`, `a11y`, `lowvision` and `translate`. No harness: no
  rule changed. Videos of the Last Horizon and Supernova films were rendered for the player
  (`tools/film-render.mjs`, 1280×720 at 30 fps).

## The Last Horizon opens with the Heart's going (26 Oct, the new version)

The player, 26 Oct, on a video of the Last Horizon film: "extend the last horizon cutscene with the
Heart evaporating as the last BH while backing up this version". The Heart is always the last
black hole (it grows as the galaxy falls into it, to as much as 4.6 × 10¹⁰ Suns, and evaporates by
η 99.3, the stellar holes by η 72), so its going is what ends the Black Hole Age, and the film of
that crossing now opens with it.

- **The cut before** is kept in `src/film/saved/lasthorizon-v1.ts` (`LAST_HORIZON_V1`, not in the
  game), its cues in its header: to bring it back, import it in `films.ts` and put them back in
  `cue.ts`.
- **Three new shots** in place of the old first one (the film 68 beats to 82, the title at 76, every
  later shot as it was, 14 beats on):
  1. The Heart, the last black hole, the ring of what was saved round it, at its own scale: its
     mass and its horizon from the game's own Heart (`FilmArgs.heartMass`, `heartMassOf`; 46 billion
     Suns, a horizon 1,800 AU across, at its largest), beside the Sun and Neptune's orbit for
     scale.
  2. Its glow, ~10⁻¹⁸ K (6.2 × 10⁻⁸ K over its mass in Suns): the sky is colder still, so it gives
     more than it takes; its Hawking waves as long as it is wide; its mass against η from 70 to
     100, flat for ages and plunging at the end (M ∝ (1 − t/τ)^⅓), all of it given back as light
     over ~10⁹⁹ years (`HAWKING_K` × M³).
  3. Its end, smaller, hotter, brighter: all but a Sun's mass given back with ~10⁶⁷ years left; a
     mountain's mass with ~10¹¹; its last second, ~10²³ J, less than one great flare of the Sun's
     once gave (the last stages by the full Hawking rate: a hole of 5 × 10¹¹ kg lasts 13.8 billion
     years); the flash, the frame trembling.
- **Its words:** the crossing's own, "The Heart, the last and largest black hole, has evaporated."
  across the three shots, then the Dark Era's introduction as before.
- **Its sound** (`cue.ts`): new bells on the three cuts, and a heartbeat quickening into the last
  flash and a boom at it (the Supernova's parts); the stable fate's cut the same, its last shot two
  beats shorter (the stage notes spaced by shares of it).
- **Where it bends things:** 10⁹⁹ years in a few seconds, and the last flash drawn as a blaze where
  10²³ J would be faint across the dark.
- **Checks:** `unit/heart-mass` (the film is told the Heart's mass, before and after it goes; the
  Heart is the last hole); `browser/films` draws every film (the stable fate's cut drawn by hand
  too, at 1280×720 and 390×844). A video of the new cut was sent to the player.

## The switch: the new version at the main address (27 Oct)

The player, 27 Oct: "Switch main to /next/". The new version, built since 13 Oct on
`claude/epic-wozniak-lyhulf` and up at `/next/` since 14 Oct, becomes the game at
https://m1omg.github.io/Steliterate/, by a PR from `next` into `main` merged with a merge commit (it
merges cleanly: every PR into `main` was merged back into the work branch with `-s ours`).

- **Today's game, frozen as it is now,** at https://m1omg.github.io/Steliterate/archive/2026-10-27/:
  the build of PR m1omg/Steliterate#45's merge commit `0279db1` (`npm run build` in a clean
  worktree of that commit, its own `public/archive/` removed first so the copy does not nest; its
  script is the live one's, `index-D13F5Go2.js`), committed as plain files under
  `public/archive/2026-10-27/`. It keeps today's storage keys, so it opens every game saved at the
  main address until the switch: checked locally, a game played there and reloaded continues at
  the same turn. Its source, without Git:
  https://github.com/m1omg/Steliterate/archive/0279db195275c2aecb48ec1fa9e04288364b3d5c.zip. The
  13 Oct copy stays, at `/archive/2026-10-13/`.
- **The new version points there:** `OLDER_BUILD` (`src/keys.ts`) is the 27 Oct copy, and the title
  screen and Load's "Open it" say "as it was on 27 Oct". Its own games keep their own keys
  (`steliterate2.`), so the games played at `/next/` are at the main address too, and today's games
  stay in the browser for the frozen copy.
- **The workflow** builds as before (`main` at the root, `next` at `/next/`, a mirror of the work
  branch from now on); only its words changed.
- **No rule changed.** Validated: tsc and the build clean; all 96 unit checks; savecompat on its 9
  saves; the playtest; the browser checks `older-build` (the link), `films`, `a11y`, `lowvision`
  and `translate`; by hand in `vite preview`, the 27 Oct copy loads with no error and no missing
  file, plays and resumes its autosave, the root's title screen links to it, and the 13 Oct copy
  still loads. (`films` failed once on its frame-rate step while the playtest ran beside it, frames
  300 ms apart, and passed alone.)

## Matter shown as we hold it (27 Oct)

The player, 27 Oct, with a screenshot: "but i have 30 matter...", a build of 30 matter refused with
"Needs 30 matter." The top bar rounded amounts to the nearest whole number, so 29.6 showed as 30.

- **The top bar rounds what we hold down** (`held`, `src/ui/fmt.ts`): energy and matter never show
  more than there is; the matter's tip gives it to a tenth.
- **A build we cannot pay for says what we have:** "Needs 30 matter; we have 29.6." (the same for
  energy, `queueBuild`, `actions.ts`).
- Display only: no rule changed. Check: `unit/held-matter`. Validated: tsc and the build clean,
  all 97 unit checks, the browser checks `lowvision`, `translate` and `build-kinds`.

## A star's state wherever the Systems window names its kind (27 Oct)

The player, 27 Oct, with a screenshot of Our settlements ("ANUIL White dwarf", "OREISHES Black
dwarf"): "still no ember/cooling description etc or where is it?" A star's state in a word (26
Oct, PR m1omg/Steliterate#44) was shown only in the Star types tab.

- **Now it follows the star's kind wherever the window names it:** each system's header in Our
  settlements, and each star's line in Surveyed worlds (Systems) and Seen from afar. One chip for
  all four (`StateChip`, `src/ui/screens/Lists.tsx`), the words of `starState` as before, its
  light's label on the tip; nothing where the kind says all there is (a red dwarf burning).
- Display only: no rule changed. Check: `browser/star-types` (a settlement at a white dwarf: its
  header in Our settlements and its line in Surveyed worlds say what Star types says).
- **`browser/music-route` waits for the film to begin.** It failed in this container on every
  build back to `8783e38` (24 Oct), where it had passed: while a film's reel is prepared a slow
  page runs no timer, the music's fade included, and the check looked 2.5 s after the film was
  asked for, still before it. The music does fall silent and pause before the film begins (100 ms
  after the reel is ready, here); the check now looks once the film has begun.
- **`browser/survey-reveal` waits as long for its view switches** as it already did for the frames
  before them: in software rendering the first two took 45 s and 37 s here (its wait was 20 s), the
  later ones 3 to 7 s; with the longer wait it passes in full.
- **`browser/films` holds at any frame rate.** Here frames came 17 ms apart, and two of its steps
  had taken slow frames for granted: the overlays' trial (the game tries the canvas only when
  frames are over 45 ms apart, so at full speed none is right), and its voices "by its second
  second" (the film's own clock was at 12 s when the check counted them: 44 of 119, as due). Now
  at full speed it checks the overlays stay on the page untried, and the voices by the film's clock:
  fewer than all so far, more a few seconds on (44 by 12.0 s, 54 by 15.7 s).
- **Validated:** tsc and the build clean; the playtest; savecompat on its 9 saves; all 97 unit
  checks; every browser check, `films`, `music-route` and `survey-reveal` with the fixes above.
  `turn-slices` failed twice (a 293 ms wait, its bound 100) right after the films' heavy runs, then
  passed ten runs in ten, as `main`'s build does (38 to 91 ms on both).

## The governor (27 Oct)

The player, 27 Oct: "add a governor like in alpha centauri to set a focus on building buildings of
a certain category pls", then "allow me to mark different worlds in system view to set the
governor to". The plan, approved: a settlement handed a governor picks its own builds of one kind.

- **What it does** (`src/game/sim/governor.ts`): whenever the settlement's queue is empty it
  queues the structure of its kind (the build list's nine: Energy, Storage, Matter, Industry,
  Insight, Accord, People, World, Defence) that gives this settlement the most for what it costs,
  by the build list's own numbers (`structureEffect`: the economy run with and without one more;
  People by the room, Storage by the reserve, World and Defence the cheapest), never one that adds
  nothing here. It keeps 10 matter in store (20 energy once matter is gone): short of that it waits,
  and says for what, while the settlement does its spare work. It queues at once when set, before
  the turn's industry, as soon as a build finishes in the turn (so the industry left goes into the
  next), and once the turn's income is in if it was waiting. Not while we sleep; what the player
  queues comes first. With nothing of its kind worth building it says so, and the settlement is
  idle again.
- **Where it is set:** in a system's panel, our settlements in its Worlds list have tick boxes
  (and Mark all); a Governor row under the list sets every marked one at once, Off or a kind, and
  each governed row shows its kind. A settlement's Build tab has the same choice, with what the
  governor does next. Our settlements in the Systems window say "governor: Energy"; a governed
  settlement is not counted idle. The Manual says how it works.
- **Kinds:** a Search Foundry is now under Insight and a Protocol Registry under Accord, by what
  their search makes (they were under People).
- **Saves:** `Colony.governor` is optional (no version bump); a kind this game does not know is
  dropped on load; a settlement that changes hands loses its governor.
- Only the player sets one: the autoplayer and other civilizations build as before.
- **Balance** (300 standard competent games): 183 survive, 78 victories, a Degenerate Age of 104
  turns; by fate decay 108 / 148, stable 33 / 81, curvature 42 / 71: the last reference to the game,
  as it should be, since no autoplayer game sets a governor.

## Our settlements say which are leptonic (27 Oct)

The player, with a screenshot of Our settlements in the Black Hole Age: "should show which
settlements are leptonic pls". Each settlement not of matter has a chip by its name, as on its own
panel: leptonic, horizon or positronium, what that form is on its tip. Display only. Check:
`browser/star-types` (a leptonic settlement says so, those of matter nothing).

## Which settlements are making the Passage (28 Oct)

The player: "can you also make the system view shows systems that are inprogress of the leptonic
Passage?" A settlement with a change of form in its queue (the Passage onto leptonic substrate,
writing into a hole's horizon, weaving into the positronium) has a chip by its name, "Passage 33%",
in the Systems window's Our settlements and in a system's Worlds list; its tip says how far along
it is and about how many turns more at that settlement's industry (`FormWorkChip`,
`src/ui/FormWorkChip.tsx`). Display only. Checks: `browser/star-types`, `browser/governor`.
- **Validated** (the governor, the leptonic chip and this, one build, `index-nTaXRU5K.js`): tsc and
  the build clean; the playtest; savecompat on its 9 saves; all 98 unit checks; all 73 browser
  checks; the harness as above.

## Fortify one or all, the black hole of our choice, Hide unavailable, and the Leptonic Wraith (31 Oct)

The player, 31 Oct, with a screenshot: "selecting (1) ship to fortify, currently fortifies ALL ships
in system. perhaps separate buttons for singular versus total fortification"; "yes pls, let me
choose the hole but with recommendations and spin/lifetime statistics" (after asking why a drift
always went to The Wanderer: the game chose the hole with the most spin to give); "also pls let the
player hide buildings that are unavailable to build".

- **Fortify one or all.** Warships built at a star join an idle fleet of their class there
  (`queue.ts`), so several builds make one fleet, and Fortify dug them all in. A fleet of several
  now has Fortify one (`fortifyOne`, `actions.ts`: the warship in the best repair leaves as a fleet
  of its own, its damage and the fleet's tactic kept, and digs in; the rest wait for orders) and
  Fortify all, in its panel and in the awaiting-orders card. Check: `unit/fortify-one`.
- **The black hole of our choice.** A leptonic settlement's drift section lists every hole it could
  go to (`driftChoices`, `crossing.ts`: every hole left but its own where it would fit): the game's
  own choice first, marked recommended (the most spin to give of those that will last), then by
  spin; each with its spin, how long it lasts (in turns where they can be counted), how far, our
  vault there, and why a poor one is poor (drained, little spin, soon to evaporate). It drifts to the
  one chosen (`driftToAnotherHole(state, id, target)`), asked once more; the autoplayer and the
  drifts after a crossing still take the game's own. Checks: `unit/leave-hole`,
  `browser/drift-choice`.
- **Hide unavailable** in the Build tab leaves out what cannot be built at that settlement now
  (structures and ships), says how many, and is remembered between sessions (`hudPrefs`); Show
  unavailable brings them back, each with why. Check: `browser/hide-unbuildable`.
- **The Leptonic Shipyard and the Leptonic Wraith** (the player: "add a leptonic shipyard pls also
  i think there was a wraith/phantom ship for leptonic era already? apply it so it applies for
  existing saves too but doesnt break em"; asked first what ships can be built after the end of
  matter: none, the Shipyard having no leptonic form). The Wraith was in the new version's plan
  (2c: the only warship once matter is gone, drawn in code as a field) and never built. Now:
  - a **Leptonic Shipyard** (`lepton_shipyard`, Leptonic Computation, 60 industry and 30 matter,
    under Industry), built only by a leptonic settlement (`leptonicOnly`);
  - there, **Leptonic Wraiths** (`wraith`: attack 5, hull 16, upkeep 0.3, screen 0.3; 90
    industry, 30 matter, or 45 energy once matter is gone), mended at their yard
    (`repairFleets`);
  - a settlement of matter builds neither, and a leptonic one no ship of matter (`shipCheck`,
    `actions.ts`); ships of matter already built stay in service after the end of matter, as
    before (a bend, said to the player);
  - its hull drawn in code as a ship of fields, as leptonic settlements are on the map
    (`tools/draw-wraith.cjs`, `public/art/ships/wraith.png`).
  Data only, no new saved field: an older save's leptonic settlement can build it at once (the
  Black Hole Age save in `tools/saves/`). The autoplayer builds neither. Checks:
  `unit/leptonic-yard`, `browser/wraith`.
- The Manual says all of it.
- **Validated** (one build, `index-BymdCuCG.js`): tsc and the build clean; the playtest; savecompat
  on its 9 saves; all 100 unit checks; all 76 browser checks. Three checks were mended, not the
  game: `browser/horizon` for the drift section's new wording, and `browser/survey-look` and
  `browser/survey-reveal`, whose screenshots (about 12 s each in this container, as long as a toast
  with a button lasts) let the moment they test go by; `survey-look` failed the same way against
  the live build of PR m1omg/Steliterate#51. The harness: game for game as before (183 of 300
  survive, 78 victories, a Degenerate Age of 104 turns; by fate decay 108 / 148, stable 33 / 81,
  curvature 42 / 71): the autoplayer builds neither the yard nor the Wraith, and drifts and
  fortifies as before.

## Answers that cannot reach the gone, stored matter in the report, the governor in the Systems window, and events unlocked by technology (31 Oct)

The player's word on the audit of the same day, and two more requests.

- **A message from a neighbour gone since it was sent** (the player: "the bug: answering a message
  from a civilization that’s already gone still has effects"). An answer that would reach them
  (aid, taking in their refugees, a shared work, a trade, letting Echoes go to the Choir, a
  promise, a pact) cannot be given: the Signals window greys it out and says why. Any other
  answer closes the message and does nothing: no one is left to take offence. Before, their
  refugees still came with +3 resolve, a shared work still cost 60 matter, a trade still cost and
  delivered its notes, and refusing the Choir still cost the Echoes' standing (`goneAnswer`,
  `survivors.ts`). Check: `unit/gone-answers`.
- **Stored matter at the end of matter**: the crossing report says how much matter our stores
  held, gone with the rest, and that from then on we build with energy (before, the store was
  emptied without a word). Check: `unit/end-of-matter`.
- **The governor from the Systems window** (the player: "Please add a governor-setter into the
  Systems menu"). In Our settlements each settlement has a tick box, each system one at its name
  for every settlement of ours there, and Mark all; a Governor row over the list, kept in sight as
  it scrolls, sets every marked one at once. The controls are shared with the Build tab and a
  system's Worlds list (`src/ui/Governor.tsx`). Check: `browser/governor-systems`.
- **Events unlocked by technology** (the player: "The types of random Events should be unlocked by
  technology. (how does one harvest a comet without ships in-systems or an orbital shipyard?)",
  "with the comet the event should happen in player owned systems more often imo", and, asked,
  "keep it but they should fall through no shipyard systems too but player in that case can only
  get research benefits"; of a probe, "It should be able to meet but not haul it"; of the finds,
  keep the shard, the hole and the foil, not the mining or quarrying; nature "Stay ungated").
  - An event can need a technology to come at all, and a choice one to be taken: without it the
    choice is greyed out and says what it needs (`EventDef.tech`, `EventChoice.tech`, `choiceOk`).
  - **A wandering comet** comes once we know Volatile Shepherding or Orbital Industry, through any
    system of ours, 4 in the pool for each up to four (before: 3, through the home system only).
    Shepherding its ices onto a living world of ours there (Volatile Shepherding) or mining it
    (Orbital Industry, 40 matter) needs our ships there or a Shipyard's tugs to haul it; a survey
    probe can meet it, not haul it. It can always be studied: 40 insight where a ship of ours
    meets it, 20 from afar. An older save's comet falls through the home system.
  - The derelict ark is found only by a survey ship of ours; bringing its sleepers home needs
    Fusion Drives, its salvage Orbital Industry. The Prophet of Stillness preaches only once there
    is Cold Sleep; the whispers at the horizon are heard only at a Hawking Collector of ours;
    drilling deeper as the mantle settles needs Mantle Stimulation.
  - Finds: salvaging sail foil needs Orbital Industry, catching an interstellar shard Fusion
    Drives, catching a primordial hole's last light Orbital Collectors; each can still be studied.
  - Nature stays as it was: a superflare, the last rain, the sea freezing or the mantle settling
    comes whatever we know.
  Checks: `unit/event-tech`, `browser/event-tech`.
- The Manual says all of it.
- **The harness** (300 standard competent): 192 of 300 survive, 73 victories, a Degenerate Age of 97
  turns; by fate decay 106 / 148, stable 34 / 81, curvature 52 / 71 (before: 183 / 78 / 104; 108,
  33 and 42). Every game re-rolled (the random events draw their dice differently now), and the
  outcome is the same in 134 of 300: within the noise.
- **Validated** (one build, `index-CHw5-wl7.js`): tsc and the build clean; the playtest; savecompat on
  its 9 saves; all 102 unit checks; all 78 browser checks. `browser/prompt-systems` answered each
  event by its first choice, which can now be greyed out (a settling mantle's Drill deeper, without
  Mantle Stimulation): it waited on it until it gave up; it now takes the first that can be taken.

## The Twilight Interregnum: a game begun at 10¹² years, at /next/ only (1 Nov)

The player: "For the next and only for the next version, not for the main one, let's make a sort
of a prequel mode where you start earlier, from 1e12 years in the future. It would basically
preserve the game as it is, except it would start even earlier … then it would progress into the
regular dusk and all the following eras. It would again try to reflect the real physical
environment of the era." They named it ("The Twilight Interregnum comes to mind"), asked that it be
optional, and, as it took shape, "make sure the twilight galaxy looks livelier and brighter than
the dusk one". The interview's answers: a heavier home star that dies within the age; about 60
turns; every piece of the physics offered (heavier stars dying, gas and new stars, young bright
stars, "some rare even brighter than yellow dwarf stars if plausible … as rare as collision stars
are in the degenerate era", warmer dead stars and younger worlds); the neighbours start with us;
the Dusk's music; no compensation for the head start; a crossing with a report; its saves hidden
at the main address.

- **Where it shows** (`src/channel.ts`): New Game's Begin choice, At the Long Dusk (the default)
  or In the Twilight Interregnum, at /next/ only (and on a local server, for the checks; `?main`
  shows what the main address shows). The code is the same at both addresses; making it public is
  one line. Its quick save and autosave are kept apart (`steliterate2.save.interregnum`,
  `….autosave.interregnum`), so it never takes the place of the main address's; Continue at
  /next/ takes whichever was saved last. Its slots are listed at /next/ only; a file of it imported
  at the main address is refused, with the way to /next/. Export all saves keeps every one.
- **The age** (`eras.ts`): 0 · The Twilight Interregnum, Stelliferous Era, from 10¹² to 9 × 10¹³
  years: 45 / 60 / 82 turns at Brief / Standard / Vast, from 40-year turns growing ×1.9 / 1.6 / 1.4.
  It stands apart from `ERAS` (index −1), so no other age's index moved; its calendar is the
  Dusk's (`calendarEra`), so the Dusk's physics, units, research, structures and charters apply,
  with a Tide of its own before 9 × 10¹³ years. Its last turn stops there: **The Last Gas**, a
  crossing that destroys nothing and reports the stars that went out and were born, the gas spent,
  our old star, and where we live. Then the Long Dusk begins as ever, its Tide again from 40 years,
  with its own words for a game begun before it. Its music is the Dusk's; its accent a warm gold;
  its painting the Dusk's.
- **The galaxy at 10¹² years** (`src/game/interregnum.ts`): the same galaxy as the seed gives at
  the Dusk, rewound with draws of its own (so every Dusk seed is as it was: the galaxy's hash is
  unchanged, `unit/interregnum-galaxy`).
  - Our home and each neighbour's: the same system, worlds and names, around a heavier, older red
    dwarf (0.19 to 0.22 M☉) that flares blue near turn 46 to 50 of 60 and collapses to a white
    dwarf; its worlds widened by √ of its light, so each keeps the light it was made for; our world
    young (its core hot, no failing dynamo, a healthy world's decline). The Tessellate's brown
    dwarf stays one.
  - The Dusk's red dwarfs are **nebulae**, dense knots of the galaxy's gas, lit one life before
    they flare (7.8 to 8.9 × 10¹³ years), their worlds forming with them (`StarSystem.unformed`,
    out of `state.bodies` until then).
  - The Dusk's white dwarfs, as they were: one in five a white dwarf already (younger and warmer by
    the same cooling laws); most an **old red dwarf** going out within the age, the heaviest first
    (a red dwarf lives 10¹² years at 0.25 M☉, about 1.2 × 10¹³ at 0.08: Laughlin, Bodenheimer &
    Adams 1997; Adams et al. 2004), with close worlds of their own; one in six born later from a
    nebula; a few **young orange or yellow dwarfs**; rarer **white stars** (F, A), about as rare as
    the Degenerate Age's collision stars. One or two **blue giants** burn at the start, now and
    then one is born later. Every star that shines in the age has a name of its own (not the
    Dusk's catalogue). Brown dwarfs formed later are nebulae until then.
- **As it goes** (`physics.ts interregnumStars`): a nebula lights with its worlds; a red dwarf
  takes the existing blue flare and white collapse; a young star leaves its white dwarf (its giant
  phase at once, a bend), its close worlds coming in then; a blue giant explodes, leaving its
  neutron star or black hole: settlements there are lost, and within 30 ly (Gehrels et al. 2003)
  living worlds lose some of their air unless a Flash Shelter or its like keeps their life
  underground. A young star brief beside its turn is a new star: we can keep time with it or catch
  its flash, and Burst Catchers bank it. Light in the Dusk's units, compressed for the bright ones
  as a helium star's is (K 3, G 4, F 6, A 9, B 14; a red dwarf 0.75 to 2.1). The forecasts name
  our star's end, a young star's, and a blue giant within 30 ly of us; the age's end is The Last
  Gas.
- **The gas** (`gasLeft`): from all of it at 10¹² years to none at the Last Gas, by the logarithm of
  time. **Interstellar Scooping** (50, harvest) and the **Gas Scoop**: 4 matter a turn × the gas
  left, at a settlement within 25 ly of a nebula; neither exists in a game begun in the Dusk.
- **Events**: An Old Sun (turn 3, our star's measure, in place of The Dynamo Falters), Counting the
  Stars (turn 7), A Young Star, A Supernova (a blue giant's), Cold Chemistry; the Dusk's pool but
  for the failing dynamo and the settling mantle.
- **The map**: the Interregnum's galaxy half again as bright as the Dusk's at its start, its stars
  twinkling more, dimming as its old stars go out and its gas thins, until the last are born; its
  nebulae soft rose clouds, seen from anywhere; young stars coloured and sized by class in both
  views. The Chronometer begins with the age's own segment and milestones (heavy red dwarfs dying,
  the old red dwarfs gone, the last stars born, The Last Gas).
- **The autoplayer**: as its star's end nears it builds power that needs no star and Cryo Halls,
  freezes its Kin as the light goes out, settles where the light will last, scoops gas, and sleeps
  through the dim end of the age when its reserve would not last to the Last Gas.
- The Codex (0. The Twilight Interregnum) and the Manual (Beginning in the Twilight Interregnum)
  say all of it, shown where it is offered or in a game begun in it; the guide has its own first
  words.
- Checks: `unit/interregnum-clock`, `unit/interregnum-galaxy`, `unit/interregnum-evolution`,
  `unit/interregnum-saves`, `browser/interregnum`; a save at turn 48 in `tools/saves/`.
- **The harness**: 300 standard competent games begun in the Dusk come out the same in all 300 as
  before (192 / 73 / 97; by fate decay 106 / 148, stable 34 / 81, curvature 52 / 71). Begun in the
  Interregnum (`tools/sim.ts --interregnum`): 296 of 300 reach the Dusk, 186 survive, 80
  victories, a Degenerate Age of 101 turns, the Interregnum 73 turns on average (its star clocks
  and sleep among them); by fate decay 126 / 148, stable 19 / 81, curvature 41 / 71. Neighbours
  lost by turn 80: 8% (3% in a game begun in the Dusk).
- **Validated** (one build, `index-C2wy549U.js`): tsc and the build clean; the playtest; savecompat on
  its 10 saves (the Interregnum's at turn 48 among them, played to the end); all 106 unit checks;
  all 79 browser checks. Ordinary games: the galaxy's hash for two seeds as before, and all 300 of
  the harness's games the same.

## An intro for the Twilight Interregnum, and a score of its own for every film (1 Nov)

The player: "Make an intro for Twilight interregnum also please improve the music in the vids and
dont use the same melody for every vid"; asked, "Rewrite the synth", the intro "Warm, a little
wistful", and all four shots offered (the galaxy alone; stars dying, stars born; a nebula and a
young star; our star and our world). Then: "You can add a bit of Terminator 1 synth soundtrack
energy to the cutscene nusic, not a full style overwhelm, just a bit". No rule changed.

- **The Twilight Interregnum's film** (`src/film/interregnum.ts`, Reel 0): 76 beats at 90 (51 s),
  ten shots. A sky still full of stars, denser and warmer than the Dusk's, a rose band of gas
  across it; into the band and out to the galaxy, the last faint galaxies beyond it slipping away
  and the afterglow of the beginning fading; the galaxy close, brighter and younger than in the
  Dusk, flecked with gas still making stars; the Hertzsprung–Russell diagram from η 12 to 12.6,
  the heavier red dwarfs going first (blue, then white dwarfs) while a crop of new stars holds on
  the main sequence, thinning as the gas does; a nebula (`paintNebula`, `paint.ts`), a dark knot of
  it lighting as a young star, a blue giant beyond; that young star up close, the disc of dust it
  formed from round it; ours, a red dwarf of 0.20 M☉, a third of its hydrogen left; our world,
  young, its seas open, auroras over its poles (a young core, a strong field), its cities lit on
  its night side; the title, "Age 0 · the Stelliferous Era". The words are the age's own
  introduction. A game begun in the Interregnum plays it before those words (it had none); Films
  seen lists it only where the Interregnum is offered (/next/) or in such a game.
- The introduction said our star was "a quarter of the Sun’s mass"; since the home star became 0.19
  to 0.22 M☉ it says "about a fifth" (`INTERREGNUM.intro`).
- **The films' music, rewritten.** Until now every film had one pattern (`reelCue`): a drone, a
  sine bell on each cut stepping down nearly the same notes in every film, a pad, the reel's tick.
  Now `src/film/score.ts` composes each film's music as plain events and `cue.ts` plays them:
  - each film its own key and mode (Ionian to Phrygian, harmonic minor, whole tones), a chord for
    each scene on the film's own cuts and a chord of its own colour under the title, a melody of
    its own stated and varied over the scenes (sequenced, moved an octave, losing its last notes,
    a second motif, a minor melody turned major), arpeggios, a bass on the cut and each bar, a
    drone in the darker ones, and how loud each scene is;
  - the instruments, all oscillators, filters and noise: warm, dark and glass pads, a choir (saws
    through vowel formants, with vibrato), flute, horn, a glassy lead, one voice, harp, bass,
    bell, drone, kick, tom and shaker, the reel's tick on each bar, and the Supernova's and the
    Last Horizon's chirp, heartbeat and detonation as before; a room for them (a convolver, its
    response 2.5 s of noise dying away, darker as it goes);
  - **a bit of Terminator 1's synth energy**: an analog sequencer's bass (two saws through a
    resonant filter snapping shut on each note), a metallic clank (two frequency-modulated pairs,
    into a large room) struck in uneven groups (3, 3, 3, 2, 2 sixteenths and the like), and a
    detuned saw-and-square lead that glides between its notes. In the darker films most: the
    Supernova (the sequence tightening with the chirp, the clank to the detonation), the Last
    Light, the Great Decay, the Last Horizon and the Hunger; a touch in the Interregnum's, the
    Dusk's, the Last Warmth's, the Great Evaporation's and four endings; none in five endings. The
    melodies are the game's own;
  - the endings each have their own melody, and where an ending's shape suggests it the music
    follows it;
  - at the high quality setting at most about fifty oscillators sound at once; below it (a
    tablet's medium, by default) the lighter instruments, at most thirty; at low, no room either.
    `playCue` takes the quality from the settings.
  - Levels, rendered offline (`tools/cue-levels.mjs`, peak / loudness in dBFS), near the old
    films' (−17.4 to −18.0): Interregnum −5.0 / −19.0, Dusk −3.6 / −19.2, Last Light −3.5 / −18.7,
    Supernova −2.3 / −18.7, Great Decay −4.6 / −20.1, Last Warmth −3.5 / −19.1, Great Evaporation
    −6.3 / −19.4, Last Horizon −2.9 / −19.0 (its stable cut −3.6 / −18.8), the endings −2.8 to
    −6.4 / −16.1 to −20.2. `tools/cue-levels.mjs --stems` gives each instrument's own.
- Checks: `unit/film-scores` (every film scored and timed as its film; no two melodies alike by
  their first steps; melodies in their modes; every cut accented on its beat; every note on the
  grid and within the film; voices bounded; the synth's drive where it belongs and only a touch);
  `browser/films` reads how many voices the Dusk's music makes from its score (it was a number
  written in the check, 119), measures five films' music for clipping and loudness
  (`__stel.cueLevels`), and begins a game in the Interregnum to see its film play first.
- **The Long Flow's forecast only once it is near** (the player: "Long flow should not be in the
  forecast from game start when its not really relevant yet"). A game begun with the fate of matter
  chosen (stable or curvature) listed it from turn 1, at η 14, for η 65. Now it stands once it is
  within the forecasts' horizon (40 Tide turns; 60 in the Dusk's calendar), as a star's change does
  (`forecast.ts`); `unit/flow` checks both. Display only: nothing in the rules reads the forecasts.
- Games unchanged: 20 standard competent games begun in the Dusk, and 20 begun in the
  Interregnum, the same as the last batch's, game for game.

## Stars that brighten as they age, black holes hotter as they shrink, lifetimes shown, and a warning for a large Thread (1 Nov)

The player: "the stars should show their lifetime. Second, Both stars and black holes should
brighten during their evolution. Red dwarfs towards blue dwarfs, and in the interregnum, the higher
mass stars should also behave according to physics. Like, so there should be brightening red
giants and so on, this should increase their energy yeilds But also, of course, habitability …
And black holes should also brighten as they decay, as they do in real life." Asked, a red giant
swallows the worlds inside it; the stars brighten "according to theory"; and the black holes' shown
Hawking temperature, which never changed, should rise ("visibly brighter when it happens"). With
it, a friend's suggestion as the player put it: a warning when a Thread's standing gets too low,
"only … if they form a significant fraction of the population": 25%.

- **Red dwarfs brighten toward their blue flare** (`src/game/stellar.ts`; Laughlin, Bodenheimer &
  Adams 1997): from each game's start, or its birth if the game saw it born, a red dwarf's light
  rises as the square of the time gone toward its flare, to the geometric middle of its
  main-sequence light and its flare's peak, at most 3× (a 0.1 M☉ dwarf: about 3×, 2,820 K to
  3,700 K). Its worlds warm by the fourth root (our world in a Dusk game: 298 K at the start, about
  390 K by the flare); collectors take the square root of the rise (×1.7), as the blue flare's own
  light is compressed. Every game's start is as it was (`newGame` gives the same state for four
  Dusk and four Interregnum seeds as the build before).
- **The Interregnum's young stars live their lives:** ×2.5 brighter on the main sequence (the Sun:
  0.7 to 1.8 L☉), then in their last tenth or so a subgiant and a red giant climbing to some
  thousands of Suns at 3,400 K (a G star: 2,500 L☉, about 0.67 AU across); a blue giant becomes a
  red supergiant before it explodes. Worlds inside the giant are swallowed (a settlement there
  evacuates, three in four to the Deep, as under a helium giant), worlds beyond warmed (one at 3×
  its reach: 79 K to 470 K). Collectors take the fourth root of the rise, as the classes' light is
  compressed. The forecasts say when a star of ours will swell (and how far), and a world of ours
  its giant reaches this turn. A star the galaxy begins with already in its last tenth starts to
  swell at the game's start.
- **Black holes:** the Hawking temperature shown rises as the hole's mass falls (T ∝ 1/M, the mass
  as (1 − t/t_evap)^⅓): ten times hotter by the last thousandth of its life (it was computed from
  the mass it was made with). It glows visibly only in its last moments, so in the turn of its
  final burst the map and the system view draw it white-hot. Its Hawking power to collectors
  already rose as it shrank (`hawkingLight`, as 1/M²).
- **Lifetimes:** the system panel's Lifetime row (its stage, the next, and when: "main sequence ·
  blue flare in …", in turns too); Star types adds each star's next stage and when, and lists the
  Interregnum's young stars and nebulae (it had no button for them). The map and the system view
  draw giants swollen and redder and brightening red dwarfs a little larger and less red.
- **A warning for a large Thread** (`forecast.ts`): a Thread that is a quarter or more of our
  awake people, below 25 standing ("… think poorly of us"), or talking of leaving ("… are talking
  of leaving", with the turns left before it forks). A smaller Thread never warns (its standing
  weighs on dissent by its share), nor one with no one awake (it has no effect at all).
- The Codex says it (the Twilight Interregnum's young stars, the Long Dusk's red dwarfs, black
  holes); its old line "a bend: the game does it at once" for the giant phase is gone.
- Checks: `unit/stellar`; `unit/ladder` holds a red dwarf's brightening equal where it compares
  yields across the ages. `run.mjs --lanes=N` runs N browser checks at once, those that time
  frames or animations (`lanes: alone`: films, survey-reveal) alone after the others.
- **The harness** (300 standard competent games, run in four parallel parts): 181 survive, 69
  victories, a Degenerate Age of 95 turns (192 / 73 / 97 before); by fate decay 103 / 148, stable
  31 / 81, curvature 47 / 71. Harsh: 158 / 34 / 93 (the same 300 before: 158 / 43 / 92). Begun in
  the Interregnum: 183 / 80 / 102, 297 reaching the Dusk (186 / 80 / 101, 296). Within the noise.
- **Validated** (`index-DkGIjP_M.js`): tsc and the build clean; the playtest; savecompat on its
  10 saves; all 108 unit checks; all 79 browser checks (76 in three lanes on the build before the
  Codex's words, films and survey-reveal alone, and the seven that read the Codex or time frames
  alone on the final build). A batch's validation: about an hour, the harness 2.5 minutes a run.

## Room for saves, thin gas, nebulae up close, worlds drawn apart, and the reveal before the events (1 Nov)

- **Room for saves** (the player: "why is there maximum capacity for browser saves? And can you
  please make a button to delete and export all saves?"). The game set no limit; the browser
  does: every save was in `localStorage`, about 5 MiB for the whole of m1omg.github.io (the main
  address, /next/ and the archived builds share it), some 20 to 30 slots. Asked, they chose:
  - **Slots in IndexedDB** (`slotdb.ts`), whose room is a share of the device's free space. Their
    index stays in `localStorage` (the list reads at once); the quick save and the autosave stay
    there too. A slot kept the old way is moved as the page loads (written, read back, compared,
    and only then removed), and loads wherever it is; where IndexedDB is missing or blocked a slot
    is kept as before. The Save window says what the slots take and how much room there is.
  - **Export and delete all saves:** one button, the file of every save first, then "Delete the N
    saves listed here?" (Delete them, Keep them). It deletes only what this address lists: at the
    main address the Twilight Interregnum's saves stay (only /next/ lists them), and the archived
    builds' games and the settings are never touched.
- **Thin gas** (the player: "Twilight Interregnum starting point has way too many nebulas … nebulas
  should be kind of rare and not literally my entire neighborhood"; new games only, the game they
  have begun keeps its nebulae). A future star's gas is thin and dark until half the galaxy's age at
  its birth, when it gathers into a nebula (`interregnum.ts` `CONDENSE_FACTOR`, the optional
  `Primary.condenseAt`, deleted as it gathers): about three nebulae at a trillion years in a galaxy
  of some sixty future stars (29 in ten new games, one within 30 ly of home), and the last of the
  gas gathering near the age's end. Thin gas is named so ("Thin gas: the galaxy's cold hydrogen, too
  sparse to see"), drawn as a dim point on the map and a faint grey veil up close, says when it
  gathers; a Gas Scoop still draws on it (the gas is there), Cold Chemistry reads only a nebula.
  The galaxy is otherwise the one it was (the same hashes, the new field set aside). A bend, said
  in the Codex: a real cloud gathers and collapses in tens of millions of years.
- **A nebula up close** (the player: "they look absolutely terrible when close up. Just pink
  points"): where three glows made rays, the system view marches through a cloud (`nebulaCloud.ts`):
  folded, warped noise baked once into a 64³ texture, its lit skins glowing hydrogen's rose around
  dark clumps, a little teal where the light is strong and blue where dust scatters it, dark lanes
  of dust, the light from inside reddened; a small dark globule where its star is forming, and as
  the birth nears a dull red glow in it (the protostar, as infrared would show it). It is drawn
  into a buffer of its own at 0.62 of the screen's resolution on High (0.5 Medium, 0.38 Low) and
  laid over the background stars, which it hides behind its dust; drawn again only as the camera
  moves, or eight times a second for its drift, and at Low's cost on a software renderer (no
  graphics card).
- **The research grid's first column is "I · The Stelliferous Age"** (the player: it is "really the
  Technology … for the Stelliferous Age"), never dimmed: its projects are the Twilight
  Interregnum's as much as the Long Dusk's. A label only: every game.
- **A star's "Burns until" is a date after the Big Bang**, with as many digits as tell it from now
  (the player, of a blue giant at a trillion years shown burning "until 1 trillion years"):
  "1.000015 trillion years after the Big Bang" (`formatDate`).
- **Worlds drawn apart** (the player: "Some gas giant planets look like they will collide with each
  other in the system view … Retrospectively too"): a world's drawn orbit is pushed out only as far
  as its drawing (a gas giant up to 4.8 across, rings to 2.2 times that) must be to clear its
  neighbour's and the star's (`orbits.ts`). Display only, every game: in eight galaxies 139 of 752
  systems drawn wider, 177 worlds moved out.
- **The survey reveal before the event** (the player: "the slide opens, but then you get the
  automatic exploration … make sure that the exploration occurs first and then the event slide"):
  an event about a system just charted, which swings the view into it, waits while its reveal
  plays. **Open charted systems** (Settings; "an optional option … for it to open the system
  automatically without you clicking on look"): At once goes into a newly charted system as the
  turn ends (its reveal playing when reveals are on, the turn's events after it); With Look, the
  default, as before.
- **A pact offer's price as it is now** (the player: "popup says 77, window 48 accord"): an
  offer's Agree kept the price of the turn it arrived, while each pact made since had raised it
  (30 accord, ×1.6 for each pact in force or on its way), and agreeing asked today's. The hint is
  worked out as the message is drawn (`liveHint`), saying what we have when it is short; a shared
  work's yield "now" likewise.
- **Flare turns cost people for their time too** (the player, keeping time with Kekoth's flare in a
  game begun in the Twilight Interregnum: "No light to draw on right now? what?"; their save is in
  `tools/saves/`). Each of a flare's six turns covered 620 million years, 0.2% of a Tide turn
  there, and paid for that time only (since 20 Oct), so every building gathered next to nothing
  and the build list called it "No light to collect here right now", under a star blazing five
  times brighter; and the 18 Kin still cost their whole upkeep each turn, 51 energy against 0.4
  gathered. Asked, they chose "People cost for the time too": in a turn a clock, a flare or the
  age's end cuts short, people's upkeep and the labs' draw are for the time it covers, as the
  machines' already were (`clockShare`); their work stays a whole turn's, so the six turns are six
  to build and prepare, as the flare's event promised. Any other turn is as before (a quick pace
  still costs its people a whole turn each). The build list and a built one's tip now say "A short
  turn: we keep time with Kekoth's flare. It covers 620 million years, 0.2% of a Tide turn, and
  gathers for that time only: +0.01 energy now, +5.7 over a Tide turn". In their game the flare's
  six turns now take 76 energy to 51, 21 of it the Mutual Aid pact's beam; they cost about 300
  before.
- **The harness** (300 standard competent games, four parts): 181 survive, 69 victories, a
  Degenerate Age of 102 turns (181 / 69 / 95 before); by fate decay 109 / 148, stable 30 / 81,
  curvature 42 / 71. Harsh: 148 / 29 / 92 (158 / 34 / 93). Begun in the Interregnum: 186 / 74 /
  109, 297 reaching the Dusk (183 / 80 / 102, 297). Within the noise.
- Checks: `unit/save-room`, `unit/thin-gas`, `unit/orbits-drawn`, `unit/live-hint`, `unit/flare-turns`; `browser/save-room`,
  `browser/reveal-first`; `browser/interregnum` (a few nebulae drawn, thin gas, the cloud),
  `browser/research-fate` (the column's name); `browser/fates` closes a combat report its game now
  meets before End turn.
- **Validated** (`index-CYMqytMv.js`): tsc and the build clean; the playtest; savecompat on its 11
  saves (the player's among them); all 113 unit checks; all 81 browser checks (76 in three lanes;
  five again alone: three had timed out on a screenshot with two more checks running beside the
  lanes, and `fates` and `interregnum` after the fixes above).

## Synthwave for the Twilight Interregnum's and the Long Dusk's films (2 Nov)

The player: "The interregnum and dusk cutscene melodies sound too unsynthwave, happy etc more like
for a fantasy game. Please correct." Asked, they chose light drums for the Interregnum only, and
"Interregnum wistful, Dusk dark". What made them fantasy: a major mode (the Interregnum's D
Mixolydian, the Dusk's Dorian with its raised sixth), a flute and a horn for the melody, harp
arpeggios.
- **The Twilight Interregnum:** D Aeolian, the minor's i–VI–III–VII; a new melody of long notes
  and an octave's leap (D A D′ C A B♭), and a second one, on the gliding analog lead (one statement
  on the glassy lead, high); the sequencer in sixteenths through the chords over a pulsing root an
  octave down; detuned saw pads, darker through the dim middle; a kick on 1 and 3 and a new 80s
  gated snare on 2 and 4 once the new stars are forming (beats 36 to 57), a soft shaker over the
  last of it; the title on a minor ninth. No clank: the warm one.
- **The Long Dusk:** E Aeolian, slow dark chords (i, VI, iv, v, VII); a new melody of long held
  notes, a minor sixth's leap and a fall (E B C B A), on the analog lead, brassy and gliding, the
  choir's voice once; the drone; a quiet sequencer pulse an octave down and a slow arpeggio over it;
  dark pads, then the choir; no drums.
- **The gated snare** (`cue.ts`): a crack of noise and a short falling tone, the room's sound held
  at half strength for 0.17 s and then shut. The other films keep their scores.
- Levels (`tools/cue-levels.mjs`): the Interregnum −18.7 dBFS RMS, peak −3.8; the Dusk −18.6, peak
  −4.3 (the other films near −19). Previews were sent to the player as MP3s.
- Checks: `unit/film-scores` holds the two films' synthwave (minor, most of the melody on the
  analog lead, the sequencer, no harp, flute or horn; the Interregnum's drums in its middle only,
  no clank; the Dusk's drone, no drums).


## Real synthwave for the two films, and the Long Dusk's film in a game begun in the Interregnum (3 Nov)

The player: "Can you please redo the music once more in a more real synthwave style? And please
redo the video for the start of the long dusk when you start the twilight interregnum. Because it
shows you having a home world around the red dwarf, even though at that time, if you started at 1
trillion years, your home world would be long gone. You would be living on colony worlds." Asked,
they chose a full beat in both films, and "The Midnight / Kavinsky": the Interregnum warm and
nostalgic, as The Midnight or FM-84 sound; the Dusk dark, slow and pulsing, as Kavinsky's Nightcall
(about 91 BPM; the films run at 90). No melody or riff is taken from them.

**What kept the music of 2 Nov from the genre:** its chords changed once a scene, at the film's
uneven cuts, not on a loop of bars; the drums were a soft kick and a snare in the Interregnum's
middle, and none in the Dusk; the bass was a sine struck once a bar; nothing pumped with the kick,
nothing echoed; and a bell rang on every cut, a film score's habit.

**The engine** (`score.ts`, `cue.ts`; used only where a score asks, so the other 16 films and both
fate cuts compose exactly the same events as before, compared event by event):
- chords on the bar (`prog`), round and round, the pads, bass, arpeggios and stabs following them;
- a drum machine (`beat`): sixteen steps a bar for the kick, the gated snare, closed and open
  hi-hats, with a crash and a rising breath of noise into a section and a fill of toms out of it;
- the kick made an 80s machine's (150 to 48 Hz with a click), and a sidechain (`pump`): each kick
  dips the pads, the bass, the sequencer and the drone, which swell back in a quarter of a second;
- a synth bass (`sbass`, a saw through a resonant filter snapping shut, a sine under it) rolling
  in eighths; a ping-pong echo in time with the beat, a dotted eighth, on the lead, the arpeggio and
  the stabs (`echo`; none at the low quality setting); a brassy stab of the chord on every cut and a
  crash under the title in place of the bell.

**The Twilight Interregnum:** D minor, the classic loop i–VI–III–VII (Dm, B♭, F, C), a bar each from
beat 6, its last bar C going home to the title's D minor (an added ninth); a new hook of two bars and
its answer on the analog lead (A G F A, D′ C B♭ A; then A G F D, E D C D); a sixteenth-note
arpeggio and the rolling octave bass from the start; a kick and off-beat hats from the galaxy, the
full beat (the snare on 2 and 4, sixteenth hats, an open hat on the "and" of 4) from the H–R
diagram, a breakdown without drums over the nebula and the young star (the hook an octave up, a
glassy pad), the beat again with a crash for our star, our world and our cities, a fill of toms
into the title.

**The Long Dusk:** E minor, i–VI–iv–v (Em, C, Am, Bm), two bars each from beat 2, the minor v going
home to the title's E minor; a drone; a pulse of eighths on the synth bass from the galaxy on; a
half-time beat (a kick on 1, the gated snare on 3) from the star-forming curve, a busier kick from
the stars' close-up, the full beat with the choir for the world and its settlements; a slow hook of
long notes (E G B, a neighbour C, down to G; the answer C B A, up to B and down to E, the
suspended fourth the title resolves); an arpeggio high over it in the second half.

Levels (`tools/cue-levels.mjs`): the Interregnum −19.4 dBFS RMS, peak −1.7; the Dusk −19.0, peak
−1.3 (the Last Light and the Supernova −18.7). In the full beat, part by part: the lead about −21.5
dBFS, the bass −23.5, the pads −27, the arpeggio −29, the kick −27 with peaks near −7, the snare −31
with peaks near −5, the hats −38.

**The Long Dusk's film in a game begun in the Twilight Interregnum.** The player is right: in such
a game the star we were born under, a red dwarf of 0.19 to 0.22 M☉, flares and becomes a white dwarf
1.2 to 1.8 × 10¹² years after the Big Bang; at the Long Dusk, 9 × 10¹³ years, it has been one for
some 88 trillion years, at a few tens of kelvin (42 K in the save of `tools/saves/`). Until now no
film played there at all: the Last Gas showed its report only (the film would have been wrong).
Now the Last Gas plays the Long Dusk's film in that game's own cut, on the same beats and music
(`FilmArgs.begun`, `src/ui/filmArgs.ts`), then its report:
- the galaxy marks OUR WORLDS; the star-forming curve marks WE BEGAN at η 12 beside NOW;
- shot 6: the star we were born under, a white dwarf, and our first world beside it, the
  Interregnum film's own world (its map's seed) under ice, both too cold to see and so painted by
  their faint heat, as the Black Hole Age's films paint the cold ("OUR FIRST STAR · A WHITE DWARF",
  its temperature as the game has it, "OUR FIRST WORLD · FROZEN"; a few lights and "SOME OF US STILL
  THERE" where a settlement of ours is still on it);
- shot 7: one of the last red dwarfs, "BORN FROM THE LAST GAS", whole and then in on its flare;
- then a world we settled, another than the first, with a colony's few lights;
- the words are that age's introduction for such a game: "Ninety trillion years after the first
  light, / the galaxy's gas is spent: no star will form from gas again. / The stars you were born
  under are dead. What still shines was born last, from the last of the gas. / Your first star is a
  white dwarf now, and your first world is ice. / Your people live on the worlds of the last red
  dwarfs, / and they too are near the end of their fuel. Their worlds are already old."

A game begun in the Dusk sees the film exactly as before (eleven moments compared pixel for pixel).
The Codex's Films seen plays a game's own cut.
- Checks: `unit/film-scores` (the two films' real synthwave), `unit/last-gas-film` (new: the turn-48
  Interregnum save played to the Last Gas), `browser/films` (the cut's words, its frames, the plain
  cut unchanged). Hooks: `__stel.filmWords`, `filmFrames(…, args)`.
- Tools: `tools/film-render.mjs` and `tools/cue-levels.mjs` start Vite itself, so stopping them stops
  it (through `npx`, its Vite had stayed behind holding the port: five were found idle).
- **Validated** (`index-CgxQ4W4K.js`): tsc and the build clean; the playtest (30/144 Hz parity
  3e-16); savecompat on its 11 saves; all 114 unit checks; all 81 browser checks (70 in three lanes;
  the other 11 again alone, all passing: they had timed out on a screenshot or a page load with the
  machine's load at 7.6 on four cores). No rule changed, so no harness run. Previews sent to the
  player before it went live: MP3s of both scores and 1080p videos of the Interregnum game's cut of
  the Long Dusk's film and of the Interregnum's film.

## The Twilight Interregnum paced as the Long Dusk (7 Nov; at /next/ only)

The player: "Any way to rework the interregnum? So the pacing matches the original start in that
late stelliferous era [which] doesn't have stars going out in 1 turn. Mayhaps by starting with a
shorter turn duration. How does turn scaling work here anyways?" It goes to /next/ alone, at their
word ("ONLY to /next"): no PR into `main`.

**Why its stars went out within a turn.** Both ages begin with 40-year turns, so a shorter first
turn would not have helped. Two things differed:
- the Interregnum's Tide grew ×1.6 a turn at Standard, the Dusk's ×1.27;
- its old red dwarfs began to die only 10¹⁰ years in, when a turn already lasted longer than a whole
  flare (2 to 6 billion years); the Dusk spreads its deaths from 10⁸ years in (`gen.ts`
  `makePrimary`).

On seeds 1000 to 1019, 91% of the Interregnum's flares came and went between two turns and none was
seen at two turns' ends; in the Dusk 47% and 39%.

**Now:**
- its Tide grows as the Dusk's (×1.38 / 1.27 / 1.2 at Brief / Standard / Vast) from the same 40
  years: 86 / 114 / 148 turns (45 / 60 / 82 before), each as long as the Dusk's turn of the same
  number (`eras.ts`);
- its old red dwarfs' deaths are spread evenly in the logarithm of the time since it began, from
  10⁸ years in, as the Dusk's are (`interregnum.ts` `pastOfWhite`). It is the same one draw, so a
  game begun in the Dusk is generated exactly as before; a new Interregnum game's dates differ. A
  bend, said in the Codex: in nature most of them would go out toward the age's end;
- on the same seeds 57% of its flares are now never seen at a turn's end and 30% are seen at two or
  more. The rest of the gap with the Dusk is the red dwarfs born during the age, and the homes,
  which go out late, when a turn is long;
- our home star flares near turn 88 to 94 of 114 (46 to 50 of 60 before);
- the young stars born during the age still light and go out within about a turn, as the Degenerate
  Age's new stars do; keeping time with one follows it over six turns, as before.

A game saved in the Interregnum keeps its stars, and its turns follow the new Tide from its next
turn. The Manual's and the Codex's "about 60 turns" read 114.
- Checks: `unit/interregnum-pace` (new: the turns, the flares seen against the Dusk's, the deaths
  from 10⁸ years in and the heaviest first, a game begun in the Dusk unchanged), and
  `unit/interregnum-clock` (turn for turn as long as the Dusk's), `unit/interregnum-galaxy` (our
  star flares at turn 88 to 94), `unit/thin-gas` (the Interregnum galaxy's new hashes) and
  `unit/flare-turns` (in the player's turn-52 save a flare turn is now 0.4% of a Tide turn, not
  0.2%) follow.
- **Harness** (300 standard competent games): games begun in the Dusk all as before, 181 / 69 / 102.
  Begun in the Interregnum: 198 survive, 122 victories, a Degenerate Age of 120 turns, 291 reaching
  the Dusk; the old code on the same 300: 186 / 74 / 109, 297. The longer age gives more growth: the
  Aeon Seed 92 (64 before), the Long Thought 30 (10), the Recurrence 76 (112), The Fade 43 (67),
  Silence 53 (39; nine silent within the Interregnum, three before).
- **Validated** (`76a35e7`, `index-3GlUVbsf.js`): tsc and the build clean; the playtest (30/144 Hz
  parity 3e-16); savecompat on its 11 saves; all 115 unit checks; the browser checks it touches
  (`interregnum`, `clocks`, `reveal-first`, `research-fate`, `films`). No film or music changed.

## The Dark Era's six: the vacuum as a hidden fate, minds out of nothing, echoes, a cloud, Szilard's engine (7 Nov; at /next/ only)

The player: "Implement:" six of the Dark Era ideas of 4 Nov. With them: "It should be possible to
stabilize and integrate these minds into our civilization at least to some extent"; the vacuum "could
be a setting, since a random ending can feel unfair"; and "I'm not sure what the last energy state
would entail exactly. Clarify." It was not a quiet era, as the brainstorm had it: Linde's 10^(10¹²⁰)
years is the latest date for a vacuum like ours to tunnel down to a sink, flat space where hidden
dimensions open or a space of negative energy that collapses, and that always comes before the
Recurrence. So it became one of the vacuum's answers, an ending, not a crossing. Asked to explain the
vacuum types fully, the answer is now the Codex's page "The vacuum". At /next/ alone ("ONLY to
/next").

**The vacuum, a hidden fate** (`src/game/vacuum.ts`):
- New Game asks "What of the vacuum?":
  - Stable, the default: the game as it was;
  - Unknown: a third each of the other three, by a hash of the seed (no draw);
  - Metastable: the Higgs field's own lower state;
  - Landscape: one of string theory's many vacua.
- A game saved before reads as Stable.
- The Higgs vacuum: Andreassen, Frost & Schwartz's lifetime (10¹⁶¹ years; 68% 10¹⁰² to 10³²¹, 95%
  10⁶⁵ to 10¹³⁸³) is a rate per volume of space; with the dark energy only bubbles inside our
  horizon can reach us, so the wait is about 10⁶¹³ years (95%: 10²²⁹ to 10⁵⁵⁰¹, our own conversion).
  On the deep-time ruler that is a two-piece normal in √ln(λ/2), fitted to those quantiles: at the
  Tide (Standard) Dark turn 8 to 15, half of them by turn 11; the chance per turn 3% in turn 8, then
  11%, 23%, 34%, 44%, 53%, 61%, 68% in turn 15.
- A landscape vacuum: λ uniform in [34, 122), the KKLT model's 10^(10³⁴) years to the recurrence
  time: Dark turns 32 to 38, always before the Recurrence (the chance 6% in turn 32, up to certain in
  turn 38).
- The research The Vacuum Question (Black Hole Age, continuity, 700) is there only while the vacuum
  is unknown, and its answer says which and when. Once it is known to fall, a forecast gives the
  chance this turn and within five, the distribution's given that we have lasted, never the date;
  before the Dark Era it gives the likeliest date (10⁶¹³ years) or the earliest (10^(10³⁴)).
- The fall ends the game for everyone, as Endurance: "The True Vacuum" or "The Final State", each
  with its epilogue and its cut of a new ending film. A Work finished that turn stands; the fall comes
  before the Fade and the Recurrence.
- The False Vacuum event now comes only while the vacuum is unknown, with the true wait and the
  Vacuum Question named ("Write a record anyway"; its effects as before).
- The Chronometer: "Vacuum decay?" moves from 10¹⁶¹ to 10⁶¹³ years; "The final state?" at
  10^(10³⁴); "Minds out of nothing" at 10^(10⁵⁰); "A cloud out of nothing" at 10^(10⁹⁹.⁴); the
  Recurrence "if the vacuum lasts". Known, only what can come is shown.

**Minds out of nothing** (`src/game/sim/fluctuations.ts`):
- A Mind From Nowhere comes as the turn passes 10^(10⁵⁰) years (Linde 2007): no longer from η 1000,
  far too soon, nor left to chance. Its new first answer, "Hold its pattern", needs an
  Error-Correction Array of ours: the mind wakes as one of our Echoes (Continuity +2).
- Many Minds follows a turn or more later: if minds come out of nothing with their memories in
  them, how do we know we did not? Trust our records (Resolve +4), test the archive against itself
  (Insight −100, Continuity +4), or give them room (enact The Unbidden).
- The Unbidden (a Dark Era law, with Deep Error Correction, 20 Accord; the Echoes and the Chorus for
  it, the Kin against): from 10^(10⁵⁰) years each array holds one mind a turn, where its settlement
  has Echo room free, and it wakes as an Echo (counted in `civ.flags.unbidden`). They are no Thread
  of their own.

**Echoes before the Recurrence** (words only, each once, the player's): a voice (some 10⁴ radio
photons, λ 31: a civilization we knew that is gone, or one of our own), a page of our first record
word for word (10⁴ bits in electron–positron pairs, λ 43), our first world's sky (a few cubic metres
of its air, λ 70), and a settlement we lost (a billion tonnes, λ 78; from a new record of what we
lost, `civ.lostPlaces`, the last 12, or a game saved before it from the log's lines). The dates are
our own reckoning by the Boltzmann factor at the horizon's 2.2 × 10⁻³⁰ K, said in the Codex.

**A cloud out of nothing** (λ 99.4, a Sun's mass): once, near our capital (a bend), it collapses,
lights, lives and goes out within the turn. The turn stops at its date, even in the Long Sleep ("the
light expected near 10^(10⁹⁹) years"; at the Tide no turn is added, at Slow one is cut in two). Its
light is a flash our Burst Catchers bank (1.2 × 10⁴⁴ J, BURST_CATCH each), its card "A Light in the
Dark" (Resolve +6 or Insight +150), and its own film plays before the card.

**Szilard Engines** (research Szilard Engines, Dark Era, harvest, 700): a structure, two at most, its
leptonic form too. Each burns 0.8 Continuity a turn and gives 4 energy by how much is left to burn
(Continuity/100), in the Dark Era only. When the first is lit the Threads argue, "What Shall We
Forget?": what is held twice (0.6 of the energy for half the cost; Coldminds +4), the oldest
memories (as rated; Kin −8, Echoes +2) or what each of us remembers alone (1.6 times both; Echoes
−10, Chorus +4). Taken down, it stops; its tip gives its cost and yield as they are now. The bend,
in its own words: kT ln 2 at the horizon's temperature is about 2 × 10⁻⁵³ J a bit, multiplied beyond
reason.

**Two films** (each with its own score):
- **"A Light in the Dark"** (`src/film/cloud.ts`, 48 beats at 84): the Dark; specks out of the
  noise gathering into a cloud; its collapse, spinning up and flattening, the core warming; ignition,
  its light reaching our lattice and its Burst Catchers; its life at speed (main sequence, red giant,
  the shell shed, a white dwarf); and dark again. E Lydian, a boom as it lights.
- **The vacuum's ending** (`end_vacuum`, two cuts by `FilmArgs.vacuum`): a thought in progress; the
  chart of what lay below us (the Higgs field's potential, or the landscape's wells and the sink);
  the bubble's wall at nearly the speed of light, or space itself giving way; then nothing. Its
  score (F Mixolydian, the landscape's D Aeolian) stops dead mid-phrase at the fall (`Score.silence`:
  nothing struck after it, the bus shut at its beat), and the epilogue's last words come in the
  silence.
- The reel's timecode writes an η past 10²¹ as a power ("η 10⁹⁹·⁴ · 10^10⁹⁹·⁴ YR"), where its
  digits printed as "2.5e+99": seen in the Dark Era's endings too.

**Also:**
- Szilard Engines are a deliberate choice: the scholars never work them out from surplus insight,
  as with the Halo Siphons (said in the Manual). At 700 they were the Dark Era's cheapest project and
  were taken that way at its start, pushing back what came after.
- The autoplayer researches the Vacuum Question, and Szilard Engines only when it would light one:
  Continuity above 60 and the reserve gone within six turns at its net. It builds them only when
  the reserve is short (down again below 35), and takes The Unbidden. In the first harness run it
  took the research in nearly every Dark Era game and lit an engine in two of 300. Research
  under way halves a Great Work's insight (`turn.ts`), so the Long Thought came one to four
  turns late and one victory was lost. The first run's numbers are below.
- The harness gains `--vacuum=`.
- `tools/film-render.mjs` gains `--vacuum=` and `--eta=`.
- The Codex: the page "The vacuum", the Dark Era's page on what the horizon's warmth makes, and the
  sources (Coleman & De Luccia 1980; Guth & Weinberg 1983; Andreassen, Frost & Schwartz 2018; Linde
  2007; Dyson, Kleban & Susskind 2002; Boddy, Carroll & Pollack 2016; Szilard 1929; Bennett 1982;
  DESI DR2 2025). The Manual: "The vacuum, and the late Dark Era", and the endings.
- The research grid: where the vacuum was chosen at the start, the Vacuum Question is not there at
  all (`c5851f8`). It had shown as a fifth "???" with the Proton Question's hint, kept after the
  Proton Question; `browser/research-fate` caught it.
- Saves: only optional fields and flags (`settings.vacuum`, `civ.lostPlaces`, `flags.unbidden`,
  `cloud_lit`, `cloud_film`, `forget_what`); no `SAVE_VERSION` bump.
- Checks: `unit/vacuum`, `unit/dark-fluctuations`, `unit/szilard` (new), `unit/film-scores` (the
  two new scores), `unit/ladder` (the Slow turn cut at the light); `browser/vacuum`,
  `browser/cloud-film` (new). Shared: `tools/checks/darkgame.ts`, a Dark Era game for the checks.
- **Harness** (300 standard competent games each, after the autoplayer’s fix above):
  - **Standard, Stable** (the default): 181 survive, 69 victories, a Degenerate Age of 102 turns:
    the reference's totals (Part A's run). 5 of 300 end differently: two Fades become Recurrences,
    two Recurrences Fades, one Fade The Will Fails. Every victory stands, 67 of 69 on the same turn
    and two a turn later. A game reaching the Recurrence takes a turn more, the cloud's stop cutting
    one of the autoplayer's slow turns in two.
  - **Harsh:** 151 / 29 / 92 (1 Nov: 148 / 29 / 92).
  - **Begun in the Interregnum:** 199 / 122 / 120, 291 reaching the Dusk (Part A: 198 / 122 / 120,
    291); 3 of 300 end differently.
  - **Metastable** (`--vacuum=higgs`): 222 survive, 158 of them "The True Vacuum"; 64 victories (59
    Aeon Seed, 5 Long Thought), 61 Silence, 11 Fades and 6 Will Fails. Game for game against
    Stable: the fall takes the place of 112 Recurrences, and of 37 Fades, 3 Silences and 1 Will
    Fails that it came before (so those count as Endurance here), and cuts short 5 of the 10 Long
    Thought victories.
  - **Landscape** (`--vacuum=landscape`): 186 survive, 117 of them "The Final State"; 69 victories,
    every one as in Stable; 44 Fades. Game for game: the final state takes the place of 112
    Recurrences, 4 Fades and 1 Silence.
  - **Unknown** (`--vacuum=unknown`): 200 survive (46 The True Vacuum, 42 The Final State, 45
    Recurrence), 67 victories. These 300 seeds hold 80 Higgs vacua, 109 landscape and 111 stable;
    over 9000 harness seeds the hash gives 2977 / 2994 / 3029.
  - In every run the autoplayer lights no Szilard Engine (it needs Continuity above 60 with the
    reserve nearly gone): they are the player's to use. It holds minds out of nothing under The
    Unbidden in 42 Stable games (9 each in 33), and the cloud lights in 117 of the 174 that reach
    the Dark Era.
  - The first run, before the fix: Stable 179 / 68 / 102 (7 of 300 different), Harsh 151 / 29 / 92,
    Interregnum 197 / 121 / 120, Metastable 221 / 63, Landscape 184 / 68, Unknown 200 / 66.
- **Validated** (`c5851f8`, `index-BtiAGAlZ.js`):
  - tsc and the build clean; the playtest (30/144 Hz parity 2e-15); savecompat on its 11 saves;
    all 118 unit checks;
  - the full browser suite, 83 checks in three lanes, on the build before the grid fix
    (`27628d7`, `index-DVDvaDKb.js`): 82 passed, `research-fate` failed on the stray "???";
  - after the fix, `research-fate` and `vacuum` pass, and the playtest again.
- The two films were rendered as previews for the player (1080p, "A Light in the Dark" and the
  vacuum's ending in both cuts). They saw and heard them and said "Go for it." (13 Nov). It went to
  /next/ on 14 Nov as `7c2e3df`, script `index-BtiAGAlZ.js`; the main address keeps PR
  m1omg/Steliterate#60.

## The vacuum's falls are defeats, and a new ending where its wall carries us: The Other Side (27 Dec; at /next/ only since 29 Dec)

The player (26 Dec): "vacuum bubble endings should be defeat, but also make a new ending where one
seeds the new vacuum with the pattern of one civilization, preserving it in some form, if there
isn't such an ending already". There was none: the nearest, The Aeon Seed, writes across Penrose's
seam as the Heart evaporates, not into a falling vacuum. Asked three things, they chose: the wall
carries our pattern, a Great Work finished before the fall, its date hidden ("Meet the wall"); a
film of its own; and our pattern whole, Continuity at least about 50 as the vacuum falls. Planned
and approved on 27 Dec.

**The vacuum's falls** (`src/game/vacuum.ts`, `sim/endings.ts`):
- The True Vacuum and The Final State are defeats, where they counted as Endurance (7 Nov). A Great
  Work finished first still wins, as before.
- Their last words console no one now: "You lasted as long as this universe did" became "Whatever
  you meant to finish is not finished, and there is no one left to know it", and for the final state
  "Nothing that ever lived had longer than you, and all that time was not enough".
- A game finished so before this reads as a defeat too (`outcomeKind`): its save says "endurance"
  still and is left as it is.
- The ending screen says how many of us "were left as the vacuum fell", where it said "remain", and of
  another civilization still alive "there until the vacuum fell", not "still out there".

**The Other Side** (a victory; `data/works.ts`, `data/techs.ts`), only where the vacuum is known to
fall: chosen Metastable or Landscape, or Unknown once the Vacuum Question has said so (`fallKnown`).
In a Stable game nothing of it is seen, and in an Unknown one the research shows as "???" until the
Vacuum Question is answered.
- *Reading the Wall* (research, Black Hole Age, continuity, 1,000 insight, speculative).
- *The Writing on the Wall* (a Great Work, the Dark Era only: 1,200 insight and 200 energy, as the
  Garden of Embers; Taint under 30). Finished, it ends nothing: it waits for the vacuum to fall
  (`WorkDef.waits: 'wall'`; the Aeon Seed's is `'heart'`). If Continuity is at least 50 then, the
  broad shape of us goes through: the victory. Below it, or with Taint at 30, a defeat.
- The forecast of the fall says how far the Writing is, and once it is finished whether we are whole
  enough for it to carry; Continuity's tip gives the line it needs. The Vacuum Question's answer
  hints at it.
- Metastable it is a race (the fall comes about 8 to 15 turns into the Dark Era at the Tide).
  Landscape there is time, and staying whole for some 32 to 38 turns is the hard part; Szilard Engines burn
  what it needs.
- The plan said about 1,500 insight and 250 energy, to be tuned so that 110 to 150 of 300 games live
  in each: at that price 107 and 103 did.

**Its film** (`end_other_side`, 36 beats at 84, 26 s, a Metastable and a Landscape cut): it begins
as the vacuum's own does, a mind thinking in the dark; we write what we are across the dark, broad
strokes and one colour for each Thread; the chart of what lies below; the wall comes and its edge
takes the shape of what we wrote; two beats of black; the space inside, opening from a point,
endless (Poincaré's disc, tiled with heptagons, its edge the wall, from within infinitely far); and
its first light, even to the eye, then with its contrast raised uneven where we were. Its music has
a melody of its own, five notes for the five Threads (A♭ Lydian; the Landscape cut F Dorian): it
holds its breath as the wall passes (`Score.silenceTo`) and goes on with the new space's light. The
vacuum's own film is a defeat's now, grey, "Defeat", with the new last words.

**The physics, and where it bends** (the Codex, "The vacuum"):
- What bends a bubble's wall is felt in the open space inside it as a faint unevenness on the
  largest scales of its first light (Garriga 1996): so only the broad shape of us goes through, no
  names, no memories, no minds. Whether a civilization could send a message into a new universe was
  asked seriously by Garriga, Mukhanov, Olum & Vilenkin (2000), who found black holes would
  intercept nearly every one.
- Bent, and said so: a wall that has crossed the dark at nearly light speed carries so much energy that
  nothing we could build would mark it; and behind the Higgs vacuum's wall space should collapse
  almost at once (Coleman & De Luccia 1980). The game leans on a conjecture that such a collapse can
  turn and open again (Garriga, Vilenkin & Zhang 2013). A landscape vacuum that falls to flat space
  does not collapse.

**Pause research** (the Research window): a button beside the current project; until now only the
prompt as a project finished could pause. While a Great Work is under way and nothing is studied, all
our insight goes to the Work, not half (as the rules always had it; the window and the prompt said
half was kept for later). A Work's card shows the turns left at what goes into it now.

**Also:**
- The ending screen says Victory or Defeat, as the films' cards do ("An ending" and "The end" until
  now), and a defeat's title is red, as the code meant: another style rule had won over it.
- A film's title on an upright phone keeps its underline over the word below it, not through it
  (`reel.ts`: placed by the frame's shorter side, as the words are).
- `tools/cue-levels.mjs` gains `--vacuum=`.
- **The autoplayer** (only where the vacuum is known to fall): it studies the wall first in the Black
  Hole Age, or the Aeon Seed's mathematics where the Seed can still be done before the Heart
  evaporates (`seedInTime`); in the Dark Era it leaves an Aeon Seed that can no longer be done,
  takes the Work nearest done (in a landscape vacuum the Writing last), studies nothing beside it,
  quickens before a metastable fall while the reserve lasts, and cools and puts to sleep no mind
  that is writing; with the wall written it sleeps until the fall.
- Saves: nothing changes shape (`civ.works` and `civ.techs` take any id); no `SAVE_VERSION` bump. No
  dice are added: every seed's galaxy as before.
- **Harness** (300 standard competent games each, survive / victories / Degenerate Age turns):
  - **Stable** (the default) 181 / 69 / 102, **Harsh** 151 / 29 / 92, **begun in the Interregnum**
    199 / 122 / 120: the same as before, line for line.
  - **Metastable** (`--vacuum=higgs`) 113 / 113 / 102: 67 The Aeon Seed, 46 The Other Side; 113 The
    True Vacuum, 62 Silence, 7 The Will Fails, 5 The Fade. By fate decay 82 / 148, stable 19 / 81,
    curvature 12 / 71. (Before, 222 / 64; with the falls as defeats and nothing else, 64 / 64.)
  - **Landscape** 110 / 110 / 102: 67 The Aeon Seed, 34 The Other Side, 9 The Long Thought; 65 The
    Final State, 66 Silence, 51 The Fade, 8 The Will Fails. By fate decay 82 / 148, stable 16 / 81,
    curvature 12 / 71. (Before, 186 / 69; 69 / 69.)
  - **Unknown** 134 / 89 / 102: 62 The Aeon Seed, 22 The Other Side, 5 The Long Thought, 45
    Recurrence; 40 The True Vacuum, 27 The Final State. (Before, 200 / 67; 112 / 67.)
  - Harsh and Metastable 77, Harsh and Landscape 72 (Harsh and Stable 151); Gentle and Metastable
    145.
- Checks: `unit/vacuum` (the falls as defeats, an old game read as one, the research and the Work only
  where the vacuum is known to fall, the Work waiting, Continuity 50 and 49.9, Taint 29 and 30),
  `unit/film-scores`; `browser/vacuum` (the grid, the card, Pause research, each fall played to its
  turn and the ending screen), `browser/films` (both films in both cuts, the levels).
- **`browser/turn-slices` measures the turn, not the drawing.** It failed in this container on this
  build and equally on the one at /next/, which had passed it in November (the timers waiting 250 ms,
  its bound 100). A frame drawn in software takes 120 ms here (the timers' whole wait was 38 to 91 ms
  in October's), and one or two came between two timers. The map is not drawn during it now: 32 ms
  at most, as when the check was made. It also counts the breaths that wait for the timers, so a turn whose
  breaths never do fails every time, where it had failed only by luck under load. Both faults it
  guards against were built and tried: each fails it.
- **Validated:** tsc and the build clean (`index-C9hoXnJT.js`); the playtest; savecompat on its 11
  saves; all 118 unit checks; all 83 browser checks in three lanes (about 15 minutes in this
  container), `turn-slices` with the fix above; the harness as above. The four previews (1080p: The
  Other Side in both cuts, the two defeats) were sent to the player on 27 Dec. They said "Go for it",
  and it went to /next/ on 29 Dec as `a52daf4`, the same script; `browser/vacuum` passes on the live
  page too. The main address keeps PR m1omg/Steliterate#60.

## Every Codex page opens at its title (29 Dec; at /next/ only)

Seen on the live page while The Other Side was checked there, and told to the player: "Yes, fix the
Codex". The list of pages and the text shared one scroller, and choosing a page never moved it, so a
page opened wherever the list had been scrolled to. Its title stood 458 px above what is seen in a
laptop's window (1366×650), 208 px above at 1400×900, and near the bottom of a phone's, under the
list. Only where the whole list fits (2560×1440) did pages open right.

- **On a wide screen** the list and the text scroll each on its own: a page opens at its title, and
  the list stays where it was.
- **In one column** (a phone, the magnifier mode) choosing a page goes past the list to its title; the
  list is a scroll up. A short page's title reaches the top too.
- **By keyboard** the focus goes to the title, so Page Down, the arrows and End scroll the text (left
  on the list's button, they would now scroll the list), and in the magnifier mode the magnifier
  follows it. Shift+Tab goes back to the page's place in the list, Tab and Enter open the next.
- After a film played from Films seen, the Codex comes back with that entry in view.
- Check: `browser/codex` (every page at five sizes; the wheel, the keys, a film). The build before
  fails 12 of its 16 lines.
- Not changed: the settlement panel's tabs share a scroller in the same way (scrolled down in Build,
  Overview opens near its end). Offered to the player with the plan.
- **Validated:** tsc and the build clean (`index-BBfVrCG4.js`); the playtest; savecompat on its 11 saves;
  all 118 unit checks; the browser checks `codex`, `a11y`, `lowvision`, `mobile`, `films` and
  `translate`. No rule changed, so no harness run. In Chromium only: the container has no Firefox. At
  /next/ as `c63ac26`; `browser/codex` passes on the live page. The main address keeps PR
  m1omg/Steliterate#60.

## Every fault on the list (29 Dec; at /next/ only)

The player, 29 Dec: "Fix all the faults stop asking me for every damn thing pls". The faults were the
ones the notes had gathered (the settlement panel's tabs, offered with the Codex; the findings of the
12 and 15 Oct checks left open) and those met on the way. Each was measured first, and each has a
check that fails on the build before.

**What opens, opens at its top**

- **The side panel** is one component whatever is chosen, and kept its scroller where the last thing in
  it had been left. Now another settlement, world, star or ship opens at its top. Overview and Build
  are each found where they were left (Overview used to open as far down as the Build list had been
  scrolled: 400 of 461 px).
- **An event** straight after another opens at its title (it opened as far down as the one before had
  been read: on a phone held on its side up to 170 px, the title out of sight), and **W** pressed far
  down one of the Systems window's lists opens the surveyed worlds at their top.
- **A question asked at one settlement is not asked at another.** "Really begin the Passage?" (and the
  drift's, the Horizon form's, the weave's) and "Take it apart?" stood open at the next settlement
  chosen, one press from being answered there.
- **By keyboard** the focus goes on from panel to panel: from our settlement to a world without one
  along the strip of worlds, and to the new panel's title where the thing pressed is gone with its
  panel. It was lost, and the keys began again from the top of the page.

**The map's buttons say what the map shows.** A system lost while we looked into it sent the map back
to the galaxy, but the buttons went on saying "System", "Whole system" and "Pause" stayed on the bar,
and the next star's panel had no "Look inside" until Galaxy was pressed. The engine now says what it
shows (`onView`), whoever asked for it. A star the galaxy has lost cannot be looked into (its battle
report, or System with it chosen, opened an empty system until the next turn), and Galaxy pressed right
after System is obeyed: the map went inside all the same.

**Phones**

- The rail shares its row by what each name asks: "Research" and "Systems" were cut at 320 px,
  "Research" up to 371.
- The turn line ("this turn 410k yr · next 410k yr") was cut up to 390 px wide. It is in the narrow
  letters now, and on two lines where even those do not fit.
- The pace button names every pace whole beside Sleep (cut up to 375 px): the word "Pace" goes on
  narrow phones, and a screen reader still says it.
- The thermal view's key shows. It hung outside the view buttons' panel, whose cut corners clipped it
  away, so on a phone the colours had no scale.

**On a laptop, on a tablet and at a big interface size, nothing lies over anything.** The interface was
laid out for a wide screen, and in a narrower window its parts ran under each other. A side panel hid
the end of the resource bar at 1440 px and narrower (free energy first, Continuity and Taint in the
Dark Era, Resolve and Dissent as well at 1280). On a tablet the bar's second row lay under the menu
buttons, and the view buttons over the Record and, held upright, over up to 122 px of End Turn's 320.
The ages' names on the timeline ran into one another, and the marker of the present struck through
them. Now what has too little room gives way, by measure:

- The resource bar tightens, then goes without the words beside its icons, then sets the other names
  small over their numbers, and takes a second row last of all.
- The menu buttons hang under it, in the same place with a panel open or none.
- The view buttons keep between the Record and End Turn, as small tiles where they must, and an age
  whose stretch of the timeline is too short for its name shows its number.
- What shows over the map for a while keeps to the map: the research and ship prompts, the guide, the
  banner for a destination, and the messages, which lay over the Record and the Sleep button.
- **One thing asks at a time.** "Choose on map" pressed in a ship's own prompt left the prompt over the
  banner, and over the stars to choose from, on a screen of any size. It steps aside now, and is back
  if the choice is cancelled. Where a prompt and the guide have no room side by side, the guide waits.

**Films sharpen again.** A device that could not keep up drew the film with fewer pixels, and never
with more again: a slow first few seconds, its pictures still being painted, left the whole film at
half its sharpness. Two seconds with time to spare now bring it a step back up; a step that proves too
much goes back down, and after a second failure the film stays as it is, so the picture never pumps.

**The galaxy ages by the years, not by the turn.** Its evaporation (η 18.4 to 21) and the Great Decay
(η 37.5 to 39) took a chance of their own each turn, so the pace chose the galaxy's fate:

| In 100 systems, by η 21 | before: cast out / into the Heart | now |
|---|---|---|
| Slow ×10 | 0 / 0 | 47.2 / 4.2 |
| the Tide | 46 / 4.6 | 46.6 / 3.3 |
| Quick ×10 | 97 / 8.1 | 45.9 / 4.5 |

The same share is gone at the same date at every pace now (`goneMeanwhile`, `physics.ts`), about what
the Tide always gave, and what the Codex says. The worlds of the Great Decay follow the share of
matter left, as what we build does.

**The Degenerate Age's new stars** went by the turn too, and with them the supernovae that take a
whole system:

| A game, η 15 to 25 | before: collision stars / merger stars / supernovae | now | brown dwarfs left of 28: before, now |
|---|---|---|---|
| Slow ×10 | 1.2 / 1.4 / 0 | 2.0 / 1.6 / 1.0 | 26, 25 |
| the Tide | 9.5 / 9.4 / 0.7 | 9.8 / 8.9 / 0.7 | 18, 18 |
| Quick ×10 | 28.3 / 83.3 / 8.8 | 10.1 / 8.4 / 1.0 | 0, 17 |

As many light over the same years at any pace now, and none lights two of a kind in a turn, as before
(so a slow turn shows fewer). Quick turns see one a tenth as often each, and lose no more systems than
anyone. A turn kept with a new star has its own years' share, as it had.

**An overdriven Hearth** went by the turn as well: at Quick ×10 it wore out, and drained the galaxy's
free energy, ten times as fast for the energy it gave, at Slow ×10 a tenth. It wears, drains and fails
by the time it runs, and its button says by how much (it said "much more energy, steady damage": half
as much again, 4% a turn at the Tide).

**Rules that did not do what they said**

- **A message from one of the stranger minds could lapse** unanswered after eight turns and end its
  story for good. It waits now, however long we take, and one that lapsed in an older save opens again
  as the save loads. A neighbour's still lapses after eight turns, as nobody holds a silence against
  us, but nothing said so: the message, and the "signals to answer" chip's tip, say until which turn.
  The history says "It lapsed: we sent no answer" (it read "Answered: lapsed").
- **Cold thinking on a world flung loose:** Coldminds and Cold Vaults keep for half under a dark sky,
  and a world adrift from its star has the darkest there is, yet paid in full while its old star
  still shone.
- **Taking less from the embers** (a choice in one of the stories) took its quarter from everything a
  star with a halo gave, a new star or a falling world's light too. It touches only the dark
  matter's light now, and where to settle counts it, as it counts Halo Siphons.
- **The Last Star is a new star** to the neighbours who sleep until one lights: it woke none.

**Words that said more than the rules do**

- **Free energy:** the HUD's tip, the forecast and the Codex said that every source and deposit yields
  less as it falls. It touches the matter that mines, scoops and lifters bring in and the light of
  black holes' disks, and after the Last Light that of embers, brown dwarfs, pulsars and new stars;
  the stars still burning, the heat of worlds, fusion, spin and Hawking light are as ever. The words
  come from the rules' own shares now (`sim/freeenergy.ts`), with how much less, and what our own
  lifters and overdriven Hearths spend a turn (one Stellar Lifter spends more than a swarm or two,
  where the forecast blamed the Hunger alone).
- **Bends now stated in the Codex:** every neutron star still beams, just as brightly all through the
  Dusk and then ever more faintly until η 27 (a real pulsar goes quiet within some tens of millions
  of years, one spun up again within tens of billions); only about half the systems leave the
  evaporating galaxy (really nearly all); worlds are flung loose by passing stars twenty-five times
  more slowly than they would be; the Dusk's red dwarfs go out evenly over its turns, whatever their
  mass, four in ten within the first ten billion years (really one in a thousand, the heaviest first);
  about ten collision stars and nearly as many merger stars light in a galaxy so small that hardly one
  would (Adams & Laughlin's rates, read again for this), each merger star with the light and life of
  one of half a Sun; a red dwarf's blue flare comes at a stroke; and a black hole's disk dims at a
  stroke at the Last Light.

**The autoplayer** (the harness and "Suggest our next step") answers the message above when it has
what it takes, shutting its Halo Siphons for it; it used to refuse at once, for good, whenever it was
short that turn.

**Build tools:** vite 8.3.8, `npm audit` clean (three warnings before).

- Saves: nothing changes shape, no `SAVE_VERSION` bump. Generation draws no new dice: every seed's
  galaxy as before.
- Checks: `unit/by-the-years`, `unit/answers-wait`, `unit/free-energy`, `unit/film-sharpness`,
  `browser/panel-tops`, `browser/lost-star` and `browser/hud-fit` (twelve windows from 1920×1080 to
  761×900, and three phones) are new; `unit/siphons`, `unit/cold-energy`, `unit/ways` and
  `browser/mobile` (every width from 320 to 430 px) say more.
- Looked at and left, as they are choices and not faults: at most one collision star and one helium
  star light a turn (what is alight as a turn ends, by design); a Runaway star can still be cast out
  (the player's choice, 12 Oct); a neutron star's burst close by was already banked by Burst Catchers
  in other systems (the old note asking for it is gone).
- **Harness** (300 games a setting; every game re-rolled):

  | Survive / victories / Degenerate Age turns | before | now |
  |---|---|---|
  | Standard | 181 / 69 / 102 | 202 / 74 / 102 |
  | Harsh | 151 / 29 / 92 | 160 / 41 / 92 |
  | Begun in the Interregnum (291 reach the Dusk, as before) | 199 / 122 / 120 | 201 / 126 / 121 |
  | Vacuum metastable | 113 / 113 / 102 | 113 / 113 / 102 (61 The Aeon Seed, 52 The Other Side) |
  | Vacuum a landscape | 110 / 110 / 102 | 110 / 110 / 102 (61, 37, 12 The Long Thought) |
  | Vacuum unknown | 134 / 89 / 102 | 144 / 96 / 102 |

  By fate at Standard: decay 114 of 148 (108 before), stable 36 of 81 (29), curvature 52 of 71 (44).
  How much of it is chance, 300 more seeds say (300 to 599): 205 / 67 / 99 under the old rules, 202 /
  65 / 99 under the new. Over the 600, 404 survive (386 before) and 139 win (136); 56 games turned
  from lost to kept and 38 the other way, the edge of chance. Half of what rise there is lies in the
  stable fate (68 of 164, 59 before), perhaps as worlds flung loose last there, and cold thinking on
  them costs half now.
- **Validated:** tsc and the build clean (`index-CELE2Ahc.js`); the playtest (30 and 144 Hz agree to
  2 parts in 10¹⁵); savecompat on its 11 saves; all 122 unit checks; the 87 browser checks, three at a
  time, in 22 minutes. One failed there and passes since, a fault of its own: `browser/save-all` read
  the first import's message, still on screen, as the answer to the second; it waits for its own now.
  In Chromium only: the container has no Firefox. At /next/ as `0107768`; `panel-tops`, `lost-star`,
  `hud-fit` and `mobile` pass on the live page. The main address keeps PR m1omg/Steliterate#60.
