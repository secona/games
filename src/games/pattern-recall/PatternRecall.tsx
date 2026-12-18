import { RecallGame } from '../recall/RecallGame'

const LEVELS = {
  Easy: { targets: 4, previewMs: 3500 },
  Normal: { targets: 6, previewMs: 2600 },
  Hard: { targets: 9, previewMs: 2000 },
  'Very Hard': { targets: 9, previewMs: 250 },
}

function PatternRecall() {
  return <RecallGame title="Pattern Recall" mode="pattern" levels={LEVELS} />
}

export { PatternRecall }
