import { useState } from 'react'
import type { SimData } from '../App'

const UF_VALUE = 38_500

function calcCuota(propiedadUF: number, piePercent: number, plazoAnios: number, tasaAnual: number) {
  const montoUF = propiedadUF * (1 - piePercent / 100)
  const montoCLP = montoUF * UF_VALUE
  const r = tasaAnual / 100 / 12
  const n = plazoAnios * 12
  const dividendo = (montoCLP * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)
  const desgravamen = montoCLP * 0.0003
  const incendio = propiedadUF * UF_VALUE * 0.00025 / 12
  return { dividendo, desgravamen, incendio, total: dividendo + desgravamen + incendio, montoCLP }
}

function formatCLP(n: number) {
  return '$' + Math.round(n).toLocaleString('es-CL')
}

type Props = {
  simData: SimData
  setSimData: (d: SimData) => void
  onNext: () => void
  onBack: () => void
}

const PLAZOS = [15, 20, 25, 30]

export default function Configuracion({ simData, setSimData, onNext, onBack }: Props) {
  const [propiedad, setPropiedad] = useState(simData.valorPropiedad)
  const [pie, setPie] = useState(simData.piePercent)
  const [plazo, setPlazo] = useState(simData.plazoAnios)
  const tasa = simData.tasaAnual

  const cuota = calcCuota(propiedad, pie, plazo, tasa)
  const montoFinanciado = propiedad * (1 - pie / 100)

  function handleNext() {
    setSimData({ ...simData, valorPropiedad: propiedad, piePercent: pie, plazoAnios: plazo })
    onNext()
  }

  return (
    <div className="max-w-5xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Configuración del crédito</h1>
      <p className="text-gray-500 text-sm mb-8">
        Ajuste los parámetros del crédito hipotecario según sus necesidades.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        {/* Left: inputs */}
        <div className="col-span-1 lg:col-span-2 space-y-6">
          {/* Valor propiedad */}
          <div className="border border-gray-200 rounded-lg p-5">
            <div className="flex justify-between items-center mb-3">
              <label className="text-sm font-medium text-gray-700">Valor de la Propiedad</label>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  value={propiedad}
                  onChange={(e) => setPropiedad(Math.max(500, Math.min(20000, Number(e.target.value))))}
                  className="w-24 px-2 py-1 border border-gray-300 rounded text-sm text-right focus:outline-none focus:border-[#0033A0]"
                />
                <span className="text-sm text-gray-500">UF</span>
              </div>
            </div>
            <input
              type="range"
              min={500}
              max={20000}
              step={100}
              value={propiedad}
              onChange={(e) => setPropiedad(Number(e.target.value))}
              className="w-full accent-[#0033A0]"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>500 UF</span>
              <span className="text-gray-500">≈ {formatCLP(propiedad * UF_VALUE)}</span>
              <span>20.000 UF</span>
            </div>
          </div>

          {/* Pie */}
          <div className="border border-gray-200 rounded-lg p-5">
            <div className="flex justify-between items-center mb-3">
              <label className="text-sm font-medium text-gray-700">Pie Inicial</label>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  value={pie}
                  onChange={(e) => setPie(Math.max(10, Math.min(50, Number(e.target.value))))}
                  className="w-16 px-2 py-1 border border-gray-300 rounded text-sm text-right focus:outline-none focus:border-[#0033A0]"
                />
                <span className="text-sm text-gray-500">%</span>
              </div>
            </div>
            <input
              type="range"
              min={10}
              max={50}
              step={1}
              value={pie}
              onChange={(e) => setPie(Number(e.target.value))}
              className="w-full accent-[#0033A0]"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>10%</span>
              <span className="text-gray-500">Monto pie: {formatCLP(propiedad * UF_VALUE * pie / 100)}</span>
              <span>50%</span>
            </div>
          </div>

          {/* Plazo */}
          <div className="border border-gray-200 rounded-lg p-5">
            <label className="block text-sm font-medium text-gray-700 mb-3">Plazo del Crédito</label>
            <div className="flex flex-wrap gap-2 sm:gap-3">
              {PLAZOS.map((p) => (
                <button
                  key={p}
                  onClick={() => setPlazo(p)}
                  className="flex-1 min-w-[60px] py-2.5 text-sm font-medium rounded border transition-colors"
                  style={{
                    backgroundColor: plazo === p ? '#0033A0' : 'white',
                    borderColor: plazo === p ? '#0033A0' : '#D1D5DB',
                    color: plazo === p ? 'white' : '#374151',
                  }}
                >
                  {p} años
                </button>
              ))}
            </div>
          </div>

          {/* Tasa referencial */}
          <div className="flex flex-wrap items-center gap-1 sm:gap-2 text-xs text-gray-400 px-1">
            <span>Tasa anual de referencia:</span>
            <span className="font-medium text-gray-600">{tasa}% anual (fija)</span>
            <span>·</span>
            <span>Monto financiado: {montoFinanciado.toFixed(0)} UF ({formatCLP(cuota.montoCLP)})</span>
          </div>
        </div>

        {/* Right: cuota panel */}
        <div className="col-span-1">
          <div className="border-2 border-[#0033A0] rounded-lg p-5 lg:sticky lg:top-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0033A0] mb-4">
              Desglose cuota mensual
            </p>
            <div className="space-y-3">
              <div className="flex justify-between items-center pb-3 border-b border-gray-100">
                <span className="text-sm text-gray-600">Dividendo base</span>
                <span className="text-sm font-medium text-gray-900">{formatCLP(cuota.dividendo)}</span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-gray-100">
                <span className="text-sm text-gray-600">Seg. Desgravamen</span>
                <span className="text-sm font-medium text-gray-900">{formatCLP(cuota.desgravamen)}</span>
              </div>
              <div className="flex justify-between items-center pb-3 border-b border-gray-100">
                <span className="text-sm text-gray-600">Seg. Incendio</span>
                <span className="text-sm font-medium text-gray-900">{formatCLP(cuota.incendio)}</span>
              </div>
              <div className="flex justify-between items-center pt-1">
                <span className="text-sm font-semibold text-gray-900">Cuota mensual</span>
                <span className="text-lg font-bold" style={{ color: '#0033A0' }}>
                  {formatCLP(cuota.total)}
                </span>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-gray-100 text-xs text-gray-400 space-y-1">
              <p>Seguro desgravamen: 0,03% mensual s/saldo</p>
              <p>Seguro incendio: 0,025% anual s/valor propiedad</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 mt-8 pt-6 border-t border-gray-100">
        <button
          onClick={onBack}
          className="px-5 py-2.5 text-sm font-medium rounded border border-gray-300 text-gray-600 hover:bg-gray-50"
        >
          ← Volver
        </button>
        <button
          onClick={handleNext}
          className="px-6 py-2.5 text-sm font-medium rounded text-white"
          style={{ backgroundColor: '#0033A0' }}
        >
          Ver detalle de cuotas mes a mes →
        </button>
      </div>
    </div>
  )
}
