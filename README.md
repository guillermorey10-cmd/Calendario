Calendario - MVP

Pequeña aplicación de calendario en Vanilla JS. Eventos se mantienen en memoria durante la sesión.

Cómo usar:

- Abrir `index.html` en un navegador (apoyo para escritorio).
- Navegar entre vistas: Dashboard, Mensual, Semanal y Gestionar.
- Crear eventos con el botón "Crear evento" o doble-clic en un día (vista mensual).
- Los eventos se almacenan en memoria y se perderán al recargar la página.

Limitaciones:
- No hay backend ni persistencia.
- Recurrencias manejadas en memoria (none, weekly, monthly, annual).

Notas de implementación:
- Código modular mínimo en `app.js`.
- Estilos en `styles.css`.

Siguientes pasos sugeridos:
- Mejorar posicionamiento de eventos horarios en vista semanal.
- Añadir guardado local (localStorage) si se desea persistencia entre recargas.

Lineamientos de Diseño UI/UX:

La interfaz debe tener una apariencia muy visual y moderna, similar a aplicaciones profesionales de productividad y calendarios actuales.

Priorizar una experiencia visual atractiva con:

- tarjetas modernas con sombras suaves
- animaciones y transiciones fluidas
- efectos hover interactivos
- colores vivos y bien combinados
- iconos visuales para tipos de eventos
- calendario elegante tipo Google Calendar o Notion
- diseño limpio pero altamente visual
- tipografía moderna
- paneles con bordes redondeados
- indicadores visuales de recurrencia
- eventos con etiquetas de colores
- sidebar moderno
- cabecera visual con navegación elegante
- microinteracciones en botones y eventos
- excelente jerarquía visual
- espaciado profesional
- experiencia premium estilo SaaS

El calendario debe ser el elemento visual principal de la aplicación y ocupar gran protagonismo en pantalla.

Chat Mode - Confirmación:

He leído y entendido el documento de especificación completo y las restricciones técnicas. Procederé a implementar el MVP con estricta adherencia a las reglas: Vanilla JS, HTML5, CSS3, sin backend, eventos en memoria, y con las pantallas y funcionalidades solicitadas. Iniciaré implementaciones en el siguiente orden: diseño del calendario, navegación entre fechas, gestión de eventos, y la lógica de recurrencia.
