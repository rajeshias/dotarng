import { useState, useEffect, useRef } from 'react';
import { getAllHeroes, loadHeroItems } from './utils/dataLoader';
import { generateLateGameBuild, generateMidGameBuild, generateEarlyGameBuild } from './utils/buildGenerator';
import './App.css';

function App() {
  const [heroes, setHeroes] = useState([]);
  const [filteredHeroes, setFilteredHeroes] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  
  const [currentHero, setCurrentHero] = useState(null);
  const [currentBuild, setCurrentBuild] = useState(null);
  const [midGameBuild, setMidGameBuild] = useState(null);
  const [earlyGameBuild, setEarlyGameBuild] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const searchRef = useRef(null);
  const heroShowcaseRef = useRef(null);

  // Load all heroes on mount
  useEffect(() => {
    async function loadHeroes() {
      const allHeroes = await getAllHeroes();
      setHeroes(allHeroes);
      setFilteredHeroes(allHeroes);
    }
    loadHeroes();
  }, []);

  // Filter heroes when search changes
  useEffect(() => {
    if (searchTerm === '') {
      setFilteredHeroes(heroes);
    } else {
      setFilteredHeroes(
        heroes.filter(h => h.name.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }
  }, [searchTerm, heroes]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [searchRef]);

  // Handle scroll for hero showcase shrinking effect
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 100) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // CORE LOGIC: Reusable function to generate builds for a specific hero object
  const generateBuildData = async (hero) => {
    if (!hero) return;
    setLoading(true);
    setSearchTerm(''); // Clear search
    setIsDropdownOpen(false); // Close dropdown

    try {
      setCurrentHero(hero); // Set hero immediately for UI feedback

      // Load hero items
      const heroItems = await loadHeroItems(hero.path);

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

  // Wrapper for random button
  const generateRandomHeroAndBuild = () => {
    if (heroes.length === 0) return;
    const randomHero = heroes[Math.floor(Math.random() * heroes.length)];
    generateBuildData(randomHero);
  };

  // Wrapper for manual select
  const handleHeroSelect = (hero) => {
    generateBuildData(hero);
  };

  // Wrapper for "Try Different Build" (Current Hero)
  const generateNewBuildForHero = () => {
    if (currentHero) generateBuildData(currentHero);
  };

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <div className="header-left">
            <img src="/logo.png" alt="DotaRNG" className="app-logo" />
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
        
        {/* NEW: Hero Selection Control Panel */}
        <div className="control-panel">
          <div className="search-wrapper" ref={searchRef}>
            <div className="search-input-container">
              <span className="search-icon">🔍</span>
              <input 
                type="text"
                placeholder="Find a hero..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setIsDropdownOpen(true);
                }}
                onFocus={() => setIsDropdownOpen(true)}
                className="hero-search-input"
              />
            </div>
            
            {isDropdownOpen && (
              <ul className="hero-dropdown">
                {filteredHeroes.length > 0 ? (
                  filteredHeroes.map((hero) => (
                    <li key={hero.id} onClick={() => handleHeroSelect(hero)}>
                      <img 
                        src={`https://www.dotabuff.com/assets/heroes/${hero.id}.jpg`} 
                        alt="" 
                        className="dropdown-hero-icon"
                      />
                      <span>{hero.name}</span>
                    </li>
                  ))
                ) : (
                  <li className="no-results">No heroes found</li>
                )}
              </ul>
            )}
          </div>

          <div className="or-divider">
            <span>OR</span>
          </div>

          <button
            className="btn btn-primary btn-random"
            onClick={generateRandomHeroAndBuild}
            disabled={loading || heroes.length === 0}
          >
             <span className="dice-icon">🎲</span> I'm Feeling Lucky
          </button>
        </div>

        {/* REWORKED: Hero Showcase Section */}
        {currentHero && (
          <div
            ref={heroShowcaseRef}
            className={`hero-showcase ${isScrolled ? 'scrolled' : ''} ${isDropdownOpen ? 'dropdown-open' : ''}`}
          >
            <div className="hero-card-background"
                 style={{backgroundImage: `url(https://www.dotabuff.com/assets/heroes/${currentHero.id}.jpg)`}}>
            </div>
            <div className="hero-card-content">
              <div className="hero-avatar-frame">
                <img
                  src={`https://www.dotabuff.com/assets/heroes/${currentHero.id}.jpg`}
                  alt={currentHero.name}
                  className="hero-avatar"
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/300x169?text=Hero';
                  }}
                />
              </div>
              <div className="hero-info">
                <h2 className="hero-name">{currentHero.name}</h2>
                <span className="hero-role-tag">Build Generated</span>
              </div>
            </div>
          </div>
        )}

        {/* Build Sections (Existing Logic, preserved) */}
        {earlyGameBuild && earlyGameBuild.length > 0 && (
          <div className="builds-container fade-in">
            {/* Early Game */}
            <div className="build-section">
              <h3 className="build-title">
                Early Game <span className="gold-cost">{earlyGameBuild.reduce((sum, item) => sum + item.cost, 0)}g</span>
              </h3>
              <div className="items-grid">
                {earlyGameBuild.map((item, index) => (
                  <div key={index} className="item-slot" title={item.name}>
                    <img
                      src={`https://www.dotabuff.com/assets/items/${item.id}.jpg`}
                      alt={item.name}
                      className="item-image"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="progression-arrow">➜</div>

            {/* Mid Game */}
            <div className="build-section">
              <h3 className="build-title">
                Mid Game <span className="gold-cost">{midGameBuild.reduce((sum, item) => sum + item.cost, 0)}g</span>
              </h3>
              <div className="items-grid">
                {midGameBuild.map((item, index) => (
                  <div key={index} className="item-slot" title={item.name}>
                    <img
                      src={`https://www.dotabuff.com/assets/items/${item.id}.jpg`}
                      alt={item.name}
                      className="item-image"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="progression-arrow">➜</div>

            {/* Late Game */}
            <div className="build-section">
              <h3 className="build-title">
                Late Game <span className="gold-cost">{currentBuild.reduce((sum, item) => sum + item.cost, 0)}g</span>
              </h3>
              <div className="items-grid">
                {currentBuild.map((item, index) => (
                  <div key={index} className="item-slot" title={item.name}>
                    <img
                      src={`https://www.dotabuff.com/assets/items/${item.id}.jpg`}
                      alt={item.name}
                      className="item-image"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Buttons / Footer */}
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
