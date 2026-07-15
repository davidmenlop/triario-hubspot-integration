# Triario - HubSpot CRM Integration

Node.js application demonstrating HubSpot API integration with clean architecture, modular design, and robust error handling.

## Architecture

```
src/
├── clients/          # HTTP client configuration (axios)
├── services/         # Business logic & repository abstractions
├── utils/            # Shared utilities (logger, error handler, validators, streams)
├── fundamentals/     # Node.js fundamentals (callbacks, promises, modules, streams)
├── examples/         # Executable scripts for testing operations
└── config/           # Centralized configuration
data/                 # Sample data for sync operations
```

### Design Decisions

| Aspect | Decision | Rationale |
|--------|----------|-----------|
| HTTP Client | `axios` | Interceptors, retry support, well-documented |
| Pattern | Repository + Service | Separation of concerns, testable |
| Error Handling | Custom class + retry with backoff | Robustness against 429/5xx |
| Pagination | Loop with `after` cursor | Required by HubSpot API v3 |
| Config | `dotenv` + validation at startup | Fail-fast on missing vars |
| Sync | Upsert by email/dealname | Idempotency |

## Prerequisites

- Node.js v20+
- HubSpot Developer Account
- HubSpot CLI (`npm install -g @hubspot/cli`)

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Create HubSpot Private App via CLI

```bash
# Install HubSpot CLI
npm install -g @hubspot/cli

# Authenticate your account
hs account auth

# Create a new project with Private App (static auth)
hs project create --account <your-account-name>
# Select: "App" as base
# Distribution: "private"
# Auth: "static"

# Upload project
hs project upload --account <your-account-name>

# Open in HubSpot to install the app
hs project open --account <your-account-name>
```

After installation, the app will be available in your HubSpot account with the required scopes.

### 3. Configure Private App Scopes

In your `app-hsmeta.json`, ensure these scopes are configured:

```json
{
  "auth": {
    "type": "static",
    "requiredScopes": [
      "crm.objects.contacts.read",
      "crm.objects.contacts.write",
      "crm.objects.deals.read",
      "crm.objects.deals.write",
      "crm.associations.write"
    ]
  }
}
```

### 4. Get Access Token

After installing the app in HubSpot:
1. Navigate to **Settings > Integrations > Private Apps**
2. Select your app
3. Copy the **Access Token**

### 5. Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env` with your credentials:

```env
HUBSPOT_ACCESS_TOKEN=pat-xxx...
HUBSPOT_PORTAL_ID=your_portal_id
HUBSPOT_PIPELINE_ID=your_pipeline_id
HUBSPOT_STAGE_ID=your_stage_id
```

### 6. Verify Connection

```bash
npm run verify
```

## Available Scripts

### HubSpot Operations

| Command | Description |
|---------|-------------|
| `npm run verify` | Verify HubSpot API connection |
| `npm run list-contacts` | List all contact names (with pagination) |
| `npm run create-contact` | Create a new contact |
| `npm run update-contact <id> field=value` | Update contact properties |
| `npm run delete-contact <id>` | Delete a contact |
| `npm run create-deal` | Create a new deal |
| `npm run update-deal <id> field=value` | Update deal properties |
| `npm run delete-deal <id>` | Delete a deal |
| `npm run associate <contactId> <dealId>` | Associate contact to deal |
| `npm run sync-contacts` | Sync contacts from `data/contacts.json` |
| `npm run sync-deals` | Sync deals from `data/deals.json` |

#### Examples

```bash
# Update contact
npm run update-contact 12345 firstname=John lastname=Doe
npm run update-contact 12345 email=newemail@example.com phone=+1234567890

# Delete contact
npm run delete-contact 12345

# Update deal
npm run update-deal 12345 amount=10000
npm run update-deal 12345 dealname="Updated Deal" amount=15000 dealstage=closedwon

# Delete deal
npm run delete-deal 12345
```

### Node.js Fundamentals

| Command | Description |
|---------|-------------|
| `npm run callbacks` | Section 1.1: Callbacks pattern |
| `npm run async-await` | Section 1.2: Promises and async/await |
| `npm run modules` | Section 1.3: CommonJS modules |
| `npm run streams` | Section 1.4: Streams |

### Testing

| Command | Description |
|---------|-------------|
| `npm test` | Run all unit tests (99 tests) |
| `npm run test:fundamentals` | Run fundamentals tests only |
| `npm run test:utils` | Run utils tests only |
| `npm run test:services` | Run services tests only |

Tests use Node.js built-in test runner (`node:test`) with no external dependencies.

## HubSpot API Endpoints Used

