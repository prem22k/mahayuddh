word = "stack"
letters = []
for letter in word:
    letters.append(letter)

out = ""
while len(letters) > 0:
    out = out + letters.pop()
print(out)
