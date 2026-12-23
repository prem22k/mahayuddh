# ---- code ----
def most_films(films):
    films.sort(key=lambda film: film[1])
    seen = 0
    free_at = 0
    for start, end in films:
        if start >= free_at:
            seen = seen + 1
            free_at = end
    return seen
# ---- checks ----
assert most_films([[1, 8], [2, 4], [5, 7], [7, 8], [4, 6]]) == 3
assert most_films([[1, 2], [2, 3]]) == 2
assert most_films([]) == 0
