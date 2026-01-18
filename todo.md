# Botta Propiedades - TODO

## Funcionalidades Core

- [x] Sistema de autenticación OAuth con roles (admin/user)
- [x] Catálogo de propiedades con búsqueda de texto completo
- [x] Filtros avanzados (precio, habitaciones, baños, tipo, ciudad)
- [x] Búsqueda combinada (texto + filtros)
- [x] Sistema de favoritos para usuarios autenticados
- [x] Detección automática de cambios de precio
- [x] Notificaciones in-app en tiempo real
- [x] Preferencias de notificaciones configurables por usuario
- [x] Tracking de clics en botones de WhatsApp
- [x] Analytics por propiedad y agente
- [x] Galería de imágenes para propiedades
- [x] Compartir en redes sociales (WhatsApp, Facebook, Twitter, LinkedIn)
- [x] Panel de administración para gestión de propiedades
- [x] Historial de búsquedas y vistas de propiedades
- [x] Formulario de contacto con notificaciones al propietario

## Integraciones

- [x] Google Maps para mostrar propiedades en mapa
- [x] Búsqueda por ubicación en mapa
- [x] Calcular distancias a puntos de interés
- [x] Stripe para pagos de reservas/señas/comisiones
- [x] Notificaciones por email para cambios de precio

## Base de Datos

- [x] Tabla users con roles y stripeCustomerId
- [x] Tabla properties con todos los campos
- [x] Tabla favorites
- [x] Tabla notifications
- [x] Tabla notification_preferences
- [x] Tabla price_history
- [x] Tabla whatsapp_clicks
- [x] Tabla search_history
- [x] Tabla property_views
- [x] Tabla contact_messages
- [x] Tabla payments (Stripe)

## Frontend Pages

- [x] Home page con propiedades destacadas
- [x] Página de listado de propiedades con filtros
- [x] Página de detalle de propiedad
- [x] Página de favoritos
- [x] Página de preferencias de notificaciones
- [x] Panel de administración
- [x] Página de mapa interactivo
- [x] Página de éxito de pago
- [x] Página de historial de pagos

## Componentes

- [x] Header con navegación
- [x] PropertyCard
- [x] PropertyFilters
- [x] FavoriteButton
- [x] NotificationBell
- [x] WhatsAppButton
- [x] ShareButtons
- [x] ImageGallery
- [x] ContactForm
- [x] Map component (Google Maps)
- [x] PaymentButton (Stripe)

## Tests

- [x] Tests de propiedades (properties.test.ts)
- [x] Tests de favoritos (favorites.test.ts)
- [x] Tests de pagos (payments.test.ts)
- [x] Tests de autenticación (auth.logout.test.ts)

## Búsqueda por IA

- [x] Endpoint tRPC para búsqueda con lenguaje natural
- [x] Integración con LLM para interpretar consultas
- [x] Componente AISearchBox en el frontend
- [x] Tests para la funcionalidad de búsqueda IA

## Búsqueda por Voz

- [x] Hook useVoiceRecognition con Web Speech API
- [x] Botón de micrófono en AISearchBox
- [x] Indicador visual de grabación activa
- [x] Soporte para idioma español

## Carpetas de Favoritos

- [x] Tabla de carpetas en base de datos
- [x] Relación carpeta-favorito en base de datos
- [x] Endpoints tRPC para CRUD de carpetas
- [x] Endpoint para asignar favoritos a carpetas
- [x] Componente FolderSelector para asignar carpetas
- [x] Vista de carpetas en página de favoritos
- [x] Modal para crear/editar carpetas
- [x] Tests para funcionalidad de carpetas

## Notificaciones Push del Navegador

- [x] Service Worker para recibir push notifications
- [x] Tabla de suscripciones push en base de datos
- [x] Endpoints tRPC para gestionar suscripciones
- [x] Hook usePushNotifications para el frontend
- [x] Componente para solicitar permisos de notificaciones
- [x] Integración con preferencias de notificaciones existentes
- [x] Envío de push cuando hay cambios de precio
- [x] Tests para funcionalidad de push notifications

## Notificaciones por WhatsApp

- [x] Campo de teléfono WhatsApp en tabla de usuarios
- [x] Preferencia de notificaciones WhatsApp en notification_preferences
- [x] Servicio de envío de mensajes WhatsApp
- [x] UI para configurar número de WhatsApp
- [x] Toggle para activar/desactivar notificaciones WhatsApp
- [x] Integración con sistema de cambios de precio
- [x] Tests para funcionalidad de WhatsApp notifications

## Comparador de Propiedades

- [x] Endpoint tRPC para obtener propiedades por IDs para comparación
- [x] Componente ComparisonTable para mostrar propiedades lado a lado
- [x] Selector de propiedades para comparar en página de favoritos
- [x] Página /compare con tabla comparativa
- [x] Máximo de 4 propiedades para comparar
- [x] Destacar diferencias entre propiedades
- [x] Botón para agregar/quitar propiedades de la comparación
- [x] Barra flotante ComparisonBar con propiedades seleccionadas
- [x] Contexto ComparisonContext para manejar estado global
- [x] Cálculo de precio por m² para comparación

## Exportar Comparación a PDF

