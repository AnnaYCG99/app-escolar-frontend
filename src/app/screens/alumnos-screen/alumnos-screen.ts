import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { DatosModalEliminar, EliminarUsuarioModal } from '../../modals/eliminar-usuario-modal/eliminar-usuario-modal';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { PageHeader } from '../../partials/page-header/page-header';
import { AuthService } from '../../services/auth-service';
import { AlumnosService } from '../../services/alumnos-service';
import { NotificationService } from '../../services/tools/notification-service';
import { AlumnoApi } from '../../interfaces/usuarios.interfaces';

@Component({
  selector: 'app-alumnos-screen',
  imports: [...SHARED_IMPORTS, PageHeader],
  templateUrl: './alumnos-screen.html',
  styleUrl: './alumnos-screen.scss',
})
export class AlumnosScreen implements OnInit {
  private authService = inject(AuthService);
  private alumnosService = inject(AlumnosService);
  private notificationService = inject(NotificationService);
  private router = inject(Router);
  // Abre el modal de confirmación para eliminar
  private dialog = inject(MatDialog);

  public name_user: string = '';
  public rol: string = '';
  public cargando: boolean = false;
  // Texto escrito en el buscador (se muestra cuando no hay coincidencias)
  public textoFiltro: string = '';

  public displayedColumns: string[] = [
    'matricula',
    'nombre',
    'apellidos',
    'email',
    'fecha_nacimiento',
    'curp',
    'rfc',
    'edad',
    'telefono',
    'ocupacion',
    'editar',
    'eliminar'
  ];

  public dataSource = new MatTableDataSource<AlumnoApi>([]);

  // La tabla está dentro de un @if, por eso el paginador y el sort se asignan cuando aparecen en la vista
  @ViewChild(MatPaginator) set paginator(paginator: MatPaginator | undefined) {
    if (paginator) {
      this.dataSource.paginator = paginator;
    }
  }

  @ViewChild(MatSort) set sort(sort: MatSort | undefined) {
    if (sort) {
      this.dataSource.sort = sort;
    }
  }

  ngOnInit(): void {
    this.name_user = this.authService.getUserCompleteName();
    this.rol = this.authService.getUserRole();
    this.configurarTabla();
    this.obtenerAlumnos();
  }

  // Indica a la tabla de dónde sacar el valor para ordenar y cómo filtrar,
  // porque el nombre y los apellidos vienen anidados dentro de "user"
  private configurarTabla(): void {
    // Sorting: devuelve el valor que se compara para cada columna ordenable
    this.dataSource.sortingDataAccessor = (alumno, columna) => {
      switch (columna) {
        case 'matricula': {
          // Si la matrícula es numérica se ordena como número
          const matricula = Number(alumno.matricula);
          return isNaN(matricula) ? alumno.matricula : matricula;
        }
        case 'nombre':
          return alumno.user.first_name.toLowerCase();
        case 'apellidos':
          return alumno.user.last_name.toLowerCase();
        default:
          return '';
      }
    };

    // Filtering: una fila se muestra si su nombre completo contiene el texto buscado
    this.dataSource.filterPredicate = (alumno, filtro) => {
      const nombreCompleto = `${alumno.user.first_name} ${alumno.user.last_name}`.toLowerCase();
      return nombreCompleto.includes(filtro);
    };
  }

  // Obtiene la lista de alumnos con una petición GET y la asigna a la tabla
  public obtenerAlumnos(): void {
    this.cargando = true;
    this.alumnosService.obtenerListaAlumnos().subscribe({
      next: (response) => {
        this.dataSource.data = response;
        this.cargando = false;
        console.log('Lista de alumnos:', response);
      },
      error: () => {
        this.cargando = false;
        this.notificationService.error('No se pudo obtener la lista de alumnos');
      }
    });
  }

  // Se ejecuta cada vez que el usuario escribe en el buscador
  public aplicarFiltro(event: Event): void {
    this.textoFiltro = (event.target as HTMLInputElement).value;
    this.dataSource.filter = this.textoFiltro.trim().toLowerCase();
    // Al filtrar se regresa a la primera página para ver los resultados
    this.dataSource.paginator?.firstPage();
  }

  // idAlumno identifica el registro; idUsuario es la cuenta asociada, que es la que se guarda en la sesión
  public goEditar(idAlumno: number, idUsuario: number): void {
    const userId = Number(this.authService.getUserId());

    if (this.rol === 'administrador' || (this.rol === 'alumno' && userId === idUsuario)) {
      this.router.navigate(['registro-usuarios', 'alumno', idAlumno]);
    } else {
      this.notificationService.error('No tienes permisos para editar este alumno');
    }
  }

  // Abre el modal de confirmación; el modal es quien borra al alumno (petición DELETE)
  public delete(idAlumno: number, idUsuario: number, nombre: string): void {
    const esPropioRegistro = idUsuario === Number(this.authService.getUserId());

    // El administrador puede eliminar a cualquier alumno; un alumno solo su propio registro
    if (this.rol !== 'administrador' && !(this.rol === 'alumno' && esPropioRegistro)) {
      this.notificationService.error('No tienes permisos para eliminar este alumno');
      return;
    }

    this.dialog.open<EliminarUsuarioModal, DatosModalEliminar, boolean>(EliminarUsuarioModal, {
      data: { id: idAlumno, rol: 'alumno', nombre },
      panelClass: 'modal-eliminar',
      width: '420px',
      maxWidth: '92vw',
      autoFocus: 'dialog',
    }).afterClosed().subscribe((eliminado) => {
      if (!eliminado) {
        return;
      }

      // Si el alumno eliminó su propia cuenta, su sesión ya no es válida
      if (esPropioRegistro) {
        this.authService.destroyUser();
        this.notificationService.success('Tu cuenta fue eliminada correctamente');
        this.router.navigate(['/login']);
        return;
      }

      // Se vuelve a pedir la lista (GET) para que la tabla ya no muestre al alumno eliminado
      this.notificationService.success('Alumno eliminado correctamente');
      this.obtenerAlumnos();
    });
  }
}
