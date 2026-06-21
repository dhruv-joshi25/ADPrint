/* ============================================================
   formulas.js
   Pure calculation logic extracted from printinh_cost_sheet_vishal.xlsx
   No DOM access here — these are plain functions you can also
   unit-test or reuse in Node.
   ============================================================ */

/* ---------- Reusable primitives (shared by both templates) ---------- */

// Sheet Cost module. boxUps defaults to 1 because Template B never divides by it.
function calculateSheetCost(width, height, gsm, rate, fixDivisor, boxUps = 1) {
  return (width * height * gsm * rate) / fixDivisor / boxUps;
}

// Liner GSM Total = sum of the three liner layer weights
function calculateGSMTotal(layer1, layer2, fixLayer) {
  return layer1 + layer2 + fixLayer;
}

// Liner Cost module. boxUps defaults to 1 (Template B doesn't use it).
function calculateLinerCost(width, height, gsmTotal, rate, fix1, fix2, boxUps = 1) {
  return (width * height * gsmTotal * rate) / fix1 / fix2 / boxUps;
}

// Shared shape used by Lamination, Liner Pasting, and Blister Coating.
// boxUps defaults to 1 (Liner Pasting never uses it, neither does Template B).
function calculateProcessCost(width, height, squRate, fix, boxUps = 1) {
  return (width * height * squRate) / fix / boxUps;
}

// Print module is just a sum of flat per-unit add-ons, no multiplication.
function calculatePrintCost(smallMech, bigMech, fix, variableComponent, pAndTFix) {
  return smallMech + bigMech + fix + variableComponent + pAndTFix;
}

function calculateGrandTotal(sheetCostTotal, linerCostTotal, printCost, laminationTotal, linerPastingTotal, blisterTotal) {
  return sheetCostTotal + linerCostTotal + printCost + laminationTotal + linerPastingTotal + blisterTotal;
}

// profitPercent is hardcoded inside the Excel formula text (18 for Template A,
// 10 for Template B) rather than stored in its own cell. Exposed here as a
// normal parameter so it's editable in the UI instead of buried in code.
function calculateProfit(grandTotal, profitPercent) {
  return (profitPercent * grandTotal) / 100;
}

function calculateFinalRate(grandTotal, profit) {
  return grandTotal + profit;
}

/* ============================================================
   TEMPLATE A — Sheet1 logic
   Has an extra "Box Ups" divisor on Sheet Cost, Liner, Lamination,
   and Blister Coating that Template B does not have.

   inputs = {
     paperWidth, paperHeight, paperGSM, paperRate, sheetCostFix, sheetCostBoxUps,
     linerWidth, linerHeight, linerGSMLayer1, linerGSMLayer2, linerFixLayer,
     linerRate, linerFix1, linerFix2, linerBoxUps,
     printSmallMech, printBigMech, printFix, boxPinPastingVariable, pAndTFix,
     laminationWidth, laminationHeight, laminationSquRate, laminationFix, laminationBoxUps,
     linerPastingWidth, linerPastingHeight, linerPastingSquRate, linerPastingFix,
     blisterWidth, blisterHeight, blisterSquRate, blisterFix, blisterBoxUps,
     profitPercent
   }
   ============================================================ */
