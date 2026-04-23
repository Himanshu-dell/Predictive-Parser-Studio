from flask import Blueprint, jsonify, request

from .phases.first_follow.service import compute_first_sets, compute_follow_sets
from .phases.grammar.service import parse_grammar_text
from .phases.lexer.service import lex_sql
from .phases.operator_precedence.service import run_operator_precedence
from .phases.parse_tree.service import build_parse_tree_from_trace
from .phases.parsing_table.service import build_parsing_table
from .phases.predictive_parser.service import simulate_predictive_parser

api_bp = Blueprint("api", __name__)


def _grammar_payload(grammar_text, start_symbol):
    grammar = parse_grammar_text(grammar_text, start_symbol)
    first = compute_first_sets(grammar)
    follow = compute_follow_sets(grammar, first)
    table_data = build_parsing_table(grammar, first, follow)
    return {
        **grammar,
        "first": first,
        "follow": follow,
        "table": table_data["table"],
        "conflicts": table_data["conflicts"],
        "summary": {
            "production_count": len(grammar["productions"]),
            "non_terminal_count": len(grammar["non_terminals"]),
            "terminal_count": len([t for t in grammar["terminals"] if t != "$"]),
        },
    }


@api_bp.post("/grammar/process")
def process_grammar():
    try:
        data = request.get_json(force=True)
        payload = _grammar_payload(data.get("grammar", ""), data.get("startSymbol", "").strip())
        return jsonify(payload)
    except ValueError as error:
        return jsonify({"error": str(error)}), 400


@api_bp.post("/lexer/tokenize")
def tokenize_sql():
    try:
        data = request.get_json(force=True)
        sql = data.get("sql", "")
        return jsonify({"tokens": lex_sql(sql)})
    except ValueError as error:
        return jsonify({"error": str(error)}), 400


@api_bp.post("/parser/simulate")
def simulate_parser():
    try:
        data = request.get_json(force=True)
        payload = _grammar_payload(data.get("grammar", ""), data.get("startSymbol", "").strip())
        result = simulate_predictive_parser(payload, data.get("input", ""))
        tree = None
        if result["success"]:
            tree = build_parse_tree_from_trace(
                payload["start_symbol"],
                result["trace"],
                set(payload["non_terminals"]),
            )

        return jsonify({
            "trace": result["trace"],
            "success": result["success"],
            "tree": tree,
        })
    except ValueError as error:
        return jsonify({"error": str(error)}), 400



@api_bp.post("/operator-precedence/run")
def operator_precedence():
    try:
        data = request.get_json(force=True)
        result = run_operator_precedence(
            data.get("operators", ""),
            data.get("input", ""),
            data.get("associativity", "left"),
        )
        return jsonify(result)
    except ValueError as error:
        return jsonify({"error": str(error)}), 400
