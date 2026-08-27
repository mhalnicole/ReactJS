# ReactJS + Spring Boot Application

This repository contains the full source code for the **ReactJS Frontend** and the **Spring Boot Backend**.

## Project Structure

- `src/` - ReactJS Frontend (Vite)
- `backend/` - Spring Boot REST API Backend

## Prerequisites

- Node.js (v18+)
- Java JDK (v17+)
- MySQL / MariaDB

## Getting Started

### 1. Database Setup
Create the database and user in MySQL / MariaDB:
```sql
CREATE DATABASE IF NOT EXISTS activity1;
CREATE USER IF NOT EXISTS 'L23Y19W33'@'localhost' IDENTIFIED BY 'Mhalia123';
GRANT ALL PRIVILEGES ON activity1.* TO 'L23Y19W33'@'localhost';
FLUSH PRIVILEGES;
```

### 2. Run the Spring Boot Backend
Navigate to the `backend` folder and start the server:
```bash
cd backend
./mvnw spring-boot:run
```
The backend API will run at `http://localhost:8080`.

### 3. Run the ReactJS Frontend
In the root directory, install dependencies and start the Vite dev server:
```bash
npm install
npm run dev
```
The frontend will run at `http://localhost:5173`.
