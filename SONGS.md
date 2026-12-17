# Song top-up (runs only when the owner's computer is on)

ElevenMusic (free plan) is only reachable through the owner's Chrome (Claude in Chrome extension) and its downloads land
in `C:\Users\Olimpiu\Downloads\KARA` on his laptop (Chrome "Browser 2", deviceId b8d6bf13-3b41-42b2-a7b7-f22606735872) (remote-devices tools: device_list_dir / device_stage_files). This task fills `queue/`
so the cloud-only daily run always has songs. Free plan limits: **5 downloads per day**, and a limited number of
generations (the Create button shows "N left"). Never subscribe, never enter payment or passwords.

## Goal and when to stop
- Goal: use the full free allowance every weekday — download 5 new songs per day (the task runs Mon–Fri at 11:13 and
  again at 16:13 to finish what the first run could not).
- Count today's downloads as the meta.json files (in queue/ and published/) whose `added` equals today's date
  (Europe/Bucharest). Stop when that count reaches 5, or the Download item in a song's "More options" menu shows 0 left (the site's
  own counter is authoritative: other downloads may have used the allowance), or the Create button shows 0 left,
  or `queue/` holds 30 songs.
- If Chrome or the computer can't be reached, stop quietly and report it (no retries in a loop).

## Steps for each new song
1. Pick the next unused theme from the list below (a theme is used when a `queue/*` or `published/*` meta.json has
   the same `topic`). Alternate moods: about 2 of 3 songs `lullaby` (~80-90 bpm), the rest gentle-bouncy (~100-110 bpm).
2. Write lyrics in exactly this structure (short rhyming couplets, simple words for ages 2-6, the fact must be true):
   ```
   [Intro - instrumental]
   [Verse 1 - female lead]   Kara asks the animal a question (1 couplet)
   [Verse 2 - <animal> voice] the animal's funny or wrong guess (1 couplet)
   [Verse 3 - female lead]   Kara explains the real answer (1 couplet)
   [Verse 4 - <animal> voice] the animal is happy / says goodnight (1 couplet)
   [Chorus - everyone]       2 couplets, repeated twice
   [Chorus - everyone]
   [Outro - female lead, soft]  "<animal sound>, <animal sound>, goodnight!"
   ```
3. Description for ElevenMusic: "<Soft soothing children's lullaby | Gentle cheerful children's song> for toddlers,
   about <bpm> bpm, <2-4 soft instruments>, duet: a sweet warm female lead vocal and a cute <animal> voice answering,
   ending with everyone singing together, clear English diction, slow gentle fade at the end".
4. In Chrome open https://elevenmusic.io/studio. Fields (find them with `find`): "Describe the song" textbox,
   "My lyrics" tab, "Your lyrics" textbox, "Create" button. Set both textboxes with form_input, then click into each,
   type one space and press BackSpace (so the page registers the change), zoom to verify, then click Create.
   Several songs can be queued one after another.
5. When a song is ready (title appears with takes A and B), open "More options" of take A -> Download.
   The file appears in `C:\Users\Olimpiu\Downloads\KARA` named after the auto title. Stage it with device_stage_files.
6. Check it in the cloud: transcribe with faster-whisper large-v3-turbo (see pipeline/songs5/pipe.sh for the code).
   If a verse is missing or badly garbled, download take B instead (counts as one more download).
7. Store it: `queue/NN-<key>/song.flac` (ffmpeg -c:a flac) + `meta.json` with keys
   key, added (today's date, YYYY-MM-DD), animal, topic, tag (e.g. "LITTLE HEDGEHOG"), title, long_title, short_title (with #shorts), mood,
   playlists (["All Songs"] + "Bedtime" if lullaby + "Learn the Sky" if the topic is about the sky), fact,
   scene_idea (one or two sentences: the friendly visual that shows the answer), lyrics {kara1, animal1, kara2,
   animal2, all, all2, outro} and, if the sung structure differs from the written one, a `note`.
   NN continues the numbering of queue/ and published/. Commit and push main.
8. Report in Romanian: which songs were added and how many are now in queue/.

## Theme list (animal — topic — the question)
1. hedgehog — seasons — why do leaves change colour in autumn?
2. bee — honey — how do bees make honey?
3. cloud lamb (a little sheep) — rain — where does rain come from?
4. snail — seeds — how does a tiny seed become a flower?
5. koala — sleep — why do we need to sleep?
6. polar bear cub — snow — what is a snowflake made of?
7. dolphin — the sea — why is the sea salty?
8. squirrel — winter food — why do squirrels hide nuts?
9. butterfly — caterpillars — how does a caterpillar become a butterfly?
10. turtle — slow and steady — why are turtles slow (and that's okay)?
11. little cat — dreams — what are dreams?
12. elephant — the trunk — what can an elephant do with its trunk?
13. robin — birds' nests — why do birds build nests?
14. little mole — under the ground — what lives under the ground?
15. ladybug — spots — why do ladybugs have spots?
16. giraffe — tall trees — why is the giraffe's neck so long?
17. little whale — singing whales — how do whales talk to each other?
18. rooster — morning — why does the rooster sing in the morning?
19. bat — echoes — how do bats see in the dark?
20. sheep — wool — where does a warm sweater come from?
21. little bird — the wind — what is the wind?
22. raccoon — washing hands — why do we wash our hands before eating?
23. seahorse — the ocean floor — who lives at the bottom of the sea?
24. little lion — family — why do lions live in a family (pride)?
25. ant — teamwork — how do tiny ants carry big things?
26. reindeer — northern lights and the cold — how do animals stay warm in winter?
27. little fish — rainbows in water — why do rainbows appear after rain?
28. panda — bamboo — why does the panda eat bamboo all day?
29. flamingo — pink colour — why are flamingos pink?
30. sloth — slow days — why is it nice to rest?
