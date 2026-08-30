# Tourist Safety Intelligence Platform - Database Component (`3_database`)

This folder contains the complete SQL database initialization scripts and schema for the Tourist Safety Intelligence Platform.

## Database Details
- **DBMS**: MySQL 8.0+
- **Database Name**: `tourist_safety_db`
- **Default Username**: `root`
- **Default Password**: `root`
- **Host**: `localhost:3306`

## Files
1. `database.sql`: Full DDL & DML script containing table creations, constraints, foreign keys, and seed data for Users, Cities, Risk Zones, Scam Alerts, Emergency Services, and Customer Feedbacks.

## Setup Instructions

### Command Line (Windows / Linux / macOS)
```bash
mysql -u root -proot < database.sql
```

### MySQL Workbench / DBeaver / STS
1. Connect to your MySQL Server using username `root` and password `root`.
2. Open `database.sql`.
3. Execute the entire script to create `tourist_safety_db` and all populated tables.