- [x] Instalar dependencias para generación de PDF (jspdf)
- [x] Crear función exportComparisonToPDF
- [x] Agregar botón de exportación en página de comparación
- [x] Generar PDF con tabla comparativa formateada
- [x] Incluir logo y fecha en el PDF

## Mapa en Página de Comparación

- [x] Crear componente ComparisonMap con marcadores múltiples
- [x] Integrar mapa en página de comparación
- [x] Mostrar info window con detalles de cada propiedad
- [x] Ajustar zoom automático para mostrar todas las propiedades
- [x] Leyenda con colores de cada propiedad
- [x] Geocodificación automática para propiedades sin coordenadas

## Botón Editar en Tarjeta de Propiedad

- [x] Agregar botón de editar en PropertyCard
- [x] Visible solo para administradores
- [x] Enlace a página de edición en Admin

## Botón Eliminar en Tarjeta de Propiedad

- [x] Agregar botón de eliminar en PropertyCard
- [x] Visible solo para administradores
- [x] Diálogo de confirmación antes de eliminar
- [x] Llamar endpoint de eliminación de propiedad

## Papelera de Reciclaje

- [x] Agregar campo deletedAt a tabla de propiedades (soft delete)
- [x] Modificar queries para excluir propiedades eliminadas
- [x] Endpoint para listar propiedades eliminadas
- [x] Endpoint para restaurar propiedades
- [x] Endpoint para eliminar permanentemente
- [x] UI de papelera en panel de administración
- [x] Botón para restaurar propiedades
- [x] Botón para eliminar permanentemente

## Filtros en Papelera de Reciclaje

- [x] Modificar endpoint getDeleted para aceptar filtros
- [x] Filtro por fecha de eliminación (última semana, último mes, todos)
- [x] Filtro por tipo de propiedad
- [x] Filtro por rango de precio
- [x] UI de filtros en pestaña de papelera
- [x] Botón para limpiar filtros

## Vaciado Automático de Papelera

- [x] Función para eliminar propiedades con más de 30 días en papelera
- [x] Endpoint protegido para ejecutar limpieza manual
- [x] Cron job para limpieza automática diaria (3:00 AM)
- [x] Registro de propiedades eliminadas automáticamente
- [x] UI de limpieza en panel de administración
- [x] Contador de propiedades pendientes de limpieza

## Personalización Visual

- [x] Cambiar color del encabezado a #FFE600 (amarillo)
- [x] Ajustar colores de botones de navegación (activo/hover) para fondo amarillo
- [x] Cambiar color del botón 'Iniciar sesión' para complementar fondo amarillo
- [x] Añadir efecto de sombra dinámica al encabezado al hacer scroll
- [x] Aumentar la altura del encabezado

## Bugs

