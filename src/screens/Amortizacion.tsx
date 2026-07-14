import type { SimData } from '../App'

const UF_VALUE = 38_500

type Row = {
  mes: number
  dividendo: number
  desgravamen: number
  incendio: number
  amortizacion: number
  intereses: number
  cuotaTotal: number
  saldoInsoluto: number
}

function buildTable(simData: SimData): Row[] {
  const { valorPropiedad, piePercent, plazoAnios, tasaAnual } = simData
  const montoUF = valorPropiedad * (1 - piePercent / 100)
  const montoCLP = montoUF * UF_VALUE
  const r = tasaAnual / 100 / 12
  const n = plazoAnios * 12
  const dividendo = (montoCLP * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)
  const incendioMensual = (valorPropiedad * UF_VALUE * 0.00025) / 12

  let saldo = montoCLP
  const rows: Row[] = []

  for (let mes = 1; mes <= n; mes++) {
    const intereses = saldo * r
    const amortizacion = dividendo - intereses
    const desgravamen = saldo * 0.0003
    const cuotaTotal = dividendo + desgravamen + incendioMensual
    saldo = saldo - amortizacion

    rows.push({
      mes,
      dividendo,
      desgravamen,
      incendio: incendioMensual,
      amortizacion,
      intereses,
      cuotaTotal,
      saldoInsoluto: Math.max(saldo, 0),
    })
  }
  return rows
}

function formatCLP(n: number) {
  return '$' + Math.round(n).toLocaleString('es-CL')
}

type Props = {
  simData: SimData
  onBack: () => void
}

export default function Amortizacion({ simData, onBack }: Props) {
  const rows = buildTable(simData)
  const preview = rows.slice(0, 10)

  const montoFinanciadoCLP = simData.valorPropiedad * (1 - simData.piePercent / 100) * UF_VALUE
  const totalIntereses = rows.reduce((s, r) => s + r.intereses, 0)
  const totalDesgravamen = rows.reduce((s, r) => s + r.desgravamen, 0)
  const totalIncendio = rows.reduce((s, r) => s + r.incendio, 0)

  const summaryCards = [
    { label: 'Total intereses pagados', value: formatCLP(totalIntereses), accent: false },
    { label: 'Total seg. desgravamen', value: formatCLP(totalDesgravamen), accent: false },
    { label: 'Total seg. incendio', value: formatCLP(totalIncendio), accent: false },
    { label: 'Capital amortizado', value: formatCLP(montoFinanciadoCLP), accent: true },
  ]

  return (
    <div className="max-w-6xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Tabla de amortización</h1>
      <p className="text-gray-500 text-sm mb-6">
        Detalle mes a mes del crédito hipotecario. Se muestran las primeras 10 cuotas.
      </p>

      {/* Resumen superior */}
      <div className="border border-gray-200 rounded-lg p-5 mb-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-4">Resumen del crédito</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
          <div>
            <p className="text-xs text-gray-400 mb-1">Monto financiado</p>
            <p className="text-base font-semibold text-gray-900">{formatCLP(montoFinanciadoCLP)}</p>
            <p className="text-xs text-gray-400">{(simData.valorPropiedad * (1 - simData.piePercent / 100)).toFixed(0)} UF</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-1">Plazo</p>
            <p className="text-base font-semibold text-gray-900">{simData.plazoAnios} años</p>
            <p className="text-xs text-gray-400">{simData.plazoAnios * 12} cuotas</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-1">Tasa anual</p>
            <p className="text-base font-semibold text-gray-900">{simData.tasaAnual}%</p>
            <p className="text-xs text-gray-400">Tasa fija en pesos</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-1">Valor propiedad</p>
            <p className="text-base font-semibold text-gray-900">{simData.valorPropiedad.toLocaleString('es-CL')} UF</p>
            <p className="text-xs text-gray-400">{formatCLP(simData.valorPropiedad * UF_VALUE)}</p>
          </div>
        </div>
      </div>

      {/* Tarjetas totales */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {summaryCards.map((c) => (
          <div
            key={c.label}
            className="border rounded-lg p-4"
            style={{
              borderColor: c.accent ? '#0033A0' : '#E5E7EB',
              backgroundColor: c.accent ? '#F0F4FF' : 'white',
            }}
          >
            <p className="text-xs text-gray-500 mb-2 leading-tight">{c.label}</p>
            <p
              className="text-lg font-bold"
              style={{ color: c.accent ? '#0033A0' : '#111827' }}
            >
              {c.value}
            </p>
          </div>
        ))}
      </div>

      {/* Tabla */}
      <div className="border border-gray-200 rounded-lg overflow-hidden overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr style={{ backgroundColor: '#0033A0' }}>
              {['Mes', 'Dividendo Base', 'Seg. Desgravamen', 'Seg. Incendio', 'Amortización', 'Intereses', 'Cuota Total', 'Saldo Insoluto'].map((h) => (
                <th
                  key={h}
                  className="px-4 py-3 text-left text-xs font-medium text-white uppercase tracking-wide whitespace-nowrap"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {preview.map((row, i) => (
              <tr
                key={row.mes}
                className="border-t border-gray-100"
                style={{ backgroundColor: i % 2 === 0 ? 'white' : '#F9FAFB' }}
              >
                <td className="px-4 py-3 font-medium text-gray-700">{row.mes}</td>
                <td className="px-4 py-3 text-gray-800">{formatCLP(row.dividendo)}</td>
                <td className="px-4 py-3 text-gray-600">{formatCLP(row.desgravamen)}</td>
                <td className="px-4 py-3 text-gray-600">{formatCLP(row.incendio)}</td>
                <td className="px-4 py-3 text-gray-800">{formatCLP(row.amortizacion)}</td>
                <td className="px-4 py-3 text-gray-600">{formatCLP(row.intereses)}</td>
                <td className="px-4 py-3 font-semibold" style={{ color: '#0033A0' }}>{formatCLP(row.cuotaTotal)}</td>
                <td className="px-4 py-3 text-gray-700">{formatCLP(row.saldoInsoluto)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 text-xs text-gray-400">
          Mostrando cuotas 1–10 de {rows.length} · Cálculo referencial en pesos chilenos (CLP) · UF = ${UF_VALUE.toLocaleString('es-CL')}
        </div>
      </div>

      <div className="flex flex-wrap gap-3 mt-8 pt-6 border-t border-gray-100">
        <button
          onClick={onBack}
          className="px-5 py-2.5 text-sm font-medium rounded border border-gray-300 text-gray-600 hover:bg-gray-50"
        >
          ← Volver a Configuración
        </button>
        <button
          className="px-5 py-2.5 text-sm font-medium rounded border border-gray-300 text-gray-600 hover:bg-gray-50"
        >
          Imprimir / Exportar PDF
        </button>
      </div>
    </div>
  )
}
