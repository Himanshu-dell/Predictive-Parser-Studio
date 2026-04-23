import { bindGrammarPhase } from "./phases/grammar.js";
import { bindLexerPhase } from "./phases/lexer.js";
import { bindOperatorPrecedencePhase } from "./phases/operatorPrecedence.js";
import { bindPredictiveParserPhase } from "./phases/predictiveParser.js";
import { SAMPLES } from "./state.js";
import { showTab } from "./ui.js";

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => showTab(tab.dataset.tab));
  });

  bindGrammarPhase();
  bindLexerPhase();
  bindPredictiveParserPhase();
  bindOperatorPrecedencePhase();

  document.getElementById("grammarInput").value = SAMPLES.expr;
  document.getElementById("startSymbol").value = "E";
});
