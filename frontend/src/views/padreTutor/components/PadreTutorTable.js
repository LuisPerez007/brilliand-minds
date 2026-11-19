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
import { EmptyState, LoadingState, SectionCard, StatusBadge } from '../../../components'

const PadreTutorTable = ({
  padresTutores,
  onRegistrarPadreTutor,
  seleccionarPadreTutor,
  eliminarPadreTutor,
  padreTutorParaEliminar,
  cancelarEliminacion,
  confirmarEliminacion,
  accionEnProceso,
  cargando,
}) => {
  const [filtroAbierto, setFiltroAbierto] = useState(null)
  const [filtrosColumna, setFiltrosColumna] = useState({ estado: 'Activo' })
  const [paginaActual, setPaginaActual] = useState(1)
  const [registrosPorPagina, setRegistrosPorPagina] = useState(10)
  const obtenerNombreCompleto = (padreTutor) =>
    [
      padreTutor.nombre,
      padreTutor.apellidoPaterno ?? padreTutor.a_paterno,
      padreTutor.apellidoMaterno ?? padreTutor.a_materno,
    ]
      .filter(Boolean)
      .join(' ')
  const normalizarTexto = (texto) =>
    String(texto || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
  const estadosDisponibles = [
    ...new Set(padresTutores.map((padreTutor) => padreTutor.estado || 'Sin estado')),
  ]
  const padresTutoresFiltrados = padresTutores.filter((padreTutor) => {
    const coincideId = String(padreTutor.id_tutor ?? '').includes(filtrosColumna.id || '')
    const coincideNombre = normalizarTexto(obtenerNombreCompleto(padreTutor)).includes(
      normalizarTexto(filtrosColumna.nombre),
    )
    const coincideCi = normalizarTexto(padreTutor.ci).includes(normalizarTexto(filtrosColumna.ci))
    const coincideTelefono = normalizarTexto(padreTutor.telefono).includes(
      normalizarTexto(filtrosColumna.telefono),
    )
    const coincideDireccion = normalizarTexto(padreTutor.direccion).includes(
      normalizarTexto(filtrosColumna.direccion),
    )
    const coincideEstado =
      !filtrosColumna.estado ||
      normalizarTexto(padreTutor.estado || 'Sin estado') === normalizarTexto(filtrosColumna.estado)

    return (
      coincideId &&
      coincideNombre &&
      coincideCi &&
      coincideTelefono &&
      coincideDireccion &&
      coincideEstado
    )
  })
  const padresTutoresVisibles = padresTutoresFiltrados
  const totalFiltrado = padresTutoresVisibles.length
  const totalPaginas = Math.ceil(totalFiltrado / registrosPorPagina)
  const indiceInicial = (paginaActual - 1) * registrosPorPagina
  const padresTutoresPagina = padresTutoresVisibles.slice(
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

  const actualizarFiltroColumna = (columna, valor) => {
    setFiltrosColumna((filtrosActuales) => ({ ...filtrosActuales, [columna]: valor }))
  }

  const renderEncabezadoFiltrable = (titulo, columna, tipo = 'text') => (
    <CTableHeaderCell scope="col" className="table-tutor__head">
      <div className="table-tutor__heading">
        <span>{titulo}</span>
        <button
          type="button"
          className={`table-tutor__filter-toggle${filtrosColumna[columna] ? ' is-active' : ''}`}
          onClick={() => setFiltroAbierto(filtroAbierto === columna ? null : columna)}
          aria-label={`${filtroAbierto === columna ? 'Cerrar' : 'Abrir'} filtro de ${titulo}`}
          aria-expanded={filtroAbierto === columna}
          title={`Filtrar ${titulo}`}
        >
          <CIcon icon={tipo === 'select' ? cilFilter : cilSearch} />
        </button>
      </div>
      {filtroAbierto === columna && (
        <div className="table-tutor__filter-control">
          {tipo === 'select' ? (
            <CFormSelect
              value={filtrosColumna[columna] || ''}
              onChange={(event) => actualizarFiltroColumna(columna, event.target.value)}
              aria-label={`Filtrar por ${titulo}`}
              size="sm"
            >
              <option value="">Todos los estados</option>
              {estadosDisponibles.map((estado) => (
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

  return (
    <SectionCard
      actions={
        <div className="tutor-table__section-header">
          <h2 className="bm-section-card-title tutor-table__section-title">
            Familiares registrados
          </h2>
          <div className="tutor-table__section-summary">
            <p className="bm-section-card-description mb-0">
              {padresTutores.length} padre{padresTutores.length === 1 ? '' : 's'} o tutor
              {padresTutores.length === 1 ? '' : 'es'} en el sistema
            </p>
            <CButton color="primary" onClick={onRegistrarPadreTutor} className="tutor-page__cta">
              Registrar Padre o Tutor
            </CButton>
          </div>
        </div>
      }
    >
      {cargando ? (
        <LoadingState label="Cargando padres y tutores..." />
      ) : padresTutores.length === 0 ? (
        <EmptyState
          title="No hay padres o tutores registrados"
          description="Los registros que agregues aparecerán aquí."
        />
      ) : (
        <div className="table-responsive table-tutor__wrapper">
          <CTable align="middle" hover className="table-tutor__table">
            <CTableHead>
              <CTableRow>
                {renderEncabezadoFiltrable('ID', 'id', 'number')}
                {renderEncabezadoFiltrable('Nombre completo', 'nombre')}
                {renderEncabezadoFiltrable('CI', 'ci')}
                {renderEncabezadoFiltrable('Teléfono', 'telefono')}
                {renderEncabezadoFiltrable('Dirección', 'direccion')}
                {renderEncabezadoFiltrable('Estado', 'estado', 'select')}
                <CTableHeaderCell scope="col" className="table-tutor__head text-end">
                  Acciones
                </CTableHeaderCell>
              </CTableRow>
            </CTableHead>
            <CTableBody>
              {padresTutoresVisibles.length === 0 ? (
                <CTableRow>
                  <CTableDataCell colSpan={7} className="table-tutor__empty-results">
                    No se encontraron coincidencias
                  </CTableDataCell>
                </CTableRow>
              ) : (
                padresTutoresPagina.map((padreTutor) => (
                  <CTableRow key={padreTutor.id_tutor} className="table-tutor__row">
                    <CTableDataCell className="table-tutor__cell text-body-secondary">
                      #{padreTutor.id_tutor}
                    </CTableDataCell>
                    <CTableDataCell className="table-tutor__cell">
                      <strong>{obtenerNombreCompleto(padreTutor)}</strong>
                    </CTableDataCell>
                    <CTableDataCell className="table-tutor__cell">{padreTutor.ci}</CTableDataCell>
                    <CTableDataCell className="table-tutor__cell">
                      {padreTutor.telefono}
                    </CTableDataCell>
                    <CTableDataCell className="table-tutor__cell">
                      {padreTutor.direccion || 'Sin dirección'}
                    </CTableDataCell>
                    <CTableDataCell className="table-tutor__cell">
                      <StatusBadge status={padreTutor.estado || 'inactivo'}>
                        {padreTutor.estado || 'Sin estado'}
                      </StatusBadge>
                    </CTableDataCell>
                    <CTableDataCell className="table-tutor__cell text-end">
                      <CButtonGroup size="sm">
                        <CButton
                          color="primary"
                          variant="outline"
                          onClick={() => seleccionarPadreTutor(padreTutor)}
                          className="tutor-table__action"
                        >
                          Editar
                        </CButton>
                        <CButton
                          color="danger"
                          variant="outline"
                          onClick={() => eliminarPadreTutor(padreTutor.id_tutor)}
                          className="tutor-table__action"
                        >
                          {padreTutor.estado === 'Activo' ? 'Eliminar' : 'Habilitar'}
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
                aria-label="Paginación de padres y tutores"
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
                  padres o tutores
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
        visible={Boolean(padreTutorParaEliminar)}
        onClose={cancelarEliminacion}
        alignment="center"
      >
        <CModalHeader>
          <CModalTitle>Eliminar padre o tutor</CModalTitle>
        </CModalHeader>
        <CModalBody>Esta acción cambiará el estado del padre/tutor. ¿Deseas continuar?</CModalBody>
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
              'Sí, actualizar'
            )}
          </CButton>
        </CModalFooter>
      </CModal>
    </SectionCard>
  )
}

export default PadreTutorTable
