FraudShield — Final Review 2 Submission Checklist
Application verification
- [ ] Backend starts and connects to the local MySQL database.
- [ ] Frontend starts and connects to the backend.
- [ ] Customer login and registration work.
- [ ] Customer wallet page displays correctly.
- [ ] SAFE transaction screening works.
- [ ] HIGH_RISK transaction screening works.
- [ ] Customer transaction history displays records.
- [ ] Admin dashboard displays transaction metrics.
- [ ] Investigation Centre displays recorded transactions.
- [ ] Audit Centre displays persisted screening events.
- [ ] Role restriction is verified.
Repository hygiene
- [ ] README.md is in the repository root.
- [ ] .gitignore is merged with any existing project rules.
- [ ] No real passwords, API keys, tokens, or .env files are staged.
- [ ] No private database backup or sensitive personal data is staged.
- [ ] git diff --check reports no whitespace errors.
- [ ] Staged files were reviewed before commit.
Suggested PowerShell commands
Run from the repository root:
git status
git diff --check
git add README.md .gitignore docs
git status
git diff --cached --check
git diff --cached --name-only
Review the staged file list. Add application source changes separately after checking them. Do not blindly stage database backups, credentials, node_modules, dist, or target.

When the staged files are correct:
git commit -m "Prepare FraudShield Review 2 documentation"
git push
Final delivery
- [ ] Open the public GitHub repository in a private/incognito browser window.
- [ ] Confirm README.md and source folders are visible.
- [ ] Confirm the Review 2 presentation has accurate team names/contributions.
- [ ] Submit the PPTX or PDF requested by the college.
- [ ] Keep the GitHub URL ready for the submission form.
- [ ] Be ready to demonstrate the local website if requested.
Claims to avoid
- Do not call the current detector a trained ML model.
- Do not claim live UPI/banking integration.
- Do not claim the application transfers or blocks real money.
- Do not describe the payment sandbox as fully end-to-end unless separately tested.
- Do not say automated backend tests passed: the latest Maven run reported “No tests to run.”