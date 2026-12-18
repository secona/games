import { useEffect, useState } from 'react'
import {
  Anchor,
  Apple,
  Bell,
  Bike,
  Bolt,
  Camera,
  Cat,
  Cherry,
  Cloud,
  Coffee,
  Crown,
  Dice5,
  Fish,
  Flame,
  Flower2,
  Gem,
  Ghost,
  Guitar,
  Heart,
  KeyRound,
  Leaf,
  MoonStar,
  Music,
  Plane,
  Rocket,
  Scissors,
  Skull,
  Snowflake,
  Star,
  Sun,
  Trophy,
  Umbrella,
  type LucideIcon,
} from 'lucide-react'
import { Button } from '../../components/Button'
import { DifficultyPicker } from '../../components/DifficultyPicker'
import { GameHeader } from '../../components/GameHeader'
import './PairHunt.css'

const ICONS: Array<{ icon: LucideIcon; name: string }> = [
  { icon: Anchor, name: 'Anchor' },
  { icon: Apple, name: 'Apple' },
  { icon: Bell, name: 'Bell' },
  { icon: Bike, name: 'Bike' },
  { icon: Bolt, name: 'Bolt' },
  { icon: Camera, name: 'Camera' },
  { icon: Cherry, name: 'Cherry' },
  { icon: Crown, name: 'Crown' },
  { icon: Fish, name: 'Fish' },
  { icon: Flower2, name: 'Flower' },
  { icon: Ghost, name: 'Ghost' },
  { icon: KeyRound, name: 'Key' },
  { icon: MoonStar, name: 'Moon and star' },
  { icon: Rocket, name: 'Rocket' },
  { icon: Skull, name: 'Skull' },
  { icon: Star, name: 'Star' },
  { icon: Sun, name: 'Sun' },
  { icon: Umbrella, name: 'Umbrella' },
  { icon: Trophy, name: 'Trophy' },
  { icon: Snowflake, name: 'Snowflake' },
  { icon: Scissors, name: 'Scissors' },
  { icon: Plane, name: 'Plane' },
  { icon: Music, name: 'Music' },
  { icon: Leaf, name: 'Leaf' },
  { icon: Heart, name: 'Heart' },
  { icon: Guitar, name: 'Guitar' },
  { icon: Gem, name: 'Gem' },
  { icon: Flame, name: 'Flame' },
  { icon: Dice5, name: 'Die' },
  { icon: Coffee, name: 'Coffee' },
  { icon: Cloud, name: 'Cloud' },
  { icon: Cat, name: 'Cat' },
]

const GRID_SIZES = { Easy: 4, Normal: 6, Hard: 8 }

type Card = (typeof ICONS)[number] & {
  id: string
}

type Difficulty = keyof typeof GRID_SIZES
type Phase = 'idle' | 'playing' | 'resolving' | 'won'

function createDeck(difficulty: Difficulty) {
  const pairs = GRID_SIZES[difficulty] ** 2 / 2
  const cards = ICONS.slice(0, pairs).flatMap((symbol) =>
    [0, 1].map((copy) => ({ ...symbol, id: `${symbol.name}-${copy}` })),
  )

  for (let index = cards.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1))
    ;[cards[index], cards[randomIndex]] = [cards[randomIndex], cards[index]]
  }

  return cards
}

