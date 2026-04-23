import { api } from "../api.js";
import { esc } from "../ui.js";

const SQL_SAMPLES = {
  select: "SELECT name, age FROM students WHERE age > 18 ORDER BY name",
  insert: "INSERT INTO users (id, name) VALUES (1, 'Alice')",
};

function renderTokenStream(tokens) {
  const classMap = {
    KEYWORD: "token-kw",
    IDENTIFIER: "token-id",
    NUMBER: "token-num",
    STRING: "token-num",
    OPERATOR: "token-sym",
    PUNCTUATION: "token-sym",
    EOF: "token-eof",
    UNKNOWN: "token-sym",
  };

  document.getElementById("token-stream").innerHTML = tokens
    .map((token) => `<span class="token ${classMap[token.type] || "token-sym"}">${esc(token.value)}</span>`)
    .join("");
}

function renderTokenTable(tokens) {
  const classMap = {
    KEYWORD: "token-kw",
    IDENTIFIER: "token-id",
    NUMBER: "token-num",
    STRING: "token-num",
    OPERATOR: "token-sym",
    PUNCTUATION: "token-sym",
    EOF: "token-eof",
    UNKNOWN: "token-sym",
  };

  let html = '<div class="tbl-wrap"><table><thead><tr><th>#</th><th>Token</th><th>Type</th><th>Lexeme</th></tr></thead><tbody>';
  tokens.forEach((token, index) => {
    html += `<tr><td style="color:var(--muted)">${index + 1}</td><td><span class="token ${classMap[token.type] || "token-sym"}" style="font-size:0.72rem;padding:2px 8px">${esc(token.value)}</span></td><td style="color:var(--accent2)">${esc(token.type)}</td><td style="color:var(--muted)">${token.value === "$" ? "end-of-input" : esc(token.value)}</td></tr>`;
  });
  html += "</tbody></table></div>";
  document.getElementById("token-table").innerHTML = html;
}

export function bindLexerPhase() {
  document.querySelectorAll("[data-sql-sample]").forEach((button) => {
    button.addEventListener("click", () => {
      document.getElementById("sqlInput").value = SQL_SAMPLES[button.dataset.sqlSample];
    });
  });

  document.getElementById("tokenizeBtn").addEventListener("click", async () => {
    const sql = document.getElementById("sqlInput").value.trim();
    if (!sql) {
      document.getElementById("token-stream").innerHTML = `<span class="empty-inline">Enter a SQL query first...</span>`;
      document.getElementById("token-table").innerHTML = "";
      return;
    }

    const data = await api.tokenize(sql);
    renderTokenStream(data.tokens);
    renderTokenTable(data.tokens);
  });
}
