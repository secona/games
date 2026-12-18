import { useEffect, useState } from 'react'
import { Button } from '../../components/Button'
import { DifficultyPicker } from '../../components/DifficultyPicker'
import { GameHeader } from '../../components/GameHeader'
import './RecallGame.css'

type Difficulty = 'Easy' | 'Normal' | 'Hard' | 'Very Hard'
type Phase = 'idle' | 'revealing' | 'recall' | 'won' | 'lost'
type RecallGameProps = {
  title: string
  mode: 'pattern' | 'number'
  levels: Record<Difficulty, { targets: number; previewMs: number }>
}

const TILE_COUNT = 25

function createSequence(targets: number) {
  const positions = Array.from({ length: TILE_COUNT }, (_, index) => index)

  for (let index = positions.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1))
    ;[positions[index], positions[randomIndex]] = [
      positions[randomIndex],
      positions[index],
    ]
  }

  return positions.slice(0, targets)
}

function RecallGame({ title, mode, levels }: RecallGameProps) {
  const ordered = mode === 'number'
  const [difficulty, setDifficulty] = useState<Difficulty>('Normal')
  const { targets, previewMs } = levels[difficulty]
  const [sequence, setSequence] = useState<number[]>([])
  const [selected, setSelected] = useState<number[]>([])
  const [mistake, setMistake] = useState<number | null>(null)
  const [phase, setPhase] = useState<Phase>('idle')
  const isPlaying = phase === 'revealing' || phase === 'recall'
  const next = selected.length + 1

  useEffect(() => {
    if (phase !== 'revealing') return

    const timeoutId = window.setTimeout(() => setPhase('recall'), previewMs)
    return () => window.clearTimeout(timeoutId)
  }, [phase, previewMs])

  function resetRound(positions: number[]) {
    setSequence(positions)
    setSelected([])
    setMistake(null)
    setPhase(positions.length ? 'revealing' : 'idle')
  }

  function changeDifficulty(value: Difficulty) {
    setDifficulty(value)
    resetRound([])
  }

  function selectTile(index: number) {
    if (phase !== 'recall' || selected.includes(index)) return

    const correct = ordered
      ? sequence[selected.length] === index
      : sequence.includes(index)

    if (!correct) {
      setMistake(index)
      setPhase('lost')
      return
    }

    setSelected([...selected, index])
    if (next === targets) setPhase('won')
  }

  const status = {
    idle: `${ordered ? `1–${targets}` : `${targets} tiles`} · ${previewMs / 1000}s preview`,
    revealing: ordered ? 'Memorize the numbers.' : 'Memorize the pattern.',
    recall: ordered ? `Find number ${next}.` : 'Recall the highlighted tiles.',
    won: ordered ? 'Sequence complete!' : 'Pattern recalled.',
    lost: ordered ? `Missed! Next was ${next}.` : 'That tile was not part of the pattern.',
  }

  return (
    <main className="game-page">
      <GameHeader
        title={title}
        description={ordered
          ? `Memorize where numbers 1 through ${targets} appear. You have ${previewMs / 1000} seconds before they disappear.`
          : `Memorize ${targets} highlighted tiles in ${previewMs / 1000} seconds, then find them again.`}
      >
        <p>
          {ordered
            ? 'Select the hidden tiles in order, starting with 1.'
            : 'Pick every matching tile to win.'}
          {' '}One wrong choice ends the round.
        </p>
      </GameHeader>

      <section className={`game-console recall-console ${mode}-console`} aria-label={`${title} game`}>
        <DifficultyPicker
          levels={levels}
          disabled={isPlaying}
          onChange={changeDifficulty}
          value={difficulty}
        />
        <div className="game-console__header">
          <p className="game-status" aria-live="polite">
            {status[phase]}
          </p>
          <p className="game-progress">
            {selected.length.toString().padStart(2, '0')} /{' '}
            {targets.toString().padStart(2, '0')}
          </p>
        </div>

        <div className="memory-board" role="group" aria-label="5 by 5 memory board">
          {Array.from({ length: TILE_COUNT }, (_, index) => {
            const number = sequence.indexOf(index) + 1
            const isRevealed = phase === 'revealing' && number > 0
            const isAnswer = phase === 'lost' && number > 0
            const isSelected = selected.includes(index)
            const isWrong = ordered && mistake === index
            const showNumber = ordered && (isRevealed || isAnswer || isSelected)
            const label = showNumber ? `, number ${number}` : isRevealed || isAnswer ? ', highlighted' : ''

            return (
              <Button
                className={`memory-tile${isRevealed ? ' is-revealed' : ''}${isAnswer ? ' is-answer' : ''}${isSelected ? ' is-selected' : ''}${isWrong ? ' is-wrong' : ''}`}
                disabled={phase !== 'recall'}
                key={index}
                onClick={() => selectTile(index)}
                type="button"
                variant="tile"
                aria-label={`Tile ${index + 1}${label}${isWrong ? ', incorrect' : ''}`}
                aria-pressed={isSelected}
              >
                {showNumber ? number : null}
              </Button>
            )
          })}
        </div>

        <Button
          aria-hidden={isPlaying}
          className={isPlaying ? 'is-hidden' : undefined}
          disabled={isPlaying}
          onClick={() => resetRound(createSequence(targets))}
          type="button"
          variant="action"
        >
          {phase === 'idle' ? 'Start round' : 'Play again'}
        </Button>
      </section>
    </main>
  )
}

export { RecallGame }
