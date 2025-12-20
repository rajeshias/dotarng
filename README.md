<div align="center">
  <img src="public/logo.png" alt="DotaRNG Logo" width="200"/>

  # DotaRNG

  > Random builds that won't get you reported

  A fun web application that generates random Dota 2 hero picks with viable item builds for early, mid, and late game phases.

  [![Live Demo](https://img.shields.io/badge/demo-live-success?style=for-the-badge)](https://dotarng-56b23.web.app/)
  [![Patch](https://img.shields.io/badge/patch-7.40-green?style=for-the-badge)](https://dotarng-56b23.web.app/)
</div>

---

## Features

- **Random Hero Generation**: Randomly selects from all Dota 2 heroes
- **Progressive Item Builds**: Generates complete builds for three game phases:
  - Early Game (0-10 minutes, ~600 gold budget)
  - Mid Game (10-25 minutes)
  - Late Game (25+ minutes, full 6-slot build)
- **Win Rate Prediction**: Displays predicted win rate based on item synergies
- **Smart Item Selection**:
  - Ensures exactly one pair of boots per build
  - Prevents duplicate blink items
  - Progressively builds items (early items upgrade to mid game, mid game to late game)
  - Fills remaining slots intelligently based on budget constraints
- **Try Different Builds**: Generate alternative builds for the same hero
- **Hero Images**: Displays hero portraits from Dotabuff
- **Item Icons**: Shows all items with visual icons

## Tech Stack

- **Frontend**: React 18.3
- **Build Tool**: Vite 6.0
- **Hosting**: Firebase Hosting
- **Styling**: CSS3
- **Data**: Static JSON files with hero-specific item pools

## Project Structure

```
DotaRNG/
├── src/
│   ├── App.jsx              # Main application component
│   ├── main.jsx             # Application entry point
│   ├── utils/
│   │   ├── dataLoader.js    # Hero and item data loading
│   │   └── buildGenerator.js # Build generation algorithms
│   └── data/               # Hero-specific item data (132 heroes)
├── public/                 # Static assets
├── dist/                   # Production build output
└── firebase.json          # Firebase hosting configuration
```

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/rajeshias/DotaRNG.git
cd DotaRNG
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open [http://localhost:5173](http://localhost:5173) in your browser

### Building for Production

```bash
npm run build
```

The build output will be in the `dist/` directory.

## Deployment

This project is configured for Firebase Hosting.

1. Install Firebase CLI:
```bash
npm install -g firebase-tools
```

2. Login to Firebase:
```bash
firebase login
```

3. Build the project:
```bash
npm run build
```

4. Deploy to Firebase:
```bash
firebase deploy
```

## How It Works

1. **Hero Selection**: Randomly picks from 132 Dota 2 heroes
2. **Late Game Build**: Generates a 6-item build from the hero's viable late-game items
3. **Mid Game Build**: Works backwards from late game, selecting precursor items
4. **Early Game Build**: Further breaks down mid-game items into early purchases, respecting a 600 gold budget

The algorithm ensures builds are progressive - items in early game naturally build into mid game items, which build into the final late game items.

## Data Source

Item builds are curated for each hero based on:
- Common competitive builds
- Item synergies with hero abilities
- Win rate statistics
- Meta-game considerations


## License

MIT License - feel free to use this project for learning or fun!

## Contributing

This is a personal project, but suggestions and improvements are welcome! Feel free to open an issue or submit a pull request.

## Disclaimer

This is a fan-made project and is not affiliated with Valve Corporation or Dota 2. All hero and item data belongs to their respective owners.

---

Made with React and questionable item choices