- [x] Corregir función de editar propiedad que no funciona
- [x] Agregar botón 'Nueva Propiedad' en panel de administración
- [x] Mostrar miniaturas de imágenes existentes al editar propiedad
- [x] Implementar drag & drop de imágenes con subida a S3
- [x] Permitir reordenar imágenes arrastrando miniaturas para definir imagen principal
- [x] Aumentar más la altura del encabezado
- [x] Agregar buscador de propiedades al encabezado
- [x] Eliminar botón de Inicio del encabezado
- [x] Agregar número de teléfono y WhatsApp en el encabezado
- [x] Cambiar placeholder del buscador a texto descriptivo
- [x] Eliminar número de teléfono del encabezado
- [x] Actualizar estados de propiedades: Venta, Alquiler, Alquiler Temporal, Proyecto, Vendido, Alquilado
- [x] Cambiar texto del hero en Home a nuevo mensaje
- [x] Cambiar color del texto 'Propiedades' y 'Ubicaciones' en hero a #2E3376
- [x] Usar fuente Sans Serif en todo el sitio
- [x] Cambiar texto del hero a nuevo formato con minúsculas
- [x] Eliminar botón de WhatsApp del encabezado
- [x] Actualizar menú del encabezado: Venta, Alquiler, Alquiler Temporal, Proyectos (eliminar Propiedades y Favoritos)
- [x] Bajar tamaño de fuente del menú, usar color #2E3376 y agregar slogan
- [x] Reorganizar encabezado: menú abajo, quitar íconos edificios, buscador centrado arriba
- [x] Aumentar tamaño del menú del encabezado
- [x] Agregar botón flotante de WhatsApp en esquina inferior derecha
- [x] Agregar 3 botones en Home: PROPIEDADES EN VENTA, PROPIEDADES EN ALQUILER, PROYECTOS INMOBILIARIOS
- [x] Añadir efecto hover más visible a los botones de la Home
- [x] Reducir tamaño de fuente del título del hero
- [x] Aplicar fondo gris claro a todas las páginas
- [x] Agrandar fuente del menú y usar color #2E3376
- [x] Diseñar logo para Botta Propiedades con color #2E3376 y agregarlo al encabezado
- [x] Implementar sección de propiedades destacadas en la página principal con fotos, precios y descripción
- [x] Agrandar el logo en el encabezado
- [x] Implementar filtros de propiedades por precio, ubicación y número de habitaciones
- [x] Agregar campo de búsqueda por barrio para filtrar propiedades en ubicaciones más específicas
- [x] Crear tabla de ciudades en la base de datos y usarla al crear propiedades
- [x] Mover los filtros de propiedades a un menú lateral izquierdo
- [x] Crear tipos de usuarios (Admin, Agentes, Público) con lista de roles y permisos
- [x] Agrandar logo para que ocupe casi toda la altura del encabezado
- [x] Agregar dirección, teléfono y redes sociales en el pie de página
- [x] Eliminar botón de filtro de la página de propiedades
- [x] Quitar botón de buscar de la página de propiedades
- [x] Configurar menú Venta para listar solo propiedades con estado Venta (ya estaba configurado)
- [x] Crear propiedades de prueba con estados Venta, Alquiler y Proyecto
- [x] Agregar botón Crear en el menú para crear una nueva propiedad
- [x] Convertir botón Crear en menú desplegable para añadir propiedades, ciudades o barrios
- [x] Corregir error 404 del botón Crear - ruta /admin/properties/new no existe
- [x] Corregir botones del menú desplegable Crear que no funcionan
- [x] Agrandar logo del encabezado
- [x] Crear página de gestión de ciudades (/admin/cities)
- [x] Crear página de gestión de barrios (/admin/neighborhoods)
- [x] Alinear el logo hacia abajo en el encabezado
- [x] Crear ciudades (Montevideo, Punta del Este, Maldonado) con sus barrios correspondientes
- [x] Agregar ciudades (Colonia, Rocha, Canelones) con sus barrios representativos
- [x] Verificar y mejorar sección de propiedades destacadas en la página de inicio (ya existe y funciona)
- [x] Modificar sección de Propiedades Destacadas para mostrar 6 propiedades
- [x] Añadir botón Ver más debajo de propiedades destacadas para cargar más
- [x] Corregir error Select.Item con valor vacío en página de propiedades
- [x] Corregir botones del menú de navegación (Venta, Alquiler, Alquiler Temporal, Proyectos) para que filtren propiedades por estado
- [x] Hacer que al hacer clic en la foto principal de una propiedad se navegue a la página de detalles
- [x] Implementar galería de imágenes en página de detalles con navegación por flechas y miniaturas (ya existía)
- [x] Eliminar función de búsqueda de filtros en listado de propiedades
- [x] Agregar filtro por rango de área (m²) en listado de propiedades
- [x] Agregar ordenamiento por precio (menor a mayor, mayor a menor) en listado de propiedades (ya existía)
- [x] Agregar botón "Limpiar filtros" visible en la parte superior de los resultados
- [x] Implementar paginación en listado de propiedades (12 propiedades por página)
- [x] Mostrar filtros activos como etiquetas/badges debajo del contador de resultados con opción de eliminar individualmente
- [x] Implementar función para guardar búsquedas y filtros favoritos de los usuarios
- [x] Agregar tipo de propiedad "Chacra"
- [x] Crear propiedad de prueba tipo Chacra
- [x] Implementar campos específicos para propiedades rurales (hectáreas, tipo de suelo, acceso a servicios)
- [x] Mostrar campos rurales en la página de detalles de la propiedad con iconos visuales
- [x] Agregar filtros para propiedades rurales (tipo de suelo, servicios disponibles, rango de hectáreas)
- [x] Implementar campos de coordenadas GPS (latitud y longitud) en el formulario de propiedades rurales
- [x] Integrar mapa interactivo de Google Maps en la página de detalles de la propiedad
- [x] Implementar selector de ubicación interactivo en el formulario para obtener coordenadas GPS haciendo clic en el mapa
- [x] Agregar opción de compartir propiedades por Instagram
- [x] Agregar botón de compartir en tarjetas de propiedades del listado principal
- [x] Implementar generación de imágenes optimizadas para redes sociales al compartir propiedades
- [x] Agregar botón de WhatsApp visible en tarjetas de propiedades para realizar consultas

## Página de Mapa General

- [ ] Crear página /mapa con mapa interactivo de Google Maps
- [ ] Mostrar marcadores para todas las propiedades con coordenadas GPS
- [ ] Implementar filtros de búsqueda (tipo, estado, precio, ciudad)
- [ ] Agregar InfoWindows con detalles de cada propiedad al hacer clic
- [ ] Ajustar zoom automático para mostrar todas las propiedades
- [ ] Agregar leyenda con colores por tipo de propiedad

## Mejoras de UI

- [x] Mover botones de tipo de propiedad (Casas, Apartamentos, etc.) debajo del encabezado en Home
- [x] Mover sección CTA arriba de Propiedades Destacadas y cambiar botón a registro de usuario
- [x] Añadir iconos de beneficios junto al botón de registro en la sección CTA
- [x] Crear componente FavoriteList.tsx para mostrar propiedades guardadas

## Bugs

- [x] Corregir botón "Explorar Propiedades" en la sección azul del Home que no funciona
- [x] Cambiar texto del botón "Ver más propiedades" a "Ver más Destacadas"

## Página de Mapa

