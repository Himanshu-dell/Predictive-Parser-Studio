def build_precedence_table(operators, associativity):
    rank = {operator: index for index, operator in enumerate(operators)}
    all_symbols = ["$"] + operators
    table = {left: {} for left in all_symbols}

    for left in all_symbols:
        for right in all_symbols:
            left_rank = -1 if left == "$" else rank[left]
            right_rank = -1 if right == "$" else rank[right]

            if left == "$" and right == "$":
                table[left][right] = "≐"
            elif left == "$":
                table[left][right] = "⋖"
            elif right == "$":
                table[left][right] = "⋗"
            elif left_rank < right_rank:
                table[left][right] = "⋖"
            elif left_rank > right_rank:
                table[left][right] = "⋗"
            else:
                table[left][right] = "⋗" if associativity == "left" else "⋖"

    return table


def run_operator_precedence(operators_text, input_string, associativity):
    operators = [operator.strip() for operator in operators_text.split(",") if operator.strip()]
    if not operators:
        raise ValueError("Enter at least one operator.")
    if not input_string.strip():
        raise ValueError("Enter an input expression.")

    operator_set = set(operators)
    table = build_precedence_table(operators, associativity)
    tokens = [token for token in input_string.split() if token] + ["$"]
    warnings = []
    for token in tokens[:-1]:
        if token not in operator_set and token not in {"id", "(", ")"} and not _is_number(token):
            warnings.append(f"Token '{token}' is not an operator or 'id'. Treating as 'id'.")

    stack = ["$"]
    position = 0
    trace = []
    success = False
    max_steps = 200

    def top_terminal(values):
        for value in reversed(values):
            if value in operator_set or value == "$":
                return value
        return "$"

    step = 0
    while step < max_steps:
        step += 1
        lookahead = tokens[position]
        stack_view = " ".join(stack)
        input_view = " ".join(tokens[position:])
        top_term = top_terminal(stack)
        lookahead_is_operator = lookahead in operator_set or lookahead == "$"

        if top_term == "$" and lookahead == "$" and len(stack) >= 2:
            trace.append({"step": len(trace) + 1, "stack": stack_view, "input": input_view, "action": "ACCEPT ✓", "rel": ""})
            success = True
            break

        if not lookahead_is_operator:
            trace.append({"step": len(trace) + 1, "stack": stack_view, "input": input_view, "action": f"SHIFT '{lookahead}'", "rel": "—"})
            stack.append(lookahead)
            position += 1
            continue

        relation = table.get(top_term, {}).get(lookahead)
        if relation is None:
            trace.append({
                "step": len(trace) + 1,
                "stack": stack_view,
                "input": input_view,
                "action": f"ERROR: No relation for ({top_term}, {lookahead})",
                "rel": "✕",
            })
            break

        if relation in {"⋖", "≐"}:
            trace.append({"step": len(trace) + 1, "stack": stack_view, "input": input_view, "action": f"SHIFT '{lookahead}'", "rel": relation})
            stack.append(lookahead)
            position += 1
            continue

        handle = []
        working = stack[:]
        while len(working) > 1:
            symbol = working.pop()
            handle.insert(0, symbol)
            below = top_terminal(working)
            lead = handle[0] if handle[0] in operator_set else top_terminal(handle)
            if table.get(below, {}).get(lead) == "⋖":
                break

        if not handle:
            trace.append({"step": len(trace) + 1, "stack": stack_view, "input": input_view, "action": "ERROR: Cannot reduce", "rel": relation})
            break

        stack = working + ["E"]
        trace.append({
            "step": len(trace) + 1,
            "stack": stack_view,
            "input": input_view,
            "action": f"REDUCE [{' '.join(handle)}] → E",
            "rel": relation,
        })

    if step >= max_steps:
        trace.append({
            "step": len(trace) + 1,
            "stack": " ".join(stack),
            "input": " ".join(tokens[position:]),
            "action": "ERROR: Max steps reached",
            "rel": "",
        })

    return {
        "table": table,
        "operators": operators,
        "trace": trace,
        "success": success,
        "warnings": warnings,
    }


def _is_number(value):
    try:
        float(value)
        return True
    except ValueError:
        return False

