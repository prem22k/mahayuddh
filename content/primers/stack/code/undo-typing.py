def typed_text(keys):
    stack = []
    for key in keys:
        if key != "#":
            stack.append(key)    # put it on top
        elif stack:
            stack.pop()          # take the top off
    return "".join(stack)
# ---- checks ----
assert typed_text("cax#t#r") == "car"
assert typed_text("##a") == "a"
assert typed_text("ab##") == ""
assert typed_text("") == ""
