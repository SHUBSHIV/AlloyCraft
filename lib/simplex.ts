export interface LPSolution {
  feasible: boolean;
  objectiveValue: number;
  vars: number[];
  status: string;
}

export interface LPConstraint {
  coefficients: number[];
  relation: 'le' | 'ge' | 'eq';
  rhs: number;
}

const EPSILON = 1e-9;

export function solveLP(
  c: number[], // Objective coefficients to minimize
  constraints: LPConstraint[]
): LPSolution {
  const numDecisionVars = c.length;
  const numConstraints = constraints.length;

  // 1. Normalize constraints so that RHS >= 0
  const normalizedConstraints: LPConstraint[] = constraints.map((con) => {
    if (con.rhs < 0) {
      return {
        coefficients: con.coefficients.map((val) => -val),
        relation: con.relation === 'le' ? 'ge' : con.relation === 'ge' ? 'le' : 'eq',
        rhs: -con.rhs,
      };
    }
    return { ...con };
  });

  // Count types of variables needed
  let numSlack = 0;
  let numSurplus = 0;
  let numArtificial = 0;

  normalizedConstraints.forEach((con) => {
    if (con.relation === 'le') {
      numSlack++;
    } else if (con.relation === 'ge') {
      numSurplus++;
      numArtificial++;
    } else if (con.relation === 'eq') {
      numArtificial++;
    }
  });

  const totalDecisionAndSlack = numDecisionVars + numSlack + numSurplus;
  const totalVarsPhase1 = totalDecisionAndSlack + numArtificial;

  // Tableau has (numConstraints + 1) rows and (totalVars + 1) columns
  const tableau: number[][] = Array.from({ length: numConstraints + 1 }, () =>
    new Array(totalVarsPhase1 + 1).fill(0)
  );

  // Keep track of basic variables for each constraint row
  const basicVars: number[] = new Array(numConstraints).fill(-1);

  let slackIdx = numDecisionVars;
  let surplusIdx = numDecisionVars + numSlack;
  let artificialIdx = numDecisionVars + numSlack + numSurplus;

  for (let i = 0; i < numConstraints; i++) {
    const con = normalizedConstraints[i];
    // Set decision variables
    for (let j = 0; j < numDecisionVars; j++) {
      tableau[i][j] = con.coefficients[j];
    }

    if (con.relation === 'le') {
      tableau[i][slackIdx] = 1;
      basicVars[i] = slackIdx;
      slackIdx++;
    } else if (con.relation === 'ge') {
      tableau[i][surplusIdx] = -1;
      tableau[i][artificialIdx] = 1;
      basicVars[i] = artificialIdx;
      surplusIdx++;
      artificialIdx++;
    } else if (con.relation === 'eq') {
      tableau[i][artificialIdx] = 1;
      basicVars[i] = artificialIdx;
      artificialIdx++;
    }

    // Set RHS
    tableau[i][totalVarsPhase1] = con.rhs;
  }

  // --- PHASE 1 ---
  // If we have artificial variables, we need to run Phase 1 to find a feasible solution.
  const runPhase1 = numArtificial > 0;

  if (runPhase1) {
    // In Phase 1, we maximize -Sum(Artificial Vars), which is equivalent to minimizing Sum(Artificial Vars)
    // The objective row (last row) will have 1 for each artificial variable column, and 0 for others.
    for (let j = totalDecisionAndSlack; j < totalVarsPhase1; j++) {
      tableau[numConstraints][j] = 1;
    }
    tableau[numConstraints][totalVarsPhase1] = 0; // RHS is 0

    // Eliminate basic artificial variables from Phase 1 objective row
    for (let i = 0; i < numConstraints; i++) {
      if (basicVars[i] >= totalDecisionAndSlack) {
        // Row i has an artificial variable as basic, subtract row i from objective row
        for (let j = 0; j <= totalVarsPhase1; j++) {
          tableau[numConstraints][j] -= tableau[i][j];
        }
      }
    }

    // Solve Phase 1
    const p1Result = pivotLoop(tableau, numConstraints, totalVarsPhase1, basicVars);
    if (!p1Result) {
      return { feasible: false, objectiveValue: 0, vars: [], status: 'Unbounded in Phase 1' };
    }

    // Check if a feasible solution exists
    const minW = -tableau[numConstraints][totalVarsPhase1];
    if (minW > 1e-5) {
      return { feasible: false, objectiveValue: 0, vars: [], status: 'Infeasible' };
    }

    // Pivot out any remaining basic artificial variables (with value 0)
    for (let i = 0; i < numConstraints; i++) {
      if (basicVars[i] >= totalDecisionAndSlack) {
        // Basic variable is artificial. Search for a non-basic non-artificial column with non-zero coefficient
        let pivotCol = -1;
        for (let j = 0; j < totalDecisionAndSlack; j++) {
          if (Math.abs(tableau[i][j]) > EPSILON) {
            pivotCol = j;
            break;
          }
        }

        if (pivotCol !== -1) {
          pivot(tableau, numConstraints, totalVarsPhase1, i, pivotCol, basicVars);
        } else {
          // Row i is redundant (all coefficients of non-artificial variables are 0). Set RHS and coefficients to 0.
          tableau[i].fill(0);
          basicVars[i] = -1; // Remove from active basis
        }
      }
    }
  }

  // --- PHASE 2 ---
  // Drop artificial variables and reset objective row to original objective function
  // We want to minimize Sum(c_j * x_j), which is equivalent to maximizing -Sum(c_j * x_j).
  // So the objective row represents: Z + Sum(c_j * x_j) = 0.
  // The coefficients of decision variables are c_j, and others are 0.
  const totalVarsPhase2 = totalDecisionAndSlack;

  // Shift the RHS column to the new position (overwriting the first artificial variable column)
  for (let i = 0; i <= numConstraints; i++) {
    tableau[i][totalVarsPhase2] = tableau[i][totalVarsPhase1];
  }

  // Clear the objective row
  tableau[numConstraints].fill(0);
  for (let j = 0; j < numDecisionVars; j++) {
    tableau[numConstraints][j] = c[j];
  }

  // Eliminate basic variables from Phase 2 objective row
  for (let i = 0; i < numConstraints; i++) {
    const basicVar = basicVars[i];
    if (basicVar !== -1 && basicVar < totalVarsPhase2) {
      const coeff = tableau[numConstraints][basicVar];
      if (Math.abs(coeff) > EPSILON) {
        for (let j = 0; j <= totalVarsPhase2; j++) {
          tableau[numConstraints][j] -= coeff * tableau[i][j];
        }
      }
    }
  }

  // Solve Phase 2
  const p2Result = pivotLoop(tableau, numConstraints, totalVarsPhase2, basicVars);
  if (!p2Result) {
    return { feasible: true, objectiveValue: -Infinity, vars: [], status: 'Unbounded' };
  }

  // Read optimal variable values
  const vars = new Array(numDecisionVars).fill(0);
  for (let i = 0; i < numConstraints; i++) {
    const basicVar = basicVars[i];
    if (basicVar !== -1 && basicVar < numDecisionVars) {
      vars[basicVar] = Math.max(0, tableau[i][totalVarsPhase2]); // Clamp small negative values to 0
    }
  }

  const optimalValue = -tableau[numConstraints][totalVarsPhase2];

  return {
    feasible: true,
    objectiveValue: optimalValue,
    vars,
    status: 'Optimal',
  };
}

