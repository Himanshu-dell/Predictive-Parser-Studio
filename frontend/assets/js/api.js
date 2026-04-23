async function postJson(url, payload) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || "Request failed.");
  }
  return data;
}

export const api = {
  processGrammar: (grammar, startSymbol) => postJson("/api/grammar/process", { grammar, startSymbol }),
  tokenize: (sql) => postJson("/api/lexer/tokenize", { sql }),
  simulate: (grammar, startSymbol, input) => postJson("/api/parser/simulate", { grammar, startSymbol, input }),
  runOperatorPrecedence: (operators, input, associativity) => postJson("/api/operator-precedence/run", { operators, input, associativity }),
};

