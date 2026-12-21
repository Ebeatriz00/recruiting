# 0002 · Bloqueo pesimista de la vacante al mover postulantes

**Estado:** aceptada

## Contexto
La regla "no contratar más de lo aprobado" depende de cuántos postulantes ya fueron contratados. Si dos personas contratan a la vez, ambas pueden leer el mismo conteo y pasar la validación.

## Decisión
- Todo cambio de postulante (agregar, avanzar, descartar) corre en una transacción que empieza con `SELECT … FROM requisitions WHERE id = $1 FOR UPDATE`.
- Con la fila bloqueada se cuentan los contratados, se aplica la regla del dominio y, si corresponde, se cierra la vacante y se descarta al resto.
- La regla vive en `domain/recruiting.ts`; la transacción y el bloqueo, en `application/candidates.ts`.

## Alternativas descartadas
- **Control optimista con versión:** obliga a reintentar en el cliente. Aquí los conflictos son raros y el bloqueo es corto.
- **Restricción en la base:** un trigger que cuente contratados funcionaría, pero esconde una regla de negocio en SQL.

## Consecuencias
- Los movimientos en una misma vacante se procesan uno detrás de otro; vacantes distintas no se bloquean entre sí.
- La segunda contratación concurrente recibe un 422 con un mensaje claro.
