import {
  CBadge,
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
import { useState } from 'react'
import { SectionCard, StatusBadge, LoadingState, EmptyState } from '../../../../components'

const AdministradorTable = ({
  administradores,
  onRegistrarAdministrador,
  seleccionarAdministrador,
  solicitarBaja,
  administradorParaBaja,
  cancelarBaja,
  confirmarBaja,
  activarAdministradorPorId,
  accionEnProceso,
  cargando,
}) => {
  const [filtroAbierto, setFiltroAbierto] = useState(null)
  const [filtrosColumna, setFiltrosColumna] = useState({ estado: 'Activo' })
  const [paginaActual, setPaginaActual] = useState(1)
  const [registrosPorPagina, setRegistrosPorPagina] = useState(10)

  const obtenerNombreCompleto = (admin) =>
    [admin.nombre, admin.a_paterno, admin.a_materno].filter(Boolean).join(' ')
  const normalizarTexto = (texto) =>
    String(texto || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
  const estadosAdministrador = [
    ...new Set(administradores.map((admin) => admin.estado || 'Sin estado')),
  ]

  const administradoresFiltrados = administradores.filter((admin) => {
    const coincideAdministrador = normalizarTexto(obtenerNombreCompleto(admin)).includes(
      normalizarTexto(filtrosColumna.administrador),
    )
    const coincideCi = normalizarTexto(admin.ci).includes(normalizarTexto(filtrosColumna.ci))
    const coincideTelefono = normalizarTexto(admin.telefono).includes(
      normalizarTexto(filtrosColumna.telefono),
    )
    const coincideEmail = normalizarTexto(admin.email).includes(
      normalizarTexto(filtrosColumna.email),
    )
    const coincideRegistro =
      !filtrosColumna.registro ||
      (() => {
        const fecha = new Date(admin.fecha_registro)
        if (Number.isNaN(fecha.getTime())) return false
        const anio = fecha.getFullYear()
        const mes = String(fecha.getMonth() + 1).padStart(2, '0')
        const dia = String(fecha.getDate()).padStart(2, '0')
        return `${anio}-${mes}-${dia}` === filtrosColumna.registro
      })()
    const coincideEstado =
      !filtrosColumna.estado ||
      normalizarTexto(admin.estado || 'Sin estado') === normalizarTexto(filtrosColumna.estado)

    return (
      coincideAdministrador &&
      coincideCi &&
      coincideTelefono &&
      coincideEmail &&
      coincideRegistro &&
      coincideEstado
    )
  })

  const actualizarFiltroColumna = (columna, valor) => {
    setFiltrosColumna((filtrosActuales) => ({ ...filtrosActuales, [columna]: valor }))
  }

  const renderEncabezadoFiltrable = (titulo, columna, tipo = 'text') => (
    <CTableHeaderCell scope="col" className="table-administrador__head">
      <div className="table-administrador__heading">
        <span>{titulo}</span>
        <button
          type="button"
          className={`table-administrador__filter-toggle${filtrosColumna[columna] ? ' is-active' : ''}`}
          onClick={() => setFiltroAbierto(filtroAbierto === columna ? null : columna)}
          aria-label={`${filtroAbierto === columna ? 'Cerrar' : 'Abrir'} filtro de ${titulo}`}
          aria-expanded={filtroAbierto === columna}
          title={`Filtrar ${titulo}`}
        >
          <CIcon icon={tipo === 'select' ? cilFilter : cilSearch} />
        </button>
      </div>
      {filtroAbierto === columna && (
        <div className="table-administrador__filter-control">
          {tipo === 'select' ? (
            <CFormSelect
              value={filtrosColumna[columna] || ''}
              onChange={(event) => actualizarFiltroColumna(columna, event.target.value)}
              aria-label={`Filtrar por ${titulo}`}
              size="sm"
            >
              <option value="">Todos los estados</option>
              {estadosAdministrador.map((estado) => (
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

  const administradoresVisibles = administradoresFiltrados
  const totalFiltrado = administradoresVisibles.length
  const totalPaginas = Math.ceil(totalFiltrado / registrosPorPagina)
  const indiceInicial = (paginaActual - 1) * registrosPorPagina
  const administradoresPagina = administradoresVisibles.slice(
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
        <div className="administrador-table__section-header">
          <h2 className="bm-section-card-title administrador-table__section-title">
            Administradores registrados
          </h2>
          <div className="administrador-table__section-summary">
            <p className="bm-section-card-description mb-0">
              {administradores.length} administrador{administradores.length === 1 ? '' : 'es'} en el
              sistema
            </p>
            <CButton
              color="primary"
              onClick={onRegistrarAdministrador}
              className="administradores-page__cta"
            >
              Registrar Administrador
            </CButton>
          </div>
        </div>
      }
    >
      {cargando ? (
        <LoadingState label="Cargando administradores..." />
      ) : administradores.length === 0 ? (
        <EmptyState
          title="No hay administradores registrados"
          description="Los administradores que agregues aparecerán aquí."
        />
      ) : (
        <div className="table-responsive table-administrador__wrapper">
          <CTable align="middle" hover className="table-administrador__table">
            <CTableHead>
              <CTableRow>
                <CTableHeaderCell scope="col" className="table-administrador__head">
                  Nro
                </CTableHeaderCell>
                {renderEncabezadoFiltrable('Administrador', 'administrador')}
                {renderEncabezadoFiltrable('CI', 'ci')}
                {renderEncabezadoFiltrable('Teléfono', 'telefono')}
                {renderEncabezadoFiltrable('Email', 'email', 'search')}
                {renderEncabezadoFiltrable('Registro', 'registro', 'date')}
                {renderEncabezadoFiltrable('Estado', 'estado', 'select')}
                <CTableHeaderCell scope="col" className="table-administrador__head text-end">
                  Acciones
                </CTableHeaderCell>
              </CTableRow>
            </CTableHead>
            <CTableBody>
              {administradoresVisibles.length === 0 ? (
                <CTableRow>
                  <CTableDataCell colSpan={8} className="table-administrador__empty-results">
                    No se encontraron coincidencias
                  </CTableDataCell>
                </CTableRow>
              ) : (
                administradoresPagina.map((admin, index) => (
                  <CTableRow key={admin.id_administrador} className="table-administrador__row">
                    <CTableDataCell className="table-administrador__cell text-body-secondary">
                      #{indiceInicial + index + 1}
                    </CTableDataCell>
                    <CTableDataCell className="table-administrador__cell">
                      <strong>{obtenerNombreCompleto(admin)}</strong>
                      {admin.es_super && (
                        <CBadge color="warning" className="ms-2">
                          Super
                        </CBadge>
                      )}
                    </CTableDataCell>
                    <CTableDataCell className="table-administrador__cell">
                      {admin.ci}
                    </CTableDataCell>
                    <CTableDataCell className="table-administrador__cell">
                      {admin.telefono || 'Sin teléfono'}
                    </CTableDataCell>
                    <CTableDataCell className="table-administrador__cell">
                      {admin.email || 'Sin email'}
                    </CTableDataCell>
                    <CTableDataCell className="table-administrador__cell">
                      {admin.fecha_registro
                        ? new Date(admin.fecha_registro).toLocaleDateString()
                        : '---'}
                    </CTableDataCell>
                    <CTableDataCell className="table-administrador__cell">
                      <StatusBadge status={admin.estado || 'inactivo'}>
                        {admin.estado || 'Sin estado'}
                      </StatusBadge>
                    </CTableDataCell>
                    <CTableDataCell className="table-administrador__cell text-end">
                      <CButtonGroup size="sm">
                        <CButton
                          color="primary"
                          variant="outline"
                          onClick={() => seleccionarAdministrador(admin)}
                          disabled={Boolean(accionEnProceso)}
                          className="administrador-table__action"
                        >
                          Editar
                        </CButton>
                        {/* El super administrador no se puede dar de baja */}
                        {!admin.es_super &&
                          (admin.estado === 'Activo' ? (
                            <CButton
                              color="danger"
                              variant="outline"
                              onClick={() => solicitarBaja(admin.id_administrador)}
                              disabled={Boolean(accionEnProceso)}
                              className="administrador-table__action"
                            >
                              Dar de baja
                            </CButton>
                          ) : (
                            <CButton
                              color="success"
                              variant="outline"
                              onClick={() => activarAdministradorPorId(admin.id_administrador)}
                              disabled={Boolean(accionEnProceso)}
                              className="administrador-table__action"
                            >
                              Activar
                            </CButton>
                          ))}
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
                aria-label="Paginación de administradores"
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
                  administradores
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
      <CModal visible={Boolean(administradorParaBaja)} onClose={cancelarBaja} alignment="center">
        <CModalHeader>
          <CModalTitle>Dar de baja administrador</CModalTitle>
        </CModalHeader>
        <CModalBody>
          El administrador quedará inactivo y no podrá ingresar al sistema. Podrás activarlo de
          nuevo cuando quieras. ¿Deseas continuar?
        </CModalBody>
        <CModalFooter>
          <CButton
            color="secondary"
            variant="outline"
            onClick={cancelarBaja}
            disabled={Boolean(accionEnProceso)}
          >
            Cancelar
          </CButton>
          <CButton color="danger" onClick={confirmarBaja} disabled={Boolean(accionEnProceso)}>
            {accionEnProceso === 'baja' ? (
              <>
                <CSpinner size="sm" className="me-1" /> Procesando
              </>
            ) : (
              'Sí, dar de baja'
            )}
          </CButton>
        </CModalFooter>
      </CModal>
    </SectionCard>
  )
}

export default AdministradorTable
