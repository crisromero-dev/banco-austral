const STEPS = [
  { num: 1, label: 'Precalificación' },
  { num: 2, label: 'Configuración' },
  { num: 3, label: 'Amortización' },
]

export default function StepIndicator({ currentStep }: { currentStep: number }) {
  return (
    <div className="flex items-center py-4 gap-0">
      {STEPS.map((step, idx) => {
        const isActive = step.num === currentStep
        const isDone = step.num < currentStep

        return (
          <div key={step.num} className="flex items-center">
            <div className="flex items-center gap-3">
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold border-2"
                style={{
                  backgroundColor: isActive ? '#0033A0' : isDone ? '#0033A0' : 'white',
                  borderColor: isActive || isDone ? '#0033A0' : '#D1D5DB',
                  color: isActive || isDone ? 'white' : '#9CA3AF',
                }}
              >
                {isDone ? '✓' : step.num}
              </div>
              <span
                className="text-sm font-medium"
                style={{
                  color: isActive ? '#0033A0' : isDone ? '#374151' : '#9CA3AF',
                }}
              >
                {step.label}
              </span>
            </div>
            {idx < STEPS.length - 1 && (
              <div
                className="mx-4 h-px w-16"
                style={{ backgroundColor: isDone ? '#0033A0' : '#D1D5DB' }}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
