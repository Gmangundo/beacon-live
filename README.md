# Beacon: setup from start to finish

## A. Supabase (once)
1. Supabase dashboard > **SQL Editor** > New query. Paste and Run each file in the `sql/` folder, in order, one at a time:
   1. `sql/01_beacon_setup.sql` (Family Feud, security lockdown, emoji, double/triple points, phone answers). **Run this again whenever you update the site**: it adds the new phone-answers pieces and is safe to re-run.
   2. `sql/02_beacon_progress.sql` (XP, levels, streaks, badges, groups, leaderboards, name filter)

   Each should say "Success". Both are safe to re-run. The quiz tables and the `is_host` and `get_leaderboard` functions must already exist in your project, because the files above build on them.
   The old step-by-step files are kept in `sql/archive/` for reference only. Do not run them.
2. **Authentication > Sign In / Providers**: make sure **Allow anonymous sign-ins** is ON (players need it).
3. **Authentication > URL Configuration**: set **Site URL** to your GitHub Pages address (step B4), for example `https://YOURNAME.github.io/beacon/`, and add the same address under **Redirect URLs**.
4. `config.js` already holds your project URL and public key. Do not put any "service_role" or secret key in this repo.

## B. GitHub
1. Create a repository (for example `beacon`). Set it to Public (free Pages needs this on free accounts).
2. Unzip `beacon-github-files.zip`. On the repo page click **Add file > Upload files**, drag in ALL the files and the `sql` folder (not the zip itself), then **Commit changes**.
3. Go to **Settings > Pages**. Under Build and deployment choose **Deploy from a branch**, branch **main**, folder **/(root)**, then Save.
4. Wait about 1 minute. Your site is at `https://YOURNAME.github.io/beacon/`. Finish A3 with that address.

## C. Test before a real session (10 minutes)
1. Open `present.html`, log in as host, create a session. Open the site on your phone, join with the code. Confirm the emoji shows on the leaderboard.
2. Open `feud-host.html`, create a game (question plus 3 answers like `Genesis, 38`). Join `feud.html` from two phones, one with each team code. Confirm each lands on the right colour.
3. Click Open buzzers, buzz from both phones: only one team wins. Reveal an answer for a team and check the score.
4. Click Next question and check the scores are kept. Click Join call on the host and a phone.
5. Finish a quiz game and confirm the XP pop-up appears, then open `profile.html` and check your level, streak and badge.

## Family Feud with phone answers
1. On `feud-host.html` build the questions as usual, then Start game.
2. Players open `feud.html`, enter their team code, choose an animated character and join.
3. Click **Phone answers: OFF** to switch it ON (it turns green). Then click **Start face-off**.
4. One random player from each team is picked for the face-off. Only those two can buzz. The first to buzz types an answer on their phone.
5. Right answer: that team plays the round and its players take turns typing, with no buzzing. Wrong answer: the other face-off player gets a turn. Both wrong: a new face-off starts.
6. Three wrong answers give the other team one steal guess. The bank goes to the team that wins the round.
7. If an answer is close but not exact (a typo, or part of the answer), a yellow box appears on the host screen: tap **Accept** or **Reject**.
8. **Next question** resets the round. Leave Phone answers OFF to run the game the old way with the manual buttons.

Tip: write answers short and plain (for example `Genesis`, not `The Book of Genesis`), because players match against what you typed.


## New in this version
- **Buzz spotlight:** when a team buzzes in, a spotlight beam and glow land on that team's side of the host screen.
- **Face-off intro:** in phone-answers mode, the two face-off players' characters slide in with a big VS while the buzzers are open.
- **Turn timer:** the host screen counts each turn down (default 20 seconds). Click the **Timer** button on the host screen to switch between OFF, 15, 20 and 30 seconds. When time runs out the turn counts as a miss. The host screen must stay open, because it is the timekeeper.
- **Answer aliases:** on the host setup screen, put other wordings after a `|`, for example `Psalms | Psalm | Book of Psalms, 24`. Players can type any of them. The board shows the first wording.
- **Unlockable characters:** players start with 8 characters. More unlock as they level up (Level 2 to Level 10) from the XP they earn in quiz games.
- **Level-up and badge moment:** a celebration screen appears after a quiz game when a player levels up or earns a badge. It shows any characters just unlocked.
- **Winner screen:** a rotating light sweep and spotlight beams behind the podium.
- **Glass cards:** a soft light follows the pointer across the cards (laptops and desktops only).
- Run `sql/01_beacon_setup.sql` again in Supabase after uploading, because the timer and answer aliases need it.

## Accounts: Google and email (one-time setup in Supabase)
Players start as guests, so joining stays fast. On the **Me** page (or the "Save my progress" button in the floating sound menu) they can create an account with Google or an email and password. Their level, badges and game history are kept, and they can sign in on any phone.

