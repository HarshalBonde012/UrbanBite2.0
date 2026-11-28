URBANBITE PROJECT – CLEAN FOLDER STRUCTURE

UrbanBite-Project/
  backend/   -> Spring Boot project (pom.xml and mvnw.cmd are here)
  frontend/  -> React + Vite project (package.json is here)
  README-INSTALL.txt

RUN BACKEND (PowerShell):
1. Open terminal inside UrbanBite-Project\backend
2. Run: .\mvnw.cmd spring-boot:run

RUN FRONTEND (new terminal, PowerShell):
1. Open terminal inside UrbanBite-Project\frontend
2. Run: npm.cmd install
3. Run: npm.cmd run dev

Keep both terminals open. Open the Local URL printed by Vite.
Backend is configured for port 8081.
