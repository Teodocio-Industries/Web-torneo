// Normaliza para buscar sin importar mayúsculas ni tildes (José = jose).
export const normalizar = (v) =>
  String(v ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()

// Filtra jugadores por nombre, dorsal, posición o equipo.
export function filtrarJugadores(jugadores, busqueda) {
  const termino = normalizar(busqueda)
  if (!termino) return jugadores
  return jugadores.filter((p) =>
    [p.full_name, p.dorsal, p.position, p.teams?.name].some((campo) => normalizar(campo).includes(termino))
  )
}
