import { useCallback, useEffect, useMemo, useState } from 'react'
import { deleteProfesor, getProfesor } from '../../../../services/profesorService'
import { deleteEstudiantes, getEstudiantes } from '../../../../services/estudiantesService'
import { useHabilitarUsuario } from '../../../../hooks/useHabilitarUsuario'

const normalizarEstado = (estado) =>
  String(estado || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

export const useGestionAcceso = () => {
  const [profesores, setProfesores] = useState([])
  const [estudiantes, setEstudiantes] = useState([])
  const [cargando, setCargando] = useState(true)
  const [usuarioParaBaja, setUsuarioParaBaja] = useState(null)
  const [accionEnProceso, setAccionEnProceso] = useState(null)
  const { ejecutarHabilitarUsuario } = useHabilitarUsuario()

  const cargarProfesores = useCallback(async () => {
    const respuesta = await getProfesor()
    return respuesta?.data?.datos ?? respuesta?.data ?? []
  }, [])

  const cargarEstudiantes = useCallback(async () => {
    const respuesta = await getEstudiantes()
    return respuesta?.data?.datos ?? respuesta?.data ?? []
  }, [])

  const recargar = useCallback(async () => {
    setCargando(true)
    try {
      const [listaProfesores, listaEstudiantes] = await Promise.all([
        cargarProfesores(),
        cargarEstudiantes(),
      ])
      setProfesores(listaProfesores)
      setEstudiantes(listaEstudiantes)
    } catch (error) {
      console.error('Error al cargar usuarios con acceso', error)
    } finally {
      setCargando(false)
    }
  }, [cargarProfesores, cargarEstudiantes])

  useEffect(() => {
    let componenteActivo = true

    const cargarDatos = async () => {
      setCargando(true)
      try {
        const [listaProfesores, listaEstudiantes] = await Promise.all([
          cargarProfesores(),
          cargarEstudiantes(),
        ])
        if (componenteActivo) {
          setProfesores(listaProfesores)
          setEstudiantes(listaEstudiantes)
        }
      } catch (error) {
        if (componenteActivo) console.error('Error al cargar usuarios con acceso', error)
      } finally {
        if (componenteActivo) setCargando(false)
      }
    }

    cargarDatos()
    return () => {
      componenteActivo = false
    }
  }, [cargarProfesores, cargarEstudiantes])

  const conteos = useMemo(() => {
    const contar = (usuarios) =>
      usuarios.reduce(
        (resultado, usuario) => {
          if (normalizarEstado(usuario.estado) === 'activo') resultado.activos += 1
          if (normalizarEstado(usuario.estado) === 'inactivo') resultado.inactivos += 1
          return resultado
        },
        { activos: 0, inactivos: 0 },
      )
    return {
      docente: contar(profesores),
      estudiante: contar(estudiantes),
    }
  }, [profesores, estudiantes])

  const solicitarBaja = (usuario, rol) => {
    setUsuarioParaBaja({ usuario, rol })
  }

  const cancelarBaja = () => setUsuarioParaBaja(null)

  const confirmarBaja = async () => {
    if (!usuarioParaBaja || accionEnProceso) return
    setAccionEnProceso('baja')
    try {
      if (usuarioParaBaja.rol === 'docente') {
        await deleteProfesor(usuarioParaBaja.usuario.id_profesor)
      } else {
        await deleteEstudiantes(usuarioParaBaja.usuario.id_estudiante)
      }
      setUsuarioParaBaja(null)
      await recargar()
    } catch (error) {
      console.error('Error al dar de baja al usuario', error)
    } finally {
      setAccionEnProceso(null)
    }
  }

  const habilitarUsuario = async (idCuenta) => {
    if (!idCuenta || accionEnProceso) return
    setAccionEnProceso('habilitar')
    try {
      await ejecutarHabilitarUsuario(idCuenta)
      await recargar()
    } finally {
      setAccionEnProceso(null)
    }
  }

  return {
    profesores,
    estudiantes,
    cargando,
    conteos,
    usuarioParaBaja,
    solicitarBaja,
    cancelarBaja,
    confirmarBaja,
    habilitarUsuario,
    accionEnProceso,
    recargar,
  }
}
