# Frontend guide (start here)

The app is built with **React Native + Expo**. You write one codebase in TypeScript and it runs on iPhone, Android, and the web.

## 1. Run it

You need [Node.js](https://nodejs.org) (LTS version) installed.

```bash
cd frontend/grifthub
npm install        # first time only, downloads the libraries
npx expo start     # starts the dev server
```

Then either:
- press **w** to open it in your web browser (easiest), or
- install **Expo Go** on your phone and scan the QR code (phone and laptop must be on the same Wi-Fi).

Leave `expo start` running. Save any file and the app reloads by itself.

To add a library, use `npx expo install <name>`, not `npm install`. It picks a version that works with our Expo SDK.

## 2. Where things are

```
src/
  app/                      every file here is a screen (Expo Router)
    _layout.tsx             wraps all screens; also sets up "who's logged in"
    index.tsx               /              Welcome (skipped if you're already logged in)
    how-it-works.tsx        /how-it-works  Intro to the scoring rules
    sign-up.tsx             /sign-up       Create account (form + validation)
    login.tsx               /login
    history.tsx             /history       Workout history (saved on this device)
    (tabs)/                 the main app, with a bottom tab bar (logged-in users only)
      _layout.tsx           defines the tabs; sends logged-out users to Welcome
      home.tsx              /home          Dashboard: rank, points, Log a workout, top 3
      leaderboard.tsx       /leaderboard   Weekly leaderboard
      log-workout.tsx       /log-workout   Log a workout form
      profile.tsx           /profile       Your stats, shortcuts, Log out
  components/               reusable pieces: Button, TextField, Avatar, StatCard, ...
  constants/theme.ts        colors, spacing, font sizes; change them here
  lib/api.ts                ALL calls to the Django backend go here
  lib/auth.tsx              who's logged in: useAuth() gives you user, status, refresh, signOut
  lib/useWeeklyBoard.ts     loads this week's leaderboard each time a screen opens
  lib/week.ts               date helpers (week label, reset countdown, greeting)
  lib/workoutHistory.ts     saves each workout you log on this device, for the history screen
```

The flow is: Welcome → How it works → Sign up → Dashboard. "I already have an account" → Login → Dashboard. Reopening the app while logged in goes straight to the Dashboard.

## 3. The five ideas you need

1. **Components are functions that return UI.** `export default function Welcome() { return <View>...</View> }`.
2. **Use `View` (a box) and `Text`, not `div` or `p`.** Every piece of text must be inside a `<Text>`.
3. **Styles are JS objects** in `StyleSheet.create({...})`. Layout uses **flexbox**, and items stack vertically by default. `flexDirection: "row"` puts them side by side.
4. **State (`useState`) holds anything that changes.** It might be what's typed in a field, whether something is loading, or the data you fetched. Calling the setter (`setEmail("x")`) re-draws the screen.
5. **Navigation:** `router.push("/login")` goes forward, `router.back()` goes back, and `router.replace("/leaderboard")` goes forward with no way back (use it after sign-up).

Try this first: open `src/constants/theme.ts`, change `accent` to `"#4AA3FF"`, and save. Every button changes color.

## 4. Good tutorials (in this order)

- React basics, 1–2 hours: https://react.dev/learn (do "Describing the UI" and "Adding Interactivity")
- Expo's own tutorial, builds a small app: https://docs.expo.dev/tutorial/introduction/
- Expo Router (how files become screens): https://docs.expo.dev/router/introduction/
- Flexbox in React Native: https://reactnative.dev/docs/flexbox

## 5. Connecting to the backend

Run Django on port 8000 of the same computer that runs `npx expo start` (see `backend/djangoserver/README.md`):

```bash
python manage.py runserver 0.0.0.0:8000
```

`src/lib/api.ts` finds the backend automatically. In a browser it uses the address the page came from. In Expo Go it uses your laptop's IP, which Expo provides. You shouldn't need to edit `API_BASE`. If you ever do, set `API_OVERRIDE` in `api.ts`, and don't commit it.

Login uses Django's session cookie, so every request sends `credentials: "include"`, and every POST first gets a CSRF token. `request()` in `api.ts` does both for you.

**What the backend doesn't have yet:**
- **"Who am I?"** The app works out who's logged in from the leaderboard endpoint (`currentUserId`, plus your own row). That's why the app shows usernames, not display names.
- **A list of your past workouts.** `/leaderboard/logs/` only accepts new workouts, so the app saves its own copy of each workout you log (`src/lib/workoutHistory.ts`). History only shows workouts from that device, and "Under review" doesn't clear after an admin approves.
- **Editing your display name or email.**

If the backend adds these, only `api.ts` needs to change for the first two.

## 6. Before you push

```bash
npx tsc --noEmit    # type check; should print nothing
git checkout -b frontend/your-feature
git add . && git commit -m "Describe what you did"
git push -u origin frontend/your-feature   # then open a Pull Request on GitHub
```
