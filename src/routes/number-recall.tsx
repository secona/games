import { createFileRoute } from '@tanstack/react-router'
import { NumberRecall } from '../games/number-recall/NumberRecall'

export const Route = createFileRoute('/number-recall')({
  component: NumberRecall,
})