- [x] Añadir filtros avanzados por precio, ciudad y número de habitaciones
- [x] Agregar filtro de superficie en metros cuadrados
- [x] Cambiar texto "Ver todas las propiedades" a "Ver todas las Propiedades"
- [x] Implementar filtrado por superficie en el servidor (minArea, maxArea)

## Búsquedas Guardadas

- [x] Crear tabla savedSearches en la base de datos
- [x] Implementar procedimientos tRPC para guardar/listar/eliminar búsquedas
- [x] Crear interfaz de usuario para guardar y gestionar búsquedas guardadas
- [x] Integrar panel de búsquedas guardadas en la página del mapa

## Ordenamiento de Propiedades

- [x] Agregar opciones de ordenamiento por precio (menor a mayor, mayor a menor)
- [x] Agregar ordenamiento por fecha de publicación (más reciente, más antigua)
- [x] Agregar ordenamiento por superficie (menor a mayor, mayor a menor)
- [x] Cambiar texto del botón "Comerciales" a "Locales Comerciales"

## Comparador de Propiedades

- [x] Crear contexto React para gestionar propiedades seleccionadas para comparar (ya existía)
- [x] Crear componente de barra flotante para mostrar propiedades seleccionadas (ya existía)
- [x] Crear página de comparación con vista lado a lado (ya existía)
- [x] Agregar botón de comparar en las tarjetas de propiedades
- [x] Integrar funcionalidad en la página de listado y mapa

## Bugs Reportados

- [x] Corregir botón "Explorar Propiedades" - Verificado: la página /properties funciona correctamente
- [x] Cambiar color de fondo de sección hero "Descubre las mejores propiedades" a azul

## Vistos Recientemente

- [x] Crear hook useRecentlyViewed para gestionar historial en localStorage
- [x] Crear componente RecentlyViewed para mostrar propiedades visitadas
- [x] Integrar registro de visitas en página de detalles de propiedad
- [x] Mostrar sección "Vistos recientemente" en Home

## Ajustes de UI

- [x] Alinear logo del encabezado hacia abajo
- [x] Añadir efecto de animación hover al logo del encabezado
- [x] Aumentar tamaño de fuente y cambiar color del subtítulo hero a amarillo
- [x] Optimizar encabezado para dispositivos móviles
- [x] Optimizar tarjetas de propiedades para vista móvil
- [x] Alinear nombre de usuario hacia abajo y cambiar color a azul #2E3376
- [x] Aplicar color azul #2E3376 al ícono de notificaciones
- [x] Agregar badge de rol junto al nombre de usuario (Admin/Agente)

## Página de Perfil de Usuario

- [x] Crear endpoint tRPC para obtener perfil de usuario
- [x] Crear endpoint tRPC para actualizar perfil de usuario
- [x] Crear página de perfil (/profile) con formulario de edición
- [x] Mostrar rol asignado en la página de perfil
- [x] Agregar enlace al perfil en el menú de usuario

## Bugs

- [x] Error al crear propiedad: soilType y roadAccess con valores inválidos
- [x] Remover función de realizar pago del sistema
- [x] Actualizar número de WhatsApp de contacto a +59897300128
- [x] Subir buscador de propiedades en el encabezado (alinear con logo)

## Página Sobre Nosotros

- [x] Crear página /about con diseño profesional
- [x] Agregar sección de historia de la empresa
- [x] Agregar sección de misión y visión
- [x] Agregar sección de perfiles del equipo
- [x] Agregar enlace en el footer y navegación

