from ..first_follow.service import first_of_sequence


def build_parsing_table(grammar, first_sets, follow_sets):
    non_terminals = set(grammar["non_terminals"])
    table = {nt: {} for nt in grammar["non_terminals"]}
    conflicts = []

    for production in grammar["productions"]:
        lhs = production["lhs"]
        rhs = production["rhs"]
        production_text = f"{lhs} → {' '.join(rhs)}"
        first_alpha = first_of_sequence(rhs, first_sets, non_terminals)

        for terminal in first_alpha:
            if terminal == "ε":
                continue
            if terminal in table[lhs]:
                conflicts.append(f"CONFLICT at M[{lhs},{terminal}]")
            table[lhs][terminal] = production_text

        if "ε" in first_alpha:
            for terminal in follow_sets[lhs]:
                if terminal in table[lhs]:
                    conflicts.append(f"CONFLICT at M[{lhs},{terminal}]")
                table[lhs][terminal] = production_text

    return {"table": table, "conflicts": conflicts}

