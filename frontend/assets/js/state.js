export const state = {
  grammarData: null,
  grammarSource: "",
  startSymbol: "",
  lastTrace: [],
  lastTree: null,
};

export const SAMPLES = {
  expr: `E → T E'
E' → + T E' | ε
T → F T'
T' → * F T' | ε
F → ( E ) | id`,
  sql: `Q → SELECT CL FROM id WC
CL → * | id CL'
CL' → , id CL' | ε
WC → WHERE COND | ε
COND → id OP id
OP → = | > | <`,
  simple: `S → A B
A → a A | ε
B → b B | b`,
};
