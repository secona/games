import { Link } from '@tanstack/react-router'
import './HomePage.css'

const games = [
  {
    path: '/pattern-recall',
    name: 'Pattern Recall',
    description: 'Memorize the pattern, then find the lit tiles.',
  },
  {
    path: '/pair-hunt',
    name: 'Pair Hunt',
    description: 'Flip the cards and find every matching pair.',
  },
  {
    path: '/ricochet',
    name: 'Ricochet',
    description: 'Remember the angles and predict the exit.',
  },
  {
    path: '/number-recall',
    name: 'Number Recall',
    description: 'Memorize the numbers, then tap them in order.',
  },
] as const

function HomePage() {
  return (
    <main className="lobby">
      <div className="game-picker">
        <h1><img src="/games.png" alt="Games" /></h1>
        <h2>Select a game</h2>
        <nav className="games-grid" aria-label="Games">
          {games.map(({ path, name, description }) => (
            <Link className="game-slot" key={path} to={path}>
              <img src={`${path}.png`} alt="" />
              <span className="game-slot__name">{name}</span>
              <span className="game-slot__description">{description}</span>
              <span className="play">
                <span className="pixel-arrow" aria-hidden="true" />
                Play
              </span>
            </Link>
          ))}
        </nav>
      </div>
    </main>
  )
}

export { HomePage }
