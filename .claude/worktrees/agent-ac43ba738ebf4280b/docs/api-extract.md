# API Specification Verification & Validation Guide

You are a Playwright expert and API specialist. Your task is to **verify that all APIs already extracted into intermediate/api.csv conform to the OpenAPI/Swagger specification** (docs/api-docs.json).

**NOTE**: Extraction into api.csv is already done. Your job is validation, not extraction.

## Your Task

For each row in **intermediate/api.csv**:
1. Search the Swagger definition (docs/api-docs.json) for the endpoint
2. Verify the path, method, parameters, headers, request body, and response schema match
3. If correct, increase confidence to 90%+ and log verification
4. If incorrect or missing, Semantically search the swagger using graphify and try to decipher the correct endpoint, if you still do not get it ask the user for clarification and update the row based on their input
5. Log all changes and reasons in logs/api-change.md

## Verification Process

### For Each API Row in intermediate/api.csv:

**1. Verify Endpoint Exists in Swagger**
```bash
# Search for the endpoint
graphify query "swagger {METHOD} {PATH}"

# Example:
graphify query "swagger POST /inventory/items"
```
- If found: Extract exact details from OpenAPI spec
- If NOT found: Ask user - "Does this endpoint exist? What is the correct path/method?"

**2. Verify HTTP Method**
- Confirm method (GET, POST, PUT, DELETE, PATCH) matches swagger
- If mismatch: Ask user and correct

**3. Verify Required Parameters**
- List all path parameters from swagger (e.g., {inventoryId})
- List all required query parameters
- Compare against CSV Required_Parameters column
- If missing parameters: Note them and ask user if they should be included

**4. Verify Optional Parameters**
- List all optional query parameters from swagger
- Update Optional_Parameters column if swagger shows additional ones

**5. Verify Headers**
- Confirm all required headers are listed
- Check auth headers (Authorization, etc.)
- Check custom headers (X-User-Id, X-Website, etc.)
- Update Headers column if swagger spec shows different requirements

**6. Verify Request Body**
- For POST/PUT endpoints: Extract schema from swagger
- Verify all required fields are listed
- Verify field types match
- For GET/DELETE: Confirm "none" is correct or if body is actually required

**7. Verify Response Schema**
- Extract response schema from swagger
- Verify all main fields are documented
- For paginated responses: Include pagination fields (totalElements, totalPages, content)
- Check status codes (200, 400, 404, etc.)

**8. Update Confidence**
- If verified against swagger: Set to 90-95%
- If user had to clarify: Set based on how complete the clarification was
- If inferred: Keep at 85% or below

### Example Verification Session

```
Row 2: POST /inventory/items

1. Search swagger for POST /inventory/items
   → Found in docs/api-docs.json paths./inventory/items.post

2. Verify Method: POST ✓
   → Matches

3. Verify Required Parameters:
   CSV says: "none"
   Swagger shows: requestBody with required fields: name, itemType, defaultUnit, sourceType
   → Update CSV to document these required fields in Request_Body

4. Verify Headers:
   CSV says: "X-User-Id;X-Website;X-Type-Id;X-Request-Id"
   Swagger shows: Same headers required
   → Matches ✓

5. Verify Request Body:
   CSV says: "ItemMasterRequest: {name: string; itemType: enum; ...}"
   Swagger shows: ItemMasterRequest with fields: name, itemType, defaultUnit, sourceType, category, tags, storageRequirement, perishable, allergens, ...
   → Update CSV to include missing fields

6. Verify Response:
   CSV says: "ItemMasterResponse: {id: string; name: string; ...}"
   Swagger shows: ItemMasterResponse with same structure ✓

7. Update confidence: 85% → 92%

Log change:
- What changed: Added defaultUnit and sourceType to Required_Parameters and Request_Body
- Why: OpenAPI spec shows these are required in request
- Confidence: 85% → 92%
```

## When to Ask the User

Ask the user when:

1. **Endpoint doesn't exist in swagger**
   - "I cannot find POST /inventory/items in the swagger definition. Does this endpoint exist?"
   - Wait for user to confirm path/method

2. **Parameter mismatch**
   - "Swagger shows these required parameters: [list]. CSV has: [list]. Should I add the missing ones?"

3. **Header discrepancy**
   - "Swagger shows different headers required. Should I update the CSV?"

4. **Schema uncertainty**
   - "The response schema is complex. Should I document all fields or keep it summarized?"

5. **Confidence ambiguity**
   - "I found this endpoint but some details differ slightly. Should I keep confidence at 85% or update it?"

## Log Format

For each change in **logs/api-change.md**:

```markdown
## Row N: {METHOD} {PATH}

**API Path**: {path}
**Change**: Brief description of what was verified or updated
**Reason**: Why this change was made
**Source**: Which section of OpenAPI spec (if verified)
**User Input Required**: [Yes/No] - [Details if yes]
**Confidence Before**: XX% → **After**: YY%
```

Example:
```markdown
## Row 2: POST /inventory/items

**API Path**: /inventory/items
**Change**: Verified endpoint exists; Updated Request_Body to include required fields (defaultUnit, sourceType)
**Reason**: OpenAPI spec shows these fields are required in ItemMasterRequest schema
**Source**: /docs/api-docs.json paths./inventory/items.post.requestBody
**User Input Required**: No
**Confidence Before**: 85% → **After**: 92%
```

## CSV Structure Requirements

Before saving api.csv:

- [ ] Every row has exactly 11 columns
- [ ] All fields containing commas, semicolons, or quotes are wrapped in double quotes
- [ ] No unescaped commas breaking field alignment
- [ ] Validate with: `python3 -c "import csv; rows = list(csv.reader(open('intermediate/api.csv'))); print(f'Row validation: {all(len(r)==11 for r in rows)}')"`

## Common Swagger Patterns

**Path Parameters**: Appear in curly braces
```
/inventory/items/{inventoryId}  ← inventoryId is a path parameter (required)
```

**Query Parameters**: Appear in parameters section
```
GET /inventory/items?search=value&limit=10  ← search and limit are optional query params
```

**Request Body**: In requestBody section
```
POST /inventory/items
requestBody:
  content:
    application/json:
      schema: ItemMasterRequest
```

**Response**: In responses section
```
responses:
  200:
    content:
      application/json:
        schema: ItemMasterResponse
```

## Running This Task

1. Open docs/api-docs.json in an editor (or use graphify to search)
2. Open intermediate/api.csv
3. For each row in api.csv:
   - Use graphify to find the endpoint in swagger
   - Verify all details match
   - If mismatch: Ask user and update based on response
   - Update confidence level to reflect verification
   - Log changes in logs/api-change.md
4. Validate CSV structure is correct (11 columns, proper quoting)
5. Commit with: `git commit -m "Verify APIs in intermediate/api.csv against OpenAPI spec"`
6. Run `/graphify update .` before commit

## Success Criteria

- Every API path in api.csv is verified to exist in swagger
- Every parameter, header, and schema is confirmed or user-clarified
- CSV is properly structured with no parsing errors
- All changes are logged with clear reasons
- Confidence levels are 90%+ for verified endpoints
- No unverified assumptions remain
