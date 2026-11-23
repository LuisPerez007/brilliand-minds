import { useState } from 'react'
import CIcon from '@coreui/icons-react'
import { cilFilter, cilSearch } from '@coreui/icons'
import {
  CBadge,
  CButton,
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
import { SectionCard, StatusBadge, LoadingState, EmptyState } from '../../../../components'

const normalizarTexto = (texto) =>
  String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

const TableAccesoUsuario = ({
  rol,
  usuarios,
  cargando,
  onDarBaja,
  onHabilitar,
  usuarioParaBaja,
  cancelarBaja,
  confirmarBaja,
  accionEnProceso,
  onVolver,
}) => {
  const esDocente = rol === 'docente'
  const esAdministrador = rol === 'administrador'
  const [filtroAbierto, setFiltroAbierto] = useState(null)
  const [filtros, setFiltros] = useState({
    nombre: '',
    ci: '',
    telefono: '',
    email: '',
    especialidadColegio: '',
    registro: '',
    estado: 'Todos',
  })
  const [paginaActual, setPaginaActual] = useState(1)
  const [registrosPorPagina, setRegistrosPorPagina] = useState(10)

  const obtenerNombreCompleto = (usuario) =>
    [usuario.nombre, usuario.a_paterno, usuario.a_materno].filter(Boolean).join(' ')

  const obtenerIdFila = (usuario) => {
    if (esDocente) return usuario.id_profesor
    if (esAdministrador) return usuario.id_administrador
    return usuario.id_estudiante
  }

  const actualizarFiltro = (campo, valor) => {
    setFiltros((actuales) => ({ ...actuales, [campo]: valor }))
    setPaginaActual(1)
  }

  const coincideTexto = (valor, filtro) =>
    !filtro || normalizarTexto(valor).includes(normalizarTexto(filtro))

  const usuariosFiltrados = usuarios.filter((usuario) => {
    const coincideEstado =
      filtros.estado === 'Todos' ||
      normalizarTexto(usuario.estado || 'Sin estado') === normalizarTexto(filtros.estado)
    const registroTexto = usuario.fecha_registro
      ? new Date(usuario.fecha_registro).toLocaleDateString()
      : ''

    return (
      coincideTexto(obtenerNombreCompleto(usuario), filtros.nombre) &&
      coincideTexto(usuario.ci, filtros.ci) &&
      coincideTexto(usuario.telefono, filtros.telefono) &&
      coincideTexto(usuario.email, filtros.email) &&
      coincideTexto(
        esDocente ? usuario.especialidad : usuario.colegio,
        filtros.especialidadColegio,
      ) &&
      coincideTexto(registroTexto, filtros.registro) &&
      coincideEstado
    )
  })

  const usuariosFiltradosFinal = usuariosFiltrados

  const totalFiltrado = usuariosFiltradosFinal.length
  const totalPaginas = Math.max(1, Math.ceil(totalFiltrado / registrosPorPagina))
  const paginaSegura = Math.min(paginaActual, totalPaginas)
  const indiceInicial = (paginaSegura - 1) * registrosPorPagina
  const usuariosPagina = usuariosFiltradosFinal.slice(
    indiceInicial,
    indiceInicial + registrosPorPagina,
  )
  const paginaInicial = Math.max(1, paginaSegura - 2)
  const paginaFinal = Math.min(totalPaginas, paginaSegura + 2)
  const paginasVisibles = Array.from(
    { length: Math.max(0, paginaFinal - paginaInicial + 1) },
    (_, index) => paginaInicial + index,
  )

  const estadosDisponibles = Array.from(
    new Set(usuarios.map((usuario) => usuario.estado).filter(Boolean)),
  )
  const activos = usuarios.filter((usuario) => normalizarTexto(usuario.estado) === 'activo').length
  const inactivos = usuarios.filter(
    (usuario) => normalizarTexto(usuario.estado) === 'inactivo',
  ).length

  let tipoUsuario = 'estudiantes'
  let tituloTabla = 'Estudiantes con acceso'
  if (esDocente) {
    tipoUsuario = 'docentes'
    tituloTabla = 'Docentes con acceso'
  } else if (esAdministrador) {
    tipoUsuario = 'administradores'
    tituloTabla = 'Administradores con acceso'
  }
  const totalColumnas = esAdministrador ? 8 : 9

  const renderEncabezado = (titulo, campo, tipo = 'text') => (
    <CTableHeaderCell scope="col" className="accesos-table__head">
      <div className="accesos-table__heading">
        <span>{titulo}</span>
        <button
          type="button"
          className={`accesos-table__filter-toggle${filtros[campo] ? ' is-active' : ''}`}
          onClick={() => setFiltroAbierto(filtroAbierto === campo ? null : campo)}
          aria-label={`${filtroAbierto === campo ? 'Cerrar' : 'Abrir'} filtro de ${titulo}`}
          aria-expanded={filtroAbierto === campo}
        >
          <CIcon icon={tipo === 'select' ? cilFilter : cilSearch} />
        </button>
      </div>
      {filtroAbierto === campo && (
        <div className="accesos-table__filter-control">
          {tipo === 'select' ? (
            <CFormSelect
              size="sm"
              value={filtros[campo]}
              onChange={(event) => actualizarFiltro(campo, event.target.value)}
              aria-label={`Filtrar por ${titulo}`}
            >
              <option value="Todos">Todos</option>
              {estadosDisponibles.map((estado) => (
                <option key={estado} value={estado}>
                  {estado}
                </option>
              ))}
            </CFormSelect>
          ) : (
            <CFormInput
              type={tipo}
              size="sm"
              value={filtros[campo]}
              onChange={(event) => actualizarFiltro(campo, event.target.value)}
              aria-label={`Filtrar por ${titulo}`}
              placeholder={`Filtrar ${titulo.toLocaleLowerCase()}`}
            />
          )}
        </div>
      )}
    </CTableHeaderCell>
  )

  return (
    <SectionCard
      actions={
        <div className="accesos-table__section-header">
          <h2 className="bm-section-card-title accesos-table__section-title">{tituloTabla}</h2>
          <div className="accesos-table__section-summary">
            <p className="bm-section-card-description mb-0">
              {usuarios.length} {tipoUsuario} · {activos} activos · {inactivos} inactivos
            </p>
            <CButton type="button" color="secondary" variant="outline" onClick={onVolver}>
              Volver
            </CButton>
          </div>
        </div>
      }
    >
      {cargando ? (
        <LoadingState label={`Cargando ${tipoUsuario}...`} />
      ) : usuarios.length === 0 ? (
        <EmptyState
          title={`No hay ${tipoUsuario} registrados`}
          description="Los usuarios aparecerán aquí cuando estén registrados."
        />
      ) : (
        <div className="table-responsive accesos-table__wrapper">
          <CTable align="middle" hover className="accesos-table__table">
            <CTableHead>
              <CTableRow>
                <CTableHeaderCell scope="col" className="accesos-table__head">
                  Nro
                </CTableHeaderCell>
                {renderEncabezado('Nombre completo', 'nombre')}
                {renderEncabezado('CI', 'ci')}
                {renderEncabezado('Teléfono', 'telefono')}
                {renderEncabezado('Email', 'email')}
                {!esAdministrador &&
                  renderEncabezado(esDocente ? 'Especialidad' : 'Colegio', 'especialidadColegio')}
                {renderEncabezado('Registro', 'registro', 'text')}
                {renderEncabezado('Estado', 'estado', 'select')}
                <CTableHeaderCell scope="col" className="accesos-table__head text-end">
                  Acciones
                </CTableHeaderCell>
              </CTableRow>
            </CTableHead>
            <CTableBody>
              {usuariosFiltradosFinal.length === 0 ? (
                <CTableRow>
                  <CTableDataCell colSpan={totalColumnas} className="accesos-table__empty-results">
                    No se encontraron coincidencias
                  </CTableDataCell>
                </CTableRow>
              ) : (
                usuariosPagina.map((usuario, index) => (
                  <CTableRow key={obtenerIdFila(usuario)} className="accesos-table__row">
                    <CTableDataCell className="accesos-table__cell text-body-secondary">
                      #{indiceInicial + index + 1}
                    </CTableDataCell>
                    <CTableDataCell className="accesos-table__cell">
                      <strong>{obtenerNombreCompleto(usuario)}</strong>
                      {esAdministrador && usuario.es_super && (
                        <CBadge color="warning" className="ms-2">
                          Super
                        </CBadge>
                      )}
                    </CTableDataCell>
                    <CTableDataCell className="accesos-table__cell">{usuario.ci}</CTableDataCell>
                    <CTableDataCell className="accesos-table__cell">
                      {usuario.telefono || 'Sin teléfono'}
                    </CTableDataCell>
                    <CTableDataCell className="accesos-table__cell">
                      {usuario.email || 'Sin email'}
                    </CTableDataCell>
                    {!esAdministrador && (
                      <CTableDataCell className="accesos-table__cell">
                        {(esDocente ? usuario.especialidad : usuario.colegio) || 'Sin dato'}
                      </CTableDataCell>
                    )}
                    <CTableDataCell className="accesos-table__cell">
                      {usuario.fecha_registro
                        ? new Date(usuario.fecha_registro).toLocaleDateString()
                        : '---'}
                    </CTableDataCell>
                    <CTableDataCell className="accesos-table__cell">
                      <StatusBadge status={usuario.estado || 'inactivo'}>
                        {usuario.estado || 'Sin estado'}
                      </StatusBadge>
                    </CTableDataCell>
                    <CTableDataCell className="accesos-table__cell text-end">
                      {esAdministrador && usuario.es_super ? (
                        // El super administrador no se puede dar de baja
                        <span className="text-body-secondary">—</span>
                      ) : normalizarTexto(usuario.estado) === 'activo' ? (
                        <CButton
                          type="button"
                          color="danger"
                          variant="outline"
                          onClick={() => onDarBaja(usuario, rol)}
                          className="accesos-table__action"
                          disabled={Boolean(accionEnProceso)}
                        >
                          Retirar
                        </CButton>
                      ) : (
                        <CButton
                          type="button"
                          color="success"
                          variant="outline"
                          onClick={() =>
                            onHabilitar(
                              esAdministrador ? usuario.id_administrador : usuario.id_cuenta,
                              rol,
                            )
                          }
                          className="accesos-table__action"
                          disabled={Boolean(accionEnProceso)}
                        >
                          {accionEnProceso === 'habilitar' ? (
                            <>
                              <CSpinner size="sm" className="me-1" /> Habilitando
                            </>
                          ) : (
                            'Habilitar'
                          )}
                        </CButton>
                      )}
                    </CTableDataCell>
                  </CTableRow>
                ))
              )}
            </CTableBody>
          </CTable>

          {totalFiltrado > 0 && (
            <div className="accesos-table__pagination">
              <CPagination aria-label={`Paginación de ${tipoUsuario}`} size="sm" className="mb-0">
                <CPaginationItem
                  type="button"
                  disabled={paginaSegura === 1}
                  onClick={() => setPaginaActual((pagina) => Math.max(1, pagina - 1))}
                >
                  Anterior
                </CPaginationItem>
                {paginasVisibles.map((pagina) => (
                  <CPaginationItem
                    type="button"
                    key={pagina}
                    active={pagina === paginaSegura}
                    onClick={() => setPaginaActual(pagina)}
                  >
                    {pagina}
                  </CPaginationItem>
                ))}
                <CPaginationItem
                  type="button"
                  disabled={paginaSegura === totalPaginas}
                  onClick={() => setPaginaActual((pagina) => Math.min(totalPaginas, pagina + 1))}
                >
                  Siguiente
                </CPaginationItem>
              </CPagination>
              <div className="accesos-table__pagination-info">
                <span>
                  Mostrando {Math.min(indiceInicial + 1, totalFiltrado)}-
                  {Math.min(indiceInicial + registrosPorPagina, totalFiltrado)} de {totalFiltrado}
                </span>
                <CFormSelect
                  size="sm"
                  className="w-auto"
                  aria-label="Registros por página"
                  value={registrosPorPagina}
                  onChange={(event) => {
                    setRegistrosPorPagina(Number(event.target.value))
                    setPaginaActual(1)
                  }}
                >
                  <option value={10}>10</option>
                  <option value={15}>15</option>
                  <option value={25}>25</option>
                </CFormSelect>
              </div>
            </div>
          )}
        </div>
      )}

      <CModal
        visible={Boolean(usuarioParaBaja)}
        onClose={cancelarBaja}
        alignment="center"
        backdrop="static"
        aria-labelledby="accesos-baja-title"
      >
        <CModalHeader>
          <CModalTitle id="accesos-baja-title">Dar de baja</CModalTitle>
        </CModalHeader>
        <CModalBody>
          El usuario quedará inactivo y podrás habilitarlo de nuevo cuando quieras. ¿Deseas
          continuar?
        </CModalBody>
        <CModalFooter>
          <CButton type="button" color="secondary" variant="outline" onClick={cancelarBaja}>
            Cancelar
          </CButton>
          <CButton
            type="button"
            color="danger"
            onClick={confirmarBaja}
            disabled={accionEnProceso === 'baja'}
          >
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

export default TableAccesoUsuario
