# Project Name

Happy Trails

## Overview

Happy Trails is an offline-first journaling and social media app designed with the needs of long-distance through-hikers in mind. Modern apps that can capture the experience of a through-hike are too reliant on a steady internet connection and a reliable power source to be useful. With Happy Trails, we're building the definitive through-hiking companion. Hikers can use Happy Trails to keep track of their friends wherever they are on the trail, to tell their story to friends and family back home, and to remind themselves of a life-changing experience.

## Project Status

We're still in a pre-alpha stage right now, building towards a release in the early spring. Most of our work has gone into tech-demos, design work, and planning.

## Features

On their way!

## Technical Overview

### Technology Stack

We're writing the app itself in Expo/React Native, chosen to allow our small team to build one app that runs everywhere. Our server is hosted in the Azure cloud

### Architecture

The four main components of Happy Trails are the cloud database, the local database, image storage, and the app itself. The app treats its local database as its source of truth. Every time a user writes a new post, it goes there first. Images, for the local database, are links to where they're stored on the user's camera role.

When the user chooses to sync with the cloud, a few key things happen. First, local images are uploaded to the user's cloud storage. The local database then is updated to know where other users can find the images. Then, all of the users unsynced posts are sent to our cloud storage server. Finally, our cloud storage server sends back posts from the users friends and tramily.

It's important to note that at no point is information from the cloud storage being directly displayed to the user. It should be seen as a backup and as an adjudicator of what information can be passed to the user's local storage. Information displayed on the app is always information that is being read from local storage.

### Engineering Challenges

