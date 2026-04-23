def parse_grammar_text(text, start_symbol):
    lines = [line.strip() for line in text.splitlines() if line.strip()]
    productions = []
    errors = []

    for line in lines:
        separator = "→" if "→" in line else "->" if "->" in line else None
        if separator is None:
            errors.append(f'Invalid line: "{line}"')
            continue

        lhs, rhs_text = line.split(separator, 1)
        lhs = lhs.strip()
        if not lhs:
            errors.append(f'Empty LHS in: "{line}"')
            continue

        for alternative in rhs_text.split("|"):
            symbols = [symbol for symbol in alternative.strip().split() if symbol]
            productions.append({"lhs": lhs, "rhs": symbols or ["ε"]})

    if errors:
        raise ValueError("\n".join(errors))
    if not productions:
        raise ValueError("No productions found.")

    non_terminals = list(dict.fromkeys(prod["lhs"] for prod in productions))
    non_terminal_set = set(non_terminals)

    terminals = []
    seen_terminals = set()
    for production in productions:
        for symbol in production["rhs"]:
            if symbol in {"ε", "#"} or symbol in non_terminal_set or symbol in seen_terminals:
                continue
            seen_terminals.add(symbol)
            terminals.append(symbol)

    terminals.append("$")

    resolved_start = start_symbol or productions[0]["lhs"]
    if resolved_start not in non_terminal_set:
        raise ValueError(f"Start symbol '{resolved_start}' is not defined in the grammar.")

    return {
        "productions": productions,
        "non_terminals": non_terminals,
        "terminals": terminals,
        "start_symbol": resolved_start,
    }

