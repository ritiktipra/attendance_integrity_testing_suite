# Attendance Integrity Testing Suite

An API automation project built around the **SmartPresence** attendance backend. It checks whether important attendance and identity workflows respond correctly to valid and invalid requests.

## What is included

- **Playwright + TypeScript API tests** for backend reachability, invalid OTPs, unknown students/teachers, invalid login, invalid subject configuration, and attendance submission rejection.
- **Optional positive login tests** for known student and teacher accounts from a dedicated test database.
- **Postman collection** for manually running core smoke/negative checks.
- **GitHub Actions workflow** to run the Playwright suite and save the HTML report as an artifact.
- **No credentials included.** Your backend `.env` remains local and must never be committed.

## Project layout

```text
attendance-integrity-testing-suite/
├── .github/workflows/api-tests.yml
├── tests/api-integrity.spec.ts
├── postman/Attendance-Integrity.postman_collection.json
├── .env.example
├── package.json
├── playwright.config.ts
└── README.md
```

## Run it locally

### 1. Start the backend

Use your SmartPresence backend folder and its own local `.env` file. Confirm that MongoDB is reachable and that the backend starts successfully. From the backend directory:

```bash
python -m pip install -r requirements.txt
uvicorn app.main:app --reload
```

The backend configuration reads required values including `SECRET_KEY`, `ALGORITHM`, `ACCESS_TOKEN_EXPIRE_MINUTES`, `ADMIN_EMAIL`, `MONGO_URI`, `ADMIN_ID`, `ADMIN_PASSWORD`, `SMTP_SERVER`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, and lowercase `url`. Keep real values private. Use a separate test database, not production data.

### 2. Install the test dependencies

Open a second terminal in this project folder:

```bash
npm install
npx playwright install
```

### 3. Configure the test URL

Copy `.env.example` to `.env` and set `API_BASE_URL` if your backend is not running at `http://127.0.0.1:8000`.

Optional positive login checks can be enabled by setting `TEST_STUDENT_ROLL`, `TEST_STUDENT_DOB`, `TEST_TEACHER_ID`, and `TEST_TEACHER_DOB` to approved test accounts in the dedicated test database. These checks are skipped when the variables are absent.

### 4. Execute tests

```bash
npm test
```

Open the HTML report:

```bash
npm run report
```

## Postman

Import `postman/Attendance-Integrity.postman_collection.json` into Postman. Set the `baseUrl` collection variable to the backend URL, then run the collection.

## GitHub Actions

Push this project to a GitHub repository. Add the repository secret `API_BASE_URL` pointing to a reachable test deployment of the backend, then run the **Attendance API Tests** workflow. The workflow expects the backend and its test database to be running separately; it does not provision MongoDB or deploy the API.

## Test coverage

| Area | Automated checks |
|---|---|
| Service availability | API root returns expected response |
| OTP integrity | Unknown OTP is rejected |
| Student identity | Unknown profile and invalid login are rejected |
| Teacher identity | Unknown teacher cannot retrieve attendance |
| OTP generation validation | Invalid course/branch/subject is rejected |
| Attendance submission | Unknown student cannot mark attendance |
| Positive authentication | Optional student and teacher login checks |

## Important scope notes

- These are API-level tests. They do **not** claim browser UI or cross-browser coverage because the supplied material was the backend, not the frontend.
- The tests assert the backend's current observed responses. They do not claim that unverified security controls exist.
- The negative tests use sentinel identifiers and are designed not to create database records. Run all tests against a dedicated test environment.
- No test run is represented as passed until it has been executed against a running backend and test database.