function PairHunt() {
  const [difficulty, setDifficulty] = useState<Difficulty>('Normal')
  const [cards, setCards] = useState<Card[]>(() => createDeck(difficulty))
  const [selected, setSelected] = useState<string[]>([])
  const [matched, setMatched] = useState<Set<string>>(() => new Set())
  const [moves, setMoves] = useState(0)
  const [phase, setPhase] = useState<Phase>('idle')

  useEffect(() => {
    if (phase !== 'resolving' || selected.length !== 2) {
      return undefined
    }

    const [firstId, secondId] = selected
    const firstCard = cards.find((card) => card.id === firstId)
    const secondCard = cards.find((card) => card.id === secondId)
    const isMatch = firstCard?.name === secondCard?.name

    const timeoutId = window.setTimeout(() => {
      if (isMatch) {
        const nextMatched = new Set(matched)
        nextMatched.add(firstId)
        nextMatched.add(secondId)
        setMatched(nextMatched)
        setPhase(nextMatched.size === cards.length ? 'won' : 'playing')
      } else {
        setPhase('playing')
      }

      setSelected([])
    }, 650)

    return () => window.clearTimeout(timeoutId)
  }, [cards, matched, phase, selected])

  function startGame() {
    setCards(createDeck(difficulty))
    setSelected([])
    setMatched(new Set())
    setMoves(0)
    setPhase('playing')
  }

  function selectCard(cardId: string) {
    if (
      phase !== 'playing' ||
      selected.includes(cardId) ||
      matched.has(cardId)
    ) {
      return
    }

    if (selected.length === 0) {
      setSelected([cardId])
      return
    }

    setSelected([selected[0], cardId])
    setMoves((currentMoves) => currentMoves + 1)
    setPhase('resolving')
  }

  const isPlaying = phase !== 'idle' && phase !== 'won'

  function changeDifficulty(next: Difficulty) {
    setDifficulty(next)
    setPhase('idle')
    setCards(createDeck(next))
    setMoves(0)
    setMatched(new Set())
  }

  const status =
    phase === 'idle'
      ? `${cards.length / 2} pairs · ${GRID_SIZES[difficulty]} × ${GRID_SIZES[difficulty]} board`
      : phase === 'won'
        ? `All pairs found in ${moves} moves.`
        : phase === 'resolving'
          ? 'Checking the pair.'
          : selected.length === 1
            ? 'Now find its match.'
            : 'Pick two cards.'

  return (
    <main className="game-page">
      <GameHeader
        title="Pair Hunt"
        description={`Turn over two cards at a time and find all ${cards.length / 2} matching icon pairs.`}
      >
        <p>Matched cards stay open. Clear the tray in as few moves as possible.</p>
      </GameHeader>

      <section className="game-console pair-hunt-console" aria-label="Pair Hunt game">
        <DifficultyPicker
          levels={GRID_SIZES}
          disabled={isPlaying}
          onChange={changeDifficulty}
          value={difficulty}
        />
        <div className="game-console__header">
          <p className="game-status" aria-live="polite">
            {status}
          </p>
          <p className="game-progress">
            {moves.toString().padStart(2, '0')} MOVES
          </p>
        </div>

        <div
          className="pair-board"
          role="grid"
          aria-label={`${cards.length} memory cards`}
          style={{ gridTemplateColumns: `repeat(${GRID_SIZES[difficulty]}, minmax(0, 1fr))` }}
        >
          {cards.map((card, index) => {
            const isSelected = selected.includes(card.id)
            const isMatched = matched.has(card.id)
            const isOpen = isSelected || isMatched
            const isMismatch =
              phase === 'resolving' &&
              selected.length === 2 &&
              cards.find((item) => item.id === selected[0])?.name !==
                cards.find((item) => item.id === selected[1])?.name
            const Icon = card.icon

            return (
              <Button
                aria-label={isOpen ? `${card.name}, face up` : `Card ${index + 1}, face down`}
                className={`pair-card${isOpen ? ' is-open' : ''}${isMatched ? ' is-matched' : ''}${isSelected && isMismatch ? ' is-mismatch' : ''}`}
                disabled={phase === 'idle' || phase === 'won' || phase === 'resolving' || isMatched}
                key={card.id}
                onClick={() => selectCard(card.id)}
                type="button"
                variant="tile"
              >
                <span className="pair-card__back" aria-hidden="true">?</span>
                <Icon className="pair-card__icon" aria-hidden="true" strokeWidth={2.4} />
              </Button>
            )
          })}
        </div>

        <Button
          aria-hidden={isPlaying}
          className={isPlaying ? 'is-hidden' : undefined}
          disabled={isPlaying}
          onClick={startGame}
          type="button"
          variant="action"
        >
          {phase === 'idle' ? 'Start hunt' : 'Hunt again'}
        </Button>
      </section>
    </main>
  )
}

export { PairHunt }
