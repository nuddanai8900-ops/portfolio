# IQ design portfolio

Plain pages, no build step. Open `index.html` to see it.

- `index.html`, `table.css`, `table.js`: the table. What lies on it is the list `plan` at the top of `table.js`: kind, name, x, y, tilt.
- `film/cards.mp4`: the moving light of seven Swipe cards, side by side in one film; `film/c-*.mp4` are the sharper ones for a card in the hand. All loop after 16 seconds.
- `shiba.js`: the shiba icon on the name pass. `icon.svg` and `icon-180.png` are the same drawing, for the browser tab
- `surfaces.js`: the four table tops. `FIRST` in `table.js` says which one visitors see first.
- `bits.js`: the 8-bit look (press 8 eight times on the keypad). Every piece is drawn on a small grid where one dot is always 3 table units. `img/8bit.png` holds the small pictures.
- Smooth on phones: every piece on the table is one picture with its shadow drawn into it (`paint()` and `SHADE` in `table.js`). No CSS filters on things that move, and nothing drawn outside its own frame: iPhones smear that. On a phone the cards lie still and only the one in your hand moves. The tidy view is an ordinary page that the phone scrolls itself (`flow`). Nothing may stop, blink, start or restart while someone scrolls: on the Swipe page a film starts once the page rests, and runs until it is out of sight. Double tap and pinch do not zoom.
- Sharp on phones: an iPhone stretches a picture instead of drawing it again, so a lifted piece is made larger with CSS zoom (`grow()` in `table.js`), not with a scale. `img/m/` holds the ticket and card pictures for phones.
- `work.html`: the pages of Kippu and Swipe. The table opens it with `#kippu` or `#swipe`. Kippu is a pile of tickets (the list `TICKETS`): the top one follows your finger, left for the next, right to go back. One ticket for each part of the app, in the order of a trip; `facts` are the three explanations on the strip, in full sentences for someone who never saw the app. The strip of small tickets below jumps to one. Only the ticket on top holds a film. Each ticket's paper is drawn once as a picture and only transforms move, to stay smooth on phones. The themes (`THEMES`) carry the names used in the app. Swipe has five parts under black bars (add, let it add itself, see where it went, make it yours, small things), in the order you use the app, and no loose numbers. Its words began with the slides of its design deck; `film/d-*.mp4` come from there. Swipe is a receipt that comes up out of a slot while you scroll. `film/s-*.mp4` and `film/p-*.mp4` are what the phones play.
- `img/` pictures, `film/` short films. Everything shown uses made-up trips, shops, amounts and cards. Keep it that way.
- `<meta name="robots" content="noindex">` asks search engines not to list the pages. Remove it to be found.
- `fonts/`: Anton, Press Start 2P and VT323, all under the SIL Open Font License. The Malaysian flag is from [circle-flags](https://github.com/HatScripts/circle-flags) (MIT).
