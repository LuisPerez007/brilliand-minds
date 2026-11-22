import api from '../../api/api'

// Todas las rutas requieren token de un administrador con es_super = true

// GET /admin/administradores
export const obtenerAdministradores = async () => {
  const respuesta = await api.get('/admin/administradores')
  return respuesta.data
}

// POST /admin/administradores
// datos: { nombre, apellidoPaterno, apellidoMaterno?, ci, telefono?, email }
export const registrarAdministrador = async (datos) => {
  const respuesta = await api.post('/admin/administradores', datos)
  return respuesta.data
}

// PUT /admin/administradores/:id
// datos: { nombre, apellidoPaterno, apellidoMaterno?, ci, telefono?, email }
export const actualizarAdministrador = async (id, datos) => {
  const respuesta = await api.put(`/admin/administradores/${id}`, datos)
  return respuesta.data
}

// DELETE /admin/administradores/:id  (baja lógica: estado = 'Inactivo')
export const darBajaAdministrador = async (id) => {
  const respuesta = await api.delete(`/admin/administradores/${id}`)
  return respuesta.data
}

// PUT /admin/administradores/:id/activar  (estado = 'Activo')
export const activarAdministrador = async (id) => {
  const respuesta = await api.put(`/admin/administradores/${id}/activar`)
  return respuesta.data
}

export const verificarEsSuper = async () => {
  const respuesta = await api.get('/admin/administradores/es-super')
  return respuesta.data.esSuper
}
