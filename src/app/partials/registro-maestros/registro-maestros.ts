import { Component, inject, Input, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { MaestrosService } from '../../services/maestros-service';
import { NotificationService } from '../../services/tools/notification-service';
import { AuthService } from '../../services/auth-service';
import { DatosMaestro } from '../../interfaces/usuarios.interfaces';
import { mensajeError } from '../../shared/mensaje-error';

@Component({
  selector: 'app-registro-maestros',
  imports: [...SHARED_IMPORTS],
  templateUrl: './registro-maestros.html',
  styleUrl: './registro-maestros.scss',
})
export class RegistroMaestros implements OnInit {
  @Input() rol: string = '';
  // Modo edición: el formulario se llena con los datos del maestro con id "idUser"
  @Input() editar: boolean = false;
  @Input() idUser: number = 0;

  // Servicios
  private location = inject(Location);
  private maestrosService = inject(MaestrosService);
  private notificationService = inject(NotificationService);
  // Para saber quién tiene la sesión (un maestro o alumno solo edita su propio registro)
  private authService = inject(AuthService);

  // Variables del formulario
  public maestro: DatosMaestro = {} as DatosMaestro;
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

  // Catálogo de áreas de investigación
  public areas: string[] = [
    'Desarrollo Web',
    'Programación',
    'Bases de datos',
    'Redes',
    'Matemáticas',
  ];

  // Catálogo de materias (checkbox)
  public materias: { value: string; nombre: string }[] = [
    { value: 'Aplicaciones Web', nombre: 'Aplicaciones Web' },
    { value: 'Programación 1', nombre: 'Programación 1' },
    { value: 'Bases de datos', nombre: 'Bases de datos' },
    { value: 'Tecnologías Web', nombre: 'Tecnologías Web' },
    { value: 'Minería de datos', nombre: 'Minería de datos' },
    { value: 'Desarrollo móvil', nombre: 'Desarrollo móvil' },
    { value: 'Estructuras de datos', nombre: 'Estructuras de datos' },
    { value: 'Administración de redes', nombre: 'Administración de redes' },
    { value: 'Ingeniería de software', nombre: 'Ingeniería de software' },
    { value: 'Administración de S.O.', nombre: 'Administración de S.O.' },
  ];

  constructor() {}

  ngOnInit(): void {
    this.maestro = this.maestrosService.esquemaMaestro();
    this.maestro.rol = this.rol;

    // En modo edición se obtienen los datos del maestro desde el backend
    if (this.editar) {
      this.cargarMaestro();
    }
    console.log('Datos del maestro:', this.maestro);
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

  // Agrega o quita una materia del arreglo materias_json
  public checkboxChange(event: any, materia: string): void {
    if (event.checked) {
      if (!this.maestro.materias_json.includes(materia)) {
        this.maestro.materias_json.push(materia);
      }
    } else {
      this.maestro.materias_json = this.maestro.materias_json.filter((m) => m !== materia);
    }
  }

  public registrar(): void {
    this.errors = {};
    this.errors = this.maestrosService.validarMaestro(this.maestro, this.editar);
    console.log('Errores de validación:', this.errors);

    if (Object.keys(this.errors).length > 0) {
      this.notificationService.error('Revisa los campos marcados en el formulario');
      return;
    }

    // Si no hay errores, se envía la petición POST al backend
    this.maestro.rol = this.rol || 'maestro';
    this.enviando = true;
    this.maestrosService.registrarMaestro(this.maestro).subscribe({
      next: (response) => {
        console.log('Respuesta del backend:', response);
        this.enviando = false;
        this.notificationService.success('Maestro registrado correctamente');
        this.regresar();
      },
      error: (error) => {
        this.enviando = false;
        // El backend explica el motivo, por ejemplo: "El usuario ... ya está registrado"
        this.notificationService.error(mensajeError(error, 'Error al registrar el maestro'));
      }
    });
  }

  // Envía los cambios con la petición PUT; el correo y la contraseña no se modifican
  public actualizar(): void {
    this.errors = this.maestrosService.validarMaestro(this.maestro, true);

    if (Object.keys(this.errors).length > 0) {
      this.notificationService.error('Revisa los campos marcados en el formulario');
      return;
    }

    this.enviando = true;
    this.maestrosService.actualizarMaestro(this.maestro).subscribe({
      next: (response) => {
        console.log('Respuesta del backend:', response);
        this.enviando = false;
        // Si el usuario editó su propio perfil, se actualiza el nombre que muestra la sesión
        if (this.maestro.email === this.authService.getUserEmail()) {
          this.authService.actualizarNombreSesion(this.maestro.first_name, this.maestro.last_name);
        }
        this.notificationService.success('Maestro actualizado correctamente');
        this.regresar();
      },
      error: (error) => {
        this.enviando = false;
        this.notificationService.error(mensajeError(error, 'Error al actualizar el maestro'));
      }
    });
  }

  // Obtiene los datos del maestro por su id (petición GET) y los muestra en el formulario
  private cargarMaestro(): void {
    this.cargando = true;
    this.maestrosService.obtenerMaestroPorID(this.idUser).subscribe({
      next: (response) => {
        this.cargando = false;
        // Un maestro solo puede editar su propio registro; el backend también lo valida
        if (this.authService.getUserRole() === 'maestro' && response.user.id !== Number(this.authService.getUserId())) {
          this.notificationService.error('No tienes permisos para editar este maestro');
          this.regresar();
          return;
        }
        this.maestro = this.maestrosService.maestroAFormulario(response);
      },
      error: (error) => {
        this.cargando = false;
        this.notificationService.error(mensajeError(error, 'No se pudieron obtener los datos del maestro'));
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
