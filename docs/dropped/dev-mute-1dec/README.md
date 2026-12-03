# Dropped: the dev server mute (1 Dec to 3 Dec)

Kept the dev server silent so a preview opened in Claude's in-app browser never talked. Samyak, 3 Dec: "You can undo the muting on the browser because we'll be using browser from now on… as long as you don't open the browser on your own… I can mute or unmute that one browser by myself." Removed from `src/main.tsx`. To bring it back, put this file in `src/dev/` and import it second in `main.tsx`, after `adminSync`.
