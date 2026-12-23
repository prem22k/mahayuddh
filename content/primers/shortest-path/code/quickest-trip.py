# ---- code ----
def quickest_trip(roads, start, goal):
    never = 1000000  # stands for "no way found yet"
    best = {place: never for place in roads}
    best[start] = 0
    waiting = list(roads)
    while waiting:
        place = min(waiting, key=best.get)  # smallest time so far
        waiting.remove(place)
        for other, minutes in roads[place].items():
            if best[place] + minutes < best[other]:
                best[other] = best[place] + minutes
    return best[goal] if best[goal] < never else -1
# ---- checks ----
roads = {
    "Home": {"Park": 2, "Shop": 7, "School": 15},
    "Park": {"Home": 2, "Shop": 3, "Lake": 8},
    "Shop": {"Home": 7, "Park": 3, "School": 4},
    "Lake": {"Park": 8, "School": 1},
    "School": {"Home": 15, "Shop": 4, "Lake": 1},
    "Island": {},
}
assert quickest_trip(roads, "Home", "School") == 9
assert quickest_trip(roads, "Home", "Lake") == 10
assert quickest_trip(roads, "Home", "Home") == 0
assert quickest_trip(roads, "Home", "Island") == -1