- We do not know what kind of connection our users will have when they decide to hit sync. We need to be careful about how much data we're sending, how we know that a sync succeeded, and what our policies look like for discovering an incorrectly synced post.
- Some Expo libraries are designed for only one operating system. We need to ensure that anything we build works on both Android and iOS
- Apple is not as flexible as google for what they allow a user or app to do with an image. We're actively looking for how to most easily handle image-hosting for iOS users.

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (LTS) and npm
- Git
- A phone (Android or iOS) or an emulator/simulator to run the app on
- An [Expo account](https://expo.dev/signup), needed to make development builds with EAS
- Recommended: VS Code. The repo suggests the extensions we use (including Prettier) when you open it.

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/HappyTrailsGang/HappyTrails.git
   cd HappyTrails
   ```

2. Install dependencies **at the repository root**. This also installs the Prettier pre-commit hook (see [teamKnowledge/setting-up-prettier.md](teamKnowledge/setting-up-prettier.md)).

   ```bash
   npm install
   ```

3. Each tech demo in `TechDemos/` is its own Expo project with its own dependencies. To run one, `cd` into its folder and run `npm install` there too.

When adding a package, use `npx expo install <package>` rather than `npm install <package>`. It picks the version that matches our Expo SDK.

### Configuration

The main app doesn't need any configuration yet. App settings (name, icons, splash screen, bundle IDs) live in [app.json](app.json), and build profiles live in [eas.json](eas.json).

Tech demos that talk to outside services read their settings from a `.env` file. For example, the Google Drive sync demo needs `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`. To use your own values, put them in a `.env.local` file next to the `.env`. Git ignores `.env.local`. Anything prefixed `EXPO_PUBLIC_` is built into the app bundle, so never put secrets there.

We don't commit the `ios/` and `android/` folders. Expo generates them from `app.json` (Continuous Native Generation), so never edit them by hand.

### Running the Application

The app includes `expo-dev-client`, so it runs in a **development build** rather than in the Expo Go app. You only need to make a new build when native dependencies change. Day-to-day JavaScript changes reload instantly.

1. Make and install a development build, either in the cloud or locally:

   ```bash
   npx eas-cli@latest build --profile development --platform android   # or ios
   # or locally (requires Android Studio / Xcode):
   npx expo run:android   # or run:ios
   ```

2. Start the dev server and open the app from the development build on your phone:

   ```bash
   npx expo start
   ```

Some simpler tech demos (such as `TechDemos/ExpoTestRun`) still run in Expo Go. Their READMEs say how to run them.

## Repository Structure

```
HappyTrails/
├── src/app/             # The main app. Every file is a screen (Expo Router); _layout.tsx files define navigation
├── assets/              # App icons, splash screen, and images
├── TechDemos/           # Standalone prototypes, each its own Expo project
│   ├── Databases/       # Local storage with expo-sqlite
│   ├── ExpoTestRun/     # Our first "run it on your phone" demo, plus image display
│   ├── NativeTabs/      # Tab navigation with Expo Router's NativeTabs
│   └── SyncProblemTest/ # Google sign-in and photo upload to Google Drive behind a cloud-provider interface
├── teamKnowledge/       # Notes and how-tos the team has written up
├── app.json             # Expo app config
└── eas.json             # EAS build and submit profiles
```

Non-screen code (components, hooks, utilities) belongs outside `src/app/`, for example in `src/components/`.

## Development and Testing

Before opening a pull request, run:

```bash
npx expo lint        # lint
npx tsc --noEmit     # typecheck
npx expo-doctor      # check dependency and config issues
```

**Formatting** is handled by Prettier. VS Code formats on save, and a Husky pre-commit hook formats staged files on every commit. Use `npm run format` to format everything, or `npm run format:check` to check without changing anything.

**Tests** use Jest with the `jest-expo` preset and React Native Testing Library. `TechDemos/SyncProblemTest` shows how we set them up (run `npm test` there), and [teamKnowledge/Setting_Up_Jest.md](teamKnowledge/Setting_Up_Jest.md) has a step-by-step guide.

**Builds** use EAS. The profiles in `eas.json` are:

- `development`: a development build for internal testing
- `preview`: an internal build that runs without a dev server
- `production`: a store build. The build number goes up automatically.

## Documentation

- [teamKnowledge/](teamKnowledge/): team-written guides
  - [Expo_SDK_Upgrades.md](teamKnowledge/Expo_SDK_Upgrades.md): what to do when a new Expo SDK breaks older projects
  - [Setting_Up_Jest.md](teamKnowledge/Setting_Up_Jest.md): adding tests to a project
  - [setting-up-prettier.md](teamKnowledge/setting-up-prettier.md): how our auto-formatting works
- Each tech demo has its own README describing what it shows and how to run it.
- [Expo documentation](https://docs.expo.dev/): Expo changes a lot between SDK versions, so check the docs for our version (see `expo` in `package.json`) rather than relying on older tutorials.
- [Expo Router documentation](https://docs.expo.dev/router/introduction/)

## Roadmap

We sort our features into three main 'releases'. Features in later releases are still subject to change.

### Alpha

- User onboarding: accounts can be registered and linked with a user's Google Drive or Apple iCloud to host and share photos they've taken
- Individual Profiles and Settings: A user can customize their profile and control when their posts are visible and to whom.
- Treks: A user can upload a 'trek' (an instance of one user on one trail) to our database
- Posts: A user can write and upload posts, which are associated with a trek that they're on. These posts can then be viewed as points on a map of their hike to give them a view of where they've been and what they saw there. A post can contain multiple images and multiple chunks of text
- Sync: When a user has stable internet access, they can push a button to sync the database on their phone with our larger cloud database. This can also be done automatically if the user turns on a setting.

### Beta:

- Friends: Users can declare themselves as friends and add their friends to tramilies. Adding a user can be done by sending them a link, scanning a QR code, or using their unique ID.
- Tramilies: A tramily is a collection of users who are friendly with each-other. A user can choose to view their tramily's posts all together.
- Trail Mode vs Follow Mode: We can differentiate between a version of the app optimized for hiking use and a version optimized for home-use and available internet. A hiker's family checking in on their posts can be shown the non-hiker version of the app.
- Administrative features: As this version is nearing a public release, we need ways to keep tabs on what's being posted, for users to report problematic posts, and to moderate if problems arise.
- Custom animations for the app: TBD

### Gamma:

- Image Quality Control: A user's phone can request high or low resolution images depending on the quality of their internet connection.
- Social Functions: Users can write comments on their friends' posts, leave likes, get notifications, and perhaps even PM other users in some limited way.
- Tagging: Users can tag their posts and view versions of their treks filtered to those tags.

## Contributing

1. Create a branch off `main` for your work.
2. Keep app screens in `src/app/` and other code outside it. Prototype risky ideas as a new project in `TechDemos/` first.
3. Use `npx expo install` to add packages, and prefer official Expo modules over third-party libraries.
4. Make sure both Android and iOS are supported. Some libraries only work on one platform.
5. Run lint and typecheck (see [Development and Testing](#development-and-testing)), then open a pull request into `main`.

If you figure out something tricky, write it up in `teamKnowledge/` so the next person doesn't have to.

## Credits

Happy Trails is built by the HappyTrailsGang (List yourself and your responsibilities):

- Jen: Cofounder, people-manager, visionary, full-stack engineer
- Ari: Cofounder, full-stack engineer, tech buck-stopper,
- Indy: Project manager, coordinator, and general ensurer that the project moves forwarer
- Rachel:
- OC: UX/UI designer
- James:
- Will:

Built with [Expo](https://expo.dev) and [React Native](https://reactnative.dev).
