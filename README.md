# MecaTrack · Frontend

Monitor académico para Ingeniería en Mecatrónica. Next.js 14 (App Router) · React 18 · TypeScript estricto · Tailwind 3.4 · Recharts · lucide-react.
Basado en la arquitectura de `Frontend-FULL` (LecturaMetrica) y en `ESTADIA_MecaTrack_v2.pdf`.

## Arranque
```bash
npm install
cp .env.example .env.local     # y ajusta los valores (ver abajo)
npm run dev                    # http://localhost:3000
npm run build && npm start     # el service worker solo se registra en producción
```

### Dos modos de datos (variables de compilación: reinicia al cambiarlas)
| `.env.local` | Modo | Qué hace |
|---|---|---|
| `NEXT_PUBLIC_USE_MOCKS=false` + `NEXT_PUBLIC_API_URL=http://localhost:8080` | **API** (por defecto) | Usa el backend Spring Boot. Las rutas de la app exigen iniciar sesión. |
| `NEXT_PUBLIC_USE_MOCKS=true` | **Demo** | Datos de prueba en memoria (se pierden al recargar), sin login real y navegación libre. Útil si el backend o la base no están disponibles. |

`services/*.service.ts` elige la implementación: `services/api/` (backend) o `services/mock/` (demo). Los dos cumplen `interfaces/gateway.interface.ts`, por eso las pantallas no cambian entre modos.

## Estructura
```text
app/
  (auth)/ login, register          → AuthLayout
  (app)/  panel, alumnos, alumnos/[idInscripcion], indicadores, importar, perfil → AppSidebar + Topbar
  manifest.json · layout.tsx · globals.css
components/
  AuthLayout · AppSidebar · Topbar · PwaRegister
  ui/        Button, Input, Select, Modal, Card, StatCard, Avatar, RiskBadge, FilterPills, Toast, EmptyState, PageHeader
  charts/    gráficas Recharts
  features/  students/, import/
  providers/ AppDataProvider (grupos, alumnos y perfil; todo pasa por services/)
hooks/ interfaces/ mocks/ services/ lib/ (api.ts, import/) utils/ public/ (icons, sw.js, offline.html)
```
Rutas de auth en inglés y de la app en español, como en el proyecto anterior.

## Importación de actas (.xlsx / .csv)
`lib/import/parseGradesSheet.ts` es una función pura que detecta la fila de encabezados (MATRICULA + NOMBRE), lee los datos del grupo (programa, asignatura, periodo, grupo), mapea C 1-3 / REC 1-3 / CALIFICACIÓN / EXTRA / ASISTENCIA, e ignora columnas auxiliares y filas sin matrícula. Probado con `Mecatrónica-Inglés_VI-7B.xlsx` (31 alumnos).

## Reglas académicas
**Modo API:** las aplica el backend (`EvaluadorAcademico`): riesgo Alto = 2+ unidades reprobadas, promedio < 70 o asistencia < 75 %; Medio = 1 unidad reprobada, asistencia < 80 % o promedio < 80; "Regular" en el panel = 70 a 84.
**Modo demo** (`utils/academic.ts`): usa las propuestas de abajo.
Confirmadas: escala 10-100; aprobatoria 70 (69 a 10 reprueba).
**Propuestas por validar:** aprobado ≥ 80 / regular 70-79; riesgo alto = 2+ unidades reprobadas, medio = 1 reprobada o promedio < 80; asistencia crítica < 80 %; REC 1-3 se guardan pero aún no modifican resultados; C 1-3 = Unidad 1-3.

## Backend
`lib/api.ts` contiene el cliente HTTP, los tipos del contrato y todos los endpoints (`api.auth`, `api.perfil`, `api.panel`, `api.alumnos`, `api.riesgos`, `api.importacion`). `services/mappers.ts` convierte las respuestas a los modelos de la interfaz.

Limitaciones conocidas del backend actual (el frontend las maneja y avisa):
- **No emite token**: el frontend guarda solo el `idUsuario` en el navegador. Eso protege las pantallas, no los datos.
- **Importación**: el servidor acepta unidades y asistencia vacías (solo exige matrícula y nombre), pero solo importa a grupos que ya existen y solo guarda las calificaciones de las unidades que existan en ese grupo. Con asistencia vacía no se evalúa ese factor de riesgo.
- **Edición**: solo calificaciones y asistencia. El formulario se precarga con lo que devuelve el servidor (`unidad1..unidad6`); las unidades 4 a 6 se reenvían sin cambios. Una unidad ya capturada no se puede dejar vacía.
- Sin comparación con el periodo anterior, sin recomendación personalizada y sin historial de periodos.

## PWA
`app/manifest.json`, iconos en `public/icons/`, `public/sw.js` (solo cachea estáticos inmutables; navegaciones y datos van siempre a la red; `offline.html` como respaldo).

## Puesta en marcha con el backend
1. SQL Server: ejecuta `database/mecatrack_schema.sql` y luego `database/mecatrack_seed.sql` (están en el backend).
2. Backend: copia `.env.example` a `.env`, pon tu usuario y contraseña de SQL Server y arranca (`./gradlew bootRun`).
3. Frontend: `npm install` y `npm run dev` (usa `http://localhost:8080` por defecto) → entra con `docente.mecatrack@universidad.edu.mx` / `MecaTrack2026!`.
Plan B sin backend: `NEXT_PUBLIC_USE_MOCKS=true` en `.env.local` y reinicia `npm run dev`.
