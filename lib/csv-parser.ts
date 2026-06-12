export interface ParsedMaterial {
  name: string;
  moisture: number; // Moisture %
  rate: number; // Rate per ton
  composition: { [elementName: string]: number }; // Chemical composition %
  rawRow: any; // Original CSV row data
}

export interface CSVParseResult {
  materials: ParsedMaterial[];
  elements: string[]; // Cleaned list of unique element/oxide names (e.g. Mn, Fe, SiO2, P, S)
  warnings: string[];
  headers: string[];
  nameCol: string;
  moistCol: string;
  rateCol: string;
}

// Map common oxides/headers to standardized target elements
export const oxideToElementMap: { [key: string]: { element: string; factor: number } } = {
  sio2: { element: 'si', factor: 0.4674 },
  mgo: { element: 'mg', factor: 0.6030 },
  al2o3: { element: 'al', factor: 0.5293 },
  cao: { element: 'ca', factor: 0.7147 },
  p2o5: { element: 'p', factor: 0.4364 },
  so3: { element: 's', factor: 0.4005 },
  fc: { element: 'c', factor: 1.0 },
  'f.c': { element: 'c', factor: 1.0 },
  carbon: { element: 'c', factor: 1.0 },
  manganese: { element: 'mn', factor: 1.0 },
  iron: { element: 'fe', factor: 1.0 },
  silicon: { element: 'si', factor: 1.0 },
  phosphorus: { element: 'p', factor: 1.0 },
  sulfur: { element: 's', factor: 1.0 },
};

function cleanNumber(val: any): number {
  if (val === null || val === undefined) return 0;
  if (typeof val === 'number') return val;
  const cleaned = String(val)
    .replace(/[₹$,\s]/g, '') // Remove currency symbols, commas, spaces
    .trim();
  const parsed = parseFloat(cleaned);
  return isNaN(parsed) ? 0 : parsed;
}

function findHeaderRow(grid: any[][]): number {
  const keywords = [
    'mn', 'fe', 'sio2', 'mgo', 'al2o3', 'cao', 'moist', 'rate', 'price', 'cost', 
    'compound', 'material', 'particulars', 'ash', 'vm', 'loi', 'bo'
  ];
  
  let bestIdx = 0;
  let maxScore = -1;
  
  // Search the first 10 rows
  const limit = Math.min(grid.length, 10);
  for (let i = 0; i < limit; i++) {
    const row = grid[i];
    if (!row || !Array.isArray(row)) continue;
    
    let score = 0;
    row.forEach(cell => {
      if (!cell) return;
      const val = String(cell).toLowerCase().trim();
      
      // Exact matches or keyword inclusions
      if (keywords.some(kw => val.includes(kw) || val.startsWith('%' + kw))) {
        score++;
      }
      if (val.startsWith('%')) {
        score += 0.5; // Slight weight for percentage headers
      }
    });

    if (score > maxScore) {
      maxScore = score;
      bestIdx = i;
    }
  }
  return bestIdx;
}

