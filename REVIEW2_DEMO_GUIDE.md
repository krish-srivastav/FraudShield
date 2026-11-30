FraudShield — Review 2 Demonstration Guide
Suggested 3–4 minute walkthrough
1. Introduce the project
“FraudShield is a Java-based transaction risk screening and investigation application. It uses a rule-based risk engine, stores screening records in MySQL, and provides separate customer and administrator workspaces.”
2. Show the landing page
Point out the SRIVASTAV / K.A.C TECHNOLOGIES / FRAUDSHIELD branding and the tagline: “See risk before it moves.”
3. Show the customer workspace
- Sign in with a customer account.
- Show the customer dashboard and wallet information.
- Explain that the wallet display is an application record, not a live bank balance.
4. Demonstrate transaction screening
Use the local demo inputs:
- ₹5,000, TRANSFER, Delhi → expected SAFE.
- ₹1,20,000, CASH_WITHDRAWAL, Delhi → demonstrated HIGH_RISK, score 95.
Explain that the score represents configured risk indicators, not a probability of fraud.
5. Show customer history
Show that the submitted screening records appear in the customer's transaction history.
6. Show the administrator workspace
- Open the admin dashboard and explain the database-backed transaction counts.
- Open the Transactions / Investigation Centre and inspect a recorded transaction.
- Open Audit Logs / Audit Centre and show persisted screening events and event details.
7. Explain access control
Mention that customer and administrator routes are separated by role. A customer attempt to access an administrator-only wallet-funding route returned HTTP 403 during local testing.
8. Close with accurate scope
“The current engine is rule-based. The architecture can be extended in future work, but a trained machine-learning model and live payment integration are not part of this version. The application does not move or block real money.”
Demo safety
- Use only demo accounts and synthetic transaction details.
- Do not display passwords, database credentials, personal customer data, or private tokens.
- Keep both backend and frontend terminals running.