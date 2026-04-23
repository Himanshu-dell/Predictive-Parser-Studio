def _first_of_sequence(sequence, first_sets, non_terminals):
    result = set()
    all_epsilon = True

    for symbol in sequence:
        if symbol in non_terminals:
            result.update(token for token in first_sets[symbol] if token != "ε")
            if "ε" not in first_sets[symbol]:
                all_epsilon = False
                break
        elif symbol in {"ε", "#"}:
            continue
        else:
            result.add(symbol)
            all_epsilon = False
            break

    if all_epsilon:
        result.add("ε")
    return result


def compute_first_sets(grammar):
    non_terminals = set(grammar["non_terminals"])
    first = {nt: set() for nt in grammar["non_terminals"]}

    changed = True
    while changed:
        changed = False
        for production in grammar["productions"]:
            lhs = production["lhs"]
            before = len(first[lhs])
            first[lhs].update(_first_of_sequence(production["rhs"], first, non_terminals))
            if len(first[lhs]) != before:
                changed = True

    return {key: sorted(values) for key, values in first.items()}


def compute_follow_sets(grammar, first_sets):
    non_terminals = set(grammar["non_terminals"])
    follow = {nt: set() for nt in grammar["non_terminals"]}
    follow[grammar["start_symbol"]].add("$")

    changed = True
    while changed:
        changed = False
        for production in grammar["productions"]:
            lhs = production["lhs"]
            rhs = production["rhs"]
            for index, symbol in enumerate(rhs):
                if symbol not in non_terminals:
                    continue

                before = len(follow[symbol])
                beta = rhs[index + 1 :]
                first_beta = _first_of_sequence(beta or ["ε"], first_sets, non_terminals)
                follow[symbol].update(token for token in first_beta if token != "ε")

                if not beta or "ε" in first_beta:
                    follow[symbol].update(follow[lhs])

                if len(follow[symbol]) != before:
                    changed = True

    return {key: sorted(values) for key, values in follow.items()}


def first_of_sequence(sequence, first_sets, non_terminals):
    return sorted(_first_of_sequence(sequence, first_sets, non_terminals))

