# El Juego del Gato (Tic-Tac-Toe)

Aplicación web del clásico juego del gato construida con React y Vite, enfocada en una interfaz limpia en modo oscuro, accesibilidad con teclado y persistencia de marcador en el navegador.


## Demo en vivo
Puedes probar el juego aquí: [Jugar en Vercel](https://juego-del-gato-one.vercel.app/)

## Características

- **Modos de juego:** Modo 1 jugador contra una IA basada en reglas de prioridad (buscar victoria, bloquear jugada ganadora del rival, tomar centro o elegir casilla disponible) y modo 2 jugadores en el mismo equipo.
- **Marcador persistente:** Guarda victorias de `×`, victorias de `o` y empates en `localStorage`, con opción para reiniciar partida o limpiar el marcador.
- **Accesibilidad (WCAG / ARIA):** Cada casilla es un elemento `<button>` con `aria-label` descriptivo, navegación por teclado con enfoque visible (`:focus-visible`) y anuncio de turno con `aria-live`.
- **Diferenciación visual:** Colores distintos para `×` y `o`, resaltado de la línea ganadora y diseño adaptable.

## Decisiones técnicas

- **Inmutabilidad del estado:** Cada movimiento genera una copia nueva del arreglo del tablero antes de actualizar el estado en React, evitando mutaciones directas y facilitando el renderizado predecible.
- **Botones semánticos en lugar de `<div>`:** Usar `<button type="button">` con estado `disabled` cuando corresponde permite usar `Tab`, `Enter` y lectores de pantalla sin depender de eventos manuales en contenedores genéricos.
- **Estilos separados:** La lógica de componentes vive en `src/` y los estilos en `src/index.css`, cuidando la especificidad para que los botones de acción no alteren el tamaño de las casillas.

## Tecnologías

- React
- Vite
- CSS3 (Grid / Flexbox)
- `localStorage`

## Cómo correrlo en local

1. Clona el repositorio:
   ```bash
   git clone [https://github.com/andy-alt-333/juego-del-gato.git](https://github.com/andy-alt-333/juego-del-gato.git)
