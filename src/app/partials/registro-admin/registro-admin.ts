import { Component, inject, Input, OnInit } from '@angular/core';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { Location } from '@angular/common';
import { AdministradoresService } from '../../services/administradores-service';
import { NotificationService } from '../../services/tools/notification-service';
import { AuthService } from '../../services/auth-service';
import { mensajeError } from '../../shared/mensaje-error';
//Importar la interfaz de datos del administrador
import { DatosAdministrador } from '../../interfaces/usuarios.interfaces';

@Component({
  selector: 'app-registro-admin',
  imports: [
    ...SHARED_IMPORTS
  ],
  templateUrl: './registro-admin.html',
  styleUrl: './registro-admin.scss',
})
export class RegistroAdmin implements OnInit {
  @Input() rol: string = '';
  // Modo edición: el formulario se llena con los datos del administrador con id "idUser"
  @Input() editar: boolean = false;
  @Input() idUser: number = 0;

  //Inyectar el servicio Location para poder regresar a la página anterior
  private location = inject(Location);
  //Inyectar el servicio de administradores para poder registrar y actualizar los datos del administrador
  private administradoresService = inject(AdministradoresService);
  //Inyectar el servicio de notificaciones para mostrar mensajes al usuario
  private notificationService = inject(NotificationService);
  // Para saber quién tiene la sesión (un maestro o alumno solo edita su propio registro)
  private authService = inject(AuthService);


  //Declarar las variables para el formulario de registro
  public admin: any = {};
  public errors: any = {};
  // Evitan envíos duplicados y deshabilitan el botón mientras se cargan o envían los datos
  public enviando: boolean = false;
  public cargando: boolean = false;

  //Variables para el campo de contraseña
  public hide_1: boolean = false;
  public hide_2: boolean = false;
  public inputType_1: string = 'password';
  public inputType_2: string = 'password';

  constructor() { }

  ngOnInit(): void {
    //Si el rol es administrador, se inicializa el objeto admin con los datos del usuario
    this.admin = this.administradoresService.esquemaAdmin();

    // En modo edición se obtienen los datos del administrador desde el backend
    if (this.editar) {
      this.cargarAdministrador();
    }
    console.log('Datos del administrador:', this.admin);
  }

  public regresar(): void {
    this.location.back();
  }

  public showPassword(): void {
    if (this.inputType_1 === 'password') {
      this.inputType_1 = 'text';
      this.hide_1 = true;
    } else {
      this.inputType_1 = 'password';
      this.hide_1 = false;
    }
  }

  public showPwdConfirmar(): void {
    if (this.inputType_2 === 'password') {
      this.inputType_2 = 'text';
      this.hide_2 = true;
    } else {
      this.inputType_2 = 'password';
      this.hide_2 = false;
    }
  }

  public registrar(){
    // Lógica para validar si el usuario administrador trae datos o no en los campos del formulario
    this.errors = {};
    this.errors = this.administradoresService.validarAdmin(this.admin, this.editar);

    console.log('Errores de validación:', this.errors);

    // Si hay errores de validación, no se procede con el registro o actualización
    if (Object.keys(this.errors).length > 0) {
      this.notificationService.error('Revisa los campos marcados en el formulario');
      return;
    }

    //Validar que las contraseñas coincidan
    if (this.admin.password !== this.admin.confirmar_password) {
      this.errors['confirmar_password'] = 'Las contraseñas no coinciden';
      this.notificationService.error('Las contraseñas no coinciden');
      return;
    }

    //Asegurar que el rol se envíe al backend
    this.admin.rol = this.rol || 'administrador';

    //Si todo es correcto, se envía la petición POST al backend
    this.enviando = true;
    this.administradoresService.registrarAdmin(this.admin).subscribe({
      next: (response) => {
        console.log('Respuesta del backend:', response);
        this.enviando = false;
        this.notificationService.success('Administrador registrado correctamente');
        this.regresar();
      },
      error: (error) => {
        this.enviando = false;
        this.notificationService.error(mensajeError(error, 'Error al registrar el administrador'));
      }
    });

  }

  // Envía los cambios con la petición PUT; el correo y la contraseña no se modifican
  public actualizar(): void {
    this.errors = this.administradoresService.validarAdmin(this.admin, true);

    if (Object.keys(this.errors).length > 0) {
      this.notificationService.error('Revisa los campos marcados en el formulario');
      return;
    }

    this.enviando = true;
    this.administradoresService.actualizarAdmin(this.admin).subscribe({
      next: (response) => {
        console.log('Respuesta del backend:', response);
        this.enviando = false;
        // Si el usuario editó su propio perfil, se actualiza el nombre que muestra la sesión
        if (this.admin.email === this.authService.getUserEmail()) {
          this.authService.actualizarNombreSesion(this.admin.first_name, this.admin.last_name);
        }
        this.notificationService.success('Administrador actualizado correctamente');
        this.regresar();
      },
      error: (error) => {
        this.enviando = false;
        this.notificationService.error(mensajeError(error, 'Error al actualizar el administrador'));
      }
    });
  }

  // Obtiene los datos del administrador por su id (petición GET) y los muestra en el formulario
  private cargarAdministrador(): void {
    this.cargando = true;
    this.administradoresService.obtenerAdminPorID(this.idUser).subscribe({
      next: (response) => {
        this.cargando = false;
        this.admin = this.administradoresService.adminAFormulario(response);
      },
      error: (error) => {
        this.cargando = false;
        this.notificationService.error(mensajeError(error, 'No se pudieron obtener los datos del administrador'));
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
