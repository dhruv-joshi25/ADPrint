/* ============================================================
   app.js
   DOM wiring only. All math lives in formulas.js.
   ============================================================ */

(function () {
  "use strict";

  const numberFormatter = new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 4
  });

  function formatNumber(n) {
    if (!isFinite(n)) return "—";
    return numberFormatter.format(n);
  }

  // Reads every enabled <input> inside #form-<template> whose id starts with
  // "<prefix>-" and returns { fieldName: numericValue }.
  function readFormValues(template) {
    const prefix = template.toLowerCase();
    const form = document.getElementById("form-" + template);
    const inputs = form.querySelectorAll("input[type=number]:not(:disabled)");
    const values = {};
    inputs.forEach((input) => {
      const key = input.id.slice(prefix.length + 1); // strip "a-" or "b-"
      values[key] = parseFloat(input.value);
      if (isNaN(values[key])) values[key] = 0;
    });
    return values;
  }

  function renderResults(result) {
    document.getElementById("out-sheetCostTotal").textContent = formatNumber(result.sheetCostTotal);
    document.getElementById("out-linerGSMTotal").textContent = formatNumber(result.linerGSMTotal);
    document.getElementById("out-linerCostTotal").textContent = formatNumber(result.linerCostTotal);
    document.getElementById("out-printCost").textContent = formatNumber(result.printCost);
    document.getElementById("out-laminationTotal").textContent = formatNumber(result.laminationTotal);
    document.getElementById("out-linerPastingTotal").textContent = formatNumber(result.linerPastingTotal);
    document.getElementById("out-blisterTotal").textContent = formatNumber(result.blisterTotal);
    document.getElementById("out-grandTotal").textContent = formatNumber(result.grandTotal);
    document.getElementById("out-profit").textContent = formatNumber(result.profit);
    document.getElementById("out-finalRate").textContent = formatNumber(result.finalRate);
  }

  function recalculate() {
    const activeTemplate = document.querySelector(".tab.active").dataset.template;
    const values = readFormValues(activeTemplate);
    const result = activeTemplate === "A" ? calculateTemplateA(values) : calculateTemplateB(values);
    renderResults(result);
  }

  /* ---------- Tab switching ---------- */
  function activateTemplate(template) {
    document.querySelectorAll(".tab").forEach((btn) => {
      const isActive = btn.dataset.template === template;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-selected", isActive ? "true" : "false");
    });
    document.querySelectorAll(".calc-form").forEach((form) => {
      form.hidden = form.dataset.template !== template;
    });
    recalculate();
  }

  document.querySelectorAll(".tab").forEach((btn) => {
    btn.addEventListener("click", () => activateTemplate(btn.dataset.template));
  });

/* ---------- Live recalculation on any input change ---------- */
  document.querySelectorAll(".calc-form input[type=number]").forEach((input) => {
    input.addEventListener("input", recalculate);

    // Select the existing value on focus so a typed digit REPLACES it
    // instead of appending after it (clicking into "27" and typing "5"
    // would otherwise produce "275"). Covers mouse click, tab-in, and touch.
    input.addEventListener("focus", function () {
      this.select();
    });
  });

  /* ---------- Template B presets: Sheet2 vs Sheet3 default values ---------- */
  const PRESETS = {
    sheet2: {
      paperWidth: 25, paperHeight: 38, paperGSM: 0.25, sheetCostFix: 1550, paperRate: 68,
      linerWidth: 38, linerHeight: 25, linerGSMLayer1: 120, linerGSMLayer2: 120, linerFixLayer: 100,
      linerRate: 40, linerFix1: 1550, linerFix2: 1000,
      printSmallMech: 0, printBigMech: 1, punchingFix: 0.7, boxPastingVariable: 1, pAndTFix: 0.1,
      laminationWidth: 38, laminationHeight: 25, laminationSquRate: 0.3, laminationFix: 100,
      linerPastingWidth: 38, linerPastingHeight: 25, linerPastingSquRate: 0.2, linerPastingFix: 100,
      blisterWidth: 0, blisterHeight: 25, blisterSquRate: 0.3, blisterFix: 100,
      profitPercent: 10
    },
    sheet3: {
      paperWidth: 25, paperHeight: 38, paperGSM: 0.25, sheetCostFix: 1550, paperRate: 68,
      linerWidth: 38, linerHeight: 25, linerGSMLayer1: 120, linerGSMLayer2: 120, linerFixLayer: 50,
      linerRate: 40, linerFix1: 1550, linerFix2: 1000,
      printSmallMech: 0, printBigMech: 1, punchingFix: 0.7, boxPastingVariable: 1, pAndTFix: 0.1,
      laminationWidth: 38, laminationHeight: 25, laminationSquRate: 0.3, laminationFix: 100,
      linerPastingWidth: 38, linerPastingHeight: 25, linerPastingSquRate: 0.2, linerPastingFix: 100,
      blisterWidth: 0, blisterHeight: 25, blisterSquRate: 0.3, blisterFix: 100,
      profitPercent: 10
    }
  };

  document.querySelectorAll(".preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const preset = PRESETS[btn.dataset.preset];
      Object.keys(preset).forEach((key) => {
        const input = document.getElementById("b-" + key);
        if (input) input.value = preset[key];
      });
      recalculate();
    });
  });

  /* ---------- Initial render ---------- */
  recalculate();
})();