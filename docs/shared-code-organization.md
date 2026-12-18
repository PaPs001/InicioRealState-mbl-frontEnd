# Organización de servicios, tipos y utilidades

El código específico de una funcionalidad vive en su módulo. `lib` conserva las piezas compartidas que no pertenecen a una sola funcionalidad. Los consumidores importan desde el archivo que define cada símbolo.

| Responsabilidad | Ubicación |
| --- | --- |
| Persistencia de sesión, login y recuperación de contraseña | `modules/auth/services/` |
| Registro y verificación por correo | `modules/auth/services/registration/` |
| Opciones de entrada, perfil y preferencias del registro | `modules/auth/constants/registration/` |
| Validaciones, selección y parámetros de navegación del registro | `modules/auth/utils/registration/` |
| Contratos de login y registro | `modules/auth/types/auth.ts` |
| Tipos de formularios y opciones de registro | `modules/auth/types/registration.ts` |
| Caché de fotos de perfil | `modules/profile/services/profile-photo-cache.ts` |
| Caché de archivos usado por perfil y propiedades | `lib/services/files/uploaded-file-cache.ts` |
| Usuario y roles compartidos | `lib/types/user.ts` |
| Modelo de propiedades y datos del selector de citas | `modules/users/properties/types/property.ts` |
| Normalización del catálogo de propiedades | `modules/users/properties/utils/property-catalog.ts` |
| Modelo de leads y seguimientos | `modules/users/leads/types/lead.ts` |
| Capitalización y limpieza de emojis | `lib/utils/text.ts` |

El contexto del catálogo llama directamente a `getFiltersProperties`. Se retiró el estado `userProperties` que devolvía una lista vacía y no tenía consumidores en las pantallas. El endpoint real `lib/api/endpoints/properties.ts` se conserva.

Se retiraron los barrels globales `lib/types.ts`, `lib/types/index.ts` y `lib/utils/index.ts`, junto con los tipos de campañas, comunicación, comisiones, referidos, ingresos y registros de propiedades que no tenían consumidores. Los helpers y tipos utilizados dentro de los archivos activos se conservaron.

La revisión histórica de código legacy conserva los nombres y hallazgos anteriores a esta reorganización.
