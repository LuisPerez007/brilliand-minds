import { useEffect, useRef, useState } from 'react'
import rolesAcceso from './rolesAcceso'
import CardRolAcceso from './components/CardRolAcceso'
import TableAccesoUsuario from './components/TableAccesoUsuario'
import { useGestionAcceso } from './hooks/useGestionAcceso'

const GestionAccesos = () => {
  const [rolSeleccionado, setRolSeleccionado] = useState(null)
  const gestion = useGestionAcceso(rolSeleccionado)
  const tablaRef = useRef(null)

  const gestionarRol = (idRol) => {
    const permitido =
      idRol === 'docente' ||
      idRol === 'estudiante' ||
      (idRol === 'administrador' && gestion.esSuper)

    if (permitido) {
      setRolSeleccionado(idRol)
      tablaRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const conteosPorRol = {
    docente: gestion.conteos.docente,
    estudiante: gestion.conteos.estudiante,
    administrador: gestion.conteos.administrador,
  }

  useEffect(() => {
    if (rolSeleccionado && tablaRef.current) {
      tablaRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [rolSeleccionado])

  return (
    <main className="accesos-page">
      <header className="accesos-page__header">
        <h1 className="accesos-page__title">Gestión de accesos</h1>
        <p className="accesos-page__subtitle">
          Consulta los roles y permisos establecidos en el sistema.
        </p>
      </header>

      <section className="accesos-page__cards" aria-label="Roles del sistema">
        {rolesAcceso.map((rol) => {
          // "Gestionar usuarios" del Administrador solo lo ve el super administrador
          const rolTarjeta =
            rol.id === 'administrador' ? { ...rol, gestionable: gestion.esSuper } : rol

          return (
            <CardRolAcceso
              key={rol.id}
              rol={rolTarjeta}
              conteo={conteosPorRol[rol.id]}
              seleccionado={rolSeleccionado === rol.id}
              onGestionar={gestionarRol}
            />
          )
        })}
      </section>

      {rolSeleccionado && (
        <section ref={tablaRef} className="accesos-page__table">
          <TableAccesoUsuario
            key={rolSeleccionado}
            rol={rolSeleccionado}
            usuarios={gestion.usuarios}
            conteo={conteosPorRol[rolSeleccionado]}
            paginaActual={gestion.paginaActual}
            setPaginaActual={gestion.setPaginaActual}
            registrosPorPagina={gestion.registrosPorPagina}
            setRegistrosPorPagina={gestion.setRegistrosPorPagina}
            totalRegistros={gestion.totalRegistros}
            totalPaginas={gestion.totalPaginas}
            filtros={gestion.filtros}
            setFiltros={gestion.setFiltros}
            cargando={gestion.cargando}
            onDarBaja={gestion.solicitarBaja}
            onHabilitar={gestion.habilitarUsuario}
            usuarioParaBaja={gestion.usuarioParaBaja}
            cancelarBaja={gestion.cancelarBaja}
            confirmarBaja={gestion.confirmarBaja}
            accionEnProceso={gestion.accionEnProceso}
            onVolver={() => setRolSeleccionado(null)}
          />
        </section>
      )}
    </main>
  )
}

export default GestionAccesos
