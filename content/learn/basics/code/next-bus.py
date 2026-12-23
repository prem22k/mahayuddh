import bisect

buses = sorted([930, 815, 1045, 700])

i = bisect.bisect_left(buses, 900)
print(buses[i])
j = bisect.bisect_right(buses, 900) - 1
print(buses[j])
if bisect.bisect_left(buses, 1100) == len(buses):
    print("no bus")
