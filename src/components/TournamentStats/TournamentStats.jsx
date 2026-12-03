import { useMemo, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import './TournamentStats.css'

const OPCIONES_TRIPLES = {
  convertidos: { etiqueta: 'Triples convertidos', campo: 'triplesConvertidos', color: '#ff6b21', unidad: '' },
  efectividad: { etiqueta: 'Efectividad en triples', campo: 'efectividadTriples', color: '#37c26d', unidad: '%' },
  lanzados: { etiqueta: 'Triples lanzados', campo: 'triplesLanzados', color: '#7fa2ff', unidad: '' },
}

function numero(valor) {
  const resultado = Number(valor)
  return Number.isFinite(resultado) ? Math.max(0, resultado) : 0
}

export default function TournamentStats({ players, teams }) {
  const [vistaTriples, setVistaTriples] = useState('convertidos')

  const topScorers = [...players].sort((a, b) => b.goals - a.goals).slice(0, 8).map((p) => ({ name: p.full_name, Puntos: p.goals, Asistencias: p.assists }))

  const byTeam = teams.map((t) => ({
    name: t.name,
    jugadores: players.filter((p) => p.team_id === t.id).length,
    puntos: players.filter((p) => p.team_id === t.id).reduce((acc, p) => acc + p.goals, 0),
  })).filter((t) => t.jugadores > 0)

  const sancionados = players.filter((p) => p.has_sanction).length
  const habilitados = players.length - sancionados
  const pieData = [
    { name: 'Habilitados', value: habilitados },
    { name: 'Sancionados', value: sancionados },
  ]

  const opcionTriples = OPCIONES_TRIPLES[vistaTriples]
  const rankingTriples = useMemo(() => {
    const jugadores = players.map((player) => {
      const triplesLanzados = numero(player.three_points_attempted)
      const triplesConvertidos = Math.min(triplesLanzados, numero(player.three_points_made))
      return {
        id: player.id,
        jugador: player.full_name || 'Jugador sin nombre',
        equipo: player.teams?.name || 'Sin equipo',
        triplesLanzados,
        triplesConvertidos,
        efectividadTriples: triplesLanzados ? (triplesConvertidos / triplesLanzados) * 100 : 0,
      }
    })

    const elegibles = vistaTriples === 'efectividad'
      ? jugadores.filter((player) => player.triplesLanzados > 0)
      : jugadores.filter((player) => player.triplesConvertidos > 0 || player.triplesLanzados > 0)

    return elegibles
      .sort((a, b) => b[opcionTriples.campo] - a[opcionTriples.campo]
        || b.triplesConvertidos - a.triplesConvertidos
        || a.jugador.localeCompare(b.jugador, 'es'))
      .slice(0, 8)
  }, [players, vistaTriples, opcionTriples.campo])

  const datosGraficaTriples = rankingTriples.map((player) => ({
    nombre: player.jugador,
    valor: Number(player[opcionTriples.campo].toFixed(1)),
  }))

  if (!players.length) {
    return <div className="empty">Todavía no hay jugadores con estadísticas en este torneo.</div>
  }

  return (
    <div className="tournament-stats">
      <div className="card chart-card">
        <h3>Máximos anotadores</h3>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={topScorers}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2c3440" />
            <XAxis dataKey="name" tick={{ fill: '#a8adb3', fontSize: 11 }} interval={0} angle={-20} textAnchor="end" height={60} />
            <YAxis tick={{ fill: '#a8adb3', fontSize: 11 }} />
            <Tooltip contentStyle={{ background: '#0d1219', border: '1px solid #2c3440' }} />
            <Legend />
            <Bar dataKey="Puntos" fill="#ff6b21" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Asistencias" fill="#37c26d" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="stats-grid-2">
        <div className="card chart-card">
          <h3>Puntos por equipo</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={byTeam}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2c3440" />
              <XAxis dataKey="name" tick={{ fill: '#a8adb3', fontSize: 11 }} />
              <YAxis tick={{ fill: '#a8adb3', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#0d1219', border: '1px solid #2c3440' }} />
              <Bar dataKey="puntos" fill="#7fa2ff" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card chart-card">
          <h3>Jugadores sancionados</h3>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={4}>
                {pieData.map((entry, i) => <Cell key={entry.name} fill={i === 0 ? '#37c26d' : '#ff4d4d'} />)}
              </Pie>
              <Legend />
              <Tooltip contentStyle={{ background: '#0d1219', border: '1px solid #2c3440' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <section className="card chart-card estadisticas-triples">
        <div className="estadisticas-triples__encabezado">
          <div>
            <p className="eyebrow">RANKING DE TIRO EXTERIOR</p>
            <h3>Mejores tiradores de triples</h3>
          </div>
          <label className="estadisticas-triples__selector">
            <span>Ver por</span>
            <select value={vistaTriples} onChange={(event) => setVistaTriples(event.target.value)}>
              {Object.entries(OPCIONES_TRIPLES).map(([valor, opcion]) => <option key={valor} value={valor}>{opcion.etiqueta}</option>)}
            </select>
          </label>
        </div>

        {rankingTriples.length ? (
          <>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={datosGraficaTriples} margin={{ top: 10, right: 20, left: -10, bottom: 46 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2c3440" />
                <XAxis dataKey="nombre" tick={{ fill: '#a8adb3', fontSize: 11 }} interval={0} angle={-25} textAnchor="end" />
                <YAxis tick={{ fill: '#a8adb3', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ background: '#0d1219', border: '1px solid #2c3440' }}
                  formatter={(valor) => [`${valor}${opcionTriples.unidad}`, opcionTriples.etiqueta]}
                />
                <Bar dataKey="valor" name={opcionTriples.etiqueta} fill={opcionTriples.color} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>

            <div className="estadisticas-triples__tabla">
              <table>
                <thead><tr><th>#</th><th>Jugador</th><th>Equipo</th><th>3PT C</th><th>3PT L</th><th>% 3PT</th></tr></thead>
                <tbody>
                  {rankingTriples.map((player, indice) => (
                    <tr key={player.id}>
                      <td>{indice + 1}</td><td>{player.jugador}</td><td>{player.equipo}</td>
                      <td>{player.triplesConvertidos}</td><td>{player.triplesLanzados}</td><td>{player.efectividadTriples.toFixed(1)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : <div className="empty">Todavía no hay triples registrados para esta vista.</div>}
      </section>
    </div>
  )
}
