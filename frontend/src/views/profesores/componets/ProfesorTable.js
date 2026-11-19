import {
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
import { SectionCard, StatusBadge, LoadingState, EmptyState } from '../../../components'

const ProfesorTable = ({
  profesor,
  onRegistrarProfesor,
  seleccionarProfesor,
  eliminarProfesor,
  profesorParaEliminar,
  cancelarEliminacion,
  confirmarEliminacion,
  accionEnProceso,
  cargando,
  ejecutarHabilitarUsuario,
  cargarProfesor,
}) => {
  const [filtroAbierto, setFiltroAbierto] = useState(null)
  const [filtrosColumna, setFiltrosColumna] = useState({ estado: 'Activo' })
  const [paginaActual, setPaginaActual] = useState(1)
  const [registrosPorPagina, setRegistrosPorPagina] = useState(10)
  const obtenerNombreCompleto = (profe) =>
    [profe.nombre, profe.a_paterno, profe.a_materno].filter(Boolean).join(' ')
  const normalizarTexto = (texto) =>
    String(texto || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
  const estadosProfesor = [...new Set(profesor.map((profe) => profe.estado || 'Sin estado'))]
  const profesoresFiltrados = profesor.filter((profe) => {
    const coincideProfesor = normalizarTexto(obtenerNombreCompleto(profe)).includes(
      normalizarTexto(filtrosColumna.profesor),
    )
    const coincideCi = normalizarTexto(profe.ci).includes(normalizarTexto(filtrosColumna.ci))
    const coincideTelefono = normalizarTexto(profe.telefono).includes(
      normalizarTexto(filtrosColumna.telefono),
    )
    const coincideEmail = normalizarTexto(profe.email).includes(
      normalizarTexto(filtrosColumna.email),
    )
    const coincideEspecialidad = normalizarTexto(profe.especialidad).includes(
      normalizarTexto(filtrosColumna.especialidad),
    )
    const coincideRegistro =
      !filtrosColumna.registro ||
      (() => {
        const fecha = new Date(profe.fecha_registro)
        if (Number.isNaN(fecha.getTime())) return false
        const anio = fecha.getFullYear()
        const mes = String(fecha.getMonth() + 1).padStart(2, '0')
        const dia = String(fecha.getDate()).padStart(2, '0')
        return `${anio}-${mes}-${dia}` === filtrosColumna.registro
      })()
    const coincideEstado =
      !filtrosColumna.estado ||
      normalizarTexto(profe.estado || 'Sin estado') === normalizarTexto(filtrosColumna.estado)

    return (
      coincideProfesor &&
      coincideCi &&
      coincideTelefono &&
      coincideEmail &&
      coincideEspecialidad &&
      coincideRegistro &&
      coincideEstado
    )
  })

  const actualizarFiltroColumna = (columna, valor) => {
    setFiltrosColumna((filtrosActuales) => ({ ...filtrosActuales, [columna]: valor }))
  }

  const renderEncabezadoFiltrable = (titulo, columna, tipo = 'text') => (
    <CTableHeaderCell scope="col" className="table-profesor__head">
      <div className="table-profesor__heading">
        <span>{titulo}</span>
        <button
          type="button"
          className={`table-profesor__filter-toggle${filtrosColumna[columna] ? ' is-active' : ''}`}
          onClick={() => setFiltroAbierto(filtroAbierto === columna ? null : columna)}
          aria-label={`${filtroAbierto === columna ? 'Cerrar' : 'Abrir'} filtro de ${titulo}`}
          aria-expanded={filtroAbierto === columna}
          title={`Filtrar ${titulo}`}
        >
          <CIcon icon={tipo === 'select' ? cilFilter : cilSearch} />
        </button>
      </div>
      {filtroAbierto === columna && (
        <div className="table-profesor__filter-control">
          {tipo === 'select' ? (
            <CFormSelect
              value={filtrosColumna[columna] || ''}
              onChange={(event) => actualizarFiltroColumna(columna, event.target.value)}
              aria-label={`Filtrar por ${titulo}`}
              size="sm"
            >
              <option value="">Todos los estados</option>
              {estadosProfesor.map((estado) => (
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
            />
          )}
        </div>
      )}
    </CTableHeaderCell>
  )

  const profesoresVisibles = profesoresFiltrados
  const totalFiltrado = profesoresVisibles.length
  const totalPaginas = Math.ceil(totalFiltrado / registrosPorPagina)
  const indiceInicial = (paginaActual - 1) * registrosPorPagina
  const profesoresPagina = profesoresVisibles.slice(
    indiceInicial,
    indiceInicial + registrosPorPagina,
  )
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

  return (
    <SectionCard
      actions={
        <div className="profesor-table__section-header">
          <h2 className="bm-section-card-title profesor-table__section-title">
            Profesores registrados
          </h2>
          <div className="profesor-table__section-summary">
            <p className="bm-section-card-description mb-0">
              {profesor.length} profesor{profesor.length === 1 ? '' : 'es'} en el sistema
            </p>
            <CButton color="primary" onClick={onRegistrarProfesor} className="profesores-page__cta">
              Registrar Profesor
            </CButton>
          </div>
        </div>
      }
    >
      {cargando ? (
        <LoadingState label="Cargando profesores..." />
      ) : profesor.length === 0 ? (
        <EmptyState
          title="No hay profesores registrados"
          description="Los profesores que agregues aparecerán aquí."
        />
      ) : (
        <div className="table-responsive table-profesor__wrapper">
          <CTable align="middle" hover className="table-profesor__table">
            <CTableHead>
              <CTableRow>
                <CTableHeaderCell scope="col" className="table-profesor__head">
                  Nro
                </CTableHeaderCell>
                {renderEncabezadoFiltrable('Profesor', 'profesor')}
                {renderEncabezadoFiltrable('CI', 'ci')}
                {renderEncabezadoFiltrable('Teléfono', 'telefono')}
                {renderEncabezadoFiltrable('Email', 'email', 'search')}
                {renderEncabezadoFiltrable('Especialidad', 'especialidad')}
                {renderEncabezadoFiltrable('Registro', 'registro', 'date')}
                {renderEncabezadoFiltrable('Estado', 'estado', 'select')}
                <CTableHeaderCell scope="col" className="table-profesor__head text-end">
                  Acciones
                </CTableHeaderCell>
              </CTableRow>
            </CTableHead>
            <CTableBody>
              {profesoresVisibles.length === 0 ? (
                <CTableRow>
                  <CTableDataCell colSpan={9} className="table-profesor__empty-results">
                    No se encontraron coincidencias
                  </CTableDataCell>
                </CTableRow>
              ) : (
                profesoresPagina.map((profe, index) => (
                  <CTableRow key={profe.id_profesor} className="table-profesor__row">
                    <CTableDataCell className="table-profesor__cell text-body-secondary">
                      #{indiceInicial + index + 1}
                    </CTableDataCell>
                    <CTableDataCell className="table-profesor__cell">
                      <strong>
                        {profe.nombre} {profe.a_paterno} {profe.a_materno}
                      </strong>
                    </CTableDataCell>
                    <CTableDataCell className="table-profesor__cell">{profe.ci}</CTableDataCell>
                    <CTableDataCell className="table-profesor__cell">
                      {profe.telefono}
                    </CTableDataCell>
                    <CTableDataCell className="table-profesor__cell">
                      {profe.email || 'Sin email'}
                    </CTableDataCell>
                    <CTableDataCell className="table-profesor__cell">
                      {profe.especialidad || 'Sin especialidad'}
                    </CTableDataCell>
                    <CTableDataCell className="table-profesor__cell">
                      {profe.fecha_registro
                        ? new Date(profe.fecha_registro).toLocaleDateString()
                        : '---'}
                    </CTableDataCell>
                    <CTableDataCell className="table-profesor__cell">
                      <StatusBadge status={profe.estado || 'inactivo'}>
                        {profe.estado || 'Sin estado'}
                      </StatusBadge>
                    </CTableDataCell>
                    <CTableDataCell className="table-profesor__cell text-end">
                      <CButtonGroup size="sm">
                        <CButton
                          color="primary"
                          variant="outline"
                          onClick={() => seleccionarProfesor(profe)}
                          className="profesor-table__action"
                        >
                          Editar
                        </CButton>
                        {profe.estado === 'Activo' ? (
                          <CButton
                            color="danger"
                            variant="outline"
                            onClick={() => eliminarProfesor(profe.id_profesor)}
                            className="profesor-table__action"
                          >
                            Eliminar
                          </CButton>
                        ) : (
                          <CButton
                            color="danger"
                            variant="outline"
                            onClick={async () => {
                              ejecutarHabilitarUsuario(profe.id_cuenta)
                              await cargarProfesor()
                            }}
                            className="profesor-table__action"
                          >
                            Habilitar
                          </CButton>
                        )}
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
                aria-label="Paginación de profesores"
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
                  profesores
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
        visible={Boolean(profesorParaEliminar)}
        onClose={cancelarEliminacion}
        alignment="center"
      >
        <CModalHeader>
          <CModalTitle>Eliminar profesor</CModalTitle>
        </CModalHeader>
        <CModalBody>Esta acción eliminará el registro del profesor. ¿Deseas continuar?</CModalBody>
        <CModalFooter>
          <CButton
            color="secondary"
            variant="outline"
            onClick={cancelarEliminacion}
            disabled={Boolean(accionEnProceso)}
          >
            Cancelar
          </CButton>
          <CButton
            color="danger"
            onClick={confirmarEliminacion}
            disabled={Boolean(accionEnProceso)}
          >
            {accionEnProceso === 'eliminar' ? (
              <>
                <CSpinner size="sm" className="me-1" /> Procesando
              </>
            ) : (
              'Sí, eliminar'
            )}
          </CButton>
        </CModalFooter>
      </CModal>
    </SectionCard>
  )
}

export default ProfesorTable
