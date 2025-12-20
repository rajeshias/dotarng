import { useState, useEffect } from 'react';
import { getAllHeroes, loadHeroItems } from './utils/dataLoader';
import { generateLateGameBuild, generateMidGameBuild, generateEarlyGameBuild } from './utils/buildGenerator';
import './App.css';

function App() {
  const [heroes, setHeroes] = useState([]);
  const [currentHero, setCurrentHero] = useState(null);
  const [currentBuild, setCurrentBuild] = useState(null);
  const [midGameBuild, setMidGameBuild] = useState(null);
  const [earlyGameBuild, setEarlyGameBuild] = useState(null);
  const [loading, setLoading] = useState(false);

  // Load all heroes on mount
  useEffect(() => {
    async function loadHeroes() {
      const allHeroes = await getAllHeroes();
      setHeroes(allHeroes);
    }
    loadHeroes();
  }, []);

  // Generate random hero with random build
  const generateRandomHeroAndBuild = async () => {
    if (heroes.length === 0) return;

    setLoading(true);

    try {
      // Pick random hero
      const randomHero = heroes[Math.floor(Math.random() * heroes.length)];
      setCurrentHero(randomHero);

      // Load hero items
      const heroItems = await loadHeroItems(randomHero.path);

      // Generate late game build
      const lateGameBuild = generateLateGameBuild(heroItems);
      setCurrentBuild(lateGameBuild);

      // Generate mid game build based on late game
      const midBuild = generateMidGameBuild(lateGameBuild, heroItems);
      setMidGameBuild(midBuild);

      // Generate early game build based on mid game
      const earlyBuild = generateEarlyGameBuild(midBuild, heroItems);
      setEarlyGameBuild(earlyBuild);
    } catch (error) {
      console.error('Error generating build:', error);
    } finally {
      setLoading(false);
    }
  };

  // Generate new build for current hero
  const generateNewBuildForHero = async () => {
    if (!currentHero) return;

    setLoading(true);

    try {
      // Load hero items
      const heroItems = await loadHeroItems(currentHero.path);

      // Generate new late game build
      const lateGameBuild = generateLateGameBuild(heroItems);
      setCurrentBuild(lateGameBuild);

      // Generate mid game build based on late game
      const midBuild = generateMidGameBuild(lateGameBuild, heroItems);
      setMidGameBuild(midBuild);

      // Generate early game build based on mid game
      const earlyBuild = generateEarlyGameBuild(midBuild, heroItems);
      setEarlyGameBuild(earlyBuild);
    } catch (error) {
      console.error('Error generating build:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <div className="header-left">
            <img src="/logo.png" alt="DotaRNG Logo" className="app-logo" />
          </div>
          <div className="header-center">
            <h1>DotaRNG</h1>
            <p>Random builds that won't get you reported</p>
          </div>
          <div className="header-right">
            <span className="patch-version">Patch 7.40</span>
            <a
              href="https://github.com/rajeshias/DotaRNG"
              target="_blank"
              rel="noopener noreferrer"
              className="github-link"
            >
              <svg height="24" width="24" viewBox="0 0 16 16" fill="currentColor">
                <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"></path>
              </svg>
            </a>
          </div>
        </div>
      </header>

      <main className="app-main">
        <div className="primary-button-container">
          <button
            className="btn btn-primary"
            onClick={generateRandomHeroAndBuild}
            disabled={loading || heroes.length === 0}
          >
             Random Hero + Build
          </button>
        </div>

        {currentHero && (
          <div className="hero-section">
            <img
              src={`https://www.dotabuff.com/assets/heroes/${currentHero.id}.jpg`}
              alt={currentHero.name}
              className="hero-image"
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/300x169?text=Hero+Image';
              }}
            />
            <h2 className="hero-name">{currentHero.name}</h2>
          </div>
        )}

        {earlyGameBuild && earlyGameBuild.length > 0 && (
          <div className="builds-container">
            <div className="build-section">
              <h3 className="build-title">
                Early Game <span className="gold-cost">{earlyGameBuild.reduce((sum, item) => sum + item.cost, 0)}g</span>
              </h3>
              <div className="items-grid">
                {earlyGameBuild.map((item, index) => (
                  <img
                    key={index}
                    src={`https://www.dotabuff.com/assets/items/${item.id}.jpg`}
                    alt={item.name}
                    className="item-image"
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/88x64?text=Item';
                    }}
                  />
                ))}
              </div>
            </div>

            <img src="/assets/arrow.png" alt="arrow" className="arrow-icon" />

            <div className="build-section">
              <h3 className="build-title">
                Mid Game <span className="gold-cost">{midGameBuild.reduce((sum, item) => sum + item.cost, 0)}g</span>
              </h3>
              <div className="items-grid">
                {midGameBuild.map((item, index) => (
                  <img
                    key={index}
                    src={`https://www.dotabuff.com/assets/items/${item.id}.jpg`}
                    alt={item.name}
                    className="item-image"
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/88x64?text=Item';
                    }}
                  />
                ))}
              </div>
            </div>

            <img src="/assets/arrow.png" alt="arrow" className="arrow-icon" />

            <div className="build-section">
              <h3 className="build-title">
                Late Game <span className="gold-cost">{currentBuild.reduce((sum, item) => sum + item.cost, 0)}g</span>
              </h3>
              <div className="items-grid">
                {currentBuild.map((item, index) => (
                  <img
                    key={index}
                    src={`https://www.dotabuff.com/assets/items/${item.id}.jpg`}
                    alt={item.name}
                    className="item-image"
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/88x64?text=Item';
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {currentBuild && currentBuild.length === 0 && (
          <div className="no-items">
            No late game items available for this hero. Try another hero!
          </div>
        )}

        <div className="secondary-button-container">
          {currentBuild && currentBuild.length > 0 && (
            <div className="win-rate-container">
              <p className="predicted-win-rate">
                Predicted Win Rate: <span className="win-rate-value">
                  {(currentBuild.reduce((sum, item) => sum + (item.winRate || 0), 0) / currentBuild.length).toFixed(1)}%
                </span>
              </p>
            </div>
          )}
          {currentHero && (
            <button
              className="btn btn-secondary"
              onClick={generateNewBuildForHero}
              disabled={loading}
            >
             Try a Different Build
            </button>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
