import { RecallGame } from '../recall/RecallGame'

const LEVELS = {
  Easy: { targets: 4, previewMs: 4000 },
  Normal: { targets: 5, previewMs: 3000 },
  Hard: { targets: 7, previewMs: 2500 },
  'Very Hard': { targets: 9, previewMs: 1500 },
}

function NumberRecall() {
  return <RecallGame title="Number Recall" mode="number" levels={LEVELS} />
}

export { NumberRecall }
