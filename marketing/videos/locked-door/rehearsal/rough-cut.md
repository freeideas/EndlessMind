# The locked door: the rehearsal's script, for rough-cut.py

This page is for the tool, not for reading: the readable script is [../script.md](../script.md), and this page must say the same words. It is laid out the way VidFact's `tools/video/rough-cut.py` reads a script; its settings (voice, pictures, sounds, music, shot lengths) are in [rough-cut.json](rough-cut.json). Script shot 5 is split in two here (sections 5 and 6), so the tune can stop under "But wait!" and come back on "Bob just found"; script shots 6 to 8 are sections 7 to 9. Make the rehearsal from `marketing/videos/locked-door/` with:

    uv run ../../../../VidFact/tools/video/rough-cut.py rehearsal/rough-cut.md --voice elevenlabs --out work/rough --no-notes --gap 0.4

Pictures and sounds come from [pictures.json](pictures.json) and [sounds.json](sounds.json) into `work/` (not in Git); [stills.py](stills.py) then draws the end card and sets the sticker's words into the sketches.

## 1. Narrator: home, Bob finishes his game

On screen: Bob's small sunny room. Bob at his laptop finishes his game: a last key press, both arms up, thrilled. [pic: s01-1.png]

1. Using an AI coder to make a great game...

## 2. Narrator: home, Bob gets the party ready

On screen: quick cuts in the same room: Bob hangs streamers, blows up balloons, sets out snacks for twelve, and puts on a party hat. Still thrilled. [pic: s02-1.png]

1. ...is like throwing a party that no one else can join.

## 3. Narrator: the hallway, the friends walk by

On screen: a plain grey door, shut. Three friends walk by, empty-handed, stop, look at the door, shrug at each other, and keep walking. [pic: s03-1.png]

1. Bob's friends would love to come. They just cannot get in.

## 4. Narrator: home, Bob alone at his party

On screen: Bob alone in the middle of his decorated room, party hat on, looking around at the snacks nobody is eating; the thrill drains out of his face, lonely. [pic: s04-1.png]

1. It is a GREAT party. Nobody else will ever know.

## 5. Narrator: home, the turn (script shot 5)

On screen: Bob reaches into his laptop screen. [pic: s05-sticker.png]

1. [excited] But wait!

## 6. Narrator: home, the sticker (script shot 5)

On screen: Bob pulls out a sticker that reads "EndlessMind.com", looks at it, pleased, and heads for the door. [pic: s05-sticker.png]

1. [excited] Bob just found Endless Mind dot com!

## 7. Narrator: the hallway, the door opens (script shot 6)

On screen: Bob's hand presses the sticker onto the grey door; colour spreads until the whole door is bright, and it swings open; the friends stream straight in, in party hats, with a cake, balloons and party horns. [pic: s06-sticker.png]

1. Now his door is open to everyone he invites.

## 8. Narrator: home, the party (script shot 7)

On screen: Bob's room, now full: the friends with their cake and props, phones out, all playing, laughing. Bob takes a slice of cake. [pic: s07-2.png]

1. They walk right in. Nothing to install. No accounts.

## 9. Narrator: the last words (script shot 8)

On screen: the end card: "If you can describe a game, you can make it. TONIGHT." Under it: EndlessMind.com [pic: end.png]

1. Got a game? Open the door. Endless Mind dot com.
