import {
  CAlert,
  CButton,
  CButtonGroup,
  CFormInput,
  CFormSelect,
  CPagination,
  CPaginationItem,
  CModal,
  CModalBody,
  CModalFooter,
  CModalHeader,
  CModalTitle,
  CSpinner,
  CTable,
  CTableBody,
  CTableDataCell,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilFilter, cilSearch } from '@coreui/icons'
import { useEffect, useState } from 'react'
import { SectionCard, StatusBadge } from '../../../../components'

const TableControlPagosEstudiante = ({
  listaEstudiantesNoPagados,
  padresTutores,
  estudiantes,
  marcarInscripcionComoPagada,
  pagoEnProceso,
}) => {
  const pagosPendientes = (listaEstudiantesNoPagados ?? []).filter(
    (pago) =>
      String(pago.estado_pago || '')
        .trim()
        .toUpperCase() === 'PENDIENTE',
  )
  const [tutorSeleccionado, setTutorSeleccionado] = useState(null)
  const [filtroAbierto, setFiltroAbierto] = useState(null)
  const [filtrosColumna, setFiltrosColumna] = useState({ estado: 'PENDIENTE' })
  const [paginaActual, setPaginaActual] = useState(1)
  const [registrosPorPagina, setRegistrosPorPagina] = useState(10)
  const normalizarTexto = (texto) =>
    String(texto || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
  const estadosPago = ['PENDIENTE']
  const pagosFiltrados = pagosPendientes.filter((pago) => {
    const coincideFecha =
      !filtrosColumna.inscripcion ||
      (() => {
        const fecha = new Date(pago.fecha_inscripcion)
        if (Number.isNaN(fecha.getTime())) return false
        const anio = fecha.getFullYear()
        const mes = String(fecha.getMonth() + 1).padStart(2, '0')
        const dia = String(fecha.getDate()).padStart(2, '0')
        return `${anio}-${mes}-${dia}` === filtrosColumna.inscripcion
      })()
    const coincideEstudiante = normalizarTexto(pago.estudiante).includes(
      normalizarTexto(filtrosColumna.estudiante),
    )
    const coincideCi = String(pago.ci ?? '').includes(filtrosColumna.ci || '')
    const coincideDireccion = normalizarTexto(pago.direccion).includes(
      normalizarTexto(filtrosColumna.direccion),
    )
    const coincideTelefono = normalizarTexto(pago.telefono).includes(
      normalizarTexto(filtrosColumna.telefono),
    )
    const coincideCurso = normalizarTexto(pago.curso || pago.materia).includes(
      normalizarTexto(filtrosColumna.curso),
    )
    const coincideCosto = String(pago.costo ?? '').includes(filtrosColumna.costo || '')
    const coincideEstado =
      !filtrosColumna.estado ||
      normalizarTexto(pago.estado_pago || 'pendiente') === normalizarTexto(filtrosColumna.estado)

    return (
      coincideFecha &&
      coincideEstudiante &&
      coincideCi &&
      coincideDireccion &&
      coincideTelefono &&
      coincideCurso &&
      coincideCosto &&
      coincideEstado
    )
  })
  const totalFiltrado = pagosFiltrados.length
  const totalPaginas = Math.ceil(totalFiltrado / registrosPorPagina)
  const indiceInicial = (paginaActual - 1) * registrosPorPagina
  const pagosPagina = pagosFiltrados.slice(indiceInicial, indiceInicial + registrosPorPagina)
  const paginaInicial = Math.max(1, paginaActual - 2)
  const paginaFinal = Math.min(totalPaginas, paginaActual + 2)
  const paginasVisibles = Array.from(
    { length: Math.max(0, paginaFinal - paginaInicial + 1) },
    (_, index) => paginaInicial + index,
  )

  const [filtrosPrevios, setFiltrosPrevios] = useState(filtrosColumna)
  if (filtrosPrevios !== filtrosColumna) {
    setFiltrosPrevios(filtrosColumna)
    setPaginaActual(1)
  }

  const ultimaPagina = Math.max(1, totalPaginas)
  if (paginaActual > ultimaPagina) {
    setPaginaActual(ultimaPagina)
  }

  const actualizarFiltroColumna = (columna, valor) => {
    setFiltrosColumna((filtrosActuales) => ({ ...filtrosActuales, [columna]: valor }))
  }

  const renderEncabezadoFiltrable = (titulo, columna, tipo = 'text') => (
    <CTableHeaderCell scope="col" className="table-pago__head">
      <div className="table-pago__heading">
        <span>{titulo}</span>
        <button
          type="button"
          className={`table-pago__filter-toggle${filtrosColumna[columna] ? ' is-active' : ''}`}
          onClick={() => setFiltroAbierto(filtroAbierto === columna ? null : columna)}
          aria-label={`${filtroAbierto === columna ? 'Cerrar' : 'Abrir'} filtro de ${titulo}`}
          aria-expanded={filtroAbierto === columna}
          title={`Filtrar ${titulo}`}
        >
          <CIcon icon={tipo === 'select' ? cilFilter : cilSearch} />
        </button>
      </div>
      {filtroAbierto === columna && (
        <div className="table-pago__filter-control">
          {tipo === 'select' ? (
            <CFormSelect
              value={filtrosColumna[columna] || ''}
              onChange={(event) => actualizarFiltroColumna(columna, event.target.value)}
              aria-label={`Filtrar por ${titulo}`}
              size="sm"
            >
              <option value="">Todos los estados</option>
              {estadosPago.map((estado) => (
                <option key={estado} value={estado}>
                  {String(estado).charAt(0).toLocaleUpperCase() + String(estado).slice(1)}
                </option>
              ))}
            </CFormSelect>
          ) : (
            <CFormInput
              type={tipo}
              value={filtrosColumna[columna] || ''}
              onChange={(event) => actualizarFiltroColumna(columna, event.target.value)}
              aria-label={`Filtrar por ${titulo}`}
              placeholder={`Filtrar ${titulo.toLocaleLowerCase()}`}
              size="sm"
              step={tipo === 'number' ? 'any' : undefined}
            />
          )}
        </div>
      )}
    </CTableHeaderCell>
  )

  const obtenerTutor = (estudiante) => {
    const tutorIncluido = estudiante.tutor || estudiante.padreTutor || estudiante.padre_tutor
    if (tutorIncluido) return tutorIncluido

    const estudianteRegistrado = estudiantes.find(
      (item) => String(item.id_estudiante) === String(estudiante.id_estudiante),
    )
    const idTutor =
      estudiante.idTutor ||
      estudiante.id_tutor ||
      estudianteRegistrado?.idTutor ||
      estudianteRegistrado?.id_tutor
    return padresTutores.find(
      (padreTutor) => String(padreTutor.id_tutor || padreTutor.idTutor) === String(idTutor),
    )
  }

  const abrirTutor = (estudiante) => {
    setTutorSeleccionado(obtenerTutor(estudiante) || { noAsignado: true })
  }

  return (
    <SectionCard
      title="Pagos pendientes"
      description={`${pagosPendientes.length} inscripción${pagosPendientes.length === 1 ? '' : 'es'} pendiente${pagosPendientes.length === 1 ? '' : 's'}`}
      className="pagos-card__wrapper text-body"
    >
      {pagosPendientes.length === 0 ? (
        <div className="bm-table-empty pagos-table__empty">
          <strong>No hay pagos pendientes</strong>
          <span>Las inscripciones pendientes de pago aparecerán aquí.</span>
        </div>
      ) : (
        <div className="table-responsive table-pago__wrapper">
          <CTable align="middle" hover className="table-pago__table">
            <CTableHead color="dark">
              <CTableRow>
                {renderEncabezadoFiltrable('Inscripción', 'inscripcion', 'date')}
                {renderEncabezadoFiltrable('Estudiante', 'estudiante')}
                {renderEncabezadoFiltrable('CI', 'ci', 'number')}
                {renderEncabezadoFiltrable('Dirección', 'direccion')}
                {renderEncabezadoFiltrable('Teléfono', 'telefono', 'search')}
                {renderEncabezadoFiltrable('Curso', 'curso')}
                {renderEncabezadoFiltrable('Costo', 'costo', 'number')}
                {renderEncabezadoFiltrable('Estado', 'estado', 'select')}
                <CTableHeaderCell scope="col" className="table-pago__head text-end">
                  Acciones
                </CTableHeaderCell>
              </CTableRow>
            </CTableHead>

            <CTableBody>
              {pagosFiltrados.length === 0 ? (
                <CTableRow>
                  <CTableDataCell colSpan={9} className="table-pago__empty-results">
                    No se encontraron coincidencias
                  </CTableDataCell>
                </CTableRow>
              ) : (
                pagosPagina.map((noPagado) => (
                  <CTableRow key={noPagado.id_inscripcion} className="table-pago__row">
                    <CTableDataCell className="table-pago__cell">
                      {new Date(noPagado.fecha_inscripcion).toLocaleDateString()}
                    </CTableDataCell>

                    <CTableDataCell className="table-pago__cell">
                      <strong>{noPagado.estudiante}</strong>
                    </CTableDataCell>

                    <CTableDataCell className="table-pago__cell">{noPagado.ci}</CTableDataCell>

                    <CTableDataCell className="table-pago__cell bm-table-description">
                      {noPagado.direccion}
                    </CTableDataCell>

                    <CTableDataCell className="table-pago__cell">
                      {noPagado.telefono}
                    </CTableDataCell>

                    <CTableDataCell className="table-pago__cell">
                      {noPagado.curso || noPagado.materia}
                    </CTableDataCell>

                    <CTableDataCell className="table-pago__cell">
                      Bs. {noPagado.costo}
                    </CTableDataCell>

                    <CTableDataCell className="table-pago__cell">
                      <StatusBadge status={noPagado.estado_pago || 'pendiente'}>
                        {noPagado.estado_pago || 'Pendiente'}
                      </StatusBadge>
                    </CTableDataCell>

                    <CTableDataCell className="table-pago__cell text-end">
                      <CButtonGroup size="sm">
                        <CButton
                          color="info"
                          variant="outline"
                          onClick={() => abrirTutor(noPagado)}
                          disabled={Boolean(pagoEnProceso)}
                          className="pago-table__action"
                        >
                          Ver tutor
                        </CButton>
                        <CButton
                          color="success"
                          disabled={Boolean(pagoEnProceso)}
                          onClick={() =>
                            marcarInscripcionComoPagada(noPagado, obtenerTutor(noPagado))
                          }
                          className="pago-table__action"
                        >
                          {pagoEnProceso === noPagado.id_inscripcion ? (
                            <>
                              <CSpinner size="sm" className="me-1" /> Procesando
                            </>
                          ) : (
                            'Pagar'
                          )}
                        </CButton>
                      </CButtonGroup>
                    </CTableDataCell>
                  </CTableRow>
                ))
              )}
            </CTableBody>
          </CTable>
          {totalFiltrado > 0 && (
            <div className="d-flex flex-column align-items-center gap-2 mt-3">
              <CPagination
                aria-label="Paginación de pagos pendientes"
                size="sm"
                className="mb-0 flex-wrap justify-content-center"
              >
                <CPaginationItem
                  disabled={paginaActual === 1}
                  onClick={() => setPaginaActual((pagina) => Math.max(1, pagina - 1))}
                >
                  Anterior
                </CPaginationItem>
                {paginasVisibles.map((pagina) => (
                  <CPaginationItem
                    key={pagina}
                    active={pagina === paginaActual}
                    onClick={() => setPaginaActual(pagina)}
                  >
                    {pagina}
                  </CPaginationItem>
                ))}
                <CPaginationItem
                  disabled={paginaActual === totalPaginas}
                  onClick={() => setPaginaActual((pagina) => Math.min(totalPaginas, pagina + 1))}
                >
                  Siguiente
                </CPaginationItem>
              </CPagination>
              <div className="d-flex flex-wrap justify-content-center align-items-center gap-2 text-body-secondary">
                <span>
                  Mostrando {Math.min(indiceInicial + 1, totalFiltrado)}-
                  {Math.min(indiceInicial + registrosPorPagina, totalFiltrado)} de {totalFiltrado}{' '}
                  pagos pendientes
                </span>
                <CFormSelect
                  size="sm"
                  className="w-auto text-body"
                  aria-label="Registros por página"
                  value={registrosPorPagina}
                  onChange={(event) => {
                    setRegistrosPorPagina(Number(event.target.value))
                    setPaginaActual(1)
                  }}
                >
                  <option value={10}>10 por página</option>
                  <option value={15}>15 por página</option>
                  <option value={25}>25 por página</option>
                </CFormSelect>
              </div>
            </div>
          )}
        </div>
      )}
      <CModal
        visible={Boolean(tutorSeleccionado)}
        onClose={() => setTutorSeleccionado(null)}
        alignment="center"
      >
        <CModalHeader closeButton>
          <CModalTitle>Datos del padre o tutor</CModalTitle>
        </CModalHeader>
        <CModalBody>
          {tutorSeleccionado?.noAsignado ? (
            <CAlert color="warning" className="mb-0">
              Este estudiante no tiene un padre o tutor asignado.
            </CAlert>
          ) : (
            <dl className="row mb-0">
              <dt className="col-sm-4">Nombre completo</dt>
              <dd className="col-sm-8">
                {[
                  tutorSeleccionado?.nombre,
                  tutorSeleccionado?.apellidoPaterno || tutorSeleccionado?.a_paterno,
                  tutorSeleccionado?.apellidoMaterno || tutorSeleccionado?.a_materno,
                ]
                  .filter(Boolean)
                  .join(' ') || 'Sin información'}
              </dd>
              <dt className="col-sm-4">CI</dt>
              <dd className="col-sm-8">{tutorSeleccionado?.ci || 'Sin información'}</dd>
              <dt className="col-sm-4">Teléfono</dt>
              <dd className="col-sm-8">{tutorSeleccionado?.telefono || 'Sin información'}</dd>
              <dt className="col-sm-4">Dirección</dt>
              <dd className="col-sm-8">{tutorSeleccionado?.direccion || 'Sin información'}</dd>
            </dl>
          )}
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" variant="outline" onClick={() => setTutorSeleccionado(null)}>
            Cerrar
          </CButton>
        </CModalFooter>
      </CModal>
    </SectionCard>
  )
}

export default TableControlPagosEstudiante
