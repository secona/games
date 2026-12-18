import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { Button } from './Button'
import { Modal } from './Modal'
import './GameHeader.css'

type GameHeaderProps = {
  title: string
  description: string
  children: ReactNode
}

function GameHeader({ title, description, children }: GameHeaderProps) {
  return (
    <header className="game-header">
      <Link className="game-back" to="/" aria-label="Back to games">
        <span className="pixel-arrow" aria-hidden="true" />
        <span>Games</span>
      </Link>
      <h1>{title}</h1>
      <Modal
        closeLabel="Close game information"
        description={description}
        eyebrow={title}
        trigger={
          <Button variant="icon" aria-label={`About ${title}`} title="How to play">
            ?
          </Button>
        }
        title="How to play"
      >
        {children}
      </Modal>
    </header>
  )
}

export { GameHeader }
