import { Component, inject, Input, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { AlumnosService } from '../../services/alumnos-service';
import { NotificationService } from '../../services/tools/notification-service';
import { AuthService } from '../../services/auth-service';
import { DatosAlumno } from '../../interfaces/usuarios.interfaces';
import { mensajeError } from '../../shared/mensaje-error';

@Component({
  selector: 'app-registro-alumnos',
  imports: [...SHARED_IMPORTS],
  templateUrl: './registro-alumnos.html',
  styleUrl: './registro-alumnos.scss',
})
export class RegistroAlumnos implements OnInit {
  @Input() rol: string = '';
  // Modo edición: el formulario se llena con los datos del alumno con id "idUser"
  @Input() editar: boolean = false;
  @Input() idUser: number = 0;

  // Servicios
  private location = inject(Location);
  private alumnosService = inject(AlumnosService);
  private notificationService = inject(NotificationService);
  // Para saber quién tiene la sesión (un maestro o alumno solo edita su propio registro)
  private authService = inject(AuthService);

  // Variables del formulario
  public alumno: DatosAlumno = {} as DatosAlumno;
  public errors: any = {};
  // Evitan envíos duplicados y deshabilitan el botón mientras se cargan o envían los datos
  public enviando: boolean = false;
  public cargando: boolean = false;

  // Fecha máxima para el campo de fecha de nacimiento (hoy)
  public hoy: string = new Date().toISOString().slice(0, 10);

  // Variables para los campos de contraseña
  public hide_1: boolean = false;
  public hide_2: boolean = false;
  public inputType_1: string = 'password';
  public inputType_2: string = 'password';

  constructor() {}

  ngOnInit(): void {
    this.alumno = this.alumnosService.esquemaAlumno();
    this.alumno.rol = this.rol;

    // En modo edición se obtienen los datos del alumno desde el backend
    if (this.editar) {
      this.cargarAlumno();
    }
    console.log('Datos del alumno:', this.alumno);
  }

  public regresar(): void {
    this.location.back();
  }

  public showPassword(): void {
    this.inputType_1 = this.inputType_1 === 'password' ? 'text' : 'password';
    this.hide_1 = !this.hide_1;
  }

  public showPwdConfirmar(): void {
    this.inputType_2 = this.inputType_2 === 'password' ? 'text' : 'password';
    this.hide_2 = !this.hide_2;
  }

  public registrar(): void {
    this.errors = {};
    this.errors = this.alumnosService.validarAlumno(this.alumno, this.editar);
    console.log('Errores de validación:', this.errors);

    if (Object.keys(this.errors).length > 0) {
      this.notificationService.error('Revisa los campos marcados en el formulario');
      return;
    }

    // Si no hay errores, se envía la petición POST al backend
    this.alumno.rol = this.rol || 'alumno';
    this.enviando = true;
    this.alumnosService.registrarAlumno(this.alumno).subscribe({
      next: (response) => {
        console.log('Respuesta del backend:', response);
        this.enviando = false;
        this.notificationService.success('Alumno registrado correctamente');
        this.regresar();
      },
      error: (error) => {
        this.enviando = false;
        this.notificationService.error(mensajeError(error, 'Error al registrar el alumno'));
      }
    });
  }

  // Envía los cambios con la petición PUT; el correo y la contraseña no se modifican
  public actualizar(): void {
    this.errors = this.alumnosService.validarAlumno(this.alumno, true);

    if (Object.keys(this.errors).length > 0) {
      this.notificationService.error('Revisa los campos marcados en el formulario');
      return;
    }

    this.enviando = true;
    this.alumnosService.actualizarAlumno(this.alumno).subscribe({
      next: (response) => {
        console.log('Respuesta del backend:', response);
        this.enviando = false;
        // Si el usuario editó su propio perfil, se actualiza el nombre que muestra la sesión
        if (this.alumno.email === this.authService.getUserEmail()) {
          this.authService.actualizarNombreSesion(this.alumno.first_name, this.alumno.last_name);
        }
        this.notificationService.success('Alumno actualizado correctamente');
        this.regresar();
      },
      error: (error) => {
        this.enviando = false;
        this.notificationService.error(mensajeError(error, 'Error al actualizar el alumno'));
      }
    });
  }

  // Obtiene los datos del alumno por su id (petición GET) y los muestra en el formulario
  private cargarAlumno(): void {
    this.cargando = true;
    this.alumnosService.obtenerAlumnoPorID(this.idUser).subscribe({
      next: (response) => {
        this.cargando = false;
        // Un alumno solo puede editar su propio registro; el backend también lo valida
        if (this.authService.getUserRole() === 'alumno' && response.user.id !== Number(this.authService.getUserId())) {
          this.notificationService.error('No tienes permisos para editar este alumno');
          this.regresar();
          return;
        }
        this.alumno = this.alumnosService.alumnoAFormulario(response);
      },
      error: (error) => {
        this.cargando = false;
        this.notificationService.error(mensajeError(error, 'No se pudieron obtener los datos del alumno'));
        this.regresar();
      }
    });
  }

  // Solo permite letras (con acentos y ñ) y espacios
  public soloLetras(event: KeyboardEvent): void {
    if (event.key.length === 1 && !/^[A-Za-zÑñáéíóúÁÉÍÓÚüÜ ]$/.test(event.key)) {
      event.preventDefault();
    }
  }
}
