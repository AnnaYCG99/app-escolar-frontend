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
import { MaestrosService } from '../../services/maestros-service';
import { NotificationService } from '../../services/tools/notification-service';
import { MaestroApi } from '../../interfaces/usuarios.interfaces';

@Component({
  selector: 'app-maestros-screen',
  imports: [...SHARED_IMPORTS, PageHeader],
  templateUrl: './maestros-screen.html',
  styleUrl: './maestros-screen.scss',
})
export class MaestrosScreen implements OnInit {
  private authService = inject(AuthService);
  private maestrosService = inject(MaestrosService);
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
    'id_trabajador',
    'nombre',
    'apellidos',
    'email',
    'fecha_nacimiento',
    'telefono',
    'rfc',
    'cubiculo',
    'area_investigacion',
    'editar',
    'eliminar'
  ];

  public dataSource = new MatTableDataSource<MaestroApi>([]);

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
    this.obtenerMaestros();
  }

  // Indica a la tabla de dónde sacar el valor para ordenar y cómo filtrar,
  // porque el nombre y los apellidos vienen anidados dentro de "user"
  private configurarTabla(): void {
    // Sorting: devuelve el valor que se compara para cada columna ordenable
    this.dataSource.sortingDataAccessor = (maestro, columna) => {
      switch (columna) {
        case 'id_trabajador': {
          // Si el ID es numérico se ordena como número (así 10 va después de 9)
          const id = Number(maestro.id_trabajador);
          return isNaN(id) ? maestro.id_trabajador : id;
        }
        case 'nombre':
          return maestro.user.first_name.toLowerCase();
        case 'apellidos':
          return maestro.user.last_name.toLowerCase();
        default:
          return '';
      }
    };

    // Filtering: una fila se muestra si su nombre completo contiene el texto buscado
    this.dataSource.filterPredicate = (maestro, filtro) => {
      const nombreCompleto = `${maestro.user.first_name} ${maestro.user.last_name}`.toLowerCase();
      return nombreCompleto.includes(filtro);
    };
  }

  // Obtiene la lista de maestros con una petición GET y la asigna a la tabla
  public obtenerMaestros(): void {
    this.cargando = true;
    this.maestrosService.obtenerListaMaestros().subscribe({
      next: (response) => {
        this.dataSource.data = response;
        this.cargando = false;
        console.log('Lista de maestros:', response);
      },
      error: () => {
        this.cargando = false;
        this.notificationService.error('No se pudo obtener la lista de maestros');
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

  // idMaestro identifica el registro; idUsuario es la cuenta asociada, que es la que se guarda en la sesión
  public goEditar(idMaestro: number, idUsuario: number): void {
    const userId = Number(this.authService.getUserId());

    if (this.rol === 'administrador' || (this.rol === 'maestro' && userId === idUsuario)) {
      this.router.navigate(['registro-usuarios', 'maestro', idMaestro]);
    } else {
      this.notificationService.error('No tienes permisos para editar este maestro');
    }
  }

  // Abre el modal de confirmación; el modal es quien borra al maestro (petición DELETE)
  public delete(idMaestro: number, idUsuario: number, nombre: string): void {
    const esPropioRegistro = idUsuario === Number(this.authService.getUserId());

    // El administrador puede eliminar a cualquier maestro; un maestro solo su propio registro
    if (this.rol !== 'administrador' && !(this.rol === 'maestro' && esPropioRegistro)) {
      this.notificationService.error('No tienes permisos para eliminar este maestro');
      return;
    }

    this.dialog.open<EliminarUsuarioModal, DatosModalEliminar, boolean>(EliminarUsuarioModal, {
      data: { id: idMaestro, rol: 'maestro', nombre },
      panelClass: 'modal-eliminar',
      width: '420px',
      maxWidth: '92vw',
      autoFocus: 'dialog',
    }).afterClosed().subscribe((eliminado) => {
      if (!eliminado) {
        return;
      }

      // Si el maestro eliminó su propia cuenta, su sesión ya no es válida
      if (esPropioRegistro) {
        this.authService.destroyUser();
        this.notificationService.success('Tu cuenta fue eliminada correctamente');
        this.router.navigate(['/login']);
        return;
      }

      // Se vuelve a pedir la lista (GET) para que la tabla ya no muestre al maestro eliminado
      this.notificationService.success('Maestro eliminado correctamente');
      this.obtenerMaestros();
    });
  }
}
