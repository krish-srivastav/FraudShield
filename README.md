FraudShield — Financial Transaction Risk Screening & Investigation Platform
Tagline: See risk before it moves.

FraudShield is a Java-based web application for screening financial transaction details, recording risk decisions, and helping administrators review suspicious activity. It combines a React frontend with a Spring Boot backend and a MySQL database.

The current risk engine is rule-based. It evaluates configured transaction signals and returns a decision, risk score, and triggered factors. FraudShield is an academic project and a local demonstration environment; it is not connected to a live bank, UPI network, or payment processor.
1. Main capabilities
Customer workspace
- Customer registration and login.
- Customer dashboard with screening summaries.
- Transaction screening form.
- Display of the screening decision, score, severity, and triggered factors.
- Customer transaction history.
- Customer wallet information and balance display.
Administrator and analyst workspace
- Dashboard with transaction totals and risk distribution.
- Transaction investigation and record inspection.
- Search and filtering of recorded transaction activity.
- Audit Centre with persisted screening events and event details.
- Role-based access for administrator, analyst, and customer areas.
Backend and data
- REST endpoints served by Spring Boot.
- MySQL persistence for transaction and audit records.
- Configured rule-based risk assessment.
- Customer/wallet and payment-sandbox database foundations.
Payment-sandbox scope: The database contains payment-sandbox tables and supporting foundations. Do not describe this as a completed end-to-end payment system. The application does not transfer, block, or settle real money.

2. Technology stack
Layer	Technologies
Backend	Java 17, Spring Boot, Spring MVC
Security	Spring Security, role-based authorization
Database	MySQL 8
Build	Maven Wrapper
Frontend	React, Vite
Frontend libraries	React Router, Framer Motion, Lucide React, Recharts
Local testing	Browser, PowerShell, REST requests


3. Repository structure
The repository is organised into the following main areas. Additional source files may exist inside these folders.
AI-fraud-detection-system/
├── backend/
│   ├── src/
│   │   └── main/
│   │       ├── java/
│   │       └── resources/
│   ├── mvnw
│   ├── mvnw.cmd
│   └── pom.xml
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── styles/
│   ├── package.json
│   └── vite.config.*
├── database/
│   └── SQL setup and migration scripts
└── README.md
4. Requirements
Install the following before running the project:
- Java Development Kit (JDK) 17.
- MySQL 8.x.
- Node.js and npm.
- Git.
Confirm the tools are available:
java -version
node --version
npm --version
5. Database setup
1. Start the MySQL server.
2. Create the application database if it does not already exist:
CREATE DATABASE fraudshield;
3. Review the SQL files in the repository's database/ directory and execute the required schema/migration scripts against the fraudshield database in their intended order. The payment-sandbox foundation is in 005_create_payment_sandbox.sql.
4. Open backend/src/main/resources/application.properties and confirm the JDBC URL, database name, username, and password property match your local MySQL configuration.
5. Supply the database password through the DB_PASSWORD environment variable. Do not commit a real password to GitHub.
Do not run migration scripts repeatedly unless the script is designed to be safely re-run.
6. Run the backend
Open PowerShell:
cd "path\to\AI-fraud-detection-system\backend"
For the local configuration used during development, provide the MySQL password through the environment variable and start Spring Boot:
$dbSecure = Read-Host "Enter MySQL password" -AsSecureString
$dbPtr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($dbSecure)

try {
    $env:DB_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($dbPtr)
    .\mvnw.cmd spring-boot:run
}
finally {
    Remove-Item Env:DB_PASSWORD -ErrorAction SilentlyContinue
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($dbPtr)
}
Keep this terminal open while using the website.

The backend runs on port 8080 by default, subject to the settings in application.properties.
Backend build and test command
.\mvnw.cmd clean test
The current Review 2 verification completed with BUILD SUCCESS. Maven reported “No tests to run”, meaning automated test cases have not yet been added/detected. A successful build should not be presented as proof that automated tests passed.
7. Run the frontend
Open a second PowerShell terminal:
cd "path\to\AI-fraud-detection-system\frontend"
npm.cmd install
npm.cmd run dev
Open the local development URL printed by Vite. The development setup used:
http://localhost:5173/
Frontend production build
npm.cmd run build
The Review 2 production build completed successfully. Vite displayed a large JavaScript chunk warning; this is a performance optimisation warning, not a build failure.
8. API overview
The backend exposes REST endpoints. The principal endpoint groups are:
Endpoint	Purpose / access area
GET /api/health	Backend health check
POST /api/auth/register	Customer registration
POST /api/transactions/check	Transaction screening route for authorised admin/analyst use
/api/transactions/**	Admin/analyst transaction operations
/api/customer/transactions/**	Customer transaction operations
GET /api/customer/wallet	Customer wallet information
GET /api/customer/wallet/transactions	Customer wallet transaction/ledger view
/api/audit/**	Admin/analyst audit operations
/api/admin/**	Administrator operations


Protected routes require the appropriate authenticated role. The application configuration defines ADMIN, ANALYST, and CUSTOMER role areas. Refer to the backend controllers and SecurityConfig.java for the exact request methods and response formats.
Example transaction screening request
The following is an example of transaction data, not a real payment instruction:
{
  "amount": 75000,
  "type": "TRANSFER",
  "location": "Delhi"
}
The response depends on the configured rules and transaction context. Do not assume every transaction above a single fixed threshold receives the same classification.
9. Risk decision model
FraudShield currently uses a deterministic, rule-based risk engine. It can assign decisions such as:
- SAFE
- REVIEW / SUSPICIOUS
- HIGH_RISK
A screening result can include a numeric score, severity, and the rules or risk factors that were triggered.

For example, the local demonstration returned HIGH_RISK with a score of 95 for a ₹1,20,000 CASH_WITHDRAWAL transaction in Delhi.

The score is a configured risk score, not a probability of fraud. A trained machine-learning model is not part of the current implementation.
10. Verification performed for Review 2
The following checks were performed in the local development environment:
- Frontend production build completed successfully.
- Backend clean test completed with BUILD SUCCESS.
- Customer login and wallet display were checked.
- A ₹5,000 Delhi transfer returned SAFE.
- A ₹1,20,000 Delhi cash withdrawal returned HIGH_RISK with a score of 95.
- Customer transaction history displayed the screened records.
- A customer request to an administrator-only wallet-funding route returned HTTP 403 Forbidden.
- Screenshots were captured of the landing page, customer workspace, admin dashboard, transaction investigation screen, and Audit Centre.
Automated testing note: Maven reported “No tests to run.” The checks above are manual/local verification, not a claim that a comprehensive automated test suite exists.
11. Known limitations and scope
- Risk evaluation is rule-based; there is no trained ML model in the current build.
- No live bank, UPI, card-network, or payment-gateway integration is present.
- The application does not move, settle, or block real funds.
- The payment-sandbox database foundation has not been verified as a complete end-to-end payment workflow.
- Automated backend test cases still need to be added.
- The frontend production build currently emits a large-chunk optimisation warning.
12. Security and repository hygiene
Before publishing the repository:
- Keep real database passwords, API keys, tokens, and private credentials out of source control.
- Do not commit local .env files or database backups containing personal or sensitive records.
- Use DB_PASSWORD as a local environment variable.
- Review git status and the staged file list before committing.
- Use synthetic/demo transaction data in screenshots and documentation.
13. Project status
FraudShield is an academic project under active development. The current Review 2 implementation demonstrates transaction screening, customer and administrator workspaces, MySQL-backed records, investigation views, and audit-event visibility. Future work may include automated tests, performance optimisation, and a properly validated payment-sandbox workflow.