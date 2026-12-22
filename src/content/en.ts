// English long-form content. Every number comes from the games' source (public/play/*.html, src/games/*); keep in sync with zh.ts when game values change.
// The full-screen games (public/play/*) only have a Chinese interface, so names are followed by what the player sees on screen.
import type { Content } from './types.ts'

const content: Content = {
  faqTitle: 'FAQ',
  note: 'Written by 915800 Playground from the values used in the current version of the game, checked in December 2026. Numbers may change when the game is updated.',

  home: {
    blocks: [
      {
        h: 'What you will find here',
        p: [
          'This is a small collection of original browser games. Open a page and play: there is nothing to download, no account to create and nothing to buy. There are 18 games so far, from a sheet of bubble wrap that takes thirty seconds to a role-playing game that can fill several evenings. Each game page also has a guide with the controls, the actual numbers behind the game and advice for when you get stuck.',
        ],
      },
      {
        h: 'Pick a game by mood',
        ul: [
          'Switch off for a minute: [Bubble Wrap](/en/games/bubble-wrap/) cannot be lost, [Wooden Fish](/en/games/wooden-fish/) can tap itself, and [Snack Slime](/en/games/slime/) reacts to 12 kinds of food.',
          'Think a little: [Jelly Match](/en/games/jelly-match/) is an 8×8 match-three, while [Sichuan Mahjong](/en/games/sichuan-mahjong/) and [Texas Hold\'em](/en/games/texas-holdem/) are played against bots with virtual points only.',
          'Test your reflexes: [Greedy Dragon](/en/games/greedy-dragon/), [Football Breaker](/en/games/football-bounce/) and [Sky Fighter](/en/games/plane-war/) have simple rules and keep getting faster.',
          'Get some action: punch rivals off their bikes in [Moto Brawl](/en/games/moto-brawl/), fight through a harbour in the 3D shooter [Port Strike](/en/games/port-strike/), or play 4-a-side in [Pitch Duel](/en/games/pitch-duel/).',
          'Grow something: evolve from worm to T. rex on [Dino Island](/en/games/dino-island/), eat your way up in [Big Fish](/en/games/big-fish/), run a town in [Become the City Lord](/en/games/city-lord/), follow quests in [Dawnstar Saga](/en/games/dawnstar/), or try a new build each run in [Star Ember](/en/games/star-ember/).',
        ],
      },
      {
        h: 'A few handy tools too',
        ul: [
          '[Bead Pattern Maker](/pindou/) turns a picture into a colour-coded fuse bead pattern.',
          '[Prize Wheel](/wheel/) spins between options you type in yourself, for raffles or deciding what to have for lunch.',
          '[Blind Box](/blindbox/) and [Daily Fortune](/fortune/) are two small things to click once a day. The tools are in Chinese.',
        ],
      },
    ],
    faq: [
      ['Do the games cost anything?', 'No. Every game is free, with no purchases inside. The site is paid for by the ads on its pages.'],
      ['Do they work on a phone?', 'Yes, every game has touch controls and runs in a mobile browser. The 3D games (Port Strike, Pitch Duel and Dawnstar Saga) need more power and may drop frames on older phones.'],
      ['Are the games in English?', 'The site, the casual games and the card and tile games are. The larger full-screen games currently show Chinese text only, so their guides list the on-screen Chinese name next to the English one.'],
      ['Where are my scores and saves kept?', 'Saves, favorites and recently played games stay in the browser on this device, so clearing browser data removes them. Leaderboard scores are sent to our server and shown under the nickname you choose.'],
    ],
  },

  about: [
    {
      h: 'Who runs this site',
      p: [
        'This is a personal site. There is no company or editorial team behind it. Its owner maintains the games, the tools and the text, and the numbers and steps described are checked against the versions running here.',
      ],
    },
    {
      h: 'What to include in a bug report',
      p: ['With these details we can usually find the problem straight away:'],
      ul: [
        'The page or game, ideally with its address.',
        'Your phone or computer model and the name of your browser.',
        'What you did and what you saw. A screenshot or recording helps.',
        'To have a leaderboard entry removed, tell us the game and the nickname shown.',
      ],
    },
    {
      h: 'How the games are made',
      p: [
        'Every game here is a web page. The graphics are drawn live in your browser with HTML5 canvas or WebGL, which is why nothing has to be installed and a refresh always gives you the latest version. Most of the 2D art is drawn by code. The characters, monsters and buildings in Dawnstar Saga come from openly licensed packs by KayKit and Quaternius, credited on [its page](/en/games/dawnstar/).',
      ],
    },
    {
      h: 'How the guides are written',
      p: [
        'The guides are checked against the source of each game. Damage, odds, cooldowns and upgrade costs are the values the game really uses, not estimates. The screenshots were taken from the games as they run on this site; none of them are mock-ups. We revise them when a game changes. If something you read does not match what you see while playing, please send us an email.',
      ],
    },
    {
      h: 'How the site is funded',
      p: ['The site and the games are free and paid for by advertising. Ads are served by a third-party network, have no influence on the games, and you never have to watch one to keep playing.'],
    },
  ],

  privacy: [
    {
      h: 'What you put into the tools',
      ul: [
        'The [image tools](/photo/) and the [bead pattern maker](/pindou/) process pictures in your browser and do not upload them to us. The first time you use AI background removal, the browser downloads the model and program files from public hosts such as Hugging Face and jsDelivr. Those hosts can see your IP address but never receive your picture.',
        'Options on the [prize wheel](/wheel/), your [blind box](/blindbox/) collection and saved watermark presets stay in this browser.',
        'The name and birthday typed into [Daily Fortune](/fortune/) are only used on your device and are not sent anywhere.',
        'The message in a [Christmas gift box](/christmas/en/) is stored in the part of the link after the # sign, which is not sent to the server. Anyone with the link can read it, so do not put passwords or other sensitive details in it.',
      ],
    },
    {
      h: 'Challenge links',
      p: ['When you create a link to challenge a friend, the game, your score and the nickname you had at that moment are saved in our database and shown to anyone who opens the link.'],
    },
    {
      h: 'Advertising and cookies',
      p: [
        'Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this site or other sites. Google\'s use of advertising cookies enables it and its partners to serve ads based on your visits to this site and other sites on the Internet. As a result of ad serving, third parties may place and read cookies on your browser, or use web beacons or IP addresses to collect information.',
        'Besides Google\'s Ads Settings, you can opt out of personalised advertising by other vendors at [aboutads.info](https://www.aboutads.info/choices/). You can also block or delete cookies in your browser settings; the games and tools keep working.',
      ],
    },
    {
      h: 'Access, correction and deletion',
      p: ['There are no accounts. Clearing this site\'s data in your browser removes everything stored on your device. To have a leaderboard or challenge entry deleted, send the game and nickname to cc377121930@gmail.com.'],
    },
    {
      h: 'Children',
      p: ['This site is for a general audience and does not knowingly collect personal information from children under 13. If a child has used personal details as a nickname, write to us and we will delete it.'],
    },
    {
      h: 'Changes to this policy',
      p: ['Last updated on 22 December 2026. Any change will be made on this page together with this date.'],
    },
  ],

  terms: [
    {
      h: 'Limits on the image tools',
      p: ['Use the image tools only with pictures and documents that are yours or that you are authorised to handle. You may not use them to forge or alter identity documents or certificates, to impersonate anyone, or to remove copyright marks from other people\'s work. You are responsible for how you use the results.'],
    },
    {
      h: 'Virtual chips, coins and draws',
      p: ['Poker chips, mahjong points, the coins and recruit tokens in the city game and the figures in the blind box are only numbers in a game. They cannot be bought, cashed out or transferred and have no monetary value. This site offers no real-money gambling of any kind.'],
    },
    {
      h: 'Nicknames and leaderboards',
      p: ['Leaderboards are public. Please do not use nicknames that are abusive, sexual, advertising or that impersonate someone else, and do not submit scores with scripts or altered data. We may delete such entries without notice.'],
    },
    {
      h: 'Saved games',
      p: ['Most progress is stored in your own browser. We hold no backup and cannot restore it. Clearing browser data, using a private window or changing devices will make a save disappear.'],
    },
    {
      h: 'Copyright',
      p: ['The code, art and text of the games belong to this site; third-party assets are used under their own licences. You are welcome to share links, screenshots and recordings. Please do not copy the game files to another site or embed them elsewhere as your own work.'],
    },
    {
      h: 'Younger players',
      p: ['Nothing on this site is for sale. Some games, such as Port Strike and Moto Brawl, contain shooting or fighting. Minors should play them with a parent\'s permission.'],
    },
  ],

  games: {
    'jelly-match': {
      blocks: [
        {
          h: 'How scoring works',
          img: [
            { src: '/shots/jelly-match-1-en.webp', w: 1200, h: 792, alt: 'The 8×8 board of Jelly Match just after a match, with the points floating up', cap: 'Three jellies of one colour in a line disappear, the points for that match float up, and the jellies above drop into the gap.' },
          ],
          p: ['Each round of clearing scores (jellies cleared) × 10 × the current combo, plus 50 for every bomb that goes off. The combo starts at 1 with your swap. If falling jellies line up on their own, that is combo 2 and everything in that round counts double, combo 3 counts triple, and so on.'],
          table: [
            ['What happens', 'Points'],
            ['Match three', '30'],
            ['Match four (leaves a bomb)', '40'],
            ['Match three on combo 2', '60'],
            ['Match three on combo 4', '120'],
            ['Each bomb set off', '+50, and the jellies it destroys are multiplied by the combo'],
          ],
        },
        {
          h: 'Getting the most from bombs',
          p: ['Four or more in a line leave a glowing bomb, on the cell you moved if possible. It keeps its colour and only explodes when it is part of another match, taking the surrounding 3×3 with it. Bombs trigger each other: put two side by side and matching one clears both areas.'],
        },
        {
          h: 'Tips for a higher score',
          ul: [
            'Play near the bottom. Clearing low cells drops whole columns, which is where chains come from. Matches in the top row almost never chain.',
            'Look for fours before taking a three. A bomb is worth 50 by itself and removes up to 8 neighbours.',
            'Let bombs go off inside a chain, because everything they destroy is multiplied too.',
            'Stuck? Wait 7 seconds and the board highlights a possible move.',
            'You cannot run out of moves. The board reshuffles, and your score and bombs stay.',
          ],
        },
      ],
      faq: [
        ['Is there a timer or move limit?', 'No. The game is endless; the goal is to beat your own best score.'],
        ['Does matching five do anything special?', 'It leaves one bomb, the same as four, but one more jelly counts towards the score.'],
        ['Can I play if I have trouble telling colours apart?', 'Yes. Each of the six jellies also has its own symbol: heart, star, triangle, diamond, circle and square.'],
      ],
    },

    'bubble-wrap': {
      blocks: [
        {
          h: 'What a pop can do',
          img: [
            { src: '/shots/bubble-wrap-1-en.webp', w: 1200, h: 792, alt: 'A half-popped sheet of bubble wrap with several golden bubbles left', cap: 'Holding the mouse button and sweeping across pops a whole row. The glowing gold ones are lucky bubbles, and the top left shows how many are left and how many you have popped in total.' },
          ],
          p: ['An ordinary bubble sets off one of four small effects: a flying emoji (the most common, four times in ten), a sound word, a pinch of confetti or an expanding ring. About 6 in every 100 bubbles are golden lucky ones, with a chime, a big burst of confetti and a longer buzz on phones that support vibration.'],
        },
        {
          h: 'Four ways to unwind with it',
          ul: [
            'Sweep: hold and drag back and forth to pop whole rows. Good for clearing a sheet between two meetings.',
            'Go slowly: turn the sound on and pop one at a time. The pitch changes slightly with every pop, like the real thing.',
            'Hunt for gold: find all the lucky bubbles on a new sheet before touching the others.',
            'Save the last one: finishing a sheet sets off confetti rain, and a new sheet arrives 1.6 seconds later.',
          ],
        },
        {
          h: 'How many bubbles fit on a sheet',
          p: ['That depends on your screen. A bubble is about 46 pixels wide on a phone and 58 on a computer, so a full-screen desktop window gives you far more per sheet. Rotating your phone lays out a new sheet; the number you have popped is kept.'],
        },
      ],
      faq: [
        ['Does my count reset?', 'No. The total is saved in your browser and continues next time, and the leaderboard ranks that total. Only clearing your browser data resets it.'],
        ['Can I turn off sound and vibration?', 'The speaker icon at the top right mutes the sound. Vibration follows your phone settings; browsers on iPhone do not support it at all.'],
        ['Does popping bubbles really help with stress?', 'It is not a treatment, but a repetitive action with a satisfying sound and nothing to lose gives many people a short break. A sheet or two is usually enough.'],
      ],
    },

    'wooden-fish': {
      blocks: [
        {
          h: 'No two taps look the same',
          img: [
            { src: '/shots/wooden-fish-1-en.webp', w: 1200, h: 792, alt: 'The wooden fish just after a tap, with an effect and a blessing above it', cap: 'The same fish, but every tap brings a different effect and blessing. Merit and streak are at the top left, and auto tap is at the top right.' },
          ],
          p: ['Every tap draws one of eight effects: a fountain of coins, an opening lotus, three golden rings, falling cherry blossoms, flying lucky characters, fireworks, a rainbow or twinkling stars. The game avoids showing the same one twice in a row and adds a short blessing. The knock is synthesised live, so its pitch shifts a little each time.'],
        },
        {
          h: 'Tapping by hand and automatically',
          ul: [
            'By hand: click the fish, or press Space or Enter. Holding the key does not repeat; each press counts once.',
            'Auto tap: one knock every 0.65 seconds, about 92 a minute or 5,500 an hour.',
            'Both work together, so your own taps still count while auto tap is on.',
            'Every 100 merit brings a halo of light and a run of rising bells.',
          ],
        },
        {
          h: 'What is a wooden fish?',
          p: ['The wooden fish is a hollow percussion block used in Buddhist temples to keep time while chanting. Fish never close their eyes, so the shape reminds monks to stay awake and attentive. In recent years "tapping the wooden fish to earn merit" became a joke on the Chinese internet: when something annoys you, tap a few times and let it go. Merit here is only a counter, with no religious meaning.'],
        },
      ],
      faq: [
        ['Will I lose my merit when I close the page?', 'No, it is stored in your browser. A different device or cleared browser data starts from zero.'],
        ['Does auto tap run in a background tab?', 'Browsers slow down timers in hidden tabs, so it may run slower, and it stops when a phone is locked. Keep the page visible for a steady rhythm.'],
        ['What does the combo counter do?', 'Taps less than 1.2 seconds apart build a combo. It is only for show: each tap is always worth 1.'],
      ],
    },

    slime: {
      blocks: [
        {
          h: 'All 12 foods and what they do',
          img: [
            { src: '/shots/slime-1-en.webp', w: 1200, h: 792, alt: 'A slime that has turned red after eating a chili, with 12 foods below', cap: 'One chili and the slime turns red and squints: so spicy! The row below holds all 12 foods; click one to feed it.' },
          ],
          p: ['After each bite the slime takes on the colour of the food for 4 seconds, then turns green again. The reactions fall into eight groups:'],
          table: [
            ['Food', 'Reaction'],
            ['Strawberry, candy', 'Hearts float up'],
            ['Grapes', 'Stars sparkle all around'],
            ['Watermelon', 'Spits out a burst of seeds'],
            ['Donut, cupcake', 'A rainbow appears overhead'],
            ['Burger, pizza', 'Puffs up in a single bite'],
            ['Chili', 'Turns red, breathes fire and smokes'],
            ['Ice cube, ice cream', 'Shivers among snowflakes'],
            ['Cookie', 'Drops crumbs everywhere'],
          ],
        },
        {
          h: 'Making it round',
          p: ['Every bite makes the slime a bit bigger, and a burger or pizza counts as much as three bites of anything else. It can grow to 1.6 times its size, then slowly shrinks back in about 15 seconds once you stop. Five burgers in a row are enough to see it at its roundest.'],
        },
        {
          h: 'Little surprises',
          ul: [
            'Burps: once it has had 6 bites, each further bite has a one in two chance of ending in a big burp.',
            'Poke: tap the slime itself and it squashes and springs back. This does not count as feeding.',
            'Long throws: tap an empty spot to toss a random food from there. The farther away, the longer the arc.',
          ],
        },
      ],
      faq: [
        ['Can the slime get sick or die?', 'No. There is no way to lose; too much food only makes it burp.'],
        ['What does the leaderboard count?', 'The total number of bites you have fed it, saved in your browser.'],
        ['Is it suitable for small children?', 'Yes, it needs no reading and reacts to every tap. The page does carry ads, so we suggest playing together.'],
      ],
    },

    'football-bounce': {
      blocks: [
        {
          h: 'The five bars',
          img: [
            { src: '/shots/football-bounce-1-en.webp', w: 1200, h: 792, alt: 'Football Breaker in play, with some of the coloured bars already gone', cap: 'The dots on the orange and red bars show how many more hits they need. The striped bar at the bottom catches the ball, and the value of each colour is listed below the pitch.' },
          ],
          table: [
            ['Colour', 'Hits needed', 'Points', 'During a streak'],
            ['White', '1', '10', '20'],
            ['Blue', '1', '20', '40'],
            ['Gold', '1', '30', '60'],
            ['Orange', '2', '60', '120'],
            ['Red', '3', '120', '240'],
          ],
          p: ['Dots on a bar show how many hits are left. Break bars without the ball touching your paddle and, from the third one on, each is worth double. Touching the paddle ends the streak.'],
        },
        {
          h: 'How levels get harder',
          p: ['Level 1 has 5 rows, and each level adds one until it settles at 9 from level 5. Six layouts take turns: full, triangle, checkerboard, a gap in the middle, diamond and stripes. The ball starts at speed 390 and gains 24 per level up to 620 at level 11. Tough bars become more common too: red goes from about 4% to 10% of bars and orange from 9% to 18%.'],
        },
        {
          h: 'Controlling the ball',
          ul: [
            'Where it lands decides where it goes. The middle of the paddle sends it straight up, the very edge sends it off at 60 degrees.',
            'Get the ball above the bars. Up there it bounces between the top and the bars without touching the paddle, and that is how large scores happen.',
            'Use the aiming line. It shows wall bounces as well, so look for a gap before the first shot.',
            'Slow down for the last few bars. Catch safely first, then adjust the landing point a little at a time.',
          ],
        },
      ],
      faq: [
        ['How many lives do I get?', 'Three. You lose one when the ball drops past the paddle. There are no extra lives.'],
        ['Can the ball get stuck bouncing sideways?', 'No. If it leaves a bar at a very flat angle the game tilts it a little.'],
        ['What are the computer controls?', 'Move the mouse and click to shoot, or use the left and right arrow keys (or A and D) with Space. P pauses.'],
      ],
    },

    'greedy-dragon': {
      blocks: [
        {
          h: 'Pearl values and odds',
          table: [
            ['Item', 'Points', 'How often'],
            ['White pearl', '10', '40%'],
            ['Green pearl', '20', '25%'],
            ['Blue pearl', '30', '17%'],
            ['Purple pearl', '50', '11%'],
            ['Red pearl', '80', '7%'],
            ['Gold ingot', '100', '22% chance after each pearl, once you have eaten 3'],
          ],
          p: ['Two pearls are always on the board, and a new one appears as soon as you eat one. A pearl adds one body segment, an ingot adds two. An ingot disappears after 7 seconds.'],
        },
        {
          h: 'How the speed changes',
          p: ['At the start the dragon takes 0.14 seconds per square. Each pearl removes 0.0025 seconds until, at about the 32nd pearl, it reaches its top speed of 0.062, more than twice as fast. Ingots add points and length but no speed, which makes them especially good value late in a run.'],
        },
        {
          h: 'Staying alive longer',
          img: [
            { src: '/shots/greedy-dragon-1-en.webp', w: 1200, h: 792, alt: 'A long red dragon wrapping around the edge of the field towards a glowing pearl', cap: 'A dragon that has grown long. Its body leaves on one side and comes back on the other, which is how the open edges work. The glowing balls are pearls and the yellow one is a gold ingot; their values are listed below the field.' },
          ],
          ul: [
            'Edges are open. The board is 20×20, and leaving on the right brings you back on the left, which is often the way out of a tight spot.',
            'Early on, eat whatever is closest. Later, only go out of your way for valuable pearls.',
            'Travel in rows. Going back and forth across the board keeps a long body neatly folded behind you.',
            'Your tail moves away. Unless you have just eaten, the square your tail is on will be free on the next step.',
            'Queue your turns. The game remembers up to 3 inputs, so you can press Up and Left early for a sharp corner.',
          ],
        },
      ],
      faq: [
        ['Do walls kill the dragon?', 'No, it comes out on the opposite side. The run only ends when it bites itself.'],
        ['How do I pause?', 'Press Space or P. The game also pauses when you switch to another tab or app.'],
        ['How do I turn on a phone?', 'Swipe anywhere on the board in the direction you want to go.'],
      ],
    },

    'sichuan-mahjong': {
      blocks: [
        {
          h: 'Hands and payment',
          p: ['A win is worth 10 points, doubled for every fan. Fan are added together up to a maximum of 5, so the most a single player can pay is 320. If you win on a discard, the player who threw it pays. If you draw the tile yourself, everyone still playing pays.'],
          table: [
            ['Pattern', 'Fan', 'What it is'],
            ['Basic win', '0', 'Four runs or triplets and a pair'],
            ['All pungs', '1', 'Only triplets or kongs and a pair'],
            ['Full flush', '2', 'Every tile in one suit'],
            ['Seven pairs', '2', 'Seven pairs, nothing claimed'],
            ['Single wait', '2', 'Four sets claimed, one tile left in hand'],
            ['Dragon seven pairs', '3', 'Seven pairs including four of a kind'],
            ['Root', '1 each', 'Every set of four identical tiles'],
            ['Self-draw, win after kong, kong discard, robbing the kong, last tile', '1 each', 'Added to the patterns above'],
          ],
        },
        {
          h: 'Kongs pay straight away',
          ul: [
            'Open kong, made from a discard: the player who discarded it pays you 20.',
            'Concealed kong: every player who has not won yet pays you 20.',
            'Added kong, on top of an earlier pung: every player who has not won yet pays you 10, but someone may rob it to win.',
          ],
        },
        {
          h: 'Advice for beginners',
          img: [
            { src: '/shots/sichuan-mahjong-1-en.webp', w: 1200, h: 792, alt: 'A Sichuan Mahjong table with the tiles left in the middle and claim buttons above the hand', cap: 'When someone discards a tile you can use, buttons appear above your hand and you decide whether to claim it or pass. The number in the middle shows how many tiles are left in the wall.' },
          ],
          ul: [
            'Give up the suit with the fewest tiles. In a tie, keep the suit with more pairs and neighbours.',
            'Throw away the void suit first. You cannot win while you still hold any of it.',
            'Consider a full flush. With only two suits left, eight or more tiles in one of them is a good start. A self-drawn flush is 3 fan, or 80 points from each player.',
            'You do not have to win first. Play continues after a win, so a strong hand is worth waiting for.',
            'Check the hint below your hand when you are waiting. It lists the tiles you need; compare them with what has been discarded.',
          ],
        },
        {
          h: 'How this differs from table rules',
          p: ['House rules vary a lot. This version has no tile exchange at the start and no penalties at the end for players who are not ready. One discard can let several players win at once, and the first winner deals the next round.'],
        },
      ],
      faq: [
        ['What if I run out of points?', 'You start with 1,000, and the next round tops you back up to 1,000. Points cannot be bought or exchanged.'],
        ['My hand is complete. Why can I not win?', 'You are probably still holding a tile of your void suit. All of them have to go first.'],
        ['Do the bots see my tiles?', 'No. A bot only looks at its own hand: it discards its void suit first, then keeps the widest wait it can, and otherwise throws its least useful tile.'],
      ],
    },

    'texas-holdem': {
      blocks: [
        {
          h: 'Hand ranking and odds',
          p: ['From strongest to weakest. The odds show how often each one is the best five-card hand you can make from all seven cards.'],
          table: [
            ['Hand', 'Example', 'Odds with 7 cards'],
            ['Straight flush (incl. royal)', '5♠ 6♠ 7♠ 8♠ 9♠', '0.03%'],
            ['Four of a kind', '9 9 9 9 K', '0.17%'],
            ['Full house', 'Q Q Q 4 4', '2.6%'],
            ['Flush', 'Five of one suit', '3.0%'],
            ['Straight', '10 J Q K A', '4.6%'],
            ['Three of a kind', '7 7 7 K 2', '4.8%'],
            ['Two pair', 'A A 8 8 5', '23.5%'],
            ['One pair', 'J J 9 6 3', '43.8%'],
            ['High card', 'Nothing connects', '17.4%'],
          ],
        },
        {
          h: 'How a hand is played',
          img: [
            { src: '/shots/texas-holdem-1-en.webp', w: 1200, h: 792, alt: 'The poker table with community cards and pot in the middle and your cards and buttons below', cap: 'The table when it is your turn: community cards and pot in the middle, then your two cards, your current hand, and the buttons to fold, check or call, and bet. Drag the slider to change the amount.' },
          ],
          ul: [
            'The two seats after the dealer post blinds of 50 and 100. The dealer button moves on one seat after every hand.',
            'Everyone gets two cards and there is a round of betting. The flop, turn and river each bring another one.',
            'A raise must be at least as large as the previous raise. The ½ pot and pot buttons work out the amount for you.',
            'When a short stack is all in, a side pot is created automatically. That player can only win the part they could match.',
          ],
        },
        {
          h: 'How the bots think',
          p: ['Before acting, a bot plays out its cards against random opponents about two hundred times to estimate its chance of winning, then compares that with the price of calling. Each bot also has two random traits: one decides how often it raises and bluffs, the other how willingly it calls with an average hand. Bots cannot see your cards. A bot that goes broke leaves, and a newcomer with a different name and style sits down.'],
        },
        {
          h: 'Starting advice',
          ul: [
            'Be selective. Pairs, two high cards (A, K, Q) and suited neighbours deserve a flop; most other hands should be folded.',
            'Acting later is an advantage. You see what the others do first, so you can play slightly weaker hands.',
            'Compare the price with your odds. Calling 100 into a pot of 300 pays off if you win more than 25% of the time.',
            'Small bets rarely scare the bots. Make a bluff look serious, and bet more with strong hands because you will often be called.',
          ],
        },
      ],
      faq: [
        ['Are the chips worth anything?', 'No. Everyone starts with 10,000 virtual chips and an empty stack is refilled. Chips cannot be bought or cashed out.'],
        ['Can an ace be low?', 'Yes. A 2 3 4 5 is the lowest straight and 10 J Q K A the highest.'],
        ['Can I skip ahead after folding?', 'It speeds up by itself: the rest of the hand plays at more than twice the normal pace.'],
      ],
    },

    'angry-pig': {
      blocks: [
        {
          h: 'The three levels',
          img: [
            { src: '/shots/angry-pig-1.webp', w: 1200, h: 672, alt: 'Level 3 of Angry Pig, the pig pulled back in the slingshot with a dotted flight path', cap: 'Level 3, Moonlit Forest. Pull back and dots show the first part of the flight. There are villains on the pillar, in the three-storey tower and on the ledge at the far right.' },
          ],
          table: [
            ['Level', 'Pigs', 'Villains', 'Layout'],
            ['Morning Meadow (清晨草原)', '3', '3', 'One on a small mound in front, two in and on a wooden frame on the plateau behind'],
            ['Sunset Wheat Field (黄昏麦田)', '4', '5', 'A gap in the middle swallows anything that falls in; a two-storey frame stands on the rock to the right'],
            ['Moonlit Forest (月夜森林)', '4', '5', 'One on top of a stone pillar, a three-storey tower on the cliff and a floating ledge at the far right'],
          ],
        },
        {
          h: 'Materials and damage',
          p: ['Straw has 4 points of strength, wood 10 and stone 28, while a villain has only 3.5. Faster impacts do more damage. A direct hit from a pig counts 2.2 times, and a hit from falling stone 1.3 times. In short, a direct hit is nearly always enough, and anything behind a frame has to be crushed by bringing the frame down.'],
          table: [
            ['Result', 'Points'],
            ['Villain defeated', '500'],
            ['Block destroyed', '50'],
            ['Each pig left at the end of a level', '1,000'],
          ],
        },
        {
          h: 'Clearing levels with pigs to spare',
          img: [
            { src: '/shots/angry-pig-2.webp', w: 1200, h: 672, alt: 'The pig crashes into the middle of the tower, wood and straw fall apart', cap: 'The same pig knocked the villain off the pillar (+500) and flew on into the middle of the tower. The wooden frame breaks up and the straw storey above comes down with it.' },
          ],
          ul: [
            'Saving a pig beats smashing blocks. One unused pig is worth as much as 20 destroyed blocks.',
            'Aim at the legs of a frame. Knock out one post and the beam falls along with whoever stands on it.',
            'Falling counts. A villain that drops off the screen or into the gap is defeated, which works very well on level 2.',
            'Start with distant targets, which need a full pull, and leave the easy ones for the last pig.',
            'Adjust in small steps. The same pull always gives the same flight, so change the angle only slightly each time.',
          ],
        },
      ],
      faq: [
        ['What happens when I run out of pigs?', 'The level restarts with the score you had when you entered it. Points from earlier levels are safe.'],
        ['How long until the next pig?', 'Less than a second after the last one stops, straight away if it leaves the screen, and 9 seconds at most if it keeps rolling.'],
        ['What is there to do after level 3?', 'You see your total and your best score, and can start over to finish with fewer pigs.'],
      ],
    },

    'plane-war': {
      blocks: [
        {
          h: 'Choosing a weapon',
          table: [
            ['Weapon', 'Level 1', 'Level 4', 'Good for'],
            ['Cannon (机炮), the default', '1 shot', '4 parallel shots', 'Concentrating fire on one target'],
            ['Spread, item S (散射)', '3 shots in a fan', '9 shots, wider fan', 'Clearing groups of small planes'],
            ['Laser, item L (激光)', 'Thin piercing beam', 'Thicker beam plus one on each side', 'Enemies in a line and big planes'],
          ],
          p: ['P raises your weapon by one level. Picking up the S or L you already have does the same; a different one swaps the weapon but keeps the level. A level 4 cannon turns straight into a level 4 laser.'],
        },
        {
          h: 'Enemies and drops',
          img: [
            { src: '/shots/plane-war-1.webp', w: 720, h: 960, alt: 'The city area of Sky Fighter with all three enemy types and a level 4 laser', cap: 'All three enemies at once: small orange planes, a purple medium one and a big red one at the top right. The yellow dots are their bullets. The player has a level 4 laser, and the red heart straight ahead gives back a life.' },
          ],
          table: [
            ['Enemy', 'HP', 'Points', 'Drops'],
            ['Small plane', '1', '100', '5% chance of a weapon item'],
            ['Medium plane', 'From 6', '500', '45% chance of a weapon item; aims at you'],
            ['Big plane', 'From 60', '3,000', 'Always a heart and two weapon items; fires fans of five'],
          ],
          p: ['A big plane arrives every 30 seconds. Medium and big planes gain HP over time until they have 2.5 times as much after about three minutes, so try to have a full-power weapon by then. Item M launches two homing missiles at a time for 12 seconds.'],
        },
        {
          h: 'Staying in the air',
          ul: [
            'A hit costs a life, one weapon level and your missiles. Skip an item rather than fly through bullets for it.',
            'Stay in the lower half. Enemies only fire from the upper 60% of the screen, so distance gives you time to react.',
            'Big planes stop near the top. Sit in the gap between two bullets and keep firing, but never touch them.',
            'You start with 3 lives and can hold 5. With a full set, leave a heart until you need it.',
          ],
        },
      ],
      faq: [
        ['How many areas are there?', 'Four: the city, the golden desert, the snowy mountains and the volcano. They change every 60 seconds and then repeat.'],
        ['Do I have to hold a fire button?', 'No, the plane fires by itself. Drag on a phone, or use the arrow keys or WASD on a computer.'],
        ['Can I be hit right after losing a life?', 'No, you are invulnerable for 2 seconds while the plane blinks.'],
      ],
    },

    'city-lord': {
      blocks: [
        {
          h: 'From village head to city lord',
          img: [
            { src: '/shots/city-lord-1.webp', w: 1200, h: 764, alt: 'The town in Become the City Lord with the hall, barracks, tavern, farm and market', cap: 'The village at the start: the hall in the middle, barracks and farm on the left, tavern and market on the right. A round bubble means there is something to collect, a green arrow that you can upgrade.' },
          ],
          p: ['You are promoted by upgrading the hall (府衙), and each upgrade first requires clearing a chapter of 6 stages, the last of which is a boss. The hall also sets the level cap for everything else.'],
          table: [
            ['Hall', 'Rank', 'Cost', 'Chapter to clear first', 'Building cap', 'Retainer cap'],
            ['1', 'Village head (村长)', '—', '—', '3', '10'],
            ['2', 'Town head (镇长)', '300 coins, 200 grain', 'Bandits (荒村山贼)', '6', '20'],
            ['3', 'Magistrate (县令)', '900 coins, 600 grain', 'Blackwind Fort (黑风寨)', '9', '30'],
            ['4', 'Prefect (太守)', '2,700 coins, 1,800 grain', 'Raider Camp (流寇大营)', '12', '40'],
            ['5', 'City lord (城主)', '8,100 coins, 5,400 grain', 'Rebel Pass (叛军关隘)', '15', '50'],
          ],
        },
        {
          h: 'How strong you need to be',
          img: [
            { src: '/shots/city-lord-2.webp', w: 1200, h: 764, alt: 'The campaign map of chapter 1 with six stages along a road, ending at the boss', cap: 'The campaign map. Each chapter has six stages along the road, and the last one, marked 首, is the boss. Your total power (我方战力) is at the bottom right; compare it with the table below before you set out.' },
          ],
          p: ['This is the total power of the enemy team. At 1.3 times that number you should win comfortably; below 0.8 times, go back and upgrade.'],
          table: [
            ['Stage', 'Enemy power', 'Troops used'],
            ['Chapter 1, stage 1', '130', '6'],
            ['Chapter 1 boss', '341', '16'],
            ['Chapter 2 boss', '736', '28'],
            ['Chapter 3 boss', '1,623', '40'],
            ['Chapter 4 boss', '3,554', '52'],
            ['Chapter 5 boss', '7,801', '64'],
          ],
        },
        {
          h: 'Recruiting retainers',
          ul: [
            'The odds are 50% common (凡), 32% good (良), 14% rare (精) and 4% superb (绝). If nine recruits in a row bring nothing rare, the tenth always does.',
            'There are 13 retainers. A duplicate adds a star worth +20% attack and HP, up to 5 stars; after that you get coins.',
            'Warriors (武) have the best stats. Scholars (智) heal the weakest ally on every third action, and strategists (谋) hit the whole enemy team on every third action.',
            'One of each is a safe team. With commons only, two warriors and a scholar get through the first two chapters more easily.',
          ],
        },
        {
          h: 'Running the town',
          ul: [
            'Start with the farm and market. Each level adds another share of output plus a 15% bonus.',
            'Do not forget the barracks: apart from troops, every level gives all retainers +5% attack.',
            'The tavern makes a recruit token every 15 minutes at level 1, and about every 2 minutes at level 5.',
            'A building stores 2 hours of output and then stops, so come back to collect.',
            'Cleared stages can be repeated for coins and grain, which is quicker than waiting.',
          ],
        },
      ],
      faq: [
        ['Does the town keep working while I am away?', 'Yes, for up to 8 hours, but each building only holds 2 hours of output. Collecting every two hours is best.'],
        ['Is the game over once I am city lord?', 'No. You can keep building and take on chapter 5, the final battle below the walls.'],
        ['How do I start again?', 'Use the restart button at the top right. It asks for confirmation, and the old progress cannot be recovered.'],
      ],
    },

    'moto-brawl': {
      blocks: [
        {
          h: 'Which track to choose',
          img: [
            { src: '/shots/moto-brawl-1.webp', w: 1200, h: 675, alt: 'The Metro Loop track, the rider punching a rival to the left beside a truck', cap: 'Metro Loop has the heaviest traffic: a truck on the left, a car ahead and several bikes fighting for the same gap. A hit shows how much health it took.' },
          ],
          table: [
            ['Track', 'Difficulty', 'Grip', 'Character'],
            ['Metro Loop (都市环线)', '★', 'Best', 'Gentle bends but the heaviest traffic'],
            ['Dust Highway (荒漠公路)', '★★', 'Slightly lower', 'Long straights, ideal for nitro and close fighting'],
            ['Coast Run (碧海滨道)', '★★', 'Almost the best', 'Rolling hills and bends with moderate traffic'],
            ['Neon Night (霓虹夜城)', '★★★', 'Slightly lower', 'Short sight at night and plenty of cars'],
            ['Frost Pass (雪峰隘口)', '★★★', 'Worst', 'The tightest bends and steepest hills on a slippery road'],
          ],
        },
        {
          h: 'How your score is calculated',
          p: ['Score = ((9 − place) × 1000 + knockouts × 300 + coins × 20) × lap factor. The factor is 1 for one lap, 1.5 for two and 2 for three. First place alone is worth 8,000, so secure your position before looking for fights, and choose three laps for a record.'],
        },
        {
          h: 'Pickups and hazards',
          table: [
            ['Item', 'Effect'],
            ['Nitro bottle (氮气瓶)', 'Refills 45% nitro'],
            ['Med kit (医疗包)', 'Restores 35 of 100 health'],
            ['Shield (防护罩)', 'Blocks punches and crashes for 8 seconds; a road hazard uses it up'],
            ['Iron bar (铁棍)', 'Your next 5 hits do 34–46 damage instead of 17–27'],
            ['Boost pad (加速带)', '+22% top speed for 1.8 seconds'],
            ['Oil and ice', 'You slide and can barely steer for a moment'],
            ['Pothole (坑洞)', 'Slows you down, −5 health'],
            ['Spike strip (钉板)', '−12 health and a flat tyre: 68% top speed for 4 seconds'],
            ['Roadblock (路障)', 'A crash at speed, −25 health'],
          ],
        },
        {
          h: 'How to win',
          img: [
            { src: '/shots/moto-brawl-2.webp', w: 1200, h: 675, alt: 'The Neon Night track, the rider punching to the left right after a boost pad at 244 km/h', cap: 'Neon Night, just past a boost pad at 244 km/h: a good moment to punch the rival on the left. The two bars at the bottom left are health and nitro; place and lap are at the top left.' },
          ],
          ul: [
            'Save nitro for straights. It raises top speed by 30%, a full tank lasts a little over 3 seconds and takes 20 seconds to refill by itself.',
            'Get level with a rival, then punch towards them: J on the left, K on the right. A knockout takes four to six punches, or three hits with the bar.',
            'Do not rear-end cars. Hitting one at much higher speed throws you off and costs 30 health.',
            'Stop fighting when you are low. At zero you crash, get back only 70 health and start from a standstill.',
            'Rivals are hurt by spike strips as well. Nudge them towards one to save a few punches.',
          ],
        },
      ],
      faq: [
        ['What do the difficulty levels change?', 'On easy (简单) rivals reach 90% of normal top speed and hit less often and less hard. On hard (困难) they reach 106%, attack more and do 1.3 times the damage.'],
        ['Is the race lost if I crash?', 'No. You are back on the bike after about 2 seconds and protected for another 2, but you lose speed and places.'],
        ['What if I leave the road?', 'You only slow down, to about a quarter of top speed. Steer back as soon as you can.'],
      ],
    },

    'big-fish': {
      blocks: [
        {
          h: 'Levels, HP and bites',
          img: [
            { src: '/shots/big-fish-1.webp', w: 1200, h: 675, alt: 'A level 5 fish eating small fry in the coral reef, with level 4 lionfish around it', cap: 'A level 5 fish with 66 HP on a combo in the coral reef. Every fish has a health bar above it. The lionfish are only level 4, so by now each of them is a single bite.' },
          ],
          p: ['Each level has 1.6 times the HP of the one before. Your bite does as much damage as the full HP of a fish one level above you. So anything up to one level higher goes down in one bite, two levels higher takes two, three levels three, and five levels seven. Other fish bite you by the same rule.'],
          table: [
            ['Level', '1', '2', '3', '4', '5', '6', '7', '8'],
            ['Full HP', '10', '16', '26', '41', '66', '105', '168', '268'],
          ],
        },
        {
          h: 'Where the 15 species live',
          table: [
            ['Area', 'Species', 'Good to know'],
            ['Coral reef (珊瑚礁)', 'Neon tetra, clownfish, butterflyfish, yellow tang, blue tang, angelfish, puffer, lionfish', 'Start with schools of neon tetras; lionfish attack'],
            ['Kelp forest (海藻森林)', 'Sardine, barracuda, tuna', 'Sardine schools are great for combos; barracudas are quick'],
            ['Open ocean (远洋深蓝)', 'Sailfish, great white, whale shark', 'The sailfish is the fastest of all, the whale shark the biggest but slow'],
          ],
          p: ['Jellyfish drift everywhere and sting for 35% of your HP. Once you are only one level below a jellyfish, you can eat it in one bite.'],
        },
        {
          h: 'How points add up',
          ul: [
            'Bigger prey scores more, with a bonus for difficult species: 2× for a whale shark, 1.8× for a great white.',
            'Eat again within 2.4 seconds to build a combo. Each fish adds 25%, up to 3×.',
            'Prey that needed several bites is worth 1.5×.',
          ],
        },
        {
          h: 'Growing safely',
          p: ['There are seven stages, from fry (鱼苗) to king of the ocean (海洋之王). Every second stage gives back a lost life. Levelling up restores all HP, so when you are in trouble a few quick small fish may help more than running away.'],
          ul: [
            'Attack big fish from behind. Only the mouth bites, so stay near the tail and keep biting.',
            'Keep some dash in reserve. A full bar lasts a little over two seconds and is your only escape.',
            'After 3 seconds without damage you recover about 5% HP per second.',
            'Losing a life shrinks you by only 5% and makes you invulnerable for 4 seconds. Use them to get away.',
          ],
        },
      ],
      faq: [
        ['What do the bar colours mean?', 'Teal is one bite, yellow takes several, and red fish will bite you. Red ones can still be eaten, at a risk.'],
        ['Does the game end when I become king?', 'No, you can keep eating for points until all three lives are gone.'],
        ['How do I dash on a phone?', 'Steer with one hand and hold the dash button (冲刺) with the other.'],
      ],
    },

    'pitch-duel': {
      blocks: [
        {
          h: 'How opponents improve',
          p: ['Every win moves you up one match, and your progress is saved. After a draw or a loss you replay the same match. The opponent\'s title changes every two matches:'],
          table: [
            ['Match', 'Opponent', 'Running speed vs. your team', 'Tackle success'],
            ['1–2', 'Rookie (新手)', '77%–80%', '11%–14%'],
            ['3–4', 'Amateur (业余)', '83%–86%', '17%–20%'],
            ['5–6', 'Semi-pro (半职业)', '89%–92%', '23%–26%'],
            ['7–8', 'Pro (职业)', '95%–98%', '29%–32%'],
            ['9–10', 'Star (明星)', '101%–102%', '35%–38%'],
            ['11 and up', 'Legend (传奇)', '102%', '41%, up to 45%'],
          ],
        },
        {
          h: 'Shooting power',
          img: [
            { src: '/shots/pitch-duel-1.webp', w: 1200, h: 675, alt: 'A goal in Pitch Duel, the red team leads 1–0', cap: 'The moment of a goal. The yellow ring marks the player you control. Score and time left are at the top, and the small map at the top right shows where everyone is.' },
          ],
          p: ['The bar fills in 0.85 seconds. More power means a faster and higher shot, and above roughly 90% it often flies over and becomes less accurate. Around two thirds, aimed left or right, works best. Without a direction the shot goes to the side the keeper is not covering.'],
        },
        {
          h: 'Attack and defence',
          ul: [
            'Pass more than you dribble. When defenders close in, pass towards a free teammate and run on. Your team spreads out left, centre and right by itself.',
            'Score as a pair. Draw the keeper to one side of the box, then square the ball for an open goal.',
            'Ration your sprint. A full bar lasts about 4 seconds and needs five and a half to refill.',
            'Do not slide too early. A missed tackle leaves you on the ground and a hole behind you.',
            'Switch players as soon as you lose the ball. In defence the pass button picks the teammate closest to it.',
          ],
        },
        {
          h: 'Match rules',
          p: ['Four a side including the keeper, 2 minutes 30 seconds per match. There are corners, goal kicks and throw-ins, but no offside and no cards. You control the red team, and when you do not have the ball the game switches you to the nearest player.'],
        },
      ],
      faq: [
        ['Why do my shots go over the bar?', 'Usually because of too much power. Let go before the bar turns red.'],
        ['Can I control the goalkeeper?', 'No, the keeper closes angles, dives and restarts play automatically.'],
        ['What are the keyboard controls?', 'Arrow keys or WASD to move, J or Space to shoot and tackle, K to pass and switch, Shift to sprint.'],
      ],
    },

    'port-strike': {
      blocks: [
        {
          h: 'The mission',
          img: [
            { src: '/shots/port-strike-1.webp', w: 1200, h: 675, alt: 'The start of Port Strike, a container yard after rain with a gantry crane behind', cap: 'The mission starts in the container yard after rain. The current objective and the relays you have cut are at the top left, and the compass shows direction and distance to all three.' },
          ],
          ul: [
            'There is one relay each in the container yard, the warehouse and the docks. Get close and hold E, or the interact button (交互) on a phone, to cut it.',
            'You have to hold the key for a moment and cannot fight back meanwhile, so clear the area first.',
            'With all three cut, run to the end of berth four and board the evacuation boat.',
          ],
        },
        {
          h: 'How the final score works',
          p: ['Score = machines destroyed × 100 + (900 − seconds taken) × 10 + accuracy × 2000, plus 1000 if you never had to retry. After 15 minutes the time bonus is zero.'],
          table: [
            ['Rating condition', 'Rating steps'],
            ['Finished within 4:30', '+2'],
            ['Finished within 6:40', '+1'],
            ['Accuracy of 50% or more', '+2'],
            ['Accuracy of 30% or more', '+1'],
            ['No retries', '+1'],
          ],
        },
        {
          h: 'The six ratings',
          p: ['From lowest to highest: 险象环生 (close call), 火力全开 (full fire), 稳扎稳打 (steady), 干净利落 (clean), 精准果断 (precise) and 完美突击 (perfect assault). The top one needs all five steps: under 4:30, at least half your shots on target and not a single retry.'],
        },
        {
          h: 'Field advice',
          img: [
            { src: '/shots/port-strike-2.webp', w: 1200, h: 675, alt: 'Outside the warehouse in Port Strike, the rifle firing through the open door', cap: 'A firefight at the warehouse door. Messages on the right tell you what you just destroyed. Ammunition is at the bottom right and health at the bottom left.' },
          ],
          ul: [
            'Hide when you are hurt. Health starts to return after 4 seconds without damage and is full about 4 seconds later.',
            'Aim before you fire. Looking down the sights in short bursts improves accuracy, which counts directly towards the rating.',
            'Containers are the best cover. Crouch with C or Ctrl and reload with R behind them.',
            'Finish once before you hurry. Learn where the relays are, then work on a faster route.',
          ],
        },
        {
          h: 'If it runs slowly',
          p: ['Open the settings (设置) and set picture quality (画面质量) to medium (中) or low (低), which helps the most. Mouse sensitivity ranges from 0.2 to 3 and field of view from 60 to 95 degrees. If you get motion sick, try a wider view and a lower sensitivity.'],
        },
      ],
      faq: [
        ['My mouse is not captured. What can I do?', 'Some browsers do not allow it. Hold a mouse button and drag to look around instead: the left button also fires, the right one also aims.'],
        ['Does it support gamepads?', 'Yes. Sticks to move and look, RT to fire, LT to aim, A to jump, B to crouch, X to reload, Y to cut a relay and L3 to sprint.'],
        ['What happens when I go down?', 'Choose retry (重试) to continue the mission. Each run with a retry loses one rating step and the 1,000-point bonus.'],
      ],
    },

    'dino-island': {
      blocks: [
        {
          h: 'All 16 forms and their skills',
          img: [
            { src: '/shots/dino-island-1.webp', w: 1200, h: 675, alt: 'The player has just evolved into a triceratops, next to a skeleton and a lava stream', cap: 'The moment of evolving into a triceratops. The round icon at the bottom is the current skill, Charge (冲锋). The two eggs at the top right are spare lives, with a map of the island below.' },
          ],
          p: ['You start as a worm and evolve five times, each time choosing one of three forms. Every form has an active skill and a passive strength.'],
          table: [
            ['Stage', 'Form', 'Skill', 'Strength'],
            ['Larva', 'Worm (蠕虫)', 'Burrow: 1.6 s hidden and invulnerable', 'Starting form'],
            ['Insect', 'Beetle (甲虫)', 'Shell: 85% less damage for 2.5 s', 'Always takes 20% less damage'],
            ['Insect', 'Centipede (蜈蚣)', 'Dash: double speed for 1.2 s', 'Venomous bite'],
            ['Insect', 'Scorpion (蝎子)', 'Sting: 2.5× damage and poison', '+25% attack'],
            ['Reptile', 'Salamander (蝾螈)', 'Regrow: 45% health in 3 s', 'Heals constantly, +45% speed in water'],
            ['Reptile', 'Lizard (蜥蜴)', 'Drop tail: a decoy for pursuers', 'Fastest of its stage'],
            ['Reptile', 'Crocodile (原鳄)', 'Death roll: 3× damage and stun', '+60% speed in water'],
            ['Small dinosaur', 'Raptor (迅猛龙)', 'Pounce: 2× area damage on landing', 'Very fast'],
            ['Small dinosaur', 'Pachycephalosaur (肿头龙)', 'Headbutt: 3× damage and stun', '+30% health'],
            ['Small dinosaur', 'Dilophosaur (双冠龙)', 'Spit: ranged, poisons and slows', 'The only ranged dinosaur'],
            ['Large dinosaur', 'Triceratops (三角龙)', 'Charge: throws everything aside for 1.6 s', '+30% health'],
            ['Large dinosaur', 'Stegosaur (剑龙)', 'Tail sweep: 2.2× area damage', 'Returns 25% of melee damage'],
            ['Large dinosaur', 'Spinosaur (棘龙)', 'Frenzy: 3× bite speed and life drain for 4 s', '+50% speed in water'],
            ['Apex', 'T. rex (霸王龙)', 'Roar: stuns weaker creatures', 'Strongest bite'],
            ['Apex', 'Brachiosaur (腕龙)', 'Stomp: 2.5× shock wave', 'Almost double health'],
            ['Apex', 'Quetzalcoatlus (风神翼龙)', 'Dive: 3× damage', 'Flies over lava and obstacles'],
          ],
        },
        {
          h: 'How much DNA you need',
          img: [
            { src: '/shots/dino-island-2.webp', w: 1200, h: 675, alt: 'A level 27 T. rex on the beach, surrounded by creatures with coloured level labels', cap: 'A level 27 T. rex on the beach. Every other creature carries a level: green ones are safe to eat, while the red level 29 on the left calls for care.' },
          ],
          p: ['The stages need 18, 56, 145, 340 and 800 DNA, and another 1,050 as an apex form wakes the Lava Tyrant. Halfway through every stage you mutate and pick one of three genes. Small bugs give very little DNA, so hunt creatures close to your own size as you grow.'],
        },
        {
          h: 'Which genes to take',
          ul: [
            'Early: big appetite (大胃王, +20% DNA) and strong legs (强健四肢, +12% speed) pay off the longer you have them.',
            'Middle: thick hide (厚实皮肤, +22% health) and bloodlust (嗜血, heals 12% of damage dealt) let you fight your equals.',
            'Before the boss: sharp teeth (锋利牙齿, +20% damage), adrenaline (肾上腺素, −20% cooldown) and the egg of life (生命之卵, one more revival).',
            'Most genes can be taken two or three times.',
          ],
        },
        {
          h: 'Beating the Lava Tyrant',
          ul: [
            'It calls down meteors and sends out shock waves. Watch where they land, move first, and bite in the gaps.',
            'The pterosaur flies over lava and dodges most easily, the brachiosaur survives the most mistakes, and the T. rex finishes the fight fastest.',
            'The first win gives 50,000 points. A stronger one follows later, with a larger reward.',
          ],
        },
      ],
      faq: [
        ['Do I start over when I die?', 'Not at first. You have 2 spare eggs and hatch again in the same form, minus 15% of the stage\'s DNA and with 3 seconds of protection. Evolving restores a used egg.'],
        ['What do the label colours mean?', 'Green is safe to eat, yellow is an even fight, red means keep away. Red arrows at the edge show where a predator is coming from.'],
        ['Can I live on plants?', 'Yes. Plant-eating forms gain more from fruit, meat eaters more from meat, and omnivores do equally well with both.'],
      ],
    },

    'star-ember': {
      blocks: [
        {
          h: 'Skills in both modes',
          img: [
            { src: '/shots/star-ember-1.webp', w: 1200, h: 675, alt: 'Star Mage mode in Star Ember, meteors exploding in the Molten Rift', cap: 'The Star Mage casting Meteor (R) in the Molten Rift. The five icons at the bottom are the automatic attack, Q, E, R and blink on Space, with the cooldown left in seconds.' },
            { src: '/shots/star-ember-2.webp', w: 1200, h: 675, alt: 'Starship mode in Star Ember, a blue-white beam fired next to a gas giant', cap: 'In a starship run, R becomes the star-buster beam that cuts across the whole field. The map is Deep Space Orbit; keep clear of the roaming singularity.' },
          ],
          table: [
            ['Key', 'Star Mage (星术师)', 'Starship (星舰)', 'Cooldown', 'Cost'],
            ['Automatic', 'Star bolt', 'Twin laser', '0.3 s', 'None'],
            ['Q', 'Flame nova', 'Missile salvo', '5 s', '25'],
            ['E', 'Chain lightning', 'Ion chain', '3.2 s', '16'],
            ['R', 'Meteor', 'Star-buster beam', '15 s', '45'],
            ['Space', 'Blink', 'Warp dash', '2.4 s', 'None'],
          ],
          p: ['You have 100 mana (or energy) and regain 9 per second. Use Q and E freely, and keep R for elites and bosses.'],
        },
        {
          h: 'The four maps',
          ul: [
            'Fallen Star Altar (坠星祭坛): no hazards, best for a first run.',
            'Deep Space Orbit (深空轨道): a roaming singularity swallows monsters and bullets but pulls you in too. Starship runs always take place here.',
            'Molten Rift (熔火裂谷): when the ground glows red it is about to erupt. Monsters burn as well.',
            'Frost Plain (霜晶冰原): you slide, so release the key early. Monsters are 15% slower.',
          ],
        },
        {
          h: 'Waves and enemies',
          p: ['A normal wave has 12 enemies plus 5 for each wave number, which makes 32 by wave 4. Every fifth wave is a boss that becomes enraged below half health. Enemy health keeps rising and is about 3.8 times higher by wave 10, so your upgrades have to keep up. Enemies with a golden ring are elites: 3.5 times the health, 5 times the experience and a one in two chance of dropping a heal.'],
        },
        {
          h: 'Builds that work',
          img: [
            { src: '/shots/star-ember-3.webp', w: 1200, h: 675, alt: 'The upgrade screen with three cards to choose from', cap: 'Every level-up offers three cards; press 1, 2 or 3, or click one. The frame colour shows the rarity, and the diamonds at the bottom show how many times the upgrade can stack. Here: toughness, lightning damage and mana.' },
          ],
          ul: [
            'Bolt build: split (分裂), rapid fire (疾射) and pierce (贯穿), then crit chance and crit damage. It plays itself, so it suits phones.',
            'Nova build: larger nova (扩张), burning (余烬) and cooldown (时之砂). Stand in the crowd and press Q, with extra health to survive.',
            'Lightning build: two extra jumps (增幅) and +40% damage (过载). The quickest way to clear scattered enemies.',
            'Always good: star core (星核共鸣, +15% to all damage, up to 9 times) and toughness (坚韧, +25 health and a full heal). Saving toughness for a dangerous moment gives you a complete refill.',
          ],
        },
      ],
      faq: [
        ['How many waves are there?', 'There is no limit. Beat a boss, take the star gate and carry on. The leaderboard ranks the furthest wave.'],
        ['Can I continue a run later?', 'Yes. Your wave, level and upgrades are saved at the start of every wave.'],
        ['How do I aim on a phone?', 'You do not need to, attacks lock on to the nearest enemy. Drag to move and tap the buttons at the bottom right for skills.'],
      ],
    },

    dawnstar: {
      blocks: [
        {
          h: 'Choosing a class',
          img: [
            { src: '/shots/dawnstar-1.webp', w: 1200, h: 675, alt: 'The class selection in Dawnstar Saga with three cards: Oathsworn, Starweaver and Wildstrider', cap: 'Choosing a class at the start. From left to right: Oathsworn (守誓者), Starweaver (星咒师) and Wildstrider (林语者), each with its role and skills. You can name your character below.' },
          ],
          table: [
            ['Class', 'Role', 'Health', 'Skills in the order you learn them'],
            ['Oathsworn (守誓者)', 'Armoured melee fighter', 'Highest', 'Cleave, Charge, Whirlwind (level 2), Oath Barrier (3), Dawnstar Judgement (4)'],
            ['Starweaver (星咒师)', 'Ranged magic, highest damage', 'Lowest', 'Star Bolt, Frost Ring, Stardust Volley (2), Blink (3), Falling Star (4)'],
            ['Wildstrider (林语者)', 'Archer who shoots on the move', 'Medium', 'Piercing Arrow, Entangle, Multishot (2), Spirit Wolf (3), Arrow Storm (4)'],
          ],
          p: ['The Oathsworn is the easiest start: Oath Barrier halves damage for 6 seconds and Judgement heals 15%. The Wildstrider is the most mobile and has a wolf that fights for 25 seconds. The Starweaver\'s Falling Star does 400% damage, but you have to be good at dodging.'],
        },
        {
          h: 'Five regions and their monsters',
          table: [
            ['Region', 'Level', 'Monsters', 'Elite or boss'],
            ['Goldgrain Meadow (金穗草原)', '1–3', 'Wolves, boars', '—'],
            ['Whisperwood (低语林)', '3–6', 'Walking mushrooms, wolves, boars', 'Rotheart the old tree (古树腐心), level 6'],
            ['Mistfen (雾沼)', '4–8', 'Mudscale warriors and seers, giant toads', 'Chieftain Garuk (嘎鲁克), level 8'],
            ['Shattered Ruins (碎碑废墟)', '7–11', 'Skeleton guards, wraiths', 'Vik the stone guardian (维克), level 11'],
            ['Emberheart Rift (熔心裂口)', '10–13', 'Ember elementals', 'Kaldor the Ashen Colossus (卡尔多), level 13'],
          ],
          p: ['Boars and giant toads are neutral. They leave you alone unless you attack, so you can walk past them on low health.'],
        },
        {
          h: 'Combat basics',
          img: [
            { src: '/shots/dawnstar-2.webp', w: 1200, h: 675, alt: 'A level 9 Starweaver freezing skeleton guards and mushrooms in the Shattered Ruins', cap: 'A level 9 Starweaver, surrounded in the Shattered Ruins, freezes everything nearby with Frost Ring (skill 2). Your health and the target\'s are at the top left, and the number on a skill is its cooldown in seconds.' },
          ],
          ul: [
            'Space rolls and makes you invulnerable for about 0.36 seconds. A red circle hits when it is full; roll at that moment and the roll is ready again at once.',
            'Basic attacks come in sets of three. For the Oathsworn and Starweaver the third hit does about twice the damage, so finish the set.',
            'Levels matter: a monster hits 8% harder for every level it has on you. If a fight is too hard, do a few quests first.',
            'R drinks a potion that heals 40%, every 15 seconds. H returns to the village after standing still for 6 seconds, once a minute.',
          ],
        },
        {
          h: 'Quests and good gear',
          p: ['The level cap is 12, which takes 13,955 experience in total. The 12 main quests hand out weapons, armour and trinkets, and the last one gives an epic trinket. Elites always drop a rare (blue) item and return after 60 seconds. Kaldor always drops an epic (purple) item and returns after 120 seconds, so you can fight him again to complete a set. Ordinary monsters drop gear 14% of the time.'],
        },
        {
          h: 'How to beat Kaldor',
          ul: [
            'Every 6 seconds a red circle appears under you and bursts 1.5 seconds later. A couple of steps to the side are enough.',
            'When he gathers his flames the whole area explodes except the green ring at his feet. Run towards him, not away.',
            'He calls for help at two thirds and at one third of his health. Deal with the small ones first.',
            'Below 30% meteors keep falling, and below 15% he is enraged. Save potions and your strongest skills for this part.',
          ],
        },
        {
          h: 'Asset credits',
          p: ['Character and creature models come from the KayKit packs by Kay Lousberg and from packs by Quaternius, most of them released under CC0. The models "Animated Wizard" and "Witch" are by Quaternius and used under CC-BY 3.0; they were trimmed and compressed for the web.'],
        },
      ],
      faq: [
        ['Is my progress saved?', 'Yes, automatically in your browser. Choose 继续冒险 (continue) next time. There is one save slot, and a new adventure replaces it.'],
        ['Do I lose gear when I fall?', 'No. You wake up at the altar in Dawnstar Village with your equipment, gold and quests intact.'],
        ['I do not know where a quest is. What now?', 'Click the quest on the right side of the screen and your character walks there. Moving yourself or being hit stops the automatic walk.'],
      ],
    },
  },
}

export default content
