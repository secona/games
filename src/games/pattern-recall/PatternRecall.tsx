import { useEffect, useState } from 'react'
import { Button } from '../../components/Button'
import { DifficultyPicker } from '../../components/DifficultyPicker'
import { GameHeader } from '../../components/GameHeader'
import './PatternRecall.css'

const GRID_SIZE = 5
const TILE_COUNT = GRID_SIZE * GRID_SIZE

const LEVELS = {
  Easy: { targets: 4, previewMs: 3500 },
  Normal: { targets: 6, previewMs: 2600 },
  Hard: { targets: 9, previewMs: 2000 },
  'Very Hard': { targets: 9, previewMs: 250 },
}

type Difficulty = keyof typeof LEVELS
type Phase = 'idle' | 'revealing' | 'recall' | 'won' | 'lost'

function createPattern(targets: number) {
  const positions = Array.from({ length: TILE_COUNT }, (_, index) => index)

  for (let index = positions.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1))
    ;[positions[index], positions[randomIndex]] = [
      positions[randomIndex],
      positions[index],
    ]
  }

  return new Set(positions.slice(0, targets))
}

function PatternRecall() {
  const [difficulty, setDifficulty] = useState<Difficulty>('Normal')
  const { targets, previewMs } = LEVELS[difficulty]
  const [pattern, setPattern] = useState<Set<number>>(() => new Set())
  const [selected, setSelected] = useState<Set<number>>(() => new Set())
  const [phase, setPhase] = useState<Phase>('idle')

  useEffect(() => {
    if (phase !== 'revealing') {
      return undefined
    }

    const timeoutId = window.setTimeout(() => {
      setPhase('recall')
    }, previewMs)

    return () => window.clearTimeout(timeoutId)
  }, [phase, previewMs])

  function startRound() {
    setPattern(createPattern(targets))
    setSelected(new Set())
    setPhase('revealing')
  }

  function selectTile(index: number) {
    if (phase !== 'recall' || selected.has(index)) {
      return
    }

    if (!pattern.has(index)) {
      setPhase('lost')
      return
    }

    const nextSelected = new Set(selected)
    nextSelected.add(index)
    setSelected(nextSelected)

    if (nextSelected.size === targets) {
      setPhase('won')
    }
  }

  const isGameOver = phase === 'won' || phase === 'lost'
  const isPlaying = !isGameOver && phase !== 'idle'

  function changeDifficulty(next: Difficulty) {
    setDifficulty(next)
    setPhase('idle')
    setPattern(new Set())
    setSelected(new Set())
  }

  const status =
    phase === 'idle'
      ? `${targets} tiles · ${previewMs / 1000}s preview`
      : phase === 'revealing'
        ? 'Memorize the pattern.'
        : phase === 'recall'
          ? 'Recall the highlighted tiles.'
          : phase === 'won'
            ? 'Pattern recalled.'
            : 'That tile was not part of the pattern.'

  return (
    <main className="game-page">
      <GameHeader
        title="Pattern Recall"
        description={`Memorize ${targets} highlighted tiles in ${previewMs / 1000} seconds, then find them again.`}
      >
        <p>Pick every matching tile to win. One wrong choice ends the round.</p>
      </GameHeader>

      <section className="game-console pattern-console" aria-label="Pattern Recall game">
        <DifficultyPicker
          levels={LEVELS}
          disabled={isPlaying}
          onChange={changeDifficulty}
          value={difficulty}
        />
        <div className="game-console__header">
          <p className="game-status" aria-live="polite">
            {status}
          </p>
          <p className="game-progress">
            {selected.size.toString().padStart(2, '0')} /{' '}
            {targets.toString().padStart(2, '0')}
          </p>
        </div>

        <div className="memory-board" role="grid" aria-label="5 by 5 memory board">
          {Array.from({ length: TILE_COUNT }, (_, index) => {
            const isRevealed = phase === 'revealing' && pattern.has(index)
            const isAnswer = phase === 'lost' && pattern.has(index)
            const isSelected = selected.has(index)

            return (
              <Button
                className={`memory-tile${isRevealed ? ' is-revealed' : ''}${isAnswer ? ' is-answer' : ''}${isSelected ? ' is-selected' : ''}`}
                disabled={phase !== 'recall'}
                key={index}
                onClick={() => selectTile(index)}
                type="button"
                variant="tile"
                aria-label={`Tile ${index + 1}${isRevealed || isAnswer ? ', highlighted' : ''}`}
                aria-pressed={isSelected}
              />
            )
          })}
        </div>

        <Button
          aria-hidden={isPlaying}
          className={isPlaying ? 'is-hidden' : undefined}
          disabled={isPlaying}
          onClick={startRound}
          type="button"
          variant="action"
        >
          {phase === 'idle' ? 'Start round' : 'Play again'}
        </Button>
      </section>
    </main>
  )
}

export { PatternRecall }
