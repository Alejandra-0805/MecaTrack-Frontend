# MecaTrack · Frontend

Monitor académico para Ingeniería en Mecatrónica. Next.js 14 (App Router) · React 18 · TypeScript estricto · Tailwind 3.4 · Recharts · lucide-react.


## Arranque
```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start   # el service worker solo se registra en producción
```
No hay backend: los datos son **mocks en memoria** (`mocks/`, `services/`). Se pierden al recargar. La sesión es simulada y la navegación es libre.

## Estructura
```text
app/
  (auth)/ login, register          → AuthLayout
  (app)/  panel, alumnos, alumnos/[matricula], indicadores, importar, perfil → AppSidebar + Topbar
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

## Reglas académicas (`utils/academic.ts`, única fuente de verdad)
Confirmadas: escala 10-100; aprobatoria 70 (69 a 10 reprueba).
**Propuestas por validar:** aprobado ≥ 80 / regular 70-79; riesgo alto = 2+ unidades reprobadas, medio = 1 reprobada o promedio < 80; asistencia crítica < 80 %; REC 1-3 se guardan pero aún no modifican resultados; C 1-3 = Unidad 1-3.

## Conectar el backend
1. Definir `NEXT_PUBLIC_API_URL` (ver `.env.example`).
2. Sustituir el cuerpo de cada función en `services/*.service.ts` por `apiRequest(...)` de `lib/api.ts`. Los componentes no cambian.
3. Quitar `utils/async.ts` (latencia simulada) y los `mocks/`.

## PWA
`app/manifest.json`, iconos en `public/icons/`, `public/sw.js` (solo cachea estáticos inmutables; navegaciones y datos van siempre a la red; `offline.html` como respaldo).
