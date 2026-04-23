def build_parse_tree_from_trace(start_symbol, trace, non_terminals):
    if not trace:
        return None

    next_id = 0

    def make_node(label):
        nonlocal next_id
        node = {"id": next_id, "label": label, "children": []}
        next_id += 1
        return node

    root = make_node(start_symbol)
    expansion_stack = [root]

    for step in trace:
        action = step["action"]
        if not action.startswith("Apply: "):
            continue

        production = action.replace("Apply: ", "", 1)
        lhs, rhs_text = production.split("→", 1)
        lhs = lhs.strip()
        rhs = rhs_text.strip().split()

        parent = next((node for node in expansion_stack if node["label"] == lhs), None)
        if parent is None:
            continue

        parent["children"] = []
        inserted = []
        for symbol in rhs:
            child = make_node("ε" if symbol == "#" else symbol)
            parent["children"].append(child)
            if symbol in non_terminals:
                inserted.append(child)

        index = expansion_stack.index(parent)
        expansion_stack[index:index + 1] = list(reversed(inserted))

    return root

