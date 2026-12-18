import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import './DifficultyPicker.css'

type DifficultyPickerProps<Level extends string> = {
  levels: Record<Level, unknown>
  value: Level
  onChange: (difficulty: Level) => void
  disabled: boolean
}

function DifficultyPicker<Level extends string>({
  levels,
  value,
  onChange,
  disabled,
}: DifficultyPickerProps<Level>) {
  return (
    <RadioGroup<Level>
      aria-label="Difficulty"
      className="difficulty"
      disabled={disabled}
      onValueChange={onChange}
      value={value}
    >
      {Object.keys(levels).map((level) => (
        <Radio.Root key={level} value={level} className="difficulty-option">
          <Radio.Indicator className="pixel-arrow" />
          {level}
        </Radio.Root>
      ))}
    </RadioGroup>
  )
}

export { DifficultyPicker }
