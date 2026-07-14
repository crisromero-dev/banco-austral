import { useState } from 'react'
import StepIndicator from './components/StepIndicator'
import Precalificacion from './screens/Precalificacion'
import Configuracion from './screens/Configuracion'
import Amortizacion from './screens/Amortizacion'

export type SimData = {
  rentaMensual: number
  valorPropiedad: number
  piePercent: number
  plazoAnios: number
  tasaAnual: number
}

const defaultSimData: SimData = {
  rentaMensual: 0,
  valorPropiedad: 5000,
  piePercent: 20,
  plazoAnios: 20,
  tasaAnual: 3.5,
}

export default function App() {
  const [step, setStep] = useState(1)
  const [simData, setSimData] = useState<SimData>(defaultSimData)

  return (
    <div className="min-h-screen bg-white" style={{ fontFamily: "'Inter', Arial, sans-serif" }}>
      {/* Header */}
      <header className="border-b border-gray-200 bg-white">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-10 py-4 flex items-center justify-between">
          <div>
            <span className="text-[#0033A0] font-bold text-xl tracking-widest uppercase">
              BANCO AUSTRAL
            </span>
          </div>
          <div className="text-xs text-gray-400 uppercase tracking-wider">
            Simulador Hipotecario
          </div>
        </div>
      </header>

      {/* Step indicator */}
      <div className="border-b border-gray-200 bg-gray-50">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-10">
          <StepIndicator currentStep={step} />
        </div>
      </div>

      {/* Content */}
      <main className="max-w-[1440px] mx-auto px-4 sm:px-10 py-6 sm:py-10">
        {step === 1 && (
          <Precalificacion
            simData={simData}
            setSimData={setSimData}
            onNext={() => setStep(2)}
          />
        )}
        {step === 2 && (
          <Configuracion
            simData={simData}
            setSimData={setSimData}
            onNext={() => setStep(3)}
            onBack={() => setStep(1)}
          />
        )}
        {step === 3 && (
          <Amortizacion
            simData={simData}
            onBack={() => setStep(2)}
          />
        )}
      </main>
    </div>
  )
}
