import { api } from "../api.js";
import { state } from "../state.js";
import { download, esc, resetParseTree, setStatus } from "../ui.js";

function renderTrace(trace) {
  let html = "";
  trace.forEach((step) => {
    const isAccept = step.action.startsWith("ACCEPT");
    const isError = step.action.startsWith("ERROR");
    html += `<div class="step-row">
      <div class="step-cell step-num">${step.step}</div>
      <div class="step-cell" style="font-size:0.72rem">${esc(step.stack)}</div>
      <div class="step-cell" style="font-size:0.72rem">${esc(step.input)}</div>
      <div class="step-cell ${isAccept ? "accept" : isError ? "reject" : ""}">${esc(step.action)}</div>
    </div>`;
  });
  document.getElementById("sim-output").innerHTML = html;
}

function drawTree(root) {
  const svg = document.getElementById("parse-tree-svg");
  if (!root) {
    resetParseTree();
    return;
  }

  const positions = {};
  const levels = {};

  function collect(node, depth) {
    if (!levels[depth]) {
      levels[depth] = [];
    }
    levels[depth].push(node);
    node.children.forEach((child) => collect(child, depth + 1));
  }

  function layout(node, depth, left, right) {
    if (node.children.length === 0) {
      positions[node.id] = { x: (left + right) / 2, y: 40 + depth * verticalGap };
      return;
    }

    const width = (right - left) / node.children.length;
    node.children.forEach((child, index) => {
      layout(child, depth + 1, left + index * width, left + (index + 1) * width);
    });

    const childXs = node.children.map((child) => positions[child.id].x);
    positions[node.id] = {
      x: (Math.min(...childXs) + Math.max(...childXs)) / 2,
      y: 40 + depth * verticalGap,
    };
  }

  collect(root, 0);
  const maxDepth = Object.keys(levels).length || 1;
  const width = 800;
  const height = 400;
  const verticalGap = Math.min(80, (height - 60) / maxDepth);
  layout(root, 0, 20, width - 20);

  let markup = `<rect width="${width}" height="${height}" fill="#0a0e1a" rx="8"/>`;

  function renderEdges(node) {
    node.children.forEach((child) => {
      const start = positions[node.id];
      const end = positions[child.id];
      markup += `<line x1="${start.x}" y1="${start.y}" x2="${end.x}" y2="${end.y}" stroke="#1e2d50" stroke-width="1.5"/>`;
      renderEdges(child);
    });
  }

  function renderNodes(node) {
    const { x, y } = positions[node.id];
    const isNonTerminal = state.grammarData?.non_terminals?.includes(node.label);
    markup += `<circle cx="${x}" cy="${y}" r="22" fill="${isNonTerminal ? "#1e3a8a" : "#065f46"}" stroke="${isNonTerminal ? "#3b82f6" : "#10b981"}" stroke-width="1.5"/>`;
    markup += `<text x="${x}" y="${y + 4}" text-anchor="middle" fill="${isNonTerminal ? "#93c5fd" : "#6ee7b7"}" font-family="JetBrains Mono" font-size="11" font-weight="600">${esc(node.label)}</text>`;
    node.children.forEach((child) => renderNodes(child));
  }

  renderEdges(root);
  renderNodes(root);

  markup += `<circle cx="30" cy="380" r="6" fill="#1e3a8a" stroke="#3b82f6" stroke-width="1"/>`;
  markup += `<text x="42" y="385" fill="#64748b" font-family="JetBrains Mono" font-size="10">Non-Terminal</text>`;
  markup += `<circle cx="130" cy="380" r="6" fill="#065f46" stroke="#10b981" stroke-width="1"/>`;
  markup += `<text x="142" y="385" fill="#64748b" font-family="JetBrains Mono" font-size="10">Terminal</text>`;

  svg.innerHTML = markup;
}

export function bindPredictiveParserPhase() {
  document.getElementById("simulateBtn").addEventListener("click", async () => {
    const grammar = document.getElementById("grammarInput").value.trim();
    const startSymbol = document.getElementById("startSymbol").value.trim();
    const input = document.getElementById("parseInput").value.trim();

    if (!grammar) {
      setStatus("parse-result", "error", "Process grammar first.");
      return;
    }
    if (!input) {
      setStatus("parse-result", "error", "Enter an input string.");
      return;
    }

    try {
      if (!state.grammarData || state.grammarSource !== grammar || state.startSymbol !== (startSymbol || state.grammarData.start_symbol)) {
        state.grammarData = await api.processGrammar(grammar, startSymbol);
        state.grammarSource = grammar;
        state.startSymbol = state.grammarData.start_symbol;
      }
      const data = await api.simulate(grammar, startSymbol, input);
      state.lastTrace = data.trace;
      state.lastTree = data.tree;
      renderTrace(data.trace);
      drawTree(data.tree);
      setStatus("parse-result", data.success ? "success" : "error", data.success ? "✓ String ACCEPTED by the grammar!" : "✗ String REJECTED — syntax error.");
    } catch (error) {
      setStatus("parse-result", "error", esc(error.message).replace(/\n/g, "<br>"));
    }
  });

  document.getElementById("clearSimulationBtn").addEventListener("click", () => {
    document.getElementById("sim-output").innerHTML = "";
    setStatus("parse-result", "", "");
    state.lastTrace = [];
    state.lastTree = null;
    resetParseTree();
  });

  document.getElementById("exportTableBtn").addEventListener("click", () => {
    if (!state.grammarData) {
      window.alert("Process grammar first.");
      return;
    }

    const { grammarData } = state;
    let csv = `NT,${grammarData.terminals.join(",")}\n`;
    grammarData.non_terminals.forEach((nt) => {
      csv += `${nt},${grammarData.terminals.map((terminal) => grammarData.table[nt]?.[terminal] ? `"${grammarData.table[nt][terminal]}"` : "").join(",")}\n`;
    });
    download("parsing_table.csv", csv, "text/csv");
  });

  document.getElementById("exportTraceBtn").addEventListener("click", () => {
    if (!state.lastTrace.length) {
      window.alert("Run a simulation first.");
      return;
    }

    let text = "PREDICTIVE PARSER TRACE\n============================================================\n\n";
    text += "STEP\tSTACK\tINPUT\tACTION\n";
    state.lastTrace.forEach((step) => {
      text += `${step.step}\t${step.stack}\t${step.input}\t${step.action}\n`;
    });
    download("parse_trace.txt", text, "text/plain");
  });

  document.getElementById("exportSvgBtn").addEventListener("click", () => {
    download("parse_tree.svg", document.getElementById("parse-tree-svg").outerHTML, "image/svg+xml");
  });
}
