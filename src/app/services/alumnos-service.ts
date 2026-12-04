import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ErrorsService } from './tools/errors-service';
import { ValidatorService } from './tools/validator-service';
import { AlumnoApi, DatosAlumno } from '../interfaces/usuarios.interfaces';

@Injectable({
  providedIn: 'root',
})
export class AlumnosService {
  // Inyectar los servicios para peticiones HTTP, validaciones y errores
  private http = inject(HttpClient);
  private validatorService = inject(ValidatorService);
  private errorService = inject(ErrorsService);

  // Esquema (estructura vacía) de los datos del alumno
  public esquemaAlumno(): DatosAlumno {
    return {
      rol: '',
      matricula: '',
      first_name: '',
      last_name: '',
      email: '',
      password: '',
      confirmar_password: '',
      fecha_nacimiento: '',
      curp: '',
      rfc: '',
      edad: '',
      telefono: '',
      ocupacion: '',
    };
  }

  // Validaciones del formulario de alumno.
  // Regresa un JSON con los errores; si no hay errores, el JSON queda vacío.
  public validarAlumno(data: DatosAlumno, editar: boolean) {
    const error: any = {};

    // Matrícula
    if (!this.validatorService.required(data['matricula'])) {
      error['matricula'] = this.errorService.required;
    } else if (!this.validatorService.numeric(data['matricula'])) {
      error['matricula'] = this.errorService.numeric;
    } else if (!this.validatorService.min(data['matricula'], 9)) {
      error['matricula'] = this.errorService.min(9);
    } else if (!this.validatorService.max(data['matricula'], 9)) {
      error['matricula'] = this.errorService.max(9);
    }

    // Nombre
    if (!this.validatorService.required(data['first_name'])) {
      error['first_name'] = this.errorService.required;
    } else if (!this.validatorService.words(data['first_name'])) {
      error['first_name'] = 'Solo se aceptan letras y espacios';
    }

    // Apellidos
    if (!this.validatorService.required(data['last_name'])) {
      error['last_name'] = this.errorService.required;
    } else if (!this.validatorService.words(data['last_name'])) {
      error['last_name'] = 'Solo se aceptan letras y espacios';
    }

    // Correo electrónico
    if (!this.validatorService.required(data['email'])) {
      error['email'] = this.errorService.required;
    } else if (!this.validatorService.max(data['email'], 40)) {
      error['email'] = this.errorService.max(40);
    } else if (!this.validatorService.email(data['email'])) {
      error['email'] = this.errorService.email;
    }

    // Contraseñas (solo al registrar, no al editar)
    if (!editar) {
      if (!this.validatorService.required(data['password'])) {
        error['password'] = this.errorService.required;
      } else if (!this.validatorService.min(data['password'], 8)) {
        error['password'] = this.errorService.min(8);
      }

      if (!this.validatorService.required(data['confirmar_password'])) {
        error['confirmar_password'] = this.errorService.required;
      } else if (data['password'] !== data['confirmar_password']) {
        error['confirmar_password'] = 'Las contraseñas no coinciden';
      }
    }

    // Fecha de nacimiento (YYYY-MM-DD y no puede ser futura)
    if (!this.validatorService.required(data['fecha_nacimiento'])) {
      error['fecha_nacimiento'] = this.errorService.required;
    } else if (!this.validatorService.date(data['fecha_nacimiento'])) {
      error['fecha_nacimiento'] = this.errorService.betweenDate;
    } else {
      const hoy = new Date().toISOString().slice(0, 10);
      if (!this.validatorService.dateBetween(data['fecha_nacimiento'], '1900-01-01', hoy)) {
        error['fecha_nacimiento'] = this.errorService.betweenDate;
      }
    }

    // CURP (18 caracteres)
    if (!this.validatorService.required(data['curp'])) {
      error['curp'] = this.errorService.required;
    } else if (!this.validatorService.min(data['curp'], 18)) {
      error['curp'] = this.errorService.min(18);
    } else if (!this.validatorService.max(data['curp'], 18)) {
      error['curp'] = this.errorService.max(18);
    }

    // RFC (12 o 13 caracteres)
    if (!this.validatorService.required(data['rfc'])) {
      error['rfc'] = this.errorService.required;
    } else if (!this.validatorService.min(data['rfc'], 12)) {
      error['rfc'] = this.errorService.min(12);
    } else if (!this.validatorService.max(data['rfc'], 13)) {
      error['rfc'] = this.errorService.max(13);
    }

    // Edad
    if (!this.validatorService.required(data['edad'])) {
      error['edad'] = this.errorService.required;
    } else if (!this.validatorService.numeric(data['edad'])) {
      error['edad'] = this.errorService.numeric;
    } else if (!this.validatorService.between(Number(data['edad']), 15, 99)) {
      error['edad'] = this.errorService.between(15, 99);
    }

    // Teléfono (10 dígitos; ngx-mask guarda solo los números)
    if (!this.validatorService.required(data['telefono'])) {
      error['telefono'] = this.errorService.required;
    } else if (!this.validatorService.min(data['telefono'], 10)) {
      error['telefono'] = this.errorService.min(10);
    }

    // Ocupación
    if (!this.validatorService.required(data['ocupacion'])) {
      error['ocupacion'] = this.errorService.required;
    }

    return error;
  }

  // Registra un nuevo alumno (POST /alumnos/)
  // La edad se envía como número porque en el backend es un campo entero
  public registrarAlumno(data: DatosAlumno): Observable<unknown> {
    const payload = { ...data, edad: Number(data.edad) };
    return this.http.post<unknown>(`${environment.url_api}/alumnos/`, payload);
  }

  // Obtiene la lista de alumnos (GET /lista-alumnos/)
  public obtenerListaAlumnos(): Observable<AlumnoApi[]> {
    return this.http.get<AlumnoApi[]>(`${environment.url_api}/lista-alumnos/`);
  }

  // Obtiene un alumno por el id de su registro (GET /alumnos/?id=)
  public obtenerAlumnoPorID(id: number): Observable<AlumnoApi> {
    return this.http.get<AlumnoApi>(`${environment.url_api}/alumnos/`, { params: { id } });
  }

  // Convierte la respuesta del backend al modelo del formulario.
  // La fecha llega como "2005-02-14T00:00:00Z"; el input date necesita solo "2005-02-14"
  public alumnoAFormulario(alumno: AlumnoApi): DatosAlumno {
    return {
      id: alumno.id,
      rol: 'alumno',
      matricula: alumno.matricula ?? '',
      first_name: alumno.user.first_name,
      last_name: alumno.user.last_name,
      email: alumno.user.email,
      password: '',
      confirmar_password: '',
      fecha_nacimiento: (alumno.fecha_nacimiento ?? '').slice(0, 10),
      curp: alumno.curp ?? '',
      rfc: alumno.rfc ?? '',
      edad: alumno.edad != null ? String(alumno.edad) : '',
      telefono: alumno.telefono ?? '',
      ocupacion: alumno.ocupacion ?? ''
    };
  }

  // Actualiza un alumno (PUT /alumnos/); la edad se envía como número y la contraseña no se modifica
  public actualizarAlumno(data: DatosAlumno): Observable<unknown> {
    const { password, confirmar_password, ...datos } = data;
    return this.http.put<unknown>(`${environment.url_api}/alumnos/`, { ...datos, edad: Number(data.edad) });
  }

  // Elimina por completo al alumno (DELETE /alumnos/?id=)
  public eliminarAlumno(id: number): Observable<unknown> {
    return this.http.delete<unknown>(`${environment.url_api}/alumnos/`, { params: { id } });
  }
}
