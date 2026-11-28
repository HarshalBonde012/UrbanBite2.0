URBANBITE COMPLETE PROJECT - INSTALLATION

This ZIP contains your existing Spring Boot project plus an updated premium React frontend
and the missing order API classes. Your existing database configuration and user/menu code
have been retained.

FOLDER STRUCTURE:
urbanbite-backend/
  urbanbite-backend/       Spring Boot backend
  urbanbite-frontend/      React + Vite frontend

IMPORTANT BACKEND:
- application.properties in the supplied project already sets server.port=8081.
- API_BASE in urbanbite-frontend/src/api.js is set to http://localhost:8081.
- Keep MySQL running and keep your existing urbanbite_db database.
- Do not share application.properties publicly; it contains your local database password.
- The order module uses a flat DTO and stores order + items in the existing customer_orders
  and order_items entities/tables. Hibernate ddl-auto=update should create missing tables.

RUN:
1. Extract this ZIP to a new folder (keep your old project as backup).
2. Start MySQL.
3. Open terminal in the INNER backend folder:
   cd path\to\urbanbite-backend\urbanbite-backend
   .\mvnw.cmd spring-boot:run
4. Confirm backend is listening on port 8081.
5. Open a second terminal in frontend:
   cd path\to\urbanbite-backend\urbanbite-frontend
   npm.cmd install
   npm.cmd run dev
6. Open the Local URL shown by Vite (often http://localhost:5173 or 5174).

FEATURES:
- Premium responsive homepage, no food-category emojis
- Login and registration connected to existing user APIs
- Menu search, category filters, price sorting, add/remove quantity cart
- Cart persisted in localStorage
- Checkout with Cash on Delivery
- Order creation API and order success page
- Customer profile and logout

API ENDPOINTS:
POST /api/users/register
POST /api/users/login
GET  /api/menu
POST /api/orders
GET  /api/orders/customer?email=...
GET  /api/orders/{id}

LIMITATIONS / SECURITY:
- This is a local development project. Existing Spring Security config permits all requests.
  The frontend route guard only checks for a token in localStorage; it is not backend
  authentication. Do not deploy publicly until JWT verification and order ownership checks
  are implemented.
- Order prices are recalculated from the database, not trusted from the browser.
- Delivery fee is fixed at INR 40 in this implementation.
