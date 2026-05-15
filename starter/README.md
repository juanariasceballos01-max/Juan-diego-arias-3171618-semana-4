# 🏘️ Cooperativa de Vivienda — Semana 04

## Descripción del Dominio

Aplicación de gestión para una **Cooperativa de Vivienda** que permite a los miembros explorar y dar seguimiento a los proyectos de mejora, mantenimiento e infraestructura del edificio.

## 🗂️ Dominio Implementado

| Elemento | Descripción |
|----------|-------------|
| **Entidad principal** | Proyectos de la cooperativa (`CoopProject`) |
| **Store Zustand** | `useSavedProjectsStore` — proyectos seguidos |
| **Pestaña 1** | Lista de proyectos con filtros por estado |
| **Pestaña 2** | Proyectos seguidos + resumen estadístico |

## 📐 Tipos de datos del dominio

- `CoopMember` — miembros de la cooperativa (roles: presidente, tesorero, secretario, miembro)
- `CoopUnit` — unidades habitacionales (estudio, 1BR, 2BR, 3BR)
- `CoopProject` — proyectos de la cooperativa con presupuesto, estado y prioridad
- `CoopContribution` — aportes y cuotas de los miembros

## 🏗️ Arquitectura

### Navegación

```
RootNavigator (Tab)
├── HomeTab → HomeStackNavigator (Stack)
│   ├── ProjectList   ← HomeScreen
│   └── ProjectDetail ← DetailScreen
└── SavedTab          ← SavedScreen
```

### Stores Zustand

**`useSavedProjectsStore`** — gestiona proyectos seguidos:
- `savedProjects: CoopProject[]`
- `addProject(project)` — agrega proyecto a seguidos
- `removeProject(projectId)` — elimina proyecto de seguidos
- `clearAll()` — limpia toda la lista
- `isProjectSaved(projectId)` — selector para verificar estado

**`useItemsStore`** — gestiona el proyecto seleccionado en detalle:
- `selectedProject: CoopProject | null`
- `setSelectedProject(project)` — actualiza el proyecto activo

## ✅ Funcionalidades implementadas

- [x] **Tab Navigator** con dos pestañas: Proyectos y Seguidos
- [x] **Stack anidado** en HomeTab: lista → detalle con parámetros tipados
- [x] **Badge en tab** con conteo en tiempo real desde el store (sin prop drilling)
- [x] **Botón Seguir / Dejar de seguir** que lee y escribe el store desde HomeScreen y DetailScreen
- [x] **Filtro por estado** en la pantalla principal (Todos, En Curso, Planificación, etc.)
- [x] **Búsqueda** en tiempo real por título o descripción
- [x] **Resumen estadístico** en pestaña Seguidos (total proyectos, presupuesto, en curso, alta prioridad)
- [x] **Limpiar todo** con confirmación
- [x] **TypeScript estricto** sin `any`, con interfaces tipadas
- [x] **Selectores específicos** en cada componente (no `useStore()` sin selector)

## 🚀 Cómo ejecutar

```bash
cd starter
pnpm install
pnpm start
```

Luego escanear el QR con Expo Go (iOS/Android) o presionar:
- `i` para simulador iOS
- `a` para emulador Android

## 📸 Pantallas

| Pantalla | Descripción |
|----------|-------------|
| **Inicio** | Lista de 8 proyectos con filtros, búsqueda y botón Seguir |
| **Detalle** | Info completa del proyecto, barras de progreso presupuestal y botón Seguir/Quitar |
| **Seguidos** | Lista de proyectos seguidos con resumen, stats y opción de eliminar |

## 🧱 Datos de ejemplo

- **8 miembros** con roles diferenciados
- **10 unidades** habitacionales (pisos 1–5)
- **8 proyectos** de categorías variadas: infraestructura, seguridad, comodidades, mantenimiento, legal
- **10 aportes/contribuciones** con distintos estados
