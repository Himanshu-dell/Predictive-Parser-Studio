SQL_KEYWORDS = {
    "SELECT", "FROM", "WHERE", "INSERT", "INTO", "VALUES", "UPDATE", "SET", "DELETE",
    "CREATE", "TABLE", "DROP", "ORDER", "BY", "GROUP", "HAVING", "JOIN", "INNER",
    "LEFT", "RIGHT", "ON", "AS", "AND", "OR", "NOT", "NULL", "IS", "LIKE", "IN",
    "BETWEEN", "DISTINCT", "ALL", "LIMIT", "OFFSET", "INDEX", "PRIMARY", "KEY",
    "FOREIGN", "REFERENCES", "ASC", "DESC",
}


def lex_sql(sql):
    tokens = []
    index = 0

    while index < len(sql):
        if sql[index].isspace():
            index += 1
            continue

        if sql[index] == "'":
            end = index + 1
            while end < len(sql) and sql[end] != "'":
                end += 1
            tokens.append({"type": "STRING", "value": sql[index:end + 1], "pos": index})
            index = end + 1
            continue

        if sql[index].isdigit():
            end = index
            while end < len(sql) and (sql[end].isdigit() or sql[end] == "."):
                end += 1
            tokens.append({"type": "NUMBER", "value": sql[index:end], "pos": index})
            index = end
            continue

        if sql[index].isalpha() or sql[index] == "_":
            end = index
            while end < len(sql) and (sql[end].isalnum() or sql[end] == "_"):
                end += 1
            word = sql[index:end]
            token_type = "KEYWORD" if word.upper() in SQL_KEYWORDS else "IDENTIFIER"
            tokens.append({"type": token_type, "value": word, "pos": index})
            index = end
            continue

        if sql[index:index + 2] in {">=", "<=", "!=", "<>"}:
            tokens.append({"type": "OPERATOR", "value": sql[index:index + 2], "pos": index})
            index += 2
            continue

        if sql[index] in ">=<!=":
            tokens.append({"type": "OPERATOR", "value": sql[index], "pos": index})
            index += 1
            continue

        if sql[index] in "(),;.*":
            tokens.append({"type": "PUNCTUATION", "value": sql[index], "pos": index})
            index += 1
            continue

        tokens.append({"type": "UNKNOWN", "value": sql[index], "pos": index})
        index += 1

    tokens.append({"type": "EOF", "value": "$", "pos": len(sql)})
    return tokens

