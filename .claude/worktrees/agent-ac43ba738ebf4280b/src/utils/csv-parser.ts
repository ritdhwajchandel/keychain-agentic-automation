/**
 * CSV Parser - handles quoted fields with commas and special characters
 */

import fs from 'fs';
import path from 'path';
import { CsvRow } from '../types/index.js';

/**
 * Parse a single CSV line, respecting quoted fields
 * Handles:
 * - Fields with commas inside quotes
 * - Escaped quotes within quoted fields
 * - Unquoted fields
 */
function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const nextChar = line[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        // Escaped quote inside quotes
        current += '"';
        i++; // Skip next quote
      } else {
        // Toggle quote state
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      // Field separator (comma outside quotes)
      result.push(current);
      current = '';
    } else {
      // Regular character
      current += char;
    }
  }

  // Push the last field
  result.push(current);
  return result;
}

/**
 * Parse CSV file and return array of objects with header keys
 * Headers are read from the first line
 */
function parseCSV(content: string): CsvRow[] {
  const lines = content.split('\n').filter((l) => l.trim());

  if (lines.length < 2) {
    return [];
  }

  const headers = parseCSVLine(lines[0]);
  const records: CsvRow[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    const record: CsvRow = {};

    headers.forEach((header, index) => {
      record[header.trim()] = (values[index] || '').trim();
    });

    records.push(record);
  }

  return records;
}

/**
 * Read and parse a CSV file
 * Looks in intermediate/ folder by default
 */
export function readCSVFile(filename: string, folder: string = 'intermediate'): CsvRow[] {
  const csvPath = path.resolve(process.cwd(), folder, filename);

  if (!fs.existsSync(csvPath)) {
    throw new Error(`CSV file not found: ${csvPath}`);
  }

  const content = fs.readFileSync(csvPath, 'utf-8');
  return parseCSV(content);
}

/**
 * Get a specific row from CSV (1-indexed)
 */
export function getCSVRow(rows: CsvRow[], rowNumber: number): CsvRow | null {
  if (rowNumber < 1 || rowNumber > rows.length) {
    return null;
  }

  return rows[rowNumber - 1];
}

/**
 * Get row count
 */
export function getCSVRowCount(rows: CsvRow[]): number {
  return rows.length;
}
