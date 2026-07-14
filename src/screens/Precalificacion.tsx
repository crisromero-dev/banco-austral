import { useState } from 'react'
import type { SimData } from '../App'

const UF_VALUE = 38_500 // CLP per UF approximation
const PROPIEDAD_UF_DEFAULT = 5000
const PIE_DEFAULT = 20
const PLAZO_DEFAULT = 20
const TASA_ANUAL = 3.5

function calcDividendo(propiedadUF: number, piePercent: number, plazoAnios: number, tasaAnual: number) {
  const montoFinanciadoUF = propiedadUF * (1 - piePercent / 100)
  const montoFinanciadoCLP = montoFinanciadoUF * UF_VALUE
  const r = tasaAnual / 100 / 12
  const n = plazoAnios * 12
  const cuota = (montoFinanciadoCLP * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)
  return cuota
}

type Props = {
  simData: SimData
  setSimData: (d: SimData) => void
  onNext: () => void
}

export default function Precalificacion({ simData, setSimData, onNext }: Props) {
  const [rentaInput, setRentaInput] = useState('')
  const [evaluated, setEvaluated] = useState(false)

  const renta = parseFloat(rentaInput.replace(/\./g, '').replace(',', '.')) || 0
  const dividendo = calcDividendo(PROPIEDAD_UF_DEFAULT, PIE_DEFAULT, PLAZO_DEFAULT, TASA_ANUAL)
  const ratio = renta > 0 ? (dividendo / renta) * 100 : 0
  const califica = ratio <= 25 && renta > 0

  function handleEvaluar() {
    if (renta <= 0) return
    setEvaluated(true)
    setSimData({ ...simData, rentaMensual: renta })
  }

  function formatCLP(n: number) {
    return '$' + Math.round(n).toLocaleString('es-CL')
  }

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Precalificación del cliente</h1>
      <p className="text-gray-500 text-sm mb-8 leading-relaxed">
        Para determinar si califica a un crédito hipotecario, verificaremos que el dividendo mensual
        estimado no supere el <strong>25% de su renta mensual líquida</strong>. Este cálculo es
        referencial y considera una propiedad de {PROPIEDAD_UF_DEFAULT.toLocaleString('es-CL')} UF,
        con {PIE_DEFAULT}% de pie y un plazo de {PLAZO_DEFAULT} años.
      </p>

      <div className="border border-gray-200 rounded-lg p-6 mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Renta Mensual Líquida
        </label>
        <p className="text-xs text-gray-400 mb-3">
          Ingrese su sueldo líquido mensual en pesos chilenos (CLP)
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
            <input
              type="text"
              value={rentaInput}
              onChange={(e) => {
                setRentaInput(e.target.value)
                setEvaluated(false)
              }}
              placeholder="1.500.000"
              className="w-full pl-7 pr-3 py-2.5 border border-gray-300 rounded text-sm focus:outline-none focus:border-[#0033A0]"
            />
          </div>
          <button
            onClick={handleEvaluar}
            disabled={renta <= 0}
            className="w-full sm:w-auto px-6 py-2.5 text-sm font-medium rounded text-white disabled:opacity-40 disabled:cursor-not-allowed"
            style={{ backgroundColor: '#0033A0' }}
          >
            Evaluar
          </button>
        </div>
      </div>

      {evaluated && renta > 0 && (
        <div>
          {califica ? (
            <div className="border border-green-300 rounded-lg p-6 bg-green-50 mb-6">
              <div className="flex items-start gap-3">
                <span className="text-green-600 text-lg font-bold mt-0.5">✓</span>
                <div className="flex-1">
                  <p className="font-semibold text-green-800 mb-3">
                    Su perfil califica para el crédito hipotecario
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-white border border-green-200 rounded p-3">
                      <p className="text-xs text-gray-500 mb-1">Dividendo mensual estimado</p>
                      <p className="text-lg font-bold text-gray-900">{formatCLP(dividendo)}</p>
                    </div>
                    <div className="bg-white border border-green-200 rounded p-3">
                      <p className="text-xs text-gray-500 mb-1">% de su renta mensual</p>
                      <p className="text-lg font-bold" style={{ color: '#0033A0' }}>
                        {ratio.toFixed(1)}%
                        <span className="text-xs font-normal text-gray-400 ml-1">(máx. 25%)</span>
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 h-2 bg-green-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-green-500"
                      style={{ width: `${Math.min(ratio, 100)}%` }}
                    />
                  </div>
                  <p className="text-xs text-green-700 mt-1">
                    Utilización: {ratio.toFixed(1)}% de 25% permitido
                  </p>
                </div>
              </div>
              <div className="mt-5 pt-5 border-t border-green-200">
                <button
                  onClick={onNext}
                  className="px-6 py-2.5 text-sm font-medium rounded text-white"
                  style={{ backgroundColor: '#0033A0' }}
                >
                  Continuar al Simulador →
                </button>
              </div>
            </div>
          ) : (
            <div className="border border-red-300 rounded-lg p-6 bg-red-50 mb-6">
              <div className="flex items-start gap-3">
                <span className="text-red-600 text-lg font-bold mt-0.5">✕</span>
                <div className="flex-1">
                  <p className="font-semibold text-red-800 mb-1">
                    Su perfil no califica con los parámetros actuales
                  </p>
                  <p className="text-sm text-red-700 mb-4">
                    El dividendo estimado ({formatCLP(dividendo)}) representa el{' '}
                    <strong>{ratio.toFixed(1)}%</strong> de su renta, superando el límite del 25%.
                  </p>
                  <p className="text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2">
                    Sugerencias
                  </p>
                  <ul className="text-sm text-gray-700 space-y-1 list-disc list-inside">
                    <li>Reducir el valor de la propiedad buscada</li>
                    <li>Aumentar el pie inicial (sobre el 20% actual)</li>
                    <li>Extender el plazo del crédito a 30 años</li>
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {!evaluated && (
        <div className="text-xs text-gray-400 border-t border-gray-100 pt-4">
          * Cálculo referencial. Sujeto a evaluación crediticia formal del banco.
        </div>
      )}
    </div>
  )
}
