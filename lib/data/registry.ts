/**
 * CSV-backed registries for steps, UI selectors, and API endpoints.
 *
 * Per docs/architecture.md, tests should not embed locators or endpoints
 * directly. Instead they look up the canonical selector or endpoint from a
 * data registry. This file provides one place to load + query the three
 * intermediate CSVs that drive test1.feature:
 *
 *   - intermediate/steps.csv  → Step canonical phrasing + regex per step ID
 *   - intermediate/ui.csv     → URL + primary/secondary selectors per UI action
 *   - intermediate/api.csv    → API endpoint metadata per scenario
 *
 * Consumers (page objects, step implementations) call the typed accessors
 * defined here rather than parsing CSV themselves.
 */

import { readCSVFile } from '../../utils/csv-parser.js';
import { CsvRow } from '../../types/index.js';

// ─── Step registry ───────────────────────────────────────────────────────────

export interface StepDefinition {
  id: string;
  keyword: 'Given' | 'When' | 'Then';
  canonical: string;
  similarTo: string;
  domain: string;
  parameters: string;
  shape: string;
  regex: string;
}

export function loadStepRegistry(): StepDefinition[] {
  const rows = readCSVFile('steps.csv');
  return rows.map((r) => ({
    id: r['ID'] || '',
    keyword: (r['Keyword'] || 'Given') as StepDefinition['keyword'],
    canonical: r['Canonical'] || '',
    similarTo: r['Similar to'] || '',
    domain: r['Domain'] || '',
    parameters: r['Parameters'] || '',
    shape: r['Shape'] || 'Parameterized',
    regex: r['Regex'] || '',
  }));
}

// ─── UI selector registry ────────────────────────────────────────────────────

export interface UiSelectorRow {
  url: string;
  scenarios: string;
  primarySelector: string;
  secondarySelector: string;
  fixtureSetup: string;
  fixtureDescription: string;
  action: string;
  parametersRequired: string;
  parametersOptional: string;
  loginRequired: boolean;
  validationCheckpoint: string;
  confidencePercent: number;
}

function toUiRow(r: CsvRow): UiSelectorRow {
  return {
    url: r['URL'] || '',
    scenarios: r['Scenarios'] || '',
    primarySelector: r['Primary_Selector'] || '',
    secondarySelector: r['Secondary_Selector'] || '',
    fixtureSetup: r['Fixture_Setup'] || '',
    fixtureDescription: r['Fixture_Description'] || '',
    action: (r['Action'] || 'navigate').toLowerCase(),
    parametersRequired: r['Parameters_Required'] || '',
    parametersOptional: r['Parameters_Optional'] || '',
    loginRequired: (r['Login_Required'] || 'false').toLowerCase() === 'true',
    validationCheckpoint: r['Validation_Checkpoint'] || '',
    confidencePercent: parseInt(r['Confidence_%'] || r['Confidence_Percent'] || '0', 10) || 0,
  };
}

export function loadUiRegistry(): UiSelectorRow[] {
  return readCSVFile('ui.csv').map(toUiRow);
}

/**
 * Find a UI selector row matching a scenario and a predicate on the row.
 * Used by page objects to look up the locator for a given step in a scenario.
 */
export function findUiSelector(
  rows: UiSelectorRow[],
  scenario: string,
  predicate: (row: UiSelectorRow) => boolean,
): UiSelectorRow | undefined {
  return rows.find(
    (r) => r.scenarios.split(';').map((s) => s.trim()).includes(scenario) && predicate(r),
  );
}

// ─── API endpoint registry ───────────────────────────────────────────────────

export interface ApiEndpointRow {
  method: string;
  path: string;
  scenariosUsed: string;
  fixtureBeingCreated: string;
  whyNeeded: string;
  headers: string;
  requiredParameters: string;
  optionalParameters: string;
  requestBody: string;
  responseSchema: string;
  confidencePercent: number;
}

function toApiRow(r: CsvRow): ApiEndpointRow {
  return {
    method: (r['API_Method'] || r['Method'] || 'GET').toUpperCase(),
    path: r['API_Path'] || r['Full_URL'] || '',
    scenariosUsed: r['Scenarios_Used'] || '',
    fixtureBeingCreated: r['Fixture_Being_Created'] || '',
    whyNeeded: r['Why_Needed'] || '',
    headers: r['Headers'] || '',
    requiredParameters: r['Required_Parameters'] || '',
    optionalParameters: r['Optional_Parameters'] || '',
    requestBody: r['Request_Body'] || '',
    responseSchema: r['Response_Schema'] || '',
    confidencePercent: parseInt(r['Confidence_Percent'] || '0', 10) || 0,
  };
}

export function loadApiRegistry(): ApiEndpointRow[] {
  return readCSVFile('api.csv').map(toApiRow);
}

/**
 * Look up an API endpoint for a given (scenario, method, path-substring) tuple.
 */
export function findApiEndpoint(
  rows: ApiEndpointRow[],
  scenario: string,
  method: string,
  pathContains: string,
): ApiEndpointRow | undefined {
  return rows.find(
    (r) =>
      r.scenariosUsed.split(';').map((s) => s.trim()).includes(scenario) &&
      r.method === method.toUpperCase() &&
      r.path.includes(pathContains),
  );
}
