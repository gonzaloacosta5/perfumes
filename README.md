# Perfumes de lujo - E-Commerce con Arquitectura de Microservicios 

Este es un e-commerce de perfumes que construí desde cero. El principal desafío fue hacerlo con una **arquitectura de microservicios**, automatizar todo el despliegue con **Docker** e integrarlo con un sistema de pagos reales como Mercado Pago.

Aquí puse en práctica conceptos importantes como **resiliencia** entre servicios, seguridad con JWT y la idea de Infraestructura como Código (**IaC**) para que levantar todo el entorno sea súper simple.

---

## Stack Tecnológico

![Java](https://img.shields.io/badge/java-%23ED8B00.svg?style=for-the-badge&logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/spring-%236DB33F.svg?style=for-the-badge&logo=spring&logoColor=white)
![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)
![Docker](https://img.shields.io/badge/docker-%230db7ed.svg?style=for-the-badge&logo=docker&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/postgres-%23316192.svg?style=for-the-badge&logo=postgresql&logoColor=white)

### Backend (Spring Boot 3 / Java 21)
- **Spring Web / Spring Data JPA**: Para crear las APIs y manejar la base de datos.
- **Spring Security + JWT**: Para manejar la seguridad, el login y los roles de usuario/admin.
- **PostgreSQL**: Cada microservicio tiene su propia base de datos para estar bien aislados (patrón Database per Service).
- **RestTemplate**: Para que los servicios se comuniquen entre sí cuando es necesario.

### Frontend (React 18 / Vite)
- **Tailwind CSS**: Lo usé para un diseño responsive y con una estética "Luxe".
- **Gestión de Estado**: Context API para manejar estados globales como la sesión del usuario y el carrito.

### DevOps & Infraestructura (Docker)
- **Docker Compose**: Para levantar los 6 contenedores del proyecto (los 4 servicios, el frontend y la base de datos).
- **Multi-stage Builds**: Optimicé las imágenes de Docker con esto para que sean más livianas.
- **Healthchecks**: Para asegurar que la base de datos esté lista antes de que arranquen los servicios.

---

## Arquitectura de Microservicios

La idea principal del backend es que cada parte importante del negocio (usuarios, catálogo, reseñas y compras) sea un servicio independiente. Todos corren en una red de Docker y cada uno tiene su propia base de datos.

| Microservicio | Puerto (Host) | Responsabilidad Principal |
| :--- | :--- | :--- |
| `ms-usuarios` | 8083 | Gestión de Usuarios, Autenticación JWT, Favoritos. |
| `ms-catalogo` | 8081 | Gestión de Inventario, Productos y Categorías. |
| `ms-compras` | 8084 | Carrito, Integración Mercado Pago, Máquina de Estados de Pedidos. |
| `ms-resenas` | 8082 | Valoraciones y comentarios de clientes. |
| `frontend-app` | 5173 | UI - Consumida desde Nginx (Reverse Proxy interno puerto 80). |

```mermaid
graph TD
    Client((Usuario / Admin)) -->|HTTP/REST| Frontend[React + Tailwind]
    Frontend -->|API calls| MS_Users[ms-usuarios :8083]
    Frontend -->|API calls| MS_Catalog[ms-catalogo :8081]
    Frontend -->|API calls| MS_Purchases[ms-compras :8084]
    
    subgraph "Red Interna de Docker (luxe-network)"
        MS_Purchases -.->|RestTemplate Hydration| MS_Users
        MS_Purchases -.->|RestTemplate Hydration| MS_Catalog
        
        MS_Users --> DB[(PostgreSQL)]
        MS_Catalog --> DB
        MS_Purchases --> DB
        MS_Resenas --> DB
    end

    MS_Purchases -.->|Webhooks / SDK| MercadoPago[Mercado Pago API]
```

---

## Funcionalidades Clave

### Para Clientes:
- **Catálogo Dinámico:** Navegación, búsqueda y filtrado de productos.
- **Gestión de Favoritos:** Lista personalizada de productos deseados.
- **Carrito de Compras:** Gestión persistente de productos antes del checkout.
- **Reseñas y Valoraciones:** Sistema de feedback de productos con calificación.
- **Perfil de Usuario:** Edición de datos personales y seguimiento del estado de pedidos.
- **Checkout Integrado:** Proceso de compra con Mercado Pago y opción de contacto por WhatsApp.

### Para el Admin:
- **Panel de Gestión de Productos:** CRUD completo de perfumes en el catálogo.
- **Panel de Gestión de Pedidos:** Ver y cambiar el estado de todos los pedidos.
- **Control de Acceso por Roles:** Sistema seguro que distingue entre funcionalidades de usuario y de administrador.

---

## Funcionalidades Destacadas

### 1. Máquina de Estados para los Pedidos
Para que el estado de un pedido sea consistente, todo el control lo tiene el backend. El frontend solo dispara las acciones, pero el backend decide si un pedido pasa de `PENDIENTE_DE_PAGO` a `PAGADO`, por ejemplo.
- **`PENDIENTE_DE_PAGO`**: El usuario inicia el checkout, a la espera de la confirmación del Webhook de Mercado Pago.
- **`PAGADO`**: Confirmación asíncrona exitosa.
- **`COMPLETADO` / `RECHAZADO`**: Estados terminales controlados exclusivamente por usuarios con rol `ADMIN`.

### 2. Integración con Mercado Pago (Checkout Pro)
Implementé el SDK de Mercado Pago priorizando la seguridad de los datos sensibles:
**Inyección de Credenciales**: El Access Token no está harcodeado en el código. Se inyecta en tiempo de ejecución mediante variables de entorno usando la anotación @Value de Spring, lo que permite cambiar de credenciales (Sandbox/Producción) sin tocar una sola línea de código.
**Trazabilidad**: Utilizo el campo external_reference para vincular de forma unívoca la transacción de la pasarela con el ID de pedido en mi base de datos PostgreSQL.
**Resiliencia**: El sistema cuenta con mecanismos de respaldo para manejar fallos en la comunicación con la API externa, asegurando que el flujo de compra no se rompa.

### 3. "Hidratación" de Datos entre Servicios (**Data Hydration**)
Como cada servicio tiene su base de datos, el servicio de compras no sabe el nombre de un producto o el email de un usuario. Para solucionar esto, cuando el admin pide ver todas las órdenes, el `ms-compras` "hidrata" los datos: le pregunta internamente a `ms-usuarios` y `ms-catalogo` por los datos que le faltan antes de devolver la respuesta completa.

---

## Puesta en Marcha

### Con Docker (Recomendado)
Gracias a que todo está configurado con Docker, levantar el proyecto es muy fácil y solo necesitas un comando. No hace falta instalar ni Java, ni Node, ni Postgres en tu PC.

**1. Clonar el repositorio:**
```bash
git clone https://github.com/gonzaloacosta-dev/perfume.git
cd perfume
```

**2. Variables de entorno:**
En la carpeta `frontend-app/`, crea un archivo `.env` con las rutas de conexión:
```env
VITE_CATALOGO_API_URL=http://localhost:8081
VITE_RESENAS_API_URL=http://localhost:8082
VITE_USUARIOS_API_URL=http://localhost:8083
VITE_COMPRAS_API_URL=http://localhost:8084
```

**3. Levantar Infraestructura:**
En la raíz del proyecto (donde se encuentra `docker-compose.yml`):
```bash
docker-compose up -d --build
```

El script `init.sql` creará automáticamente las 4 bases de datos, Spring Boot ejecutará las migraciones DDL (`ddl-auto=update`) e insertará los perfumes por defecto, y React estará disponible en http://localhost:5173.

Para detener el entorno sin perder los datos de la base de datos utiliza `docker-compose stop`.

---

## Autor

**Gonzalo Acosta**  
Estudiante de Ingeniería en Informática | Desarrollador Backend 