export function parseAlloyCSV(rawData: any[] | any[][]): CSVParseResult {
  const warnings: string[] = [];
  if (!rawData || rawData.length === 0) {
    return { materials: [], elements: [], warnings: ['CSV is empty'], headers: [], nameCol: '', moistCol: '', rateCol: '' };
  }

  // Convert objects to grid format if parsed with header: true
  let grid: any[][];
  if (!Array.isArray(rawData[0])) {
    const rawObjects = rawData as any[];
    const headers = Object.keys(rawObjects[0] || {});
    grid = [headers, ...rawObjects.map(row => headers.map(h => row[h]))];
  } else {
    grid = rawData as any[][];
  }

  // 1. Find the header row
  const headerIdx = findHeaderRow(grid);
  const headers = grid[headerIdx].map(h => String(h || '').trim());
  const dataRows = grid.slice(headerIdx + 1);

  warnings.push(`Identified row ${headerIdx + 1} as the column header row.`);

  // 2. Identify the compound name column
  let nameColIdx = -1;
  const nameCandidates = ['particulars', 'compound', 'material', 'name', 'ore', 'item', 'description', 'particulars'];
  for (const candidate of nameCandidates) {
    nameColIdx = headers.findIndex(h => h.toLowerCase().includes(candidate));
    if (nameColIdx !== -1) break;
  }
  
  // If still not found, check the column with the highest text concentration in the first few rows
  if (nameColIdx === -1) {
    let bestTextCol = 0;
    let maxTextCount = -1;
    const testRows = dataRows.slice(0, Math.min(dataRows.length, 5));
    
    if (headers.length > 0) {
      for (let col = 0; col < headers.length; col++) {
        let textCount = 0;
        testRows.forEach(row => {
          const val = String(row[col] || '').trim();
          if (val && isNaN(Number(val.replace(/[₹$,\s%]/g, '')))) {
            textCount++;
          }
        });
        if (textCount > maxTextCount) {
          maxTextCount = textCount;
          bestTextCol = col;
        }
      }
      nameColIdx = bestTextCol;
      warnings.push(`Auto-detected column index ${nameColIdx} (${headers[nameColIdx] || 'Unnamed'}) as Compound Name.`);
    } else {
      nameColIdx = 0;
    }
  }

  // 3. Identify the moisture column
  let moistColIdx = -1;
  const moistCandidates = ['moist', 'moi', 'humidity', 'water'];
  for (const candidate of moistCandidates) {
    moistColIdx = headers.findIndex(h => h.toLowerCase().includes(candidate));
    if (moistColIdx !== -1) break;
  }

  // 4. Identify the rate column
  let rateColIdx = -1;
  const rateCandidates = ['rate', 'cost', 'price', 'value', 'inr', 'rs', '₹'];
  for (const candidate of rateCandidates) {
    rateColIdx = headers.findIndex(h => h.toLowerCase().includes(candidate));
    if (rateColIdx !== -1) break;
  }

  // 5. Identify chemical composition columns
  const compositionCols: { name: string; idx: number }[] = [];
  const excludeIndices = [nameColIdx, moistColIdx, rateColIdx];
  const excludeKeywords = ['total', 'mn/fe', 'ratio', 'basicity', 'avg', 'average'];

  headers.forEach((header, idx) => {
    if (excludeIndices.includes(idx)) return;
    const hLower = header.toLowerCase().trim();
    if (excludeKeywords.some(ex => hLower.includes(ex) || ex === hLower)) return;

    // Clean element name (e.g., %Mn -> Mn, % P -> P, Moi% -> moisture, etc.)
    const cleanName = header.replace(/[%]/g, '').trim();
    if (!cleanName) return;

    const lowerClean = cleanName.toLowerCase();
    const commonChemicals = [
      'mn', 'fe', 'sio2', 'mgo', 'al2o3', 'cao', 'p', 's', 'fc', 'f.c', 'c', 'si', 'loi', 'bo', 'na2o', 'k2o', 'ash', 'vm'
    ];

    if (commonChemicals.includes(lowerClean) || header.startsWith('%') || header.length <= 8) {
      compositionCols.push({ name: cleanName, idx });
    }
  });

  const elements = compositionCols.map(c => c.name);
  const materials: ParsedMaterial[] = [];

  // 6. Parse the data rows
  dataRows.forEach((row) => {
    if (!row || row.length === 0) return;
    
    const rawName = String(row[nameColIdx] || '').trim();
    if (!rawName) return;

    const lowerName = rawName.toLowerCase();
    // Filter summary rows
    if (
      lowerName === 'total' || 
      lowerName === 'totals' || 
      lowerName === 'average' || 
      lowerName === 'averages' || 
      lowerName.includes('===') || 
      lowerName.includes('---')
    ) {
      return;
    }

    const name = rawName;
    const moisture = moistColIdx !== -1 ? cleanNumber(row[moistColIdx]) : 0;
    const rate = rateColIdx !== -1 ? cleanNumber(row[rateColIdx]) : 0;

    const composition: { [key: string]: number } = {};
    compositionCols.forEach(col => {
      composition[col.name] = cleanNumber(row[col.idx]);
    });

    materials.push({
      name,
      moisture,
      rate,
      composition,
      rawRow: row
    });
  });

  return {
    materials,
    elements,
    warnings,
    headers,
    nameCol: headers[nameColIdx] || `Col_${nameColIdx}`,
    moistCol: moistColIdx !== -1 ? headers[moistColIdx] : '',
    rateCol: rateColIdx !== -1 ? headers[rateColIdx] : '',
  };
}
