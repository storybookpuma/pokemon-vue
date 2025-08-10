# Gotta Catch 'Em All — Frontend (Vue 3 + Vite)

Proyecto web estilo retro inspirado en Pokémon. Incluye mapa navegable, encuentros salvajes, Pokedex y un menú in‑game. Preparado para demo inmediata con mock o para backend real.

## Captura 

![Captura in‑game](./Screenshot%202025-08-10%20162109.png)



Requisitos: Node.js 18+ y npm.

```bash
npm install
npm run dev
# Abre http://localhost:5173
```

El frontend intercepta las llamadas a API con `src/mock.js`, por lo que puedes probar sin levantar backend.

## Backend real (opcional)

- Cambia `API_URL` en `config.js`.
- Desactiva el mock comentando en `src/main.js`:
  ```js
  // import './mock';
  ```
- Endpoints esperados:
  - GET `/initial_info` → `{ x, y, direction, pokedex }`
  - GET `/enter_grass` → `{ message: 'Encuentro salvaje ocurrió' | 'Nada ocurrió' }`
  - GET `/leave_grass` → 200 OK
  - GET `/capture` → 200 OK si captura
  - POST `/save` → 200 OK
  - GET `/my_status_code_is_unknown` → 201

Habilitar CORS si el backend corre en host/puerto distinto.

## Scripts

- `npm run dev`: servidor de desarrollo
- `npm run build`: build de producción
- `npm run preview`: sirve el build

## Arquitectura breve

- `src/App.vue`: lógica principal (movimiento, encuentros, menú, Pokedex, guardado)
- `src/base_components/`: UI por sprites
  - `Map.vue`, `Player.vue`, `Menu.vue`, `Pokedex.vue`, `WildEncounter.vue`, `ControlsFrame.vue`
- `src/base_globals.js`: glosario de sprites y `mapBlockSize = 64`
- `src/globals.js`: mapa (`blocks`) y colisiones (`isBlockWalkable`), nombres de pokémon
- `src/mock.js`: mock de API
- `config.js`: `API_URL` del backend

## Controles

- Flechas: mover/navegar
- A: confirmar/avanzar
- B: volver/cerrar
- MENU: abrir menú (POKEDEX, SAVE, EXIT)

La hierba alta tiene probabilidad de encuentro (ajustable en `src/mock.js`).

## Decisiones técnicas

- Vue 3 + Vite (dev rápido, HMR, build simple)
- Sprites por composición para claridad y assets estáticos
- Mock embebido para demo sin dependencias externas
- Tamaño de bloque unificado (64px) para evitar desalineaciones

## Requisitos

- Node 18+ (LTS recomendado)
- Navegador moderno

