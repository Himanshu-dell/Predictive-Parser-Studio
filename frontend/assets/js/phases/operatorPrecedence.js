import { api } from "../api.js";
import { esc, setStatus } from "../ui.js";

function renderPrecedenceTable(operators, table) {
  const columns = ["$", ...operators];
  let html = '<div class="tbl-wrap"><table><thead><tr><th>Stack \\ Input</th>';
  columns.forEach((column) => {
    html += `<th>${esc(column)}</th>`;
  });
  html += "</tr></thead><tbody>";

  columns.forEach((row) => {
    html += `<tr><td class="nt">${esc(row)}</td>`;
    columns.forEach((column) => {
      const relation = table[row]?.[column];
      const color = relation === "⋖" ? "var(--accent3)" : relation === "≐" ? "var(--accent2)" : relation === "⋗" ? "var(--green)" : "var(--red)";
      html += `<td style="color:${color};font-size:1.1rem;text-align:center">${relation || "✕"}</td>`;
    });
    html += "</tr>";
  });

  html += "</tbody></table></div>";
  document.getElementById("op-prec-table").innerHTML = html;
}

export function bindOperatorPrecedencePhase() {
  document.getElementById("runOpPrecBtn").addEventListener("click", async () => {
    const operators = document.getElementById("op-operators").value;
    const input = document.getElementById("op-input").value.trim();
    const associativity = document.getElementById("op-assoc").value;

    try {
      const data = await api.runOperatorPrecedence(operators, input, associativity);
      renderPrecedenceTable(data.operators, data.table);

      let html = "";
      data.trace.forEach((step) => {
        const isAccept = step.action.startsWith("ACCEPT");
        const isError = step.action.startsWith("ERROR");
        const isReduce = step.action.startsWith("REDUCE");
        const isShift = step.action.startsWith("SHIFT");
        const actionColor = isAccept ? "var(--green)" : isError ? "var(--red)" : isReduce ? "var(--green)" : isShift ? "var(--yellow)" : "var(--text)";
        const relationColor = step.rel === "⋖" ? "var(--accent3)" : step.rel === "≐" ? "var(--accent2)" : step.rel === "⋗" ? "var(--green)" : step.rel === "✕" ? "var(--red)" : "var(--muted)";
        html += `<div class="op-grid" style="margin-bottom:6px">
          <div class="step-cell step-num">${step.step}</div>
          <div class="step-cell" style="font-size:0.72rem">${esc(step.stack)}</div>
          <div class="step-cell" style="font-size:0.72rem">${esc(step.input)}</div>
          <div class="step-cell ${isAccept ? "accept" : isError ? "reject" : ""}" style="color:${actionColor};font-size:0.75rem">${esc(step.action)}</div>
          <div class="step-cell" style="color:${relationColor};text-align:center;font-size:1rem">${esc(step.rel || "")}</div>
        </div>`;
      });
      document.getElementById("op-trace").innerHTML = html;

      const outcome = data.success ? "✓ Expression ACCEPTED — parse successful!" : "✗ Expression REJECTED — see trace for details.";
      const warningText = data.warnings.length ? `<br><br>${data.warnings.map((warning) => esc(warning)).join("<br>")}` : "";
      setStatus("op-result", data.success ? "success" : "error", `${outcome}${warningText}`);
    } catch (error) {
      setStatus("op-result", "error", esc(error.message).replace(/\n/g, "<br>"));
    }
  });

  document.getElementById("clearOpPrecBtn").addEventListener("click", () => {
    document.getElementById("op-trace").innerHTML = "";
    document.getElementById("op-prec-table").innerHTML = `<div class="empty-state">Run the parser to see the precedence table</div>`;
    setStatus("op-result", "", "");
  });
}
