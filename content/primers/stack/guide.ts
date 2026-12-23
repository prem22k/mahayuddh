import type { PatternGuide } from "../types.ts";

export const guide: PatternGuide = {
  use: "Handling things where the newest unfinished one must be dealt with first.",
  signs: [
    "Things open and close inside each other, such as brackets.",
    "A new item cancels, merges with or removes the one just before it.",
    "Something has to wait until a later item tells you what to do with it.",
    "You need to go back to where you were just before.",
  ],
  same: [
    "Read the items one at a time, in order.",
    "While the new item finishes off the one on top, pop it and use it.",
    "Push whatever now has to wait.",
    "At the end, read the answer from what you recorded or from what is left.",
  ],
  decide: [
    { name: "Keep", ask: "What has to wait on the stack?" },
    { name: "Pop when", ask: "Which new item takes the top off, and what do you do then?" },
    { name: "Answer", ask: "What do you return when the input runs out?" },
  ],
  questions: {
    "baseball-game": {
      about: "Scores arrive with commands: cancel the last score, record its double, or record the sum of the last two. Give the total at the end.",
      spot: "Every command works on the newest scores only.",
      picks: ["The scores that still count.", "C pops one score. D and + pop nothing: they read the top one or two and push a new score.", "The sum of everything on the stack."],
    },
    "remove-all-adjacent-duplicates-in-string": {
      about: "Keep deleting two equal letters that sit side by side until none are left.",
      spot: "A deletion brings together new neighbours, and only the newest letter can be affected.",
      picks: ["The letters that have survived so far.", "The new letter equals the top: pop it and throw both away.", "The stack read from bottom to top."],
    },
    "backspace-string-compare": {
      about: "In two texts, # deletes the letter before it. Do they end up the same?",
      spot: "# undoes the newest letter.",
      picks: ["One stack of surviving letters for each text.", "A # pops one letter, if there is one.", "Whether the two stacks are equal."],
      extra: "Write the typing once and run it on both texts. A # on an empty stack does nothing and is never pushed.",
    },
    "valid-parentheses": {
      about: "Is every bracket closed by the same kind, in the right order?",
      spot: "Brackets inside brackets: the newest one closes first.",
      picks: ["Opening brackets not yet closed.", "A closing bracket pops the top. If there is no top, or it is a different kind, the answer is no.", "Yes only if the stack is empty."],
    },
    "min-stack": {
      about: "Build a stack that can also tell you its smallest value at once.",
      spot: "It is a stack with one extra question, and popping must bring back the old smallest.",
      picks: ["Each value together with the smallest value from the bottom up to it.", "The pop command removes the top pair.", "Top gives the value in the top pair. The minimum gives the smallest stored in that pair."],
      extra: "When you push, the new smallest is the lower of the value and the smallest in the pair below. One single variable is not enough: after popping the smallest, you would not know the one before.",
    },
    "evaluate-reverse-polish-notation": {
      about: "Work out a sum written with each sign after its two numbers.",
      spot: "Numbers must wait until their sign arrives, and the sign takes the newest two.",
      picks: ["Numbers not yet used.", "A sign pops two numbers and pushes the result. The first popped goes on the right.", "The one number left."],
      extra: "Division drops the fraction toward zero, so −7 divided by 2 is −3. Python's `//` gives −4, so use `int(a / b)`. A token like −11 is a number, so compare the whole token with the four signs.",
    },
    "simplify-path": {
      about: "Tidy a file path: two dots go up one folder, one dot means stay, and extra slashes don't count.",
      spot: "Going up undoes the newest folder.",
      picks: ["Folder names on the way from the top folder to here.", "Two dots pop one name, if there is one.", "A slash followed by the names from bottom to top, joined with slashes."],
      extra: "Split the path at every slash. Skip empty pieces and single dots. Only exactly one or two dots are special: three dots is an ordinary folder name.",
    },
    "asteroid-collision": {
      about: "Positive numbers are asteroids moving right, negative ones left, all at one speed. Size ignores the sign. When two meet, the smaller breaks, and equal sizes both break. Which remain?",
      spot: "A new one can only hit the newest survivor, and may break several in turn.",
      picks: ["Survivors so far.", "A left mover pops each smaller right mover on top. An equal one pops and takes the new one with it. A bigger one stops the new one.", "The stack from bottom to top."],
      extra: "Keep a note of whether the new asteroid is still whole, and push it only then. A collision needs a right mover on top and a left mover arriving. Nothing else meets.",
    },
    "decode-string": {
      about: "Expand a code where a number before brackets says how many times to repeat what is inside, even nested.",
      spot: "Brackets inside brackets, and the inner one must finish first.",
      picks: ["For each open bracket: the text built before it, and its repeat count.", "A closing bracket pops one pair. The text becomes the saved text followed by the inside repeated.", "The text built at the end."],
      extra: "Counts can have several digits, so for each new digit multiply the count so far by 10 and add it. After an opening bracket, start a new empty text and a count of 0.",
    },
    "minimum-remove-to-make-valid-parentheses": {
      about: "Delete as few round brackets as possible so that the rest match. Letters stay.",
      spot: "Matching brackets, and you must know which ones have no partner.",
      picks: ["Positions of opening brackets not yet matched.", "A closing bracket pops one position. If the stack is empty, mark that closing bracket for deletion.", "The text without the marked positions and without the positions still on the stack."],
      extra: "Only brackets with no partner need to go, so this deletes the fewest. Keep the marked positions in a set and build the result once at the end.",
    },
    "basic-calculator": {
      about: "Work out a text with whole numbers, plus, minus, brackets and spaces. A minus may stand in front of a bracket or number.",
      spot: "Brackets pause the outer sum until the inner one is done.",
      picks: ["For each open bracket: the total so far and the sign in front of the bracket.", "A closing bracket pops them. The new total is the old total plus that sign times the inside.", "The total, after adding the last number."],
      extra: "Keep a total, a sign (starting at +1) and the number being read. Each digit makes it number × 10 + digit. At plus, minus or `)`, add sign × number to the total and set number to 0. Plus then sets sign to +1, minus to −1. After `(`, total is 0 and sign +1. Ignore spaces.",
    },
    "longest-valid-parentheses": {
      about: "Find the length of the longest piece of a text of round brackets that matches correctly.",
      spot: "Matching brackets, and a length to measure.",
      picks: ["Positions: the last place that broke a match, with unmatched opening brackets above it.", "Every closing bracket pops once.", "The longest length measured along the way."],
      extra: "Start with −1 on the stack, as a break just before the text. After popping for a closing bracket, if something is left, the matched piece runs from just after it to here: current position minus top. If nothing is left, this bracket is a new break, so push its position.",
    },
  },
};