| Endpoint | Method | Purpose | Documentation |
|----------|--------|---------|---------------|
| `/crm/v3/objects/contacts` | GET | List contacts | [Contacts API](https://developers.hubspot.com/docs/api/crm/contacts) |
| `/crm/v3/objects/contacts` | POST | Create contact | [Create Contact](https://developers.hubspot.com/docs/api/crm/contacts#create-a-contact) |
| `/crm/v3/objects/contacts/{id}` | PATCH | Update contact | [Update Contact](https://developers.hubspot.com/docs/api/crm/contacts#update-a-contact) |
| `/crm/v3/objects/contacts/{id}` | DELETE | Delete contact | [Delete Contact](https://developers.hubspot.com/docs/api/crm/contacts#delete-a-contact) |
| `/crm/v3/objects/contacts/search` | POST | Search contacts by email | [Search Contacts](https://developers.hubspot.com/docs/api/crm/contacts#search-contacts) |
| `/crm/v3/objects/deals` | GET | List deals | [Deals API](https://developers.hubspot.com/docs/api/crm/deals) |
| `/crm/v3/objects/deals` | POST | Create deal (properties: `dealname`, `amount`, `pipeline`, `dealstage`) | [Create Deal](https://developers.hubspot.com/docs/api/crm/deals#create-a-deal) |
| `/crm/v3/objects/deals/{id}` | PATCH | Update deal | [Update Deal](https://developers.hubspot.com/docs/api/crm/deals#update-a-deal) |
| `/crm/v3/objects/deals/{id}` | DELETE | Delete deal | [Delete Deal](https://developers.hubspot.com/docs/api/crm/deals#delete-a-deal) |
| `/crm/v3/objects/deals/search` | POST | Search deals by name | [Search Deals](https://developers.hubspot.com/docs/api/crm/deals#search-deals) |
| `/crm/v3/associations/contacts/deals/batch/create` | POST | Associate contact to deal | [Associations API](https://developers.hubspot.com/docs/api/crm/associations) |

## Error Handling Strategy

| Error Type | Handling |
|------------|----------|
| Network errors / timeouts | Logged and rethrown with context |
| Authentication (401/403) | Logged with clear message about token/scopes |
| Validation (4xx) | Logged with field details |
| Rate limits (429) | Retry with exponential backoff, respects `Retry-After` header |
| Server errors (5xx) | Retry with exponential backoff (max 3 attempts) |

All errors are logged without exposing tokens or sensitive data.

## Project Structure Details

### Core HubSpot Functions (Implemented)

- `getHubSpotContactNames` — Returns array of full names (handles pagination)
- `getHubSpotContacts` — Lists paginated contact details
- `createHubSpotContact` — Creates a contact (POST)
- `updateHubSpotContact` — Updates contact properties (PATCH)
- `deleteHubSpotContact` — Deletes a contact (DELETE)
- `getHubSpotDeals` — Lists deals (with pagination)
- `createHubSpotDeal` — Creates a deal with pipeline/stage (properties: `dealname`, `amount`, `pipeline`, `dealstage`)
- `updateHubSpotDeal` — Updates a deal
- `deleteHubSpotDeal` — Deletes a deal
- `associateContactToDeal` — Creates association (idempotent)
- `syncContactsWithHubSpot` — Idempotent sync from local JSON
- `syncDealsWithHubSpot` — Idempotent sync from local JSON

### Infrastructure Components

- `hubSpotClient` — Central HTTP client with interceptors
- `hubSpotService` — Orchestrator for business operations
- `contactRepository` / `dealRepository` — CRUD abstractions
- `validateHubSpotPayload` — Payload validation utility
- `handleHubSpotErrors` — Error normalization with retry/backoff

## Libraries Used

| Library | Purpose |
|---------|---------|
| `axios` | HTTP client with interceptors |
| `dotenv` | Environment variable management |

## Portal Information

- **Portal ID (hubId)**: `51694535`
- **Portal Base URL**: `https://app.hubspot.com`
- **Private App**: Created via HubSpot CLI with static authentication
- **Scopes**: contacts (read/write), deals (read/write)
- **App UID**: `triario_hubspot_integration`

## Testing

The project includes comprehensive unit tests using Node.js built-in test runner (`node:test`). No external testing dependencies required.

### Test Coverage

| Module | Tests | Description |
|--------|-------|-------------|
| **Fundamentals** | 21 | Callbacks, Promises/async-await, Modules, Streams |
| **Utils** | 32 | Validators, ErrorHandler, Logger (sanitize) |
| **Services** | 46 | ContactRepository, DealRepository, HubSpotService |
| **Total** | **99** | All tests passing |

### Running Tests

```bash
# Run all tests
npm test

# Run specific test suites
npm run test:fundamentals
npm run test:utils
npm run test:services
```

### Test Structure

```
tests/
└── unit/
    ├── fundamentals/
    │   ├── callbacks.test.js      (3 tests)
    │   ├── asyncAwait.test.js     (3 tests)
    │   ├── modules.test.js        (11 tests)
    │   └── streams.test.js        (4 tests)
    ├── utils/
    │   ├── validators.test.js     (16 tests)
    │   ├── errorHandler.test.js   (13 tests)
    │   └── logger.test.js         (9 tests)
    └── services/
        ├── contactRepository.test.js  (10 tests)
        ├── dealRepository.test.js     (10 tests)
        └── hubSpotService.test.js     (26 tests)
```

### Mock Strategy

Service tests use `mock.method()` from `node:test` to mock the HubSpot HTTP client, ensuring tests run without making real API calls.