function pivotLoop(
  tableau: number[][],
  numConstraints: number,
  numVars: number,
  basicVars: number[]
): boolean {
  const maxIterations = 10000;
  let iter = 0;

  while (iter < maxIterations) {
    iter++;

    // Find entering column: column with the most negative value in objective row
    let enteringCol = -1;
    let minVal = -EPSILON;

    for (let j = 0; j < numVars; j++) {
      if (tableau[numConstraints][j] < minVal) {
        minVal = tableau[numConstraints][j];
        enteringCol = j;
      }
    }

    if (enteringCol === -1) {
      return true; // Optimal solution reached
    }

    // Find leaving row using the ratio test
    let leavingRow = -1;
    let minRatio = Infinity;

    for (let i = 0; i < numConstraints; i++) {
      const coeff = tableau[i][enteringCol];
      if (coeff > EPSILON) {
        const rhs = tableau[i][numVars];
        const ratio = rhs / coeff;
        if (ratio < minRatio) {
          minRatio = ratio;
          leavingRow = i;
        }
      }
    }

    if (leavingRow === -1) {
      return false; // Problem is unbounded
    }

    // Perform pivot operation
    pivot(tableau, numConstraints, numVars, leavingRow, enteringCol, basicVars);
  }

  return true; // Cap iteration count to prevent infinite loops, returning what we have
}

function pivot(
  tableau: number[][],
  numConstraints: number,
  numVars: number,
  pivotRow: number,
  pivotCol: number,
  basicVars: number[]
) {
  const pivotElement = tableau[pivotRow][pivotCol];

  // Divide pivot row by pivot element
  for (let j = 0; j <= numVars; j++) {
    tableau[pivotRow][j] /= pivotElement;
  }

  // Eliminate pivot column from all other rows
  for (let i = 0; i <= numConstraints; i++) {
    if (i !== pivotRow) {
      const coeff = tableau[i][pivotCol];
      if (Math.abs(coeff) > EPSILON) {
        for (let j = 0; j <= numVars; j++) {
          tableau[i][j] -= coeff * tableau[pivotRow][j];
        }
      }
    }
  }

  // Update basic variable list
  basicVars[pivotRow] = pivotCol;
}
