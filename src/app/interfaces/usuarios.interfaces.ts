// Interfaces de datos por tipo de usuario.
// Se importan en los servicios y en los componentes para mantener el código limpio.

// Interfaz datos de usuario de administrador
export interface DatosAdministrador {
  id?: number; // id del registro; solo existe al editar
  rol: string;
  clave_admin: string;
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  confirmar_password: string;
  telefono: string;
  rfc: string;
  edad: number;
  ocupacion: string;
}

// Interfaz datos de usuario de maestro
export interface DatosMaestro {
  id?: number; // id del registro; solo existe al editar
  rol: string;
  id_trabajador: string;
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  confirmar_password: string;
  fecha_nacimiento: string; // formato YYYY-MM-DD
  telefono: string;
  rfc: string;
  cubiculo: string;
  area_investigacion: string;
  materias_json: string[];
}

// Interfaz datos de usuario de alumno
export interface DatosAlumno {
  id?: number; // id del registro; solo existe al editar
  rol: string;
  matricula: string;
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  confirmar_password: string;
  fecha_nacimiento: string; // formato YYYY-MM-DD
  curp: string;
  rfc: string;
  edad: string;
  telefono: string;
  ocupacion: string;
}

// ---------- Respuestas del backend ----------

// Datos de la cuenta de acceso que vienen anidados en "user"
export interface UsuarioApi {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
}

// Respuesta del backend al iniciar sesión (/login/)
export interface RespuestaLogin {
  id?: number;
  email?: string;
  first_name?: string;
  last_name?: string;
  user?: UsuarioApi;
  token: string;
  rol: string;
}

// Administrador tal como lo devuelve /lista-admins/
export interface AdministradorApi {
  id: number;
  user: UsuarioApi;
  clave_admin: string;
  telefono: string;
  rfc: string;
  edad: number;
  ocupacion: string;
}

// Maestro tal como lo devuelve /lista-maestros/
export interface MaestroApi {
  id: number;
  user: UsuarioApi;
  id_trabajador: string;
  fecha_nacimiento: string;
  telefono: string;
  rfc: string;
  cubiculo: string;
  area_investigacion: string;
  materias_array: string[];
}

// Alumno tal como lo devuelve /lista-alumnos/
export interface AlumnoApi {
  id: number;
  user: UsuarioApi;
  matricula: string;
  curp: string;
  rfc: string;
  fecha_nacimiento: string;
  edad: number;
  telefono: string;
  ocupacion: string;
}

// Elemento de una gráfica: etiqueta (eje X o sector) y su total
export interface DatoGrafica {
  etiqueta: string;
  total: number;
}

// Respuesta de /estadisticas/ con los datos agregados de las gráficas
export interface EstadisticasApi {
  usuarios_por_rol: {
    administradores: number;
    maestros: number;
    alumnos: number;
  };
  materias_mas_impartidas: DatoGrafica[];
  maestros_por_area: DatoGrafica[];
  alumnos_por_edad: DatoGrafica[];
}
