import { useEffect, useState } from 'react'

import '../../../../scss/contenedorStyles/contenedores.scss'
import '../../../../scss/textoStyles/textos.scss'
import '../../../../scss/formaStyles/selectStyle.scss'
import '../../../../scss/formaStyles/buttonStyle.scss'

const POR_PAGINA = 10

const TableEstudianteProfesor = ({ estudianteProfesor }) => {
  const datos = estudianteProfesor || []

  const cursosAgrupados = new Map()

  datos.forEach((dat) => {
    const nombreCurso = dat.curso || 'No hay cursos asignados'
    if (!cursosAgrupados.has(nombreCurso)) {
      cursosAgrupados.set(nombreCurso, [])
    }
    cursosAgrupados.get(nombreCurso).push(dat)
  })

  const cursosUnicos = Array.from(cursosAgrupados.keys())
  const totalEstudiantes = datos.filter((dat) => dat.estudiante !== null).length
  const [cursosAbiertos, setCursosAbiertos] = useState({})
  const [paginasPorCurso, setPaginasPorCurso] = useState({})

  const [datosPrevios, setDatosPrevios] = useState(null)

  if (estudianteProfesor !== datosPrevios) {
    setDatosPrevios(estudianteProfesor)

    setCursosAbiertos((abiertosActuales) => {
      if (Object.keys(abiertosActuales).length > 0) return abiertosActuales
      return cursosUnicos.length > 0 ? { [cursosUnicos[0]]: true } : {}
    })

    setPaginasPorCurso((paginasActuales) => {
      const paginasSiguientes = { ...paginasActuales }

      cursosAgrupados.forEach((estudiantesCurso, curso) => {
        const totalEstudiantesCurso = estudiantesCurso.filter((dat) => dat.estudiante).length
        const totalPaginasCurso = Math.ceil(totalEstudiantesCurso / POR_PAGINA)
        const paginaActual = Number(paginasSiguientes[curso]) || 1
        paginasSiguientes[curso] =
          totalPaginasCurso > 0 ? Math.min(paginaActual, totalPaginasCurso) : 1
      })

      Object.keys(paginasSiguientes).forEach((curso) => {
        if (!cursosAgrupados.has(curso)) delete paginasSiguientes[curso]
      })

      return paginasSiguientes
    })
  }

  const alternarCurso = (curso) => {
    setCursosAbiertos((abiertosActuales) => ({
      ...abiertosActuales,
      [curso]: !abiertosActuales[curso],
    }))
  }

  const cambiarPagina = (curso, pagina) => {
    setPaginasPorCurso((paginasActuales) => ({
      ...paginasActuales,
      [curso]: pagina,
    }))
  }

  const obtenerPaginasVisibles = (totalPaginas, paginaActual) => {
    if (totalPaginas <= 5) {
      return Array.from({ length: totalPaginas }, (_, index) => index + 1)
    }

    const paginas = [1]
    const inicio = Math.max(2, paginaActual - 1)
    const fin = Math.min(totalPaginas - 1, paginaActual + 1)

    if (inicio > 2) paginas.push('...')
    for (let pagina = inicio; pagina <= fin; pagina += 1) {
      paginas.push(pagina)
    }
    if (fin < totalPaginas - 1) paginas.push('...')

    if (!paginas.includes(totalPaginas)) paginas.push(totalPaginas)
    return paginas
  }

  return (
    <div className="estudiantes-profesor__report">
      <div className="estudiantes-profesor__stats">
        <div className="estudiantes-profesor__stat">
          <span className="estudiantes-profesor__label">Cursos</span>
          {cursosUnicos.length > 0 ? (
            <ul className="estudiantes-profesor__list">
              {cursosUnicos.map((curso, index) => (
                <li key={`${curso}-${index}`}>{curso}</li>
              ))}
            </ul>
          ) : (
            <p className="estudiantes-profesor__empty">No hay cursos asignados</p>
          )}
        </div>

        <div className="estudiantes-profesor__stat estudiantes-profesor__stat--total">
          <span className="estudiantes-profesor__label">Total de estudiantes</span>
          <strong>{totalEstudiantes}</strong>
        </div>
      </div>

      {datos.length > 0 ? (
        <div className="estudiantes-profesor__acordeon">
          {cursosUnicos.map((curso) => {
            const estudiantesCurso = cursosAgrupados
              .get(curso)
              .filter((dat) => Boolean(dat.estudiante))
            const totalPaginasCurso = Math.ceil(estudiantesCurso.length / POR_PAGINA)
            const paginaActual = Number(paginasPorCurso[curso]) || 1
            const indiceInicial = (paginaActual - 1) * POR_PAGINA
            const estudiantesPagina = estudiantesCurso.slice(
              indiceInicial,
              indiceInicial + POR_PAGINA,
            )
            const estaAbierto = Boolean(cursosAbiertos[curso])
            const panelId = `estudiantes-profesor-${String(curso).replace(/[^a-zA-Z0-9_-]/g, '-')}`

            return (
              <section className="estudiantes-profesor__curso" key={curso}>
                <button
                  type="button"
                  className="estudiantes-profesor__curso-toggle"
                  aria-expanded={estaAbierto}
                  aria-controls={panelId}
                  onClick={() => alternarCurso(curso)}
                >
                  <span className="estudiantes-profesor__curso-nombre">{curso}</span>
                  <span className="estudiantes-profesor__curso-cantidad">
                    {estudiantesCurso.length}{' '}
                    {estudiantesCurso.length === 1 ? 'estudiante' : 'estudiantes'}
                  </span>
                  <span
                    className={`estudiantes-profesor__curso-flecha${estaAbierto ? ' is-open' : ''}`}
                    aria-hidden="true"
                  />
                </button>

                <div
                  id={panelId}
                  className={`estudiantes-profesor__curso-panel${estaAbierto ? ' is-open' : ''}`}
                >
                  {estudiantesCurso.length === 0 ? (
                    <p className="estudiantes-profesor__empty">
                      Este curso aún no tiene estudiantes
                    </p>
                  ) : (
                    <>
                      <div className="table-responsive table-estudiantes-profesor__wrapper">
                        <table className="table table-estudiantes-profesor__table">
                          <thead>
                            <tr>
                              <th className="table-estudiantes-profesor__head">Nro</th>
                              <th className="table-estudiantes-profesor__head">Estudiante</th>
                              <th className="table-estudiantes-profesor__head">Teléfono</th>
                              <th className="table-estudiantes-profesor__head">Dirección</th>
                              <th className="table-estudiantes-profesor__head">
                                Fecha de inscripción
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {estudiantesPagina.map((dat, index) => (
                              <tr
                                className="table-estudiantes-profesor__row"
                                key={
                                  dat.id_inscripcion ||
                                  `${curso}-${indiceInicial + index}-${dat.estudiante}`
                                }
                              >
                                <td className="table-estudiantes-profesor__cell">
                                  #{indiceInicial + index + 1}
                                </td>
                                <td className="table-estudiantes-profesor__cell">
                                  {dat.estudiante}
                                </td>
                                <td className="table-estudiantes-profesor__cell">
                                  {dat.telefono_estudiante || '---'}
                                </td>
                                <td className="table-estudiantes-profesor__cell">
                                  {dat.direccion || '---'}
                                </td>
                                <td className="table-estudiantes-profesor__cell">
                                  {dat.fecha_inscripcion
                                    ? new Date(dat.fecha_inscripcion).toLocaleDateString()
                                    : '---'}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {estudiantesCurso.length > POR_PAGINA && (
                        <nav
                          className="estudiantes-profesor__paginacion"
                          aria-label={`Paginación de estudiantes de ${curso}`}
                        >
                          <div className="estudiantes-profesor__paginacion-info">
                            Mostrando {indiceInicial + 1}–
                            {Math.min(indiceInicial + POR_PAGINA, estudiantesCurso.length)} de{' '}
                            {estudiantesCurso.length} estudiantes
                          </div>
                          <div className="estudiantes-profesor__paginacion-lista">
                            <button
                              type="button"
                              className="estudiantes-profesor__paginacion-boton"
                              aria-label={`Página anterior de ${curso}`}
                              disabled={paginaActual === 1}
                              onClick={() => cambiarPagina(curso, paginaActual - 1)}
                            >
                              Anterior
                            </button>
                            {obtenerPaginasVisibles(totalPaginasCurso, paginaActual).map(
                              (pagina, index) =>
                                pagina === '...' ? (
                                  <span
                                    className="estudiantes-profesor__paginacion-ellipsis"
                                    key={`ellipsis-${index}`}
                                    aria-hidden="true"
                                  >
                                    …
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    className={`estudiantes-profesor__paginacion-boton${
                                      pagina === paginaActual
                                        ? ' estudiantes-profesor__paginacion-boton--activo'
                                        : ''
                                    }`}
                                    key={pagina}
                                    aria-current={pagina === paginaActual ? 'page' : undefined}
                                    onClick={() => cambiarPagina(curso, pagina)}
                                  >
                                    {pagina}
                                  </button>
                                ),
                            )}
                            <button
                              type="button"
                              className="estudiantes-profesor__paginacion-boton"
                              aria-label={`Página siguiente de ${curso}`}
                              disabled={paginaActual === totalPaginasCurso}
                              onClick={() => cambiarPagina(curso, paginaActual + 1)}
                            >
                              Siguiente
                            </button>
                          </div>
                        </nav>
                      )}
                    </>
                  )}
                </div>
              </section>
            )
          })}
        </div>
      ) : (
        <p className="estudiantes-profesor__empty">No hay estudiantes asignados</p>
      )}
    </div>
  )
}

export default TableEstudianteProfesor
