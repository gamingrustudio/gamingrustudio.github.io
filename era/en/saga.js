/* English version of saga.js. Built by a script: edit the Russian file instead. */
{
  const SAGA = [
    { key: 'hunger', start: 1, who: 1, e: ':sheep:', t: "Hunger next door", d: "The neighbours lost their harvest. Their envoys stand at your gates and ask for grain.", a: ["Give the grain", { f: -60, like: 1, fork: [['debt', 16, 7], ['forgot', 14, 3]] }], b: ["Close the gates", { like: -1, fork: [['offence', 14, 1]] }] },
    { key: 'debt', who: 1, e: ':aid:', t: "A debt of friendship", d: "The neighbours remember how you saved them from hunger. Now they are ready to help you.", a: ["Ask for warriors", { army: 8, like: 1 }], b: ["Sign an alliance", { ally: 1, g: 20 }] },
    { key: 'forgot', who: 1, e: ':mask:', t: "A short memory", d: "The neighbours forgot your help and demand the pastures at the border.", a: ["Remind them of the grain", { g: -20, st: 5, like: 1 }], b: ["Strengthen the border", { army: 4, st: -2 }] },
    { key: 'offence', who: 1, e: ':flame:', t: "An old grudge", d: "The children of the hungry years have grown up. They remember the closed gates and rob your villages.", a: ["Send gifts and apologise", { g: -50, like: 1, st: 3 }], b: ["Protect the villages", { f: -40, st: -3, army: 2 }] },
    { key: 'prince', start: 1, who: 1, when: (g) => g.year() < 1930, e: ':crown:', t: "The runaway prince", d: "A young prince fled from enemies at court and asks you for protection.", a: ["Hide the prince", { g: -20, st: 3, fork: [['king', 22, 7], ['guest', 16, 3]] }], b: ["Hand him over for a reward", { g: 65, st: -4, fork: [['revenge', 22, 1]] }] },
    { key: 'king', who: 1, e: ':crown:', t: "The prince became king", d: "The man you once hid now rules his country. He came to say thank you.", a: ["Sign an alliance", { ally: 1 }], b: ["Accept rich gifts", { g: 130, like: 1 }] },
    { key: 'guest', who: 1, e: ':elders:', t: "The prince stayed with you", d: "Another man took the throne. The prince grew up at your court and wants to serve you.", a: ["Make him a commander", { army: 6, st: 2 }], b: ["Make him an envoy", { like: 1, g: 35, st: 4 }] },
    { key: 'revenge', who: 1, e: ':swords:', t: "He remembers everything", d: "The prince you handed over escaped and won back his throne. He demands an answer for the past.", a: ["Pay for the offence", { g: -90, like: 1 }], b: ["Refuse", { st: 3, war: 1 }] },
    { key: 'child', start: 1, when: (g) => g.year() < 1900, e: ':cradle:', t: "An unusual child", d: "A shepherd's son counts faster than your scribes. A wise man asks to take him as a pupil.", a: ["Let him study", { g: -25, fork: [['sage', 24, 1]] }], b: ["Send him home", { st: 1, fork: [['stranger', 24, 1]] }] },
    { key: 'sage', e: ':scroll:', t: "The pupil has grown up", d: "The shepherd's son became the best mind in the country. He asks you to choose what he should do.", a: ["Look for new knowledge", { know: 3, st: 4 }], b: ["Put the treasury in order", { g: 130 }] },
    { key: 'stranger', e: ':compass:', t: "That very boy", d: "The shepherd's son you sent home has built marvellous machines for a foreign court.", a: ["Call him back", { g: -70, know: 3 }], b: ["Regret it and forget", { st: -4 }] },
    { key: 'canal', start: 1, e: ':wave:', t: "The dream of a canal", d: "Builders offer to dig a canal through dry lands. The work will take many years.", a: ["Start the work", { w: -45, s: -35, fork: [['canal2', 10, 1]] }], b: ["Too expensive", { fork: [['drought', 20, 1]] }] },
    { key: 'canal2', e: ':pick:', t: "The canal is stuck", d: "The workers have hit rock. More money is needed, or all their labour will be lost.", a: ["Give him money", { g: -55, fork: [['canal3', 12, 1]] }], b: ["Give up the work", { s: 25, st: -6 }] },
    { key: 'canal3', e: ':wheat:', t: "The water has come!", d: "The canal is ready. Where there was dust, fields are now green.", a: ["Sow the new fields", { f: 160, st: 6 }], b: ["Let trading boats in", { g: 140, st: 4 }] },
    { key: 'drought', e: ':dry:', t: "If only there were a canal", d: "A great drought has come. People remember the project you refused.", a: ["Bring water from afar", { g: -45, st: 3 }], b: ["Ask people to be patient", { f: -50, st: -5 }] },
    { key: 'land', start: 1, when: (g) => g.year() < 1930, e: ':corn:', t: "Whose land is this?", d: "Peasants ask for the fields they work on. Rich families are against it.", a: ["Give them to the peasants", { g: -40, st: 6, fork: [['free', 26, 1]] }], b: ["Leave them to the rich", { g: 45, st: -3, fork: [['riot', 20, 1]] }] },
    { key: 'free', e: ':camp:', t: "Children of free peasants", d: "They grew up on their own land and are ready to protect it.", a: ["Call them to the army", { army: 9 }], b: ["Let them grow grain", { f: 130, st: 5 }] },
    { key: 'riot', e: ':flame:', t: "Patience has run out", d: "Peasants without land stopped paying and came out onto the roads.", a: ["Give them land now", { g: -80, st: 7 }], b: ["Send troops", { army: -5, st: -5 }] },
    { key: 'sail', start: 1, when: (g) => g.year() < 1750 && g.coast(g.s.me), e: ':ship:', t: "A ship beyond the horizon", d: "A captain believes that there are unknown shores across the sea. He needs a ship.", a: ["Fit out a ship", { w: -35, g: -35, fork: [['back', 16, 6], ['lost', 18, 4]] }], b: ["Take no risk", { fork: [['rival', 18, 1]] }] },
    { key: 'back', e: ':ship:', t: "The ship is back!", d: "Everyone had long thought the captain dead. He brought maps, seeds and rare goods.", a: ["Sell the goods", { g: 170 }], b: ["Study the maps and seeds", { know: 2, f: 80, st: 4 }] },
    { key: 'lost', e: ':wave:', t: "The sea did not return the ship", d: "Fishermen found only a plank with its name. The sailors' families are waiting for your word.", a: ["Help the families", { g: -25, st: 7 }], b: ["Say nothing", { st: -4 }] },
    { key: 'rival', e: ':purse:', t: "The captain found another master", d: "A foreign court gave him a ship. Now they sell you overseas goods at a high price.", a: ["Buy a share in the business", { g: -50, know: 1, st: 3 }], b: ["Do without them", { st: -3 }] },
    { key: 'captain', start: 1, when: (g) => g.foes().length > 0, e: ':swords:', t: "A brave commander", d: "He broke an order and led a whole unit out of a trap. The generals demand that he be punished.", a: ["Reward him", { g: -20, army: 2, fork: [['hero', 18, 1]] }], b: ["Punish him", { st: 2, fork: [['traitor', 18, 1]] }] },
    { key: 'hero', e: ':medal:', t: "The commander did not forget", d: "Years have passed. Now the best warriors of the country follow him, and all of them serve you.", a: ["Give him an army", { army: 10 }], b: ["Let him teach the young", { army: 4, st: 7 }] },
    { key: 'traitor', e: ':spy:', t: "He went over to the enemy", d: "The punished commander knew all the secret paths. Now strangers know them.", a: ["Close the paths", { s: -40, w: -20 }], b: ["Ask him to come back", { g: -60, army: 5, st: -2 }] },
    { key: 'guild', start: 1, when: (g) => g.year() < 1900, e: ':purse:', t: "The merchants' offer", d: "Merchants will give a lot of gold if you hand them the whole salt trade.", a: ["Take the gold", { g: 100, fork: [['salt', 18, 1]] }], b: ["Salt for everyone", { st: 5, fork: [['honest', 20, 1]] }] },
    { key: 'salt', e: ':trade:', t: "Salt dearer than gold", d: "The merchants raised the price four times. Poor families cannot salt their fish for the winter.", a: ["Take the trade back", { army: -2, st: 6, g: -30 }], b: ["Put up with it for the taxes", { g: 50, st: -9 }] },
    { key: 'honest', e: ':tent:', t: "An honest market", d: "News of your fair trade has travelled far. Merchants come to you by themselves.", a: ["Build a large market", { w: -30, g: 120 }], b: ["Hold a festival", { st: 11, g: 30 }] },
    { key: 'dam', start: 1, when: (g) => g.year() >= 1890, e: ':power:', t: "The great dam", d: "It will give light to half of the country, but it will flood an old town.", a: ["Build it", { s: -70, g: -40, st: -4, fork: [['light', 14, 1]] }], b: ["Save the town", { st: 5, fork: [['old', 16, 1]] }] },
    { key: 'light', e: ':power:', t: "The dam gives power", d: "Factories work day and night. The people of the old town ask not to be forgotten.", a: ["Build them new homes", { g: 70, w: -30, st: 9 }], b: ["Put everything into factories", { g: 170, st: -4 }] },
    { key: 'old', e: ':search:', t: "The town became famous", d: "People from all over the world come to see the old streets you saved.", a: ["Welcome the guests", { g: 120, st: 4 }], b: ["Open a school there", { know: 2, st: 7 }] },
    { key: 'joint', start: 1, who: 1, when: (g) => g.year() >= 1900, e: ':lab:', t: "Science without borders", d: "Scientists of a neighbouring country offer to work together and share discoveries.", a: ["Work together", { g: -40, like: 1, fork: [['found', 14, 7], ['leak', 12, 3]] }], b: ["Keep our secrets", { know: 1, like: -1, fork: [['apart', 16, 1]] }] },
    { key: 'found', who: 1, e: ':medal:', t: "A shared discovery", d: "Together two countries did what nobody had managed to do.", a: ["Give the discovery to people", { know: 3, st: 9, like: 1 }], b: ["Sell it together", { g: 150, like: 1 }] },
    { key: 'leak', who: 1, e: ':spy:', t: "There was a spy among the scientists", d: "He gave the neighbours the plans of your fortifications.", a: ["Forgive and go on", { know: 2, st: -3, like: 1 }], b: ["End the friendship", { st: 4, like: -1 }] },
    { key: 'apart', who: 1, e: ':paper:', t: "They got there first", d: "The neighbours made a great discovery without you. The newspapers ask why.", a: ["Congratulate them and buy the knowledge", { g: -70, know: 2, like: 1 }], b: ["Pretend that all is well", { st: -5 }] },
    { key: 'claim', start: 1, who: 1, e: ':horse:', t: "A messenger with a demand", d: "A neighbouring ruler demands tribute. He is sure that you will be frightened.", a: ["Pay", { g: -35, like: 1, fork: [['more', 12, 6], ['calmed', 14, 4]] }], b: ["Send the messenger away", { st: 5, like: -1, fork: [['raid', 10, 6], ['respect', 12, 4]] }] },
    { key: 'more', who: 1, e: ':purse:', t: "It is not enough again", d: "You paid once, and now the neighbour demands twice as much.", a: ["Pay once more", { g: -70, like: 1 }], b: ["Enough! Raise the army", { army: 5, st: 4, war: 1 }] },
    { key: 'calmed', who: 1, e: ':dove:', t: "Peace turned out cheaper", d: "The neighbour spent your gold on another war. Now he needs a friend, not an enemy.", a: ["Offer your hand", { ally: 1 }], b: ["Get your gold back", { g: 60 }] },
    { key: 'raid', who: 1, e: ':swords:', t: "He did not forget the refusal", d: "The neighbour's troops stand at your border. A messenger brought the final word.", a: ["Buy him off", { g: -60, like: 1 }], b: ["Accept battle", { army: 4, st: 3, war: 1 }] },
    { key: 'respect', who: 1, e: ':deal:', t: "Courage was respected", d: "The neighbour understood that you cannot be frightened. He offers to trade honestly.", a: ["Begin to trade", { trade: 1, g: 30, like: 1 }], b: ["Keep your distance", { st: 5 }] },
    { key: 'rail', start: 1, when: (g) => g.year() >= 1840 && g.year() < 1950, e: ':pick:', t: "Railway", d: "An engineer unrolled a map: the rails will cross the whole country. The shortest way goes through an old forest.", a: ["Build straight ahead", { w: -30, g: -50, fork: [['railfast', 12, 7], ['railwood', 14, 3]] }], b: ["Go around the forest", { g: -75, st: 4, fork: [['station', 16, 1]] }] },
    { key: 'railfast', e: ':trade:', t: "The first train", d: "A journey that once took a week now takes one day. New towns are growing at the stations.", a: ["Carry goods", { g: 150 }], b: ["Carry people cheaply", { g: 40, st: 9 }] },
    { key: 'railwood', e: ':dry:', t: "The forest did not forgive", d: "Without trees the slopes began to slide, and earth covered the line.", a: ["Plant a new forest", { g: -40, w: -20, st: 5 }], b: ["Just clear the way", { s: -25, st: -3 }] },
    { key: 'station', e: ':camp:', t: "The station by the forest", d: "Passengers fell in love with the station among the old trees. Families go there to rest.", a: ["Build a hotel", { w: -20, g: 130 }], b: ["Leave the forest for everyone", { st: 10 }] },
    { key: 'school', start: 1, when: (g) => g.year() >= 1850 && g.year() < 1960, e: ':scroll:', t: "A school for everyone", d: "Teachers ask to open schools in every village. Factory owners are against it: children work for them.", a: ["Open the schools", { g: -60, st: 3, fork: [['clever', 24, 1]] }], b: ["Wait for now", { g: 40, fork: [['strike', 16, 6], ['nohands', 20, 4]] }] },
    { key: 'clever', e: ':lab:', t: "The first graduates", d: "Village children became doctors, engineers and teachers. The country changed in one generation.", a: ["Send them into science", { know: 3, st: 4 }], b: ["Let them build the economy", { g: 140, st: 4 }] },
    { key: 'strike', e: ':flame:', t: "The factories stopped", d: "Workers stopped the machines. They want their children to study, not to work.", a: ["Agree with them", { g: -55, st: 10 }], b: ["Wait until they get tired", { g: -30, st: -6 }] },
    { key: 'nohands', e: ':paper:', t: "Nobody can read the drawings", d: "New machines have arrived, but nobody knows how to use them.", a: ["Invite foreign masters", { g: -70, know: 1 }], b: ["Open evening schools", { g: -40, st: 6 }] },
    { key: 'wings', start: 1, when: (g) => g.year() >= 1900 && g.year() < 1945, e: ':compass:', t: "Brothers and wings", d: "Brothers from a workshop say that their machine will fly. The whole town is laughing.", a: ["Give them money", { g: -45, fork: [['fly', 10, 7], ['crash', 8, 3]] }], b: ["Laugh with everyone", { st: 2, fork: [['flyaway', 14, 1]] }] },
    { key: 'fly', e: ':medal:', t: "They flew!", d: "The machine rose above the houses and flew over the whole capital.", a: ["Carry mail by air", { g: 120, st: 4 }], b: ["Train pilots", { army: 7, st: 3 }] },
    { key: 'crash', e: ':tent:', t: "A wing broke", d: "The brothers are safe, but only splinters are left of the machine. They ask to try again.", a: ["Believe in them again", { g: -35, fork: [['fly', 8, 1]] }], b: ["Enough flying", { st: -2 }] },
    { key: 'flyaway', e: ':purse:', t: "They flew away without you", d: "The brothers left, and now a foreign country sells you their machines.", a: ["Buy the machines", { g: -80, army: 5 }], b: ["Start from nothing", { g: -40, know: 2 }] },
    { key: 'radio', start: 1, when: (g) => g.year() >= 1920 && g.year() < 1965, e: ':power:', t: "A voice from a box", d: "Now the whole country can hear one speech at once. Who should get the radio?", a: ["Let everyone speak", { st: 4, fork: [['jokes', 10, 6], ['truth', 12, 4]] }], b: ["Only the ruler", { st: 6, fork: [['whisper', 14, 1]] }] },
    { key: 'jokes', e: ':mask:', t: "A joke for the whole country", d: "An actor made fun of you on the radio. Even the ministers laughed.", a: ["Come to his show", { st: 11 }], b: ["Pretend you did not hear", { st: 4, g: 30 }] },
    { key: 'truth', e: ':paper:', t: "The radio found the thieves", d: "Journalists told how officials had been taking money from the treasury for years.", a: ["Return the money to the treasury", { g: 130, st: 5 }], b: ["Give the money to poor districts", { st: 13 }] },
    { key: 'whisper', e: ':spy:', t: "They listen to foreign stations", d: "People no longer believe their own radio, and at night they tune in to the neighbours'.", a: ["Let journalists speak", { st: 8, g: -20 }], b: ["Jam the foreign stations", { g: -50, st: -4 }] },
    { key: 'games', start: 1, who: 1, when: (g) => g.year() >= 1896, e: ':medal:', t: "The great games", d: "The neighbours offer to hold sports games together, and the whole world will come.", a: ["Hold them together", { g: -60, like: 1, fork: [['record', 10, 6], ['rain', 10, 4]] }], b: ["Refuse", { g: 20, fork: [['alone', 12, 1]] }] },
    { key: 'record', who: 1, e: ':medal:', t: "A record!", d: "A runner from one of your villages was faster than everyone, and the stadium of two countries shouted her name.", a: ["Celebrate with the neighbours", { st: 11, like: 1 }], b: ["Build stadiums for children", { g: -30, st: 13 }] },
    { key: 'rain', who: 1, e: ':wave:', t: "Games in the rain", d: "It poured all week, and few guests came. The neighbours lost money too.", a: ["Share the losses equally", { g: -45, like: 1, st: 4 }], b: ["Let the neighbours pay", { like: -1, g: 20 }] },
    { key: 'alone', who: 1, e: ':elders:', t: "The games went on without you", d: "The neighbours managed alone and earned money on the guests. Your athletes competed under a foreign flag.", a: ["Ask to join the next games", { g: -30, like: 1, st: 4 }], b: ["Hold your own sports festival", { g: -50, st: 9 }] },
    { key: 'river', start: 1, when: (g) => g.year() >= 1930, e: ':wave:', t: "The fish left the river", d: "A factory gives work to thousands of people, but the water downstream has turned black.", a: ["Install filters", { g: -70, fork: [['clean', 16, 1]] }], b: ["The factory matters more", { g: 80, fork: [['thirst', 14, 1]] }] },
    { key: 'clean', e: ':dove:', t: "The swans are back", d: "Children swim in the river again, and fishermen are mending their boats.", a: ["Bring back the fisheries", { f: 150, st: 5 }], b: ["Make a park on the bank", { g: -20, st: 12 }] },
    { key: 'thirst', e: ':dry:', t: "A city without water", d: "Rusty water runs from the taps. People came to the square with empty buckets.", a: ["Clean the river now", { g: -110, st: 7 }], b: ["Bring water in barrels", { g: -40, st: -5 }] },
    { key: 'orbit', start: 1, who: 1, when: (g) => g.year() >= 1955 && g.year() < 1995, e: ':compass:', t: "Who will reach space first?", d: "The neighbours are building a rocket. Your scientists say they can be faster.", a: ["Overtake the neighbours", { g: -90, fork: [['first', 10, 6], ['late', 10, 4]] }], b: ["Fly together", { g: -50, like: 1, fork: [['crew', 14, 1]] }] },
    { key: 'first', who: 1, e: ':medal:', t: "We are in space!", d: "The whole world is listening to the signal of your satellite. The neighbours congratulate you, a little enviously.", a: ["Show the plans to everyone", { know: 2, like: 1, st: 6 }], b: ["Sell satellite communication", { g: 170, st: 5 }] },
    { key: 'late', who: 1, e: ':search:', t: "A month late", d: "The neighbours launched a satellite first. Your rocket stands almost ready.", a: ["Fly anyway", { g: -40, know: 2, st: 5 }], b: ["Offer to build a station together", { g: -30, like: 1, know: 1 }] },
    { key: 'crew', who: 1, e: ':deal:', t: "A shared crew", d: "Two astronauts from two countries shook hands in orbit. No borders can be seen from there.", a: ["Sign a treaty of friendship", { ally: 1, st: 6 }], b: ["Share discoveries", { know: 3, like: 1 }] },
    { key: 'machine', start: 1, when: (g) => g.year() >= 1965 && g.year() < 2000, e: ':lab:', t: "A machine that counts", d: "It fills a whole room and in an hour does the work of a hundred clerks. The clerks fear for their jobs.", a: ["Buy the machine and train people", { g: -80, fork: [['garage', 16, 1]] }], b: ["Protect the clerks", { st: 5, fork: [['queues', 14, 1]] }] },
    { key: 'garage', e: ':lab:', t: "The kids from the garage", d: "A clerk's daughter and her friends built a small machine that fits on a desk.", a: ["Give them money for a factory", { g: 160 }], b: ["Put the machines in schools", { g: -40, know: 3, st: 6 }] },
    { key: 'queues', e: ':elders:', t: "A queue for half a day", d: "The neighbours give you a paper in a minute, but here people queue for it from the morning.", a: ["Buy the machines now", { g: -100, st: 6 }], b: ["Hire more clerks", { g: -50, st: 2 }] }
  ];
  const n0 = EVENTS.length, at = {}; SAGA.forEach((x, i) => { at[x.key] = n0 + i; });
  for (const x of SAGA) { x.chain = 1; for (const o of [x.a, x.b]) if (o[1].fork) o[1].fork = o[1].fork.map((f) => [at[f[0]], f[1], f[2]]); EVENTS.push(x); }
  const START = SAGA.map((x, i) => n0 + i).filter((i) => EVENTS[i].start);
  const P = Game.prototype, old = { happen: P.happen, answer: P.answer };
  Object.assign(P, {
    sagaWho() { const me = this.s.me; return this.neighbours(me).filter((o) => !this.atWar(me, o) && !this.lordOf(o) && this.lordOf(me) !== o); },
    sagaBond(c) { const me = this.s.me; return !!c && !this.atWar(me, c) && !this.bound(me, c) && !this.lordOf(me) && !this.lordOf(c) && this.allies(me).length < MAX_ALLY && this.allies(c).length < MAX_ALLY; },
    sagaOk(i) { const e = EVENTS[i], s = this.s; return !(s.told || []).includes(i) && (!e.when || e.when(this)) && (!e.who || this.sagaWho().length > 0); },
    happen() {
      const s = this.s, busy = s.over || s.q.length || s.event !== null || s.lesson; if (busy) return;
      for (const d of s.due) if (d[0] <= s.turn && d[2] && !this.owned(d[2]).length) this.note(`${d[4] || "The neighbour"}: this country is no more, and the old story${d[3] ? ` («${d[3][1]}», ${ad(d[3][0], "year")})` : ''} was left without an answer.`, false);
      s.due = s.due.filter((d) => d[0] > s.turn || !d[2] || this.owned(d[2]).length);
      for (const d of s.due) if (d[0] <= s.turn && d[2] && this.atWar(s.me, d[2])) d[0] = s.turn + 3;
      const next = s.due.find((d) => d[0] <= s.turn); delete s.evC; delete s.evWas;
      if (next && s.turn >= 4) { s.evC = next[2] || undefined; s.evWas = next[3]; } else if (!s.task && s.turn >= (s.sagaAt || 6) && this.rnd() < 0.3) {
        const first = !(s.told || []).length && at.claim; const L = first && this.sagaOk(first) && this.sagaWho().some((o) => this.power(o) >= this.power(s.me) * 0.65) ? [first] : START.filter((i) => this.sagaOk(i));
        if (!L.length && (s.told || []).length > 2) s.told = s.told.slice(-2);
        if (L.length) {
          const i = L[this.int(L.length)], all = EVENTS[i].who ? this.sagaWho() : null, bold = i === at.claim && all ? all.filter((o) => this.power(o) >= this.power(s.me) * 0.65) : all, W = bold && bold.length ? bold : all; if (W) s.evC = W[this.int(W.length)];
          s.event = i; (s.told = s.told || []).push(i); if (s.told.length >= START.length - 2) s.told = s.told.slice(-4);
          s.sagaAt = s.turn + 12 + this.int(8); s.evAt = s.turn; this.stop = true; return;
        }
      }
      old.happen.call(this);
    },
    answer(k) {
      const s = this.s, i = s.event, e = EVENTS[i], c = s.evC, poor = e && k && this.poorAnswer(), o = e && (k ? e.b : e.a), r = poor ? {} : o && o[1], n = s.due.length, me = s.me;
      if (!old.answer.call(this, k)) return false;
      const memo = [this.year(), o[0]];
      if (r.fork) { let x = this.rnd() * r.fork.reduce((v, f) => v + f[2], 0), f = r.fork[0]; for (const q of r.fork) { x -= q[2]; if (x <= 0) { f = q; break; } } s.due.push([s.turn + f[1] + this.int(5), f[0]]); }
      for (const d of s.due.slice(n)) { d[2] = c || null; d[3] = memo; d[4] = c && s.c[c] ? s.c[c].n : null; }
      if (c && s.c[c] && this.owned(c).length) {
        const key = this.key(me, c);
        if (r.like > 0) { s.thanks[key] = s.turn + 50; delete s.grudge[key]; } if (r.like < 0) { s.grudge[key] = s.turn + 50; delete s.thanks[key]; }
        if (r.ally) { s.thanks[key] = s.turn + 60; if (this.sagaBond(c)) this.befriend(me, c); else s.pact[key] = Math.max(s.pact[key] || 0, s.turn + 20); }
        if (r.trade && !this.atWar(me, c) && !this.tradeFull()) { delete s.grudge[key]; s.trade[key] = 1; }
        if (r.war && !this.hasPact(me, c)) this.declare(c, me);
      }
      if (e.key) { const p = s.c[me].cap; this.note(`“${e.t}”. You decided: ${o[0].replace(/^[A-Z](?=[a-z\- ])/, (z) => z.toLowerCase())}.`, false, p); s.sagas = (s.sagas || 0) + (e.start ? 0 : 1); }
      delete s.evC; delete s.evWas; return true;
    },
    border() { const me = this.s.me; return this.owned(me).filter((p) => this.P[p].adj.some((q) => { const o = this.s.prov[q].o; return o && o !== me; })); },
    hireAll(i, n) {
      let sum = 0, L = this.border().sort((a, b) => this.sum(this.troops(a)) - this.sum(this.troops(b)));
      for (let k = 0; k < n && L.length; k++) L = L.filter((p) => { const v = this.recruit(p, i, 1); sum += v; return v; });
      return sum;
    },
    rushCost(p) { const x = this.s.prov[p], q = x.q; return q && q.left > 1 ? 12 * (q.left - 1) * (1 + (x.b[q.k] || 0)) : 0; },
    rush(p) { const v = this.rushCost(p), me = this.s.me; if (!v || this.s.prov[p].o !== me || !this.can(me, [0, 0, 0, v])) return 0; this.pay(me, [0, 0, 0, v]); this.s.prov[p].q.left = 1; return v; },
    rushAllCost() { return this.owned(this.s.me).reduce((n, p) => n + this.rushCost(p), 0); },
    rushAll() { let n = 0; for (const p of this.owned(this.s.me).sort((a, b) => this.rushCost(a) - this.rushCost(b))) if (this.rush(p)) n++; return n; },
    rushStudyCost() { const k = this.s.c[this.s.me].study; return k && k.left > 1 ? 35 * (k.left - 1) : 0; },
    rushStudy() { const v = this.rushStudyCost(), me = this.s.me; if (!v || !this.can(me, [0, 0, 0, v])) return false; this.pay(me, [0, 0, 0, v]); this.s.c[me].study.left = 1; return true; },
    fear() { return Math.max(0, Math.min(1, (this.owned(this.s.me).length / this.map.provinces.length - 0.25) / 0.35)); },
    gather(to) {
      const me = this.s.me, risk = (p) => this.P[p].adj.some((q) => { const o = this.s.prov[q].o; return o && o !== me && (this.atWar(me, o) || (!this.hasPact(me, o) && this.like(me, o) < 25)); });
      let n = 0;
      for (const p of this.owned(me)) { const a = this.s.prov[p].a; if (p === to || p === this.s.c[me].cap || !this.sum(a) || this.wayAt(p) || risk(p)) continue;
        const edge = this.P[p].adj.some((q) => { const o = this.s.prov[q].o; return o && o !== me && !this.hasPact(me, o); }), go = a.slice(); for (let k = edge ? 3 : 0; k > 0 && this.sum(go); k--) go[go.indexOf(Math.max(...go))]--;
        const v = this.sum(go); if (!v) continue; if (this.wayFind(p, to) && this.waySend(p, to, go, true)) n += v; }
      return n;
    }
  });
}
