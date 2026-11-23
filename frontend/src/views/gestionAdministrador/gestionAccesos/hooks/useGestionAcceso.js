import { useCallback, useEffect, useMemo, useState } from 'react'
import { deleteProfesor, getProfesor } from '../../../../services/profesorService'
import { deleteEstudiantes, getEstudiantes } from '../../../../services/estudiantesService'
import { useHabilitarUsuario } from '../../../../hooks/useHabilitarUsuario'
import {
  activarAdministrador,
  darBajaAdministrador,
  obtenerAdministradores,
  verificarEsSuper,
} from '../../../../services/gestionAdministrador/superAdministrador'

const normalizarEstado = (estado) =>
  String(estado || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

export const useGestionAcceso = () => {
  const [profesores, setProfesores] = useState([])
  const [estudiantes, setEstudiantes] = useState([])
  const [administradores, setAdministradores] = useState([])
  const [esSuper, setEsSuper] = useState(false)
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

  // Solo el super administrador puede pedir la lista de administradores
  // (si un administrador normal la pidiera, el backend respondería 403)
  const cargarTodo = useCallback(async () => {
    const [listaProfesores, listaEstudiantes, soySuper] = await Promise.all([
      cargarProfesores(),
      cargarEstudiantes(),
      verificarEsSuper().catch(() => false),
    ])
    const listaAdministradores = soySuper ? await obtenerAdministradores() : []
    return { listaProfesores, listaEstudiantes, listaAdministradores, soySuper }
  }, [cargarProfesores, cargarEstudiantes])

  const recargar = useCallback(async () => {
    setCargando(true)
    try {
      const { listaProfesores, listaEstudiantes, listaAdministradores, soySuper } =
        await cargarTodo()
      setProfesores(listaProfesores)
      setEstudiantes(listaEstudiantes)
      setAdministradores(listaAdministradores)
      setEsSuper(soySuper === true)
    } catch (error) {
      console.error('Error al cargar usuarios con acceso', error)
    } finally {
      setCargando(false)
    }
  }, [cargarTodo])

  useEffect(() => {
    let componenteActivo = true

    const cargarDatos = async () => {
      setCargando(true)
      try {
        const { listaProfesores, listaEstudiantes, listaAdministradores, soySuper } =
          await cargarTodo()
        if (componenteActivo) {
          setProfesores(listaProfesores)
          setEstudiantes(listaEstudiantes)
          setAdministradores(listaAdministradores)
          setEsSuper(soySuper === true)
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
  }, [cargarTodo])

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
      administrador: contar(administradores),
    }
  }, [profesores, estudiantes, administradores])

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
      } else if (usuarioParaBaja.rol === 'administrador') {
        await darBajaAdministrador(usuarioParaBaja.usuario.id_administrador)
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

  // id: id_cuenta para docentes y estudiantes, id_administrador para administradores
  const habilitarUsuario = async (id, rol) => {
    if (!id || accionEnProceso) return
    setAccionEnProceso('habilitar')
    try {
      if (rol === 'administrador') {
        await activarAdministrador(id)
      } else {
        await ejecutarHabilitarUsuario(id)
      }
      await recargar()
    } catch (error) {
      console.error('Error al habilitar al usuario', error)
    } finally {
      setAccionEnProceso(null)
    }
  }

  return {
    profesores,
    estudiantes,
    administradores,
    esSuper,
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