- [x] Cambiar color del botón WhatsApp al verde característico (#25D366)
- [x] Configurar botón WhatsApp de tarjetas para enviar al +59897300128
- [x] Personalizar mensaje de WhatsApp con precio y ubicación de la propiedad

## Sección de Testimonios

- [x] Crear componente de testimonios con diseño atractivo
- [x] Agregar testimonios de clientes satisfechos
- [x] Integrar sección en la página principal
- [x] Remover botón "Realizar pago" del formulario de consulta en detalle de propiedad

## Galería de Imágenes Mejorada

- [x] Agregar función de zoom en imágenes
- [x] Implementar navegación con teclado (flechas izquierda/derecha, Escape)
- [x] Agregar indicador de imagen actual
- [x] Mejorar transiciones y animaciones

## Videos en Galería

- [x] Agregar soporte para videos en la galería de imágenes
- [x] Mostrar videos al principio de la secuencia
- [x] Soportar YouTube, Vimeo y videos directos
- [x] Agregar campo de video en el formulario de propiedades

## Mejoras de Compartir

- [x] Hacer botones de compartir más visibles en página de detalles
- [x] Mostrar iconos de redes sociales individualmente (no en dropdown)

## Exportación a Mercado Libre Uruguay (Manual)

- [x] Crear componente ExportToML con generación de JSON
- [x] Mapear campos de propiedad a formato de Mercado Libre Uruguay
- [x] Crear modal con JSON formateado y botón de copiar
- [x] Agregar botón "Exportar a ML" en página de detalle (solo admin)
- [x] Incluir instrucciones de uso para publicar en ML

## Exportación Masiva a Mercado Libre

- [x] Crear componente BulkExportToML con selección múltiple
- [x] Agregar checkboxes en tabla de propiedades del admin
- [x] Generar JSON con array de propiedades seleccionadas
- [x] Agregar botón "Exportar seleccionadas a ML" en panel admin
- [x] Incluir contador de propiedades seleccionadas

## Exportación a InfoCasas

- [x] Investigar formato de exportación de InfoCasas (XML estándar RETS)
- [x] Crear componente ExportToInfoCasas con generación de archivo XML/CSV compatible
- [x] Mapear campos de propiedad a formato de InfoCasas
- [x] Agregar botón "Exportar a InfoCasas" en página de detalle de propiedad
- [x] Incluir exportación masiva a InfoCasas en panel de administración


## Rediseño Página de Detalles de Propiedad

- [x] Reducir tamaño de la foto de portada (aspect ratio 4/3, max-height 450px)
- [x] Mover título de la propiedad arriba de la foto de portada
- [x] Mejorar diseño general de la página de detalles


## Galería de Miniaturas Mejorada

- [x] Agregar galería de miniaturas más grande debajo de la imagen principal (w-24 h-20 md:w-28 md:h-24)
- [x] Mejorar navegación entre fotos con miniaturas clickeables y botones de scroll
- [x] Indicador visual de imagen activa en miniaturas (borde, escala y punto indicador)


## Precio en Encabezado

- [x] Mover el precio de la propiedad al encabezado junto al título


## Botón WhatsApp en Encabezado

- [x] Agregar botón de WhatsApp destacado en el encabezado de la página de detalles


## Características en Encabezado

- [x] Mostrar dormitorios, baños y superficie en el encabezado de la página de detalles


## Exportar a ML en Menú Crear

- [x] Agregar opción "Exportar a ML" en el menú desplegable del botón Crear del encabezado


## Exportar a InfoCasas en Menú Crear

- [x] Agregar opción "Exportar a InfoCasas" en el menú desplegable del botón Crear


## Propiedades Similares

- [x] Crear función getSimilarProperties en db.ts
- [x] Crear procedimiento tRPC getSimilar en routers.ts
- [x] Crear componente SimilarProperties con tarjetas de propiedades
- [x] Agregar sección al final de PropertyDetail
- [x] Mostrar propiedades del mismo tipo y estado
- [x] Tests para funcionalidad de propiedades similares


## Favoritos sin Login (localStorage)

- [x] Crear hook useLocalFavorites para gestionar favoritos en localStorage
- [x] Modificar FavoriteButton para soportar usuarios no autenticados
- [x] Actualizar página de favoritos para mostrar favoritos locales
- [x] Implementar sincronización de favoritos locales al iniciar sesión
- [x] Mostrar mensaje invitando a registrarse para sincronizar favoritos
- [x] Tests para funcionalidad de favoritos locales


## Compartir en Redes Sociales

- [x] Crear componente ShareButton con opciones de WhatsApp, Facebook, Twitter/X y copiar enlace
- [x] Integrar ShareButton en la página de favoritos
- [x] Agregar opción de compartir en tarjetas de propiedades (ya existía ShareButtons)
- [x] Implementar compartir múltiples favoritos a la vez (ShareFavoritesButton)


## Mensaje WhatsApp en About

- [x] Cambiar mensaje predeterminado del botón WhatsApp en página About


## Menú Sobre Nosotros en Encabezado

- [x] Agregar enlace "Sobre Nosotros" en el menú del encabezado

- [x] Corregir enlace Sobre Nosotros para que navegue directamente sin submenú
- [x] Hacer scroll al inicio de la página al navegar a Sobre Nosotros

- [x] Mover botón Sobre Nosotros a la izquierda del menú Venta

- [x] Aplicar mismo diseño de botón activo (fondo oscuro con bordes redondeados) a todos los botones del menú

- [x] Mover botón Sobre Nosotros a la derecha del logo, centrado verticalmente

- [x] Agrandar el logo y centrarlo verticalmente en el encabezado

- [x] Hacer que el botón Sobre Nosotros siempre tenga fondo oscuro y texto blanco (estilo activo permanente)

- [x] Mover botón Sobre Nosotros a la izquierda del botón Venta en el menú de navegación

- [x] Agregar imágenes a la propiedad de prueba para mostrar la galería completa (6 imágenes: exterior, living, cocina, baño, piscina, jardín)

- [x] Agregar video de YouTube a la propiedad Casa de Prueba (https://www.youtube.com/watch?v=pQTrsrkjMcE)

- [x] Crear 100 propiedades de prueba con distintos tipos y estados

- [x] Aplicar estilo permanente al botón Sobre Nosotros (fondo azul oscuro y texto blanco) incluso cuando está inactivo

- [x] Cambiar texto de resultados para mostrar tipo de propiedad filtrado (ej: "18 Casas encontradas" en lugar de "18 propiedades encontradas")

- [x] Implementar adaptación dinámica combinada del texto de resultados (Tipo + Estado + Ciudad/Barrio)

- [x] Agregar video de YouTube (https://www.youtube.com/watch?v=pQTrsrkjMcE) a todas las propiedades

- [x] Mover botones de compartir debajo de la foto de portada (entre imagen y precio) en PropertyCard

- [x] Mantener menú de tipos de propiedad visible en página /properties con filtro propertyType

- [x] Cambiar filtros de la barra lateral de listas desplegables a botones (Ciudad, Barrio, Tipo, Estado, Dormitorios, Baños)

- [x] Agregar botón Propiedades entre Sobre Nosotros y Venta con estilo azul oscuro permanente

- [x] Cambiar color de fondo del botón Propiedades a azul más claro (#4A54A8) cuando esté inactivo

- [ ] Agregar contenido de la página About de bottapropiedades.com.uy debajo de la sección ¿Por qué elegirnos?

- [x] Agregar contenido de la página About de bottapropiedades.com.uy debajo de la sección ¿Por qué elegirnos?

- [x] Cambiar color de fondo de sección Misión y Visión a gris claro (#F5F5F5)

- [x] Reducir espacio vacío arriba del texto "Descubre las mejores propiedades" en el hero

- [x] Mover botón Propiedades del menú principal al menú de tipos de propiedad (a la izquierda de Casas)

- [x] Cambiar texto del botón "Filtros" a "Resultados"

- [x] Cambiar texto del botón "IA" a "Buscar con IA"

- [ ] Implementar filtro de propiedades por características (piscina, jardín, parrillero, garage)

## Ajustes de Encabezado

- [x] Centrar buscador por título, ciudad, barrio en el encabezado
- [x] Implementar autocompletado en el buscador para sugerir ciudades y barrios
- [x] Mostrar número de propiedades disponibles junto a cada ciudad y barrio en sugerencias
- [x] Modificar contador de propiedades para mostrar desglose por tipo de operación (venta, alquiler)
- [x] Cambiar título de página de propiedades para mostrar tipo seleccionado (Casas, Apartamentos, etc.)
- [x] Implementar sistema de filtros avanzados (precio, habitaciones, área, características)
- [x] Agregar filtro por piso/nivel para apartamentos
- [x] Agregar rangos de precio específicos para alquiler mensual
- [x] Modificar encabezado responsive para incluir buscador con nuevo diseño
- [x] Añadir botones de filtro rápido debajo del buscador móvil para tipos de propiedad
- [x] Añadir segunda fila de filtros móvil para tipo de operación (venta, alquiler, etc.)
- [x] Permitir combinar filtros de tipo de propiedad y tipo de operación en móvil
- [x] Implementar indicador visual de filtros activos como chips removibles en móvil
- [x] Agregar animaciones suaves para los chips de filtros
- [x] Mostrar contador de resultados en tiempo real junto a los chips
- [x] Implementar sistema para guardar filtros favoritos
- [x] Mejorar vista de botones de tipos de propiedad y estados en versión móvil pequeña
- [x] Implementar modo oscuro con toggle
- [x] Agregar filtro por ubicación GPS ("Cerca de mí")
- [x] Implementar notificaciones push de nuevas propiedades
- [x] Agregar opción "Gestionar Usuarios" al menú desplegable del botón Crear

## Panel de Gestión de Usuarios

- [x] Crear endpoints tRPC para listar usuarios con filtros y paginación
- [x] Crear endpoint para obtener detalles de un usuario
- [x] Crear endpoint para actualizar rol y estado de usuario
- [x] Crear endpoint para eliminar/desactivar usuario
- [x] Crear página /admin/users con listado de usuarios
- [x] Implementar filtros por rol, estado y búsqueda por nombre/email
- [x] Implementar modal de edición de usuario (rol, estado, nombre, email, WhatsApp)
- [x] Implementar confirmación de eliminación de usuario
- [x] Agregar estadísticas de usuarios en el panel (total, por rol, nuevos este mes)

## Botón Crear Usuario y Rol Team Leader

- [x] Agregar rol "Team Leader" al enum de roles en el esquema de base de datos
- [x] Crear endpoint tRPC para crear nuevos usuarios
- [x] Agregar botón "Crear Usuario" en la página de gestión de usuarios
- [x] Crear modal para formulario de nuevo usuario
- [x] Actualizar estadísticas para incluir Team Leaders
- [x] Actualizar descripción de roles con Team Leader

## Permisos y Estadísticas de Team Leader

- [x] Agregar campo team_leader_id a la tabla de usuarios para asignar agentes
- [x] Crear endpoint para asignar agentes a un Team Leader
- [x] Crear endpoint para obtener estadísticas del equipo de un Team Leader
- [x] Crear página /team-stats para que Team Leaders vean estadísticas de su equipo
- [x] Mostrar propiedades creadas por agentes del equipo
- [x] Mostrar métricas de rendimiento (visitas, favoritos, contactos WhatsApp)
- [x] Restringir acceso a estadísticas de equipo solo a Team Leaders y Admins
- [x] Crear tests unitarios para funciones de Team Leader

## Mejoras Team Leader - Fase 2

- [x] Agregar selector de Team Leader en formulario de edición de usuario
- [x] Mostrar Team Leader asignado en la tabla de usuarios
- [x] Agregar enlace a /team-stats en el menú para Team Leaders
- [x] Crear notificaciones de equipo cuando un agente publica propiedad
- [x] Crear notificaciones de equipo cuando un agente recibe contacto WhatsApp
- [x] Agregar badge de Team Leader en el header
- [x] Tests para notificaciones de equipo

## Panel de Objetivos de Equipo

- [x] Crear tabla teamGoals en base de datos (mes, año, tipo, objetivo, actual)
- [x] Crear endpoints tRPC para CRUD de objetivos
- [x] Crear página /team-goals con indicadores de progreso
- [x] Mostrar metas de ventas, alquileres y contactos por mes
- [x] Gráficos de progreso con barras y porcentajes
- [x] Permitir a admins establecer objetivos para cada equipo

## Reportes Exportables

- [x] Crear endpoint para generar reporte de equipo
- [x] Implementar exportación a PDF (ventana de impresión con formato)
- [x] Implementar exportación a Excel (CSV compatible)
- [x] Incluir métricas de propiedades, visitas, favoritos y contactos
- [x] Botones de exportación en página de estadísticas de equipo

## Chat Interno Team Leaders

- [x] Crear tabla teamMessages en base de datos
- [x] Crear endpoints tRPC para enviar/recibir mensajes
- [x] Crear componente TeamChat con lista de conversaciones
- [x] Implementar vista de mensajes con historial
- [x] Contador de mensajes no leídos
- [x] Marcar mensajes como leídos al abrir conversación
- [x] Tests para funciones de objetivos y chat

## Bugs - Creación de Usuario

- [x] Mejorar validación de email en formulario de creación de usuario
- [x] Mostrar mensaje de error claro cuando el email es inválido
- [x] Deshabilitar botón de crear si el email es inválido
- [x] Agregar indicador visual (borde rojo) cuando el email es inválido

## Sección Crear Cuenta en Hero

- [x] Agregar invitación a crear cuenta en sección azul del hero
- [x] Mostrar ventajas de crear cuenta (favoritos, alertas, historial, búsquedas guardadas)
- [x] Agregar botón "Crear Cuenta" con opción Continuar con Google
- [x] Agregar indicadores de confianza (100% Gratis, Datos seguros, +5000 usuarios)

## Mejoras Sección Crear Cuenta

- [x] Agregar botón de Microsoft como opción de registro
- [x] Agregar botón de Apple como opción de registro
- [x] Implementar conteo real de usuarios desde la base de datos
- [x] Agregar animación de entrada a la tarjeta de registro
- [x] Agregar animación de entrada a la columna de ventajas

## Notificaciones de Bajada de Precio vía WhatsApp

- [x] Crear servicio de detección de bajadas de precio
- [x] Implementar generación de enlaces WhatsApp con mensajes pre-formateados
- [x] Crear endpoint para procesar bajadas de precio y notificar usuarios
- [x] Agregar preferencia de notificación WhatsApp en perfil de usuario
- [x] Crear job programado para verificar bajadas de precio cada 6 horas
- [x] Registrar historial de notificaciones enviadas en tabla price_alert_notifications
- [x] Crear página /price-alerts de configuración de alertas de precio
- [x] Tests unitarios para el servicio de alertas de precio (14 tests)

## Mejoras Alertas de Precio - Fase 2

- [x] Agregar enlace a /price-alerts en el menú de usuario (desktop y móvil)
- [x] Implementar notificaciones push para bajadas de precio
- [x] Integrar push con el servicio de alertas existente
- [x] Crear gráfico de historial de precios en página de detalle
- [x] Mostrar evolución de precio con fechas y porcentajes de cambio
- [x] Crear componente PriceHistoryChart con gráfico SVG interactivo
- [x] Mostrar estadísticas generales (precio inicial, actual, cambio total)

## Alertas de Precio por Email

- [x] Crear servicio de envío de emails para alertas de precio
- [x] Integrar envío de email en el servicio de alertas existente
- [x] Agregar opción de notificación por email en página de configuración
- [x] Crear plantilla HTML profesional para email de alerta de precio
- [x] Registrar preferencia de email en base de datos
- [x] Tests para el servicio de email (6 tests pasando)

## Rediseño Botones de Tipo de Propiedad

- [ ] Buscar imágenes para cada tipo de propiedad (casas, apartamentos, terrenos, chacras, locales, oficinas)
- [ ] Rediseñar botones para que sean redondos
- [ ] Agregar imágenes de fondo relacionadas con cada tipo
- [ ] Eliminar iconos de los botones
- [ ] Agregar efecto hover atractivo

## Rediseño Botones de Tipo de Propiedad

- [x] Buscar imágenes para cada tipo de propiedad (casas, apartamentos, terrenos, chacras, locales, oficinas, garajes, depósitos)
- [x] Rediseñar botones para que sean redondos
- [x] Agregar imágenes de fondo relacionadas con cada tipo
- [x] Eliminar iconos de los botones
- [x] Agregar efecto hover atractivo
- [x] Crear componente PropertyTypeButtons.tsx reutilizable

## Mejoras Botones de Tipo de Propiedad - Fase 2

- [x] Agregar tipo de propiedad "PH" (Propiedad Horizontal)
- [x] Agregar tipo de propiedad "Edificio"
- [x] Agregar tipo de propiedad "Garage"
- [x] Agregar tipo de propiedad "Depósito"
- [x] Generar imágenes personalizadas con IA para cada tipo de propiedad (11 imágenes)
- [x] Integrar botones circulares en página de propiedades como filtros visuales
- [x] Mantener consistencia visual entre Home y página de propiedades
- [x] Actualizar filtros del sidebar con nuevos tipos de propiedad

## Mejoras Adicionales - Fase 3

- [x] Crear propiedades de prueba para tipo PH (2 propiedades)
- [x] Crear propiedades de prueba para tipo Edificio (2 propiedades)
- [x] Crear propiedades de prueba para tipo Garage (2 propiedades)
- [x] Crear propiedades de prueba para tipo Depósito (2 propiedades)
- [x] Agregar campos específicos para Edificios (número de unidades, pisos totales, tasa ocupación, ingreso mensual)
- [x] Agregar campos específicos para Garajes (capacidad de vehículos, tipo, portón automático, seguridad 24hs)
- [x] Agregar campos específicos para Depósitos (altura, acceso camiones, dock de carga, tipo de piso)
- [x] Agregar campos específicos para PH (unidades en el complejo, expensas, áreas comunes, piscina, parrillero)
- [x] Optimizar diseño móvil con carrusel horizontal para botones de tipo de propiedad
- [x] Agregar indicadores de navegación para el carrusel
- [x] Agregar botones de scroll izquierda/derecha
- [x] Agregar indicadores de puntos para mostrar selección actual

## Ajustes de Tipos de Propiedad

- [x] Eliminar botón de tipo de propiedad "Edificios" de la lista

## Mejoras Adicionales - Fase 4

- [x] Eliminar tipo "Edificio" del formulario de creación/edición de propiedades
- [x] Eliminar tipo "Edificio" del sidebar de filtros
- [x] Reorganizar orden de botones de tipo de propiedad (más usados primero)
- [x] Agregar contador de propiedades por tipo a cada botón
- [x] Crear endpoint para obtener conteo de propiedades por tipo

## Sistema de Invitaciones - Fase 5

- [x] Crear tabla de invitaciones en la base de datos
- [x] Crear tabla de leads/registros en la base de datos
- [x] Crear endpoint para generar código de invitación único
- [x] Crear endpoint para registrar lead desde formulario
- [x] Crear página pública de formulario de registro (/register o /invite/:code)
- [x] Agregar botón "Invitar" en el Panel de Administración
- [x] Generar link de WhatsApp con mensaje predefinido
- [x] Mostrar lista de leads registrados en Admin
- [x] Destacar ventajas de registrarse en la página de invitación (alertas de bajada de precio, favoritos, etc.)

## Ajustes de Diseño Móvil - Botones de Tipo de Propiedad

- [x] Eliminar botones de tipo de propiedad del encabezado en versión móvil
- [x] Eliminar sistema de carrusel en la sección de tipos de propiedad
- [x] Mostrar todos los botones en una grilla en móvil (5 columnas)

## Ajuste de Mensaje de Invitación

- [x] Eliminar texto "Hola! Me gustaría recibir asesoramiento inmobiliario" del mensaje de invitación
- [x] Simplificar mensaje de invitación de WhatsApp en panel Admin

## Personalización de Mensaje de Invitación

- [x] Agregar campo de texto para personalizar el mensaje de WhatsApp en el panel Admin
- [x] Guardar el mensaje personalizado en estado local
- [x] Actualizar el link de WhatsApp con el mensaje personalizado

## Ajustes de Encabezado Móvil

- [x] Eliminar botones de estados de propiedades (Venta, Alquiler, etc.) del encabezado móvil

## Panel de Filtros Móvil

- [x] Crear botón de filtros en el encabezado móvil
- [x] Crear panel lateral (drawer) con opciones de filtrado
- [x] Incluir filtros por tipo de propiedad, estado, ubicación (cerca de mí)
- [x] Agregar botón "Aplicar filtros" y "Limpiar filtros"
- [x] Cambiar color de fondo de botones de tipo de propiedad a #2E3376 (ya estaba configurado)

## Filtro de Rango de Precios

- [x] Agregar slider doble para rango de precios en el panel de filtros móvil
- [x] Mostrar valores de precio mínimo y máximo seleccionados
- [x] Formatear precios en formato de moneda (USD)
- [x] Agregar inputs manuales para precio mínimo y máximo
- [x] Incluir parámetros de precio en la URL al aplicar filtros

## Configuración de Invitaciones

- [x] Cambiar invitaciones para que nunca expiren
- [x] Actualizar invitaciones existentes en la base de datos
- [x] Mejorar mensaje cuando la invitación no es válida (ofrecer registrarse de todos modos)

## Mejoras Sistema de Invitaciones - Fase 3

- [x] Agregar opción para limitar número de usos por invitación en el panel Admin
- [x] Mostrar contador de usos actuales vs máximo en la lista de invitaciones
- [x] Crear panel de estadísticas de invitaciones con tasa de conversión
- [x] Mostrar tabla de rendimiento por invitación
- [x] Configurar notificación automática al owner cuando se registra un nuevo lead
- [x] Incluir datos del lead en la notificación (nombre, email, teléfono, código de invitación)

## Actualización Mensaje de Invitación

- [x] Actualizar mensaje predeterminado de invitación con las nuevas ventajas
