import { api } from "../api.js";
import { SAMPLES, state } from "../state.js";
import { esc, resetParseTree, setStatus } from "../ui.js";

function renderGrammarAnalysis(data) {
  const terminals = data.terminals.filter((terminal) => terminal !== "$");
  let html = `
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px">
      <div class="badge badge-blue">Start: ${esc(data.start_symbol)}</div>
      <div class="badge badge-purple">${data.non_terminals.length} Non-Terminals</div>
      <div class="badge badge-green">${terminals.length} Terminals</div>
      <div class="badge badge-blue">${data.productions.length} Productions</div>
    </div>
    <div style="font-family:var(--mono);font-size:0.78rem">
      <div style="color:var(--muted);margin-bottom:4px">NON-TERMINALS:</div>
      <div style="margin-bottom:10px">${data.non_terminals.map((value) => `<span style="color:var(--accent3);margin-right:8px">${esc(value)}</span>`).join("")}</div>
      <div style="color:var(--muted);margin-bottom:4px">TERMINALS:</div>
      <div style="margin-bottom:10px">${terminals.map((value) => `<span style="color:var(--green);margin-right:8px">${esc(value)}</span>`).join("")}</div>
      <div style="color:var(--muted);margin-bottom:4px">PRODUCTIONS:</div>
  `;

  data.productions.forEach((production) => {
    html += `<div style="margin:3px 0"><span style="color:var(--accent3)">${esc(production.lhs)}</span> <span style="color:var(--muted)">→</span> <span style="color:var(--text)">${esc(production.rhs.join(" "))}</span></div>`;
  });

  html += "</div>";
  document.getElementById("grammar-analysis").innerHTML = html;
}

function renderFirstFollow(data) {
  const firstHtml = data.non_terminals.map((nt) => {
    const values = data.first[nt]?.join(", ") || "∅";
    return `<div class="set-item"><span class="nt">${esc(nt)}</span> <span style="color:var(--muted)">:</span> <span class="vals">{ ${esc(values)} }</span></div>`;
  }).join("");

  const followHtml = data.non_terminals.map((nt) => {
    const values = data.follow[nt]?.join(", ") || "∅";
    return `<div class="set-item"><span class="nt">${esc(nt)}</span> <span style="color:var(--muted)">:</span> <span class="vals">{ ${esc(values)} }</span></div>`;
  }).join("");

  document.getElementById("first-sets").innerHTML = firstHtml || `<div class="empty-inline">None</div>`;
  document.getElementById("follow-sets").innerHTML = followHtml || `<div class="empty-inline">None</div>`;

  document.getElementById("ll1-check").innerHTML = data.conflicts.length === 0
    ? `<div class="alert alert-success">✓ Grammar is LL(1) — No conflicts detected in the parsing table.</div>`
    : `<div class="alert alert-error">✗ Grammar is NOT LL(1) — ${data.conflicts.length} conflict(s) detected:<br>${data.conflicts.map((conflict) => `• ${esc(conflict)}`).join("<br>")}</div>`;
}

function renderParsingTable(data) {
  let html = '<div class="tbl-wrap"><table><thead><tr><th>NT \\ Terminal</th>';
  data.terminals.forEach((terminal) => {
    html += `<th>${esc(terminal)}</th>`;
  });
  html += "</tr></thead><tbody>";

  data.non_terminals.forEach((nt) => {
    html += `<tr><td class="nt">${esc(nt)}</td>`;
    data.terminals.forEach((terminal) => {
      const value = data.table[nt]?.[terminal];
      if (!value) {
        html += `<td class="empty">—</td>`;
        return;
      }
      const isConflict = data.conflicts.some((conflict) => conflict.includes(`M[${nt},${terminal}]`));
      html += `<td class="${isConflict ? "conflict" : "production"}">${esc(value)}</td>`;
    });
    html += "</tr>";
  });
  html += "</tbody></table></div>";

  html += data.conflicts.length
    ? `<div class="alert alert-warn">⚠ ${data.conflicts.length} conflict(s) found — grammar may not be LL(1).</div>`
    : `<div class="alert alert-success">✓ Clean table — grammar is LL(1)</div>`;

  document.getElementById("parsing-table").innerHTML = html;
}

function clearGrammarOutputs() {
  state.grammarData = null;
  state.grammarSource = "";
  state.startSymbol = "";
  state.lastTrace = [];
  state.lastTree = null;
  document.getElementById("grammar-analysis").innerHTML = `<div class="empty-state">Process a grammar to see analysis</div>`;
  document.getElementById("first-sets").innerHTML = `<div class="empty-state">Process grammar first (Step 1)</div>`;
  document.getElementById("follow-sets").innerHTML = `<div class="empty-state">Process grammar first (Step 1)</div>`;
  document.getElementById("ll1-check").innerHTML = `<div class="empty-inline">Process grammar first</div>`;
  document.getElementById("parsing-table").innerHTML = `<div class="empty-state">Process grammar first (Step 1)</div>`;
  document.getElementById("sim-output").innerHTML = "";
  setStatus("grammar-status", "", "");
  setStatus("parse-result", "", "");
  resetParseTree();
}

export function bindGrammarPhase() {
  document.querySelectorAll("[data-sample]").forEach((button) => {
    button.addEventListener("click", () => {
      const key = button.dataset.sample;
      document.getElementById("grammarInput").value = SAMPLES[key];
      document.getElementById("startSymbol").value = key === "sql" ? "Q" : key === "simple" ? "S" : "E";
    });
  });

  document.getElementById("processGrammarBtn").addEventListener("click", async () => {
    const grammar = document.getElementById("grammarInput").value.trim();
    const startSymbol = document.getElementById("startSymbol").value.trim();

    if (!grammar) {
      setStatus("grammar-status", "error", "Please enter a grammar.");
      return;
    }

    try {
      const data = await api.processGrammar(grammar, startSymbol);
      state.grammarData = data;
      state.grammarSource = grammar;
      state.startSymbol = data.start_symbol;
      renderGrammarAnalysis(data);
      renderFirstFollow(data);
      renderParsingTable(data);
      setStatus(
        "grammar-status",
        "success",
        `✓ Grammar processed: ${data.summary.production_count} productions, ${data.summary.non_terminal_count} non-terminals, ${data.summary.terminal_count} terminals.`,
      );
    } catch (error) {
      setStatus("grammar-status", "error", esc(error.message).replace(/\n/g, "<br>"));
    }
  });

  document.getElementById("clearGrammarBtn").addEventListener("click", () => {
    document.getElementById("grammarInput").value = "";
    document.getElementById("startSymbol").value = "E";
    clearGrammarOutputs();
  });
}
