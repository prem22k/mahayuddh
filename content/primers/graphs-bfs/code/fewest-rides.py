# ---- code ----
def fewest_rides(roads, start, goal):
    rides = {start: 0}
    waiting = [start]
    for stop in waiting:  # the line grows while we walk it
        for other in roads[stop]:
            if other not in rides:
                rides[other] = rides[stop] + 1
                waiting.append(other)
    return rides.get(goal, -1)
# ---- checks ----
roads = {
    "Home": ["Park", "Mall"], "Park": ["Home", "School"],
    "Mall": ["Home", "School", "Bank"], "School": ["Park", "Mall", "Zoo"],
    "Bank": ["Mall", "Lake"], "Lake": ["Bank", "Zoo"],
    "Zoo": ["School", "Lake"], "Island": [],
}
assert fewest_rides(roads, "Home", "Zoo") == 3
assert fewest_rides(roads, "Home", "Home") == 0
assert fewest_rides(roads, "Home", "Lake") == 3
assert fewest_rides(roads, "Home", "Island") == -1