1. **Supabase > Authentication > Sign In / Providers**
   - Keep **Allow anonymous sign-ins** ON (guests need it).
   - Turn **Allow manual linking** ON (this lets a guest become a full account without losing XP).
   - Make sure **Email** is enabled. **Confirm email**: switch it OFF for instant sign-up with no email needed, or leave it ON if you set up your own email sender (Supabase's built-in email sender only allows a few emails an hour, so it is not enough for a class).
2. **Supabase > Authentication > URL Configuration**
   - Site URL: your Vercel address, for example `https://beacon-live-five.vercel.app`
   - Redirect URLs: add `https://beacon-live-five.vercel.app/**`
3. **Google sign-in** (optional, free)
   - In Google Cloud Console create an **OAuth client ID** of type Web application.
   - Under Authorized redirect URIs paste the **Callback URL** shown on Supabase's Google provider page (it looks like `https://YOURPROJECT.supabase.co/auth/v1/callback`).
   - Copy the Client ID and Client secret into Supabase's Google provider and switch it ON.
   - Until this is done, the Google button shows a friendly "not switched on yet" message and email still works.
4. Run `sql/01_beacon_setup.sql` and then `sql/02_beacon_progress.sql` again (both are safe to re-run).

Note: if someone signs in to an existing account on a phone that already has guest XP, the guest XP stays with the guest and is not merged. Creating the account first (on the same phone) keeps everything.

## Results and winners
- **Feud:** click **End game** on the host screen. Every phone shows the winning team, and each player's XP and level update (win 100 XP, tie 60, otherwise 30). Players must have the game open when it ends.
- **Quiz:** XP is saved when the quiz ends. If saving fails, the player now sees a red message with a reason instead of nothing.
- **Recent games** appear on each signed-in player's Me page.

## Other new things
- A small round button in the bottom-right corner replaces the sound bar and the reactions bar. Tap it to open the sound switch (and the reactions on the host screen).
- Quiz: streak flames, a shake on a wrong answer and a glow on a right one. Leaderboards now "race": rows slide to their new place and scores count up.
- Me page: progress ring, trophy shelf (tap a badge to flip it), recent games and avatar glows that unlock at levels 3, 5, 8 and 10.
- The Feud host screen shows a QR code per team, so players scan instead of typing the code.
- The Feud player page shows "Connecting..." and a clear message with a Try again button if the game cannot be loaded.

## Names, removing players and the new look
- **Change my name:** players can rename themselves in the waiting room, in both the quiz and Feud. Once the game starts, names are locked.
- **Host controls:** open the small round button (bottom-right) and tap **Players**. You can rename or remove anyone at any time, including mid-game. In Feud the game carries on without a removed player (it skips their turn or picks a new face-off).
- **Removed players cannot rejoin** that game.
- **Rude names** are replaced automatically with "Player 123" when someone joins. This needs the full word list from `sql/02_beacon_progress.sql`.
- **New look:** a new home page, join screens with six code boxes and a large animated character preview, a lobby where every player floats in as a character (the host can remove from the cloud with the red x), and chunky 3D answer buttons.
- Run the three files in the `sql` folder in order: `01_beacon_setup.sql`, `02_beacon_progress.sql`, `03_beacon_host.sql` (each is safe to re-run).

## Host tools (new)
Run `sql/03_beacon_host.sql` in Supabase after `01` and `02` (safe to re-run).
- **Host dashboard** (`host.html`, opened by "Run a game" on the home page): quick actions, drafts to finish, recent quiz and Feud games with Recap, Resume, Duplicate and Remove, and your Feud templates.
- **Duplicate a game:** a quiz opens the same study ready to start. A Feud loads the same rounds into the setup screen.
- **Templates:** in Feud setup use **Save as template** and **Load template**. Quiz templates are your studies.
- **Autosave and draft recovery:** the Feud setup and the quiz study editor save a draft on this device as you type, show "Draft saved at ..." and offer to restore it if the page closes. Drafts are cleared once you start the game or save the study.
- **Paste import:** **Paste rounds** (Feud) and **Paste questions** (quiz studies). One block per round or question, with a blank line between blocks. Quiz: question on the first line, then the options, with `*` on the correct one (or a line `Answer: B`). Feud: question, then `Answer, points` lines. Words after `|` are other wordings players may type.
- **Editing:** Feud rounds can be moved up or down, duplicated, edited and removed. Quiz questions already had move, duplicate and delete.
- **Recap page** (`recap.html`): quiz standings and podium, or the Feud winner, teams and every round with the answers found. Print or save as PDF, or copy a text summary.
- **Live status bar** on both host screens: connection (connected, slow, lost), the current phase and player count.
- **Confirmations:** ending a game, removing a player, deleting a study, template or round and starting a new game now use a clear warning window. Deleting a study asks you to type DELETE.
- **Names:** players get 3 name changes per game (host renames do not count).

## Testing checklist
1. **Join:** open the home page on a phone, enter the code, pick a character. You land in the waiting room as a floating character.
2. **Rename:** tap Change my name, save a new name. Try a rude word, a taken name, one letter and a long name. After 3 changes you see the limit message. Start the game and check names are locked.
3. **Remove (quiz and Feud):** on the host screen open the round button, tap Players and remove someone. That phone shows "You were removed" and cannot rejoin with the same code.
4. **Feud turns:** with phone answers on, remove the player whose turn it is (the game moves to their teammate), and remove a face-off player (a new face-off starts).
5. **Name filter:** join with a rude word as the name. It is replaced with "Player" and a number.
6. **Host tools:** build a Feud with Paste rounds, close the tab, reopen and restore the draft. Start the game, end it, then find it under Recent games and open its Recap. Duplicate it and check the rounds load.
7. **Redeploy:** upload the new files, then hard refresh (Ctrl+Shift+R) or reopen the tab on a phone.
8. **Mobile:** check the join screens, the floating sound button and the answer buttons on a small phone, and with the phone in dark and light settings.

## Spline 3D background
Open `spline.js` and paste your Spline link after `all:`. Share links (`my.spline.design/...`) and exported `.splinecode` files both work.

## D. Later: move to Vercel
Vercel > Add New > Project > import the same GitHub repo > Deploy (no settings needed). Then add the new Vercel address to Supabase **URL Configuration** (A3).

## Known limits
- Calls use Jitsi's free public server. If it cuts calls short or limits you, tell me and we switch to a free-account version.
- Everyone with a team code can join that team. Share codes only with the right people.
