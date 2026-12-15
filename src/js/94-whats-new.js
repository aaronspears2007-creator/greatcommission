// ================= v199 WHAT'S NEW: shows once per profile, the first time the game is opened after an update =================
// EVERY UPDATE: add a new entry at the TOP of NOTES with the new gcVersion (npm run check fails if it is missing). Short, plain words for players.
// Seen version is saved as gc_whatsnew_u<account id> (cloud-synced) or gc_whatsnew_guest_<local profile id>.
(() => {
  const NOTES = [
    [269, ['⛓️ The jail chapter. A regime arrest in Story mode means a cell, with a cellmate who helps. Escape and your cover holds. Serve or pay and you are dealt a new person, and the old one stays as a contact.',
      '🗝️ Rescue or finish the job when your Voice or a friend is held.',
      '👥 My cell (phone): send up to 2 of your people as Lookout, Runner, Engineer, Voice-keeper or Decoy. They can be caught, and rescued. One may need forgiving.',
      '🎯 Four new goals: Exodus, The Press, The Rescue and The Haven. Pick one from the story panel, or turn on Longplay.',
      '🎞️ Highlight reel after each ending: swipe the cards, then share or save it as a picture.',
      '🌫️ Now and then fog or a barking dog saves you. Judgments change the sky.',
      '🧹 Removed: the Story Path checklist, pop-up operations, the 30-day countdown, the network number and the old crew button for operations.']],
    [268, ['🌙 The finale! Once your story\'s relays are lit, a note asks which passage goes out tonight. Every mast goes on air at once and a locator van drives at each one.',
      '📻 You cannot be everywhere. Go to a mast and hold the button to send a false signal (the van loses 40 s, then 25, then 15). Stand at a mast when the van arrives and the neighbours gather round and it backs off. Hold the night for 2 minutes.',
      '📖 Five passages, three offered each time, each with a real effect: Psalm 23, John 1, Romans 8, Isaiah 40, Matthew 5.',
      '🌟 Three hopeful endings: Full Signal, Flickers, Last Light, each with an epilogue about a family that heard the words. Then start a new story as a newly dealt person, or keep playing.',
      '🏆 8 new achievement sets, from The Long Night to Every Ending.']],
    [267, ['📣 Crew up! In Story mode, with multiplayer on, start a relay and tap the 📣 button to call friends within 2 km. Each friend picks one role.',
      '🔧 Engineer: mast work takes half the time. 🚗 Runner: parts and power pick-ups take half the time. 👀 Lookout: patrols notice you 30% slower and the van is spotted early. 🎙️ Voice-keeper: the broadcast needs 6 seconds less. 🪤 Decoy: sets the decoy box far away and holds the van longer.',
      '✋ Signal wheel: GO, HOLD, DANGER or SCATTER. Your crew sees a sign over your head. No typing needed.',
      '💵 When the relay ends well, each crew member gets half the pay and a new believer.',
      '🏆 3 new achievement sets: Crew Call, Every Seat and Hand Signals.']],
    [266, ['🤫 Your voice can be heard in Story mode. With Proximity voice on, the game checks only HOW LOUD you are, never what you say, and never records or sends it. A whisper is safe. Talking carries 10 m, loud 28 m, shouting 45 m, and indoors your voice carries farther.',
      '👂 Patrols, drones and informants who hear you get suspicious even through a wall: a ? then a !. A small chip near the top tells you when to keep it down.',
      '🚗 Fast engines are heard too, up to 30 m away. Ease off the gas near a patrol. Walking and bicycles are quiet.',
      '🏆 3 new achievement sets: Whisper Walk, Lesson Learned and Easy on the Gas.']],
    [265, ['👁️ Danger is shown in the world now, not by a number. The heat count is gone from your screen.',
      '🚶 Regime patrols walk the roads with a yellow sight cone on the ground. Stay out of it or break the line with a building. A ? appears when someone notices you, a ! when they are about to call it in.',
      '🛸 At night or in a hot area, drones circle with a round light. Informants stand and watch with a glowing phone: come close and a small eye shows you spotted them. Walk away and they do nothing.',
      '🏆 4 new achievement sets: Out of Sight, Not Fooled, Walked Away and Eyes Open.']],
    [264, ['📡 Light the Signal! In Story mode a folded note under a stone starts your first goal. Follow the blue lantern: get radio parts and power from real places near you, win over a named Voice, then raise a mast at a real tower or roof.',
      '🟢 Wait for the cover window (lamp on the mast turns green), place the decoy far away, then go on air while a locator van closes in. Full signal lights the relay with a gold column.',
      '📱 New Story phone apps: 📝 Notes (your clues and the next stop) and 📡 Signal map.',
      '🏆 5 new achievement sets: Light the Signal, Wrong Number, Right on Time, Flicker and A Voice on the Air.']],
    [263, ['🪪 In Story mode you are dealt a person: a job, a past, some money, one strength and one weakness. Eight people to meet, like a nurse, a truck driver or a pastor\'s kid. Each strength and weakness really changes your risks (Mark scans, how fast heat cools, how many people join, checkpoints, forged papers). Open the ✝️ line or the phone app 🪪 My person to see yours.',
      '📍 Every area has a personality: tightly controlled (more scans and checkpoints), a strong underground (fewer scans, more believers join) or ordinary. You get a note when you enter a new one, and a 🔒 or 🕯️ shows on your heat line.',
      '📱 The Story phone is simpler. In Story mode the shops, hobbies, cheats and extras are tucked away, and Friends becomes Crew. Explore mode keeps the whole phone.',
      '🏆 2 new achievements: Dealt In and A Different Life.']],
    [262, ['📱 Planning a simpler phone for Story mode: just the apps a story needs. Nothing in the game changed yet.']],
    [261, ['📖 The End Times story is being redesigned: short 15 to 30 minute stories with one big goal, a person you are dealt, and missions you do in the world with friends. Nothing in the game changed yet.']],
    [260, ['👥 Co-op operations! During a story operation, tap "Call crew" to invite Story players within 2 km. They join as 🚗 Driver, 👀 Lookout or 🎙️ Speaker, and their own light pillar leads them to the same spot.',
      '🎯 Roles count once a player is in position: a Driver opens the vehicle choices, a Lookout cuts every risk by 10% and keeps patrols away, and a Speaker grows the network 50% more. Every crew member also lowers risk a little.',
      '🤝 You make the call, and your crew shares the story and half the network you gain. Failed choices cost them a little heat too.',
      '🏆 2 new achievement sets: Crew and Every Role.']],
    [259, ['📡 Story mode never runs out now. Intel keeps coming: raid warnings, courier runs, defectors, families on the run, secret worship, the wounded, prisoners, and a grey sedan tailing you. Every one plays out differently.',
      '🔦 Tap Go and a light pillar marks the spot in the world, with people, houses and vans built there. Beat the timer, then pick what to do. Every choice shows its risk.',
      '🔗 Outcomes chain: miss a raid and someone ends up in prison who needs your help; trust a defector and you might gain an ally inside, or walk into a trap.',
      '🌍 Judgments hit the world: blood-red water, darkness, earthquakes, scorching heat and sores, each with people to help.',
      '🚨 Bold choices raise notoriety. Push it too far and the Accord starts a manhunt. Your network grows from a house church to a whole nation, and the operations grow with it.',
      '🏆 6 new achievement sets.']],
    [258, ['🗺️ The Story Path! In Story mode, one goal at a time shows under your heat line (🎯). Three acts and 15 goals: Left Behind, The Underground and The Crackdown. Each goal pays $100, and each act pays more and ends with a story moment.',
      '🧭 Free play any time: the path never forces anything. Do jobs, fly, fish or explore, and the goal waits for you. Tap the goal or the heat line for the full path with hints, or to hide the goal.',
      '🏆 3 new achievement sets: On the Path, Chapter Closed and Slipped Away.']],
    [257, ['⏳ The Mark deadline! When your story starts, the Accord gives everyone 30 days to take the Mark. The days left show next to your heat. After the deadline you are unmarked: informants and checkpoints act faster.',
      '🏢 Loyalty centers: grey Accord kiosks with a line of people and enforcers. Cameras raise your heat nearby. Walk up to the line and tap Warn the line. It is risky, but people can walk away from the Mark and join your network.',
      '📦 Supply caches: once your network has 5 believers, look for crates under green tarps. Open one for food, water and fuel for a vehicle parked close by.',
      '📱 Better on phones: the story screens fit small screens and scroll, buttons are bigger and easier to tap, and tapping them no longer moves the camera.',
      '🏆 4 new achievement sets: A Voice in the Line, Turned Away, Daily Bread and Unmarked.']],
    [256, ['🚧 Accord checkpoints! In Story mode, where the heat is 30 or more, enforcers set up barriers on the road ahead. Stop for a hand scan, turn off before you reach it, or smash through and get chased.',
      '📄 No Mark means a fine and more heat. Bibles in your bag or seat can be found and get you detained. The hidden compartment is much safer.',
      '🐟 Safe houses! Once your network has 3 believers, look for doors marked with a chalk fish. Knock to hide out (heat goes down, and regime patrols give up), share a free meal, or buy forged papers ($250) that usually pass a scan.',
      '🏆 4 new achievement sets: Papers Please, Back Roads, The Sign of the Fish and Hidden Away.']],
    [255, ['✝️ The End Times story begins! Pick Story or Explore when you start (tap the ✝️ line under the place name to switch any time). Explore is the game you know.',
      '📖 Story mode opens with the morning after the rapture. A new world leader has banned every faith but his own, so the regime is watching.',
      '🔥 Heat: sharing your faith, delivering Bibles and praying with people raise the heat in an area a little. Lie low and it cools down.',
      '⚠️ You refuse the Mark, so shops can ask for it. Each time the heat goes up, and where informants are watching, regime patrols come after you.',
      '🤝 People you reach join your underground network. They make Mark scans rarer, cool the heat faster, and at 10 people a believer can hide you from regime patrols. 5 new achievement sets.']],
    [254, ['✝️ Great Commission is now Great Commission: End Times. A new story is coming.']],
    [253, ['🛣️ Cleaner intersections! Curbs and sidewalks now stop at the road instead of running across it, and they meet at neat corners. Bends are rounded, and yellow centre lines stop at cross streets.']],
    [252, ['🚶 People walk like real people now! Hips swing, knees and elbows bend, feet roll from heel to toe, the body bounces a little and the head stays steady. Everybody does it: people on the street, church members, staff, guards, helpers on missions and other players.',
      '😊 Faces come alive! People blink, look around, turn their head to watch you when you walk past, and talk with their mouth. Eyes, eyebrows and mouth change with how they feel.',
      '🎭 Everybody has a mood: happy, content, sad, angry, scared, tired, worried, shy and more. Moods change how they look, stand and walk (sad people slouch, happy people bounce, angry people stomp). Police chases scare people, a car racing at them makes them jump, and people who were knocked down are in pain.',
      '🧍 Pedestrians near you are full walking people now (the far ones stay simple so the game stays fast). People who sit now bend their knees.']],
    [251, ['🧍 Simpler, cleaner bodies. The extra bumps are gone (chest and bust shapes, calf muscles, finger sticks, elbow lumps). The arms stay attached to the body and the nicer hairstyles stay.']],
    [250, ['🔧 The Handling upgrade is gone from the Garage. Steering and braking now stay the same for every vehicle. Engine, Acceleration and Fuel efficiency upgrades still work, and money already spent on Handling is not charged again.']],
    [249, ['💇 Better hair! Every hairstyle was redone with a real hairline, bangs over the forehead, sideburns and strands that taper to a point. No more helmet look.',
      '🌀 Curly hair has tight little curls between the big ones, the afro is rounder with coils all over, spiky hair is gelled forward and all round, the braid is a real plait, ponytail and pigtails flow and curl at the ends, and long hair falls over the shoulders. Crowd people keep a simpler version so the game stays fast.']],
    [248, ['🧍 Everybody has a more real body now! A chest that is wider than it is deep, a bust on girls and a chest on boys, a neck that slopes into the shoulders, and a jaw and chin on the face.',
      '💪 Arms bend a little at the elbow, and hands have a palm, four fingers and a thumb. Legs have knees, calf muscles and ankles, and hips have a rounded seat. It works on every outfit, for you, other players and everybody in town.']],
    [247, ['💪 Arms are now really attached! Everybody (you, other players, people on the street, church members, staff, police) has shoulders that join the chest, and the arms hang right against the body instead of floating out to the sides.',
      '🧍 The shoulder line is broader and smoother (no more puffy shoulder pads), for both boys and girls. Walking, sitting, driving and holding things all work the same.']],
    [246, ['👦👧 Pick a boy or a girl! Open MENU > Me & My Stuff > Character and choose Boy or Girl. A spinning picture shows how you look, and other players see it too.',
      '💇 6 boy hairstyles (short, buzz cut, spiky, curly, afro, shaggy) and 7 girl hairstyles (long, ponytail, pigtails, bob, bun, braid, pixie).',
      '👕 Tops: long sleeve, T-shirt, polo, hoodie, sweater (girls also get a blouse, a sundress and a Sunday dress). Bottoms: long pants, shorts, cargo pants (girls also get a skirt, a long skirt and leggings). Your colours still work on everything, and your wardrobe hats, glasses and coats fit on top.',
      '🧑‍🤝‍🧑 People walking the streets are now a mix of boys and girls. 2 new achievement sets, New Look and Fashion Show.']],
    [245, ['🧍 Everybody now looks the same, and more real! You, other players, people walking the streets, church members, restaurant staff, police on foot, jail guards, cashiers, bank tellers, managers, and bike and jet ski riders all share one new human body: a shaped chest and waist, neck, face with eyes, brows, nose, mouth and ears, hair, bendy-looking arms and legs, hands and proper shoes.',
      '👕 Only clothes and colours differ: skin, hair, shirt and trousers. Uniforms (police, guards) add a cap. Hats, glasses, ties, scarves and coats from your wardrobe fit the new body.']],
    [244, ['🅿️ Parking lots! Lots on the real map now have painted bays, driving aisles, curbs, lamp posts, entry arrows and parked cars. Drive slowly near a free bay and tap Park here (or press X) to line up neatly.',
      '♿ Blue bays are reserved: leaving your vehicle there costs $15. Some lots charge a $2 fee. 2 new achievement sets, Neat Parker and Fair Fee.']],
    [243, ['🔁 Order your usual! Restaurants remember what you ordered last time at each chain. Open the menu and tap Order your usual to fill the order in one tap. 1 new achievement, Regular.']],
    [242, ['🏆 New achievement, Service Saturday: finish regular missions on a Saturday to earn it (and Saturday pay is 15% higher).']],
    [241, ['📅 New weekday bonuses! Saturday is Service Saturday: job and mission pay is 15% higher. Wednesday has a midweek service: a few extra people come to church (10% more turnout). Monday still pays 10% extra, Sunday still has the biggest crowds. Check Phone > Calendar to see what today gives.']],
    [240, ['🎁 Gifts in your Inventory! At a church you can pick up packs of Christmas gift bags, Thanksgiving food boxes and Easter baskets (5 for $12) in Inventory > Tracts. Hand one to someone nearby any time, or let the seasonal missions use yours first: the church pays you back $3 each. 2 new achievements, Generous Giver and Gift Table.']],
    [239, ['📖 Your own tracts now count on the tract mission. If you carry tracts from the church (Inventory > Tracts), the mission uses one per house instead of nothing, and the church pays you back $2 for each one. No tracts? The mission works like before. 1 new achievement, Your Own Supply.']],
    [238, ['🧒 Kids meals! Every restaurant except coffee and donut shops now has a cheap Kids Meal on the menu ($4 at fast food, $6 at sit-down places). Smaller than a full meal but it fills you up for the price. 1 new achievement, Little Appetite.']],
    [237, ['🎟️ Restaurants have a daily coupon! Once a day you can tap Today\u2019s coupon on your order for 10 to 25% off (the amount changes each day).',
      '🤝 New Pay it forward button: add a few dollars to buy a meal for someone in need. It goes in your journal. 2 new achievements, Coupon Clipper and Pay It Forward.']],
    [236, ['⭐ Home comfort has no end! Open Decorate on a house you own and pick the new Comfort tab. Every level costs more than the last and adds a little less. Sleep in that house and you wake up Well Rested: you tire slower for a while (up to about 45% slower). 2 new achievements, Cozy Home and Well Rested.']],
    [235, ['🛞 Tires have no end now. Keep upgrading any tire set past tier 3. Each new tier costs more and needs a higher vehicle level, and adds a little less than the one before. Other players still see your wheels the same way. More Fresh Rubber and Top Tread achievement steps.']],
    [234, ['🏪 No limit on businesses! You can own as many as you like. Each one after your fifth costs 15% more than the last, and the chain bonus (more businesses, more sales) keeps growing but slows down, up to about +33%.',
      '🔧 Garage levels and upgrade tiers have no end now. Past level 10 every new level needs much more XP and each upgrade adds a little less than the one before, so you never run out of things to work toward. More achievement steps added: higher vehicle levels, upgrades bought and businesses owned.']],
    [233, ['🍔 Restaurants you can eat in! About 40 popular chains (burger, chicken, pizza, tacos, subs, coffee, breakfast and sit-down places) now have a real inside. Walk up to the door and press E. Chain names come from the real map, and every chain has its own colors, sign and menu.',
      '🧾 Fast food: order at the counter, pay cash or card, wait for your order number, pick up your tray and carry it to a table. Sit-down places: sit first, then order from the table and leave a tip. Press E at your seat to say grace and eat.',
      '🛍️ Not staying? Pick Take away and the food goes in your pack. Leave with food on your tray and the staff bag it for you. Combo deal: a main, a side and a drink saves 10%. Meals at a table restore 20% more. Restaurants count in your budget. 8 new achievements, and cafés now show up as coffee shops.']],
    [232, ['🏪 Businesses now have no end. Business levels, upgrades (equipment, seating, signs, safe, delivery) and staff never max out. The catch: each step costs more than the last (upgrades 2.2x, hires 1.35x, levels 1.8x) and adds a little less than the one before, so you keep growing but more and more slowly.',
      '⏳ Upgrades are also gated by business level (a higher upgrade needs a higher level), and all business income is 30% lower on top of the Game pace setting. 1 new achievement, Beyond the Limit.']],
    [231, ['⏳ New Game pace setting (Screen, Text & HUD). It is now on Realistic by default: vehicle levels, job ranks and pay, strength and running speed training, mission pay and business income all take about twice as long. Pick Long haul for four times as long, or Quick for the old pace. Prices did not change.',
      '⛽ Fuel use now follows your speed: gentle driving saves fuel, flat out burns up to 65% more (not on Quick). 1 new achievement, Take Your Time.']],
    [230, ['🛠️ Tire warning light! When you drive and your tire air drops under 50% or the tires are 80% worn, a small light shows under the fuel readout. Fix it at a gas station air pump, or air up or replace in Garage > Tires. You can move it in the screen editor. 1 new achievement, Heed the Light.']],
    [229, ['🔧 The car damage meter and Repair button now sit just above the joystick instead of on top of it, even if you moved the joystick in the screen editor.']],
    [228, ['💨 Gas stations now have an air pump. Pull up in a car or motorcycle, open the gas station panel and tap the Air pump row to fill your tires for $1 (cheaper than the Garage). 1 new achievement, Pump Stop.']],
    [227, ['💨 Tire pressure! Your tires slowly lose air as you drive (faster off-road). When pressure drops under 70% you lose grip, tires wear faster and flats get likelier. Fill them with AIR UP in Garage > Tires for a few dollars.',
      '💥 A spike strip also lets most of the air out. 1 new achievement, Topped Up.']],
    [226, ['❄️ Winter tires! Garage > Tires has a new set (3 tiers). They grip snow and rain best, with a little less top speed on a dry road.',
      '🛞 Tires wear out now. Every set (stock too) wears as you drive: slicks wear fastest on the road, off-road tires wear on the road, winter tires wear on dry roads. Past 60% worn you lose grip and get more flats. Each set shows a wear bar, and REPLACE gives you a fresh set for a part of the price.',
      '💥 Spike strips hurt slick tires more: extra damage and a pricier swap. Off-road and winter tires hold up better.',
      '🏆 3 new achievements: Snow Day, Fresh Set and Torn Slicks.']],
    [225, ['🌧️ Tires now care about the weather. Slick tires lose grip on wet and snowy roads (you will slide a little), while off-road tires hold the road in bad weather. A dry road is still where slicks are best.',
      '🛞 Flat tires depend on your tires: off-road tires get fewer flats during breakdowns, slicks get more. 1 new achievement, Foul Weather Driver.']],
    [224, ['👥 Vehicles now look exactly the same to everyone. Other players see your car, motorcycle, bike, scooter, jet ski or plane with your real model (sports car, pickup, small hatchback...), paint, trim, light colour, racing stripe, extra part, underglow and tires, and you see theirs. Passengers sit in the right seat for each model.']],
    [223, ['🛞 Tires! Open the Garage, pick a car, motorcycle, bicycle or scooter and go to Tires. Off-road tires keep more speed and grip on dirt and grass (a little less top speed on the road). Slick tires are faster on the road, with better pickup and braking, but slow and slippery off it.',
      '🔧 Each set has 3 tiers you can upgrade (tier 2 needs vehicle Lv 3, tier 3 needs Lv 6). Own both and swap any time in the Garage. Slicks look wide and black, off-road tires look taller and dusty. 5 new achievements.']],
    [222, ['🔒 The first lock in solitary (the Cell lock) is easier to understand, not easier to beat: the clues are now written in words (✅ right spot, 🔄 wrong spot) and a How it works box shows an example. The puzzle itself is exactly as hard as before.']],
    [220, ['👮 Officers on foot only appear after you get out of your vehicle, and they have to catch you on foot. A police car parking next to you no longer arrests you: an officer has to run up and hold you for a second.',
      '🏃 You can outrun them: officers are faster than walking but slower than running.']],
    [219, ['🚓 A police car (or any car) bumping you from behind can no longer shove you into a building, wall or water. If you are against something, the other car is pushed back instead.']],
    [218, ['🚓 Police cars are smarter in a chase: they steer around buildings, water, trees and walls instead of driving straight at you and getting stuck.',
      '🏃 Buy a Treadmill for your house (Decorate > Inside, $1,200 base). Walk up to it and press E to run: no day pass, same speed training as the gym, with its own Home Gym achievement.']],
    [217, ['🚓 Police cars are now solid to each other: they no longer drive through or sit inside one another. Police jet skis too.',
      '🌧️ Rain and snow stay outside: none inside houses, stores, workplaces, jails or churches, and none falling through roofs. Lightning does not flash inside either.']],
    [216, ['🔓 When you finish your time in solitary, a guard now moves you back into the regular jail, and you walk to the front door to leave.']],
    [215, ['🔒 There is now a way out of solitary, but it is very hard. Crack a lock puzzle that is different every time, sneak past patrolling guards (their light shows where they look), find a keycard, cut the power at the breaker box and reach the exit gate.',
      '🚨 If a guard catches you, you go back in the cell with 15 more minutes on your sentence. Escaping still means the police hunt you, so serving your time is always the easier road.',
      '⛓️ Closing or reloading the game while you are in jail does not free you: the jail and your sentence come back when you open it again.']],
    [214, ['🤝 Jails and prisons now have a visitor room. Talk to your family, your pastor and a friend from church through the glass: each visit comes once per stay and lifts your spirits (and trims a little time off your sentence).']],
    [213, ['📱 Phone folders now show one icon each, and the apps inside a folder are plain text buttons with no emojis.',
      '🖐️ Hold the HIDE / SHOW button for 6 seconds to reset the screen (joystick, buttons and everything you moved). A confirmation asks first.']],
    [212, ['🛻 Some vehicles are better off-road: the pickup and small dirt-style bikes keep the most speed and grip, sports cars and cruisers the least. The Garage Handling upgrade adds grip.',
      '🧊 Off the road you also lose grip: slower pickup, longer braking, wider turns, and the vehicle slides a little.',
      '🌊 Only jet skis can go on water. Cars, bikes and scooters stop at the shore, and jet skis stop at land. Police cars that end up in the water are put back on the road.']],
    [211, ['🌾 Going off the road is now much slower: cars and motorcycles drop to under half speed (bikes and scooters a bit less). Stay on the road to go fast.',
      '🚔 Police jet skis are here. Ride a jet ski recklessly near the shore and the water patrol chases you, one more ski for each star. Stop and they arrest you; stay far away long enough and you lose them.']],
    [210, ['⭐ Escaping the police gets harder the more stars you have: 1 star needs about 135 m and 14 s out of sight, 4 stars needs 240 m and 32 s. The helicopter is harder to shake at high heat too.']],
    [209, ['🚓 Easier police chases: patrol cars are slower, stars build every 90 seconds instead of 40, and it is easier to lose them.',
      '💥 Police PIT moves come less often, spin you less and flip you less.',
      '🛣️ A police car bumping you from behind no longer slows you down or counts as your crash.']],
    [208, ['💵 The police no longer take all your money. Fines and tickets are capped at 40% of your wallet plus savings (at least $25).']],
    [207, ['💪 Arm wrestling at every gym: friendly matches against Old Pete, Maria, Big Tony and Coach Dan, plus a daily tournament ($10 entry, up to $60 prize). Tap PUSH when the marker is in the green zone.',
      '🤝 Shake hands after a match for good sportsmanship. No betting.',
      '⛏️ Strong players dig faster in a jail escape tunnel (strength 5 and up).']],
    [206, ['⛓️ Jail now depends on the crime: a short county jail stay, a longer state prison term for high heat, hitting police or repeat offenses, and solitary confinement for the worst (or if you are caught again after an escape).',
      '📍 You are taken to the nearest mapped police station or prison, and you are released at its door.',
      '🔒 Solitary is a small dark cell with no chaplain and very little to do. Two failed escapes from prison move you there. Bail costs more: x1.5 in prison, x3 in solitary.',
      '🚔 Friends can pay your bail or help you escape (MENU > Games & Friends > Friends in jail). If an escape is caught, the helper is arrested too.']],
    [205, ['🧩 Customize screen: in phone Settings, drag things where you want them, make them bigger or smaller, or hide them. Reset any time.']],
    [204, ['🖼️ Wallpapers: choose a background for your phone and the start screen, or use your own picture. Find it in phone Settings.']],
    [203, ['🏃 New treadmill at every gym: run it to raise your on-foot speed (up to +20%). It needs a day pass and a short rest between runs.',
      '🗺️ Tapping the minimap no longer teleports you. It is just a map now.']],
    [202, ['🏋️ Gyms are open: walk up to any gym and tap GO TO THE GYM. A $5 day pass lasts 2 hours.',
      '💪 Bench press, dumbbells, push-ups and pull-ups grow your strength. Tap LIFT when the marker is in the green zone.',
      '😮‍💨 Every strength level makes you tire 1% slower (up to level 20).']],
    [201, ['👀 Look all around while you drive: drag on the screen (or hold Z for straight behind you). The view slides back when you let go.',
      '🪞 A small rearview mirror at the top of the screen shows what is behind you. Press and hold it to look back.',
      '🌳 Trees, rocks, street lamps, signs, fences and walls are now solid. You cannot drive or walk through them.',
      '🏎️ Sports cars are back to their old speed. Police sports cars are now super fast, so think twice before running.']],
    [200, ['📱 The phone has a new look: app icons, folders and search.',
      '🏠 A Home button takes you back to the start of the phone from anywhere in it.']],
    [199, ['📰 This "What\'s new" list. It shows once after each update.']],
    [198, ['🤝 Give up during a police chase (button or G): 25% off the charges and you keep your vehicle.',
      '👮 Police officers can get out and chase you on foot.',
      '💳 Pay tickets with your debit card. If you are short on cash for a fine, your savings cover the rest.',
      '🚁 A hint shows where the police helicopter is and whether it can see you.']]
  ];
  const VER = NOTES[0][0];
  let guest = false, ov = null, shownFor = '';
  const signedIn = () => typeof acct !== 'undefined' && !!acct;
  function key() {
    if (signedIn()) return 'gc_whatsnew_u' + acct.id;
    if (!guest) return '';   // profile not chosen yet
    let p = ''; try { p = JSON.parse(localStorage.getItem('gc_profiles')).active || '' } catch (e) {}
    return 'gc_whatsnew_guest_' + p;
  }
  const seen = k => { try { return +localStorage.getItem(k) || 0 } catch (e) { return 0 } };
  const close = () => { if (ov) { ov.remove(); ov = null } };
  function show(k) {
    const last = seen(k), list = NOTES.filter(n => n[0] > last);
    ov = document.createElement('div'); ov.id = 'whatsNew'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', "What's new");
    ov.style.cssText = 'position:fixed;inset:0;z-index:10001;background:rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center;font-family:system-ui,sans-serif';
    ov.innerHTML = '<div style="background:#1b2530;color:#fff;border:2px solid #8fc7a1;border-radius:14px;padding:16px;width:min(420px,92vw);max-height:80vh;overflow:auto;text-align:left">'
      + '<h2 style="margin:0 0 4px;font-size:21px">📰 What\'s new</h2>'
      + list.map(n => '<div style="font-size:12px;font-weight:900;color:#a9d8b8;margin-top:10px">UPDATE ' + n[0] + '</div><ul style="margin:6px 0 0;padding-left:18px;font-size:14px;line-height:1.4">' + n[1].map(t => '<li style="margin-bottom:6px">' + t + '</li>').join('') + '</ul>').join('')
      + '<button type="button" style="display:block;width:100%;margin-top:12px;padding:12px;border:0;border-radius:10px;font:inherit;font-weight:800;color:#fff;background:#1f6f43">GOT IT</button></div>';
    ov.querySelector('button').onclick = () => {
      try { localStorage.setItem(k, String(VER)) } catch (e) {}
      close();
      try { achEvent('stat', 'whatsnew_read', 1) } catch (e) {}
      try { window.gcCloudSave && window.gcCloudSave() } catch (e) {}
    };
    document.body.appendChild(ov); shownFor = k;
  }
  function check() {
    const k = key();
    if (ov) { if (k !== shownFor) close(); return }
    const rec = document.getElementById('authRec');
    if (!k || (rec && rec.style.display === 'flex') || seen(k) >= VER) return;   // not while choosing a new password
    show(k);
  }
  const g = document.getElementById('authGuest'); if (g) g.addEventListener('click', () => { guest = true; setTimeout(check, 0) });
  setInterval(check, 700);
  window.gcWhatsNew = { version: VER, check };
})();
