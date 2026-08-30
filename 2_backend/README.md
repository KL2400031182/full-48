# Tourist Safety Intelligence Platform - Spring Boot Backend (`2_backend`)

This folder contains the complete Java Spring Boot Maven project connecting to the MySQL database `tourist_safety_db`.

## Tech Stack
- **Framework**: Spring Boot 3.2.3
- **Java**: Java 17+ (Compatible with Java 17, 21, 26)
- **Database**: MySQL 8.0 (`root` / `root`)
- **Security**: Spring Security & JSON Web Tokens (JWT)
- **ORM**: Spring Data JPA & Hibernate

## Requirements
- Java Development Kit (JDK 17 or higher)
- Spring Tool Suite (STS) / Eclipse / IntelliJ IDEA / Maven
- MySQL 8.0 Server running on `localhost:3306` with database `tourist_safety_db`

## How to Import & Run in Spring Tool Suite (STS)

1. Open **Spring Tool Suite (STS)**.
2. Select **File -> Import -> Maven -> Existing Maven Projects**.
3. Browse to the `2_backend` folder and click **Finish**.
4. Ensure MySQL server is running on port 3306 with credentials:
   - Username: `root`
   - Password: `root`
5. Right-click the project `tourist-safety-backend` in Package Explorer.
6. Select **Run As -> Spring Boot App**.
7. The server will start on `http://localhost:8080`.

## Key REST API Endpoints
- `GET /api/health`: Health check and status
- `POST /api/auth/login`: User authentication with JWT return
- `POST /api/auth/register`: New user registration
- `POST /api/auth/device-auth`: One-click instant guest/device authentication
- `GET /api/cities`: Get preset safe cities and data
- `GET /api/feedbacks`: Fetch crowdsourced tourist feedbacks
- `POST /api/feedbacks`: Submit new safety/price feedback
- `POST /api/price-check`: AI price transparency checker
- `POST /api/custom-route`: Evaluate safe vs fastest routes
- `POST /api/emergency-sos`: Emergency distress signal trigger
