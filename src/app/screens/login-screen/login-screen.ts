import { Component, inject, OnInit } from '@angular/core';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth-service';
import { NotificationService } from '../../services/tools/notification-service';
import { mensajeError } from '../../shared/mensaje-error';

@Component({
  selector: 'app-login-screen',
  imports: [...SHARED_IMPORTS],
  templateUrl: './login-screen.html',
  styleUrl: './login-screen.scss',
})
export class LoginScreen implements OnInit {
  //Se definen las variables globales que se utilizarán en el componente
  public username: string = '';
  public password: string = '';
  public load: boolean = false;
  public errors: any = {};

  // Tipo de campo para la contraseña
  public typeInput: 'password' | 'text' = 'password';

  //Definir el router para la navegación entre pantallas
  private router: Router = inject(Router);
  //Servicios para iniciar sesión y mostrar mensajes
  private authService = inject(AuthService);
  private notificationService = inject(NotificationService);

  constructor() {}

  ngOnInit(): void {}

  public login() {
    //Validar los campos de correo y contraseña
    this.errors = this.authService.validarLogin(this.username, this.password);

    //Si hay errores, no se envía la petición al servidor
    if (Object.keys(this.errors).length > 0) {
      return;
    }

    this.load = true;

    //Petición POST de login: si es correcta, se guardan los datos en cookies y se va al home
    this.authService.login(this.username, this.password).subscribe({
      next: (response) => {
        this.authService.saveUserData(response);
        this.load = false;
        this.router.navigate(['home']);
      },
      error: (error) => {
        this.load = false;
        //El backend explica el motivo: credenciales incorrectas, usuario sin rol o sin perfil
        const mensaje = mensajeError(error, 'Credenciales inválidas. Por favor, inténtalo de nuevo.');
        this.notificationService.error(mensaje);
        this.errors.general = mensaje;
      }
    });
  }

  // Función para mostrar y ocultar la contraseña
  showPassword(): void {
    this.typeInput = this.typeInput === 'password' ? 'text' : 'password';
  }

  public registrar() {
    this.router.navigate(['/registro-usuarios']);
  }

  public olvideContrasena() {}
}
