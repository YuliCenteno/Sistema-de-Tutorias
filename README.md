# Sistema de Tutorías — TP Integrador DDS 2026

## Instrucciones para ejecutar

### Backend
```bash
cd backend
npm install
npm start          # inicia en http://localhost:3000
# La BD SQLite se crea en data/tutorias.sqlite y se carga la semilla automáticamente
```

### Frontend
```bash
cd frontend
npm install
npm run dev        # inicia en http://localhost:5173
```

> El frontend usa proxy de Vite para `/api` → `http://localhost:3000`, así que ambos deben correr simultáneamente.

---

## Usuarios de prueba (contraseña: `password123`)

| Email                    | Rol        |
|--------------------------|------------|
| admin@tutorias.com       | admin      |
| marina@tutorias.com      | tutor      |
| carlos@tutorias.com      | tutor      |
| sofia@tutorias.com       | tutor      |
| lucas@tutorias.com       | tutor      |
| vale@tutorias.com        | tutor      |
| tomas@tutorias.com       | estudiante |
| lucia@tutorias.com       | estudiante |
| mateo@tutorias.com       | estudiante |

---

## Endpoints del backend

| Método | Ruta | Descripción | Auth |
|--------|------|-------------|------|
| POST | `/api/auth/register` | Registrar usuario | Pública |
| POST | `/api/auth/login` | Login, devuelve JWT | Pública |
| GET | `/api/tutores` | Listar tutores activos | Pública |
| GET | `/api/turnos` | Listar turnos con filtros | JWT |
| GET | `/api/turnos/resumen` | Resumen administrativo | JWT + admin |
| GET | `/api/turnos/:id` | Detalle de turno | JWT |
| GET | `/api/turnos/:id/historial` | Historial de cambios | JWT |
| POST | `/api/turnos` | Crear turno | JWT + estudiante/admin |
| PUT | `/api/turnos/:id` | Editar turno | JWT + propietario/admin |
| PATCH | `/api/turnos/:id/cancelar` | Cancelar turno | JWT + propietario/tutor/admin |
| PATCH | `/api/turnos/:id/confirmar` | Confirmar turno | JWT + tutor/admin |
| PATCH | `/api/turnos/:id/realizar` | Marcar como realizado | JWT + tutor/admin |

### Parámetros de listado
`GET /api/turnos?fecha=2026-06-16&estado=solicitado&tutorId=1&especialidad=backend&page=1&limit=10&sortBy=fecha&order=ASC`

---

## Rutas del frontend

| Ruta | Descripción |
|------|-------------|
| `/login` | Inicio de sesión |
| `/register` | Registro de usuario |
| `/turnos` | Listado con filtros y paginación |
| `/turnos/nuevo` | Formulario de solicitud (estudiante) |
| `/turnos/:id` | Detalle + historial + acciones |
| `/turnos/:id/editar` | Edición de turno |
| `/resumen` | Panel administrativo (admin/tutor) |
| `*` | Página 404 |

---

## Disponibilidad y superposición

**Disponibilidad del tutor**: para poder reservar un turno, el tutor debe (1) existir en la tabla `tutores`, (2) tener `activo = true`, y (3) tener el día de la semana de la fecha solicitada dentro de `diasDisponibles` (JSON array de strings en español, ej: `["lunes","miércoles"]`). Esta validación ocurre en `services/serviceturno.js → validarDisponibilidadTutor()`.

**Superposición horaria**: se bloquean turnos cuyo tutor ya tenga un turno en estado `solicitado` o `confirmado` en el mismo día, donde el nuevo `horaInicio < horaFin` existente **y** el nuevo `horaFin > horaInicio` existente. Si un turno termina a las 11:00 y otro empieza a las 11:00, no hay superposición. Al editar o reasignar, el turno propio se excluye de la comparación (`ignorarTurnoId`).

---

## JWT, roles y permisos

El JWT se firma con `jsonwebtoken` y contiene `{ id, nombre, email, rol }`. No incluye contraseñas ni datos sensibles. Expira en 8 horas.

- **estudiante**: puede crear turnos, ver sus propios turnos, cancelar los suyos en estado `solicitado` o `confirmado`.
- **tutor**: puede ver turnos asignados a su perfil, confirmar o marcar como realizados sus turnos.
- **admin**: puede ver todos los turnos, confirmar, cancelar, realizar o reasignar cualquier turno.

El backend valida el JWT en el middleware `verificarToken` y el rol en `verificarRol(...)`. Rutas protegidas responden `401` sin JWT y `403` con JWT pero sin permisos suficientes.

---

## Ejecutar pruebas

```bash
cd backend
npm test
```

Los tests usan base de datos en memoria (`sync({ force: true })`), se aíslan y no afectan la BD de desarrollo.

---

## Persistencia

Se usa **SQLite + Sequelize**. La BD se guarda en `backend/data/tutorias.sqlite` y persiste al reiniciar. Al primer arranque, se ejecuta la semilla automáticamente si no hay usuarios creados.

## Limitaciones conocidas

- Las contraseñas de la semilla son `password123` en texto plano en el código de semilla (solo para facilitar pruebas); en producción deberían leerse de variables de entorno.
- El resumen no tiene paginación propia: devuelve todos los turnos agregados en memoria.
- Tests de frontend no están implementados (opcionales según el enunciado).
