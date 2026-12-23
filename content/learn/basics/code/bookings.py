import bisect

booked = {}
booked[1400] = "Ravi"
booked[900] = "Asha"
booked[1130] = "Meena"

times = sorted(booked)
for time in times:
    print(time, booked[time])
i = bisect.bisect_left(times, 1000)
print("next:", booked[times[i]])
