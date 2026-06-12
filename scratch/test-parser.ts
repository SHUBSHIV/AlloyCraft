import fs from 'fs';
import Papa from 'papaparse';
import { parseAlloyCSV } from '../lib/csv-parser';

const csvContent = fs.readFileSync('raw_materials_test.csv', 'utf8');
const results = Papa.parse(csvContent, { header: false, skipEmptyLines: true });
console.log("Papa results first row:", results.data[0]);

const parsed = parseAlloyCSV(results.data as any[][]);
console.log("Parsed materials length:", parsed.materials.length);
if (parsed.materials.length > 0) {
  console.log("First material name:", parsed.materials[0].name);
  console.log("First material moisture:", parsed.materials[0].moisture);
  console.log("First material rate:", parsed.materials[0].rate);
  console.log("First material composition:", parsed.materials[0].composition);
}
console.log("Parsed elements:", parsed.elements);
console.log("Warnings:", parsed.warnings);
