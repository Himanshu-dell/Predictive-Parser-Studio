def simulate_predictive_parser(grammar_payload, input_string):
    if not input_string.strip():
        raise ValueError("Enter an input string.")

    tokens = [token for token in input_string.split() if token] + ["$"]
    non_terminals = set(grammar_payload["non_terminals"])
    stack = ["$", grammar_payload["start_symbol"]]
    trace = []
    position = 0
    success = False
    max_steps = 100

    while stack and max_steps > 0:
        max_steps -= 1
        top = stack[-1]
        lookahead = tokens[position]
        stack_view = " ".join(reversed(stack))
        input_view = " ".join(tokens[position:])

        if top == "$" and lookahead == "$":
            trace.append({
                "step": len(trace) + 1,
                "stack": stack_view,
                "input": input_view,
                "action": "ACCEPT ✓",
            })
            success = True
            break

        if top == lookahead:
            trace.append({
                "step": len(trace) + 1,
                "stack": stack_view,
                "input": input_view,
                "action": f"Match: pop '{top}'",
            })
            stack.pop()
            position += 1
            continue

        if top in non_terminals:
            production = grammar_payload["table"].get(top, {}).get(lookahead)
            if not production:
                trace.append({
                    "step": len(trace) + 1,
                    "stack": stack_view,
                    "input": input_view,
                    "action": f"ERROR: No rule for M[{top},{lookahead}]",
                })
                break

            rhs = production.split("→", 1)[1].strip().split()
            trace.append({
                "step": len(trace) + 1,
                "stack": stack_view,
                "input": input_view,
                "action": f"Apply: {production}",
            })
            stack.pop()
            if not (len(rhs) == 1 and rhs[0] in {"ε", "#"}):
                for symbol in reversed(rhs):
                    stack.append(symbol)
            continue

        trace.append({
            "step": len(trace) + 1,
            "stack": stack_view,
            "input": input_view,
            "action": f"ERROR: Expected '{top}', got '{lookahead}'",
        })
        break

    return {"trace": trace, "success": success}

