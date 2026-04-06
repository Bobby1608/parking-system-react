# Smart Mobility Hub

A premium, full stack parking management dashboard featuring a modern glassmorphism interface. Built for seamless vehicle tracking, role based floor routing, and automated billing computation.

## Core Features

- **Cyberpunk Glass UI:** A visually stunning React frontend utilizing backdrop filters, dynamic neon lighting, and responsive floating islands.
- **Smart Routing Engine:** Automatically directs vehicles to specific floors based on their user role (Guest, Resident, Hotel, or Staff) or vehicle type.
- **Real Time Analytics:** Live revenue tracking and occupancy pie charts.
- **Automated Billing:** Calculates exit fees based on hours parked, including valet service flags and base rate minimums.
- **Transaction Safe Backend:** Robust Java Servlet architecture using custom Data Access Objects (DAO) and secure database commits.

## Tech Stack

- **Frontend:** React, CSS3, Space Grotesk Font
- **Backend:** Java, Jakarta Servlets, Maven
- **Database:** MySQL 8.0, JDBC

---

## Prerequisites

Before you begin, ensure you have the following installed on your local machine:

- Node.js v16 or higher
- Java JDK 11 or higher
- Apache Tomcat 10
- MySQL Server 8.0
- Maven

---

## Local Setup & Installation

### 1. Database Configuration

1. Open MySQL Workbench and create a new schema named `parking_db`.
2. Run the provided SQL setup script (located in the database folder) to create the `users`, `parking_slots`, `active_parkings`, and `transactions` tables.
3. Open `backend/src/main/resources/db.properties` and update it with your local MySQL username and password.

### 2. Backend Initialization

1. Open your terminal and navigate to the `backend` directory.
2. Compile the project into a WAR file by running:
   `mvn clean package`
3. Copy the generated `parking-backend.war` from the `backend/target/` folder.
4. Paste it into your Tomcat `webapps` folder.
5. Start your Tomcat server using `startup.bat` (Windows) or `startup.sh` (Mac/Linux).

### 3. Frontend Initialization

1. Open a new terminal and navigate to the `frontend` directory.
2. Install the required Node dependencies:
   `npm install`
3. Start the development server:
   `npm start`
4. Open your browser and navigate to `http://localhost:3000` to view the application.

## Troubleshooting

- **Rollback Errors:** Ensure your MySQL database allows public key retrieval. The `db.properties` URL string already includes `allowPublicKeyRetrieval=true`.
- **CORS Blocks:** Ensure Tomcat is running on port 8080 and the React dev server is on port 3000.