function calculateTemplateA(inputs) {
  const sheetCostTotal = calculateSheetCost(
    inputs.paperWidth, inputs.paperHeight, inputs.paperGSM,
    inputs.paperRate, inputs.sheetCostFix, inputs.sheetCostBoxUps
  );

  const linerGSMTotal = calculateGSMTotal(
    inputs.linerGSMLayer1, inputs.linerGSMLayer2, inputs.linerFixLayer
  );
  const linerCostTotal = calculateLinerCost(
    inputs.linerWidth, inputs.linerHeight, linerGSMTotal,
    inputs.linerRate, inputs.linerFix1, inputs.linerFix2, inputs.linerBoxUps
  );

  // Note: boxPinPastingFixUnused (Excel cell J14) is intentionally NOT included
  // anywhere here — the source workbook's own grand-total formula skips it too.
  const printCost = calculatePrintCost(
    inputs.printSmallMech, inputs.printBigMech, inputs.printFix,
    inputs.boxPinPastingVariable, inputs.pAndTFix
  );

  const laminationTotal = calculateProcessCost(
    inputs.laminationWidth, inputs.laminationHeight, inputs.laminationSquRate,
    inputs.laminationFix, inputs.laminationBoxUps
  );

  const linerPastingTotal = calculateProcessCost(
    inputs.linerPastingWidth, inputs.linerPastingHeight,
    inputs.linerPastingSquRate, inputs.linerPastingFix
  );

  const blisterTotal = calculateProcessCost(
    inputs.blisterWidth, inputs.blisterHeight, inputs.blisterSquRate,
    inputs.blisterFix, inputs.blisterBoxUps
  );

  const grandTotal = calculateGrandTotal(
    sheetCostTotal, linerCostTotal, printCost, laminationTotal, linerPastingTotal, blisterTotal
  );

  const profit = calculateProfit(grandTotal, inputs.profitPercent);
  const finalRate = calculateFinalRate(grandTotal, profit);

  return {
    sheetCostTotal, linerGSMTotal, linerCostTotal, printCost,
    laminationTotal, linerPastingTotal, blisterTotal,
    grandTotal, profit, finalRate
  };
}

/* ============================================================
   TEMPLATE B — Sheet2 / Sheet3 logic (identical formulas, the two
   sheets only differ in default input values)

   inputs = {
     paperWidth, paperHeight, paperGSM, paperRate, sheetCostFix,
     linerWidth, linerHeight, linerGSMLayer1, linerGSMLayer2, linerFixLayer,
     linerRate, linerFix1, linerFix2,
     printSmallMech, printBigMech, punchingFix, boxPastingVariable, pAndTFix,
     laminationWidth, laminationHeight, laminationSquRate, laminationFix,
     linerPastingWidth, linerPastingHeight, linerPastingSquRate, linerPastingFix,
     blisterWidth, blisterHeight, blisterSquRate, blisterFix,
     profitPercent
   }
   ============================================================ */
function calculateTemplateB(inputs) {
  const sheetCostTotal = calculateSheetCost(
    inputs.paperWidth, inputs.paperHeight, inputs.paperGSM,
    inputs.paperRate, inputs.sheetCostFix // no boxUps in this template
  );

  const linerGSMTotal = calculateGSMTotal(
    inputs.linerGSMLayer1, inputs.linerGSMLayer2, inputs.linerFixLayer
  );
  const linerCostTotal = calculateLinerCost(
    inputs.linerWidth, inputs.linerHeight, linerGSMTotal,
    inputs.linerRate, inputs.linerFix1, inputs.linerFix2 // no boxUps
  );

  const printCost = calculatePrintCost(
    inputs.printSmallMech, inputs.printBigMech, inputs.punchingFix,
    inputs.boxPastingVariable, inputs.pAndTFix
  );

  const laminationTotal = calculateProcessCost(
    inputs.laminationWidth, inputs.laminationHeight, inputs.laminationSquRate, inputs.laminationFix
  );

  const linerPastingTotal = calculateProcessCost(
    inputs.linerPastingWidth, inputs.linerPastingHeight,
    inputs.linerPastingSquRate, inputs.linerPastingFix
  );

  const blisterTotal = calculateProcessCost(
    inputs.blisterWidth, inputs.blisterHeight, inputs.blisterSquRate, inputs.blisterFix
  );

  const grandTotal = calculateGrandTotal(
    sheetCostTotal, linerCostTotal, printCost, laminationTotal, linerPastingTotal, blisterTotal
  );

  const profit = calculateProfit(grandTotal, inputs.profitPercent);
  const finalRate = calculateFinalRate(grandTotal, profit);

  return {
    sheetCostTotal, linerGSMTotal, linerCostTotal, printCost,
    laminationTotal, linerPastingTotal, blisterTotal,
    grandTotal, profit, finalRate
  };
}