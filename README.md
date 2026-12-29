# Talento · Reclutamiento con aprobación por centro de costo

El equipo de reclutamiento pide vacantes, y cada una la aprueba el responsable de su centro de costo. Los postulantes avanzan por un pipeline de etapas. Cuando se contrata a la última persona que faltaba, la vacante se cierra sola y el resto de postulantes queda descartado.

> Demo de portafolio con datos ficticios, construida desde cero.

**Demo:** https://recruiting.erika-fasanando.com · **API:** https://api-recruiting.erika-fasanando.com

| Usuario | Rol | Puede |
|---|---|---|
| `user@demo.com` | Reclutadora | Crear vacantes y gestionar postulantes |
| `approver@demo.com` | Aprobador | Aprobar vacantes de Operaciones y Comercial |
| `rosa@demo.com` | Aprobadora | Aprobar vacantes de Finanzas y Tecnología |
| `admin@demo.com` | Administrador | Todo |

Contraseña: `Demo123!`

## Experiencia

![Tablero de una vacante con un postulante en movimiento](docs/screenshots/board.png)

- **Sillas por ocupar:** cada puesto aprobado es una silla. Al contratar, la persona se sienta en ella, y antes de ocupar la última se avisa a cuántos postulantes se descartará.
- **Tablero que solo avanza:** al arrastrar a un postulante se ilumina la única etapa que lo puede recibir. También hay botones, y en pantallas chicas se ve una etapa a la vez.
- **Sueldo frente al máximo:** cada tarjeta muestra la pretensión contra el tope aprobado. Si lo supera, el paso a oferta queda bloqueado y se ve por cuánto.
- **Camino de la vacante:** pedido, aprobación, selección y cierre, con quién decide y cuándo se decidió.
- **Costo antes de pedir:** el formulario calcula el máximo mensual y muestra quién aprobará.
- **Buscador global** con `Ctrl K`.

![Vacantes por aprobar con su costo y justificación](docs/screenshots/approvals.png)

<img src="docs/screenshots/board-mobile.png" alt="Tablero de postulantes en el celular" width="280">

## Reglas de negocio

- **Vacantes:** toda vacante nace "por aprobar". Solo puede decidir el aprobador de su centro de costo (u otro administrador), y para rechazar hay que dejar un comentario.
- **Postulantes:** solo se agregan a vacantes abiertas, y un mismo correo no se repite en la misma vacante (índice único → 409).
- **Pipeline:** postulación → filtro → entrevista → oferta → contratado, de una etapa a la siguiente. Se puede descartar en cualquier etapa activa indicando el motivo.
- **Presupuesto:** no se pasa a oferta si la pretensión salarial supera el sueldo máximo aprobado.
- **Cobertura:** no se contrata más gente que la de los puestos aprobados. Al cubrirse el último, la vacante pasa a "cubierta" y los demás postulantes activos quedan descartados.

## Concurrencia

Dos reclutadoras podrían contratar a la vez para el último puesto. Por eso cada cambio de un postulante corre en una transacción que primero bloquea la fila de la vacante (`SELECT … FOR UPDATE`); la segunda petición espera y recibe un 422. Hay un test de integración que lanza las dos contrataciones en paralelo. Ver [`docs/adr/0002-bloqueo-de-la-vacante.md`](docs/adr/0002-bloqueo-de-la-vacante.md).

## Endpoints

| Método | Ruta | Rol |
|---|---|---|
| GET | `/api/requisitions`, `/api/requisitions/:id`, `/api/cost-centers` | autenticado |
| POST | `/api/requisitions` | reclutadora, admin |
| GET | `/api/approvals` | aprobador, admin |
| POST | `/api/requisitions/:id/decision` | aprobador del centro de costo, admin |
| POST | `/api/requisitions/:id/candidates` | reclutadora, admin |
| POST | `/api/candidates/:id/advance`, `/api/candidates/:id/reject` | reclutadora, admin |

## Arquitectura

```
backend/src
  domain/          recruiting.ts: decisión, siguiente etapa, tope salarial, cobertura (funciones puras)
  application/     requisitions.ts, candidates.ts (transacciones), users.ts
  infrastructure/  Drizzle (schema, relaciones, migraciones, seed), JWT, scrypt
  http/            rutas Express 5, validación Zod, errores ProblemDetails
```

## Ejecutar en local

```bash
docker compose up -d db
cd backend && cp .env.example .env && pnpm install && pnpm dev
cd frontend && cp .env.example .env && pnpm install && pnpm dev
```

## Pruebas

```bash
cd backend && pnpm test
cd frontend && pnpm test
```

- `test/domain`: quién decide, decisiones repetidas, tope salarial, cobertura y postulantes fuera del proceso.
- `test/api` (PostgreSQL real, `TEST_DATABASE_URL`): ruteo de aprobaciones por centro de costo, duplicados, vacante cubierta con cierre automático, contrataciones concurrentes y validación.
