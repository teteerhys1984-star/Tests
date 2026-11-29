import { describe, expect, it } from "vitest";
import { ALL_PARTS } from "./bank";
import {
  canSubmit,
  formatCorrect,
  formatSubmitted,
  gradeExam,
  gradePart,
  isAnswered,
  normalize,
  remainingCount,
  scoreMessage,
} from "./grading";
import { allCorrectAnswers, correctAnswer, getPart, orderAnswer } from "./testUtils";
import type { Answer } from "./types";

const earned = (id: string, a: Answer | undefined) => gradePart(getPart(id), a).earned;
const ok = (id: string, a: Answer) => expect(earned(id, a), `${id} should be correct for ${JSON.stringify(a)}`).toBe(getPart(id).marks);
const bad = (id: string, a: Answer) => expect(earned(id, a), `${id} should be wrong for ${JSON.stringify(a)}`).toBe(0);

describe("normalize", () => {
  it("ignores case, spaces and punctuation", () => {
    expect(normalize("  Are   THEY friends? ")).toBe("are they friends");
    expect(normalize("She isn’t happy.")).toBe("she isn't happy");
  });
});

describe("Question 1 – Subject / Verb / Object identification", () => {
  it("accepts the correct Subject, Verb and Object", () => {
    ok("q1a", "Khalil"); // Subject
    ok("q1b", "reads"); // Verb
    ok("q1c", "water"); // Object
    ok("q1d", "The boy"); // two-word Subject
    ok("q1e", "study");
    ok("q1f", "milk");
  });
  it("rejects the wrong part of the sentence", () => {
    bad("q1a", "plays");
    bad("q1a", "football");
    bad("q1b", "Sara");
    bad("q1c", "They");
    bad("q1c", "drink");
    bad("q1d", "The");
  });
  it("tells sentences with and without an Object apart", () => {
    ok("q1g", "No, there is no Object"); // I sleep.
    ok("q1h", "Yes, there is an Object"); // She opens the door.
    ok("q1i", "No, there is no Object"); // They swim.
    ok("q1j", "Yes, there is an Object"); // Mia eats an apple.
    bad("q1g", "Yes, there is an Object");
    bad("q1h", "No, there is no Object");
  });
});

describe("Question 2 – word ordering (Subject + Verb + Object)", () => {
  it("accepts the correct order", () => {
    ok("q2a", orderAnswer("q2a", ["They", "play", "football"]));
    ok("q2b", orderAnswer("q2b", ["Sara", "reads", "books"]));
    ok("q2c", orderAnswer("q2c", ["Khalil", "watches", "TV"]));
    ok("q2d", orderAnswer("q2d", ["The", "boy", "runs"])); // no Object
  });
  it("rejects wrong Subject–Verb–Object order", () => {
    bad("q2a", orderAnswer("q2a", ["play", "They", "football"])); // verb first
    bad("q2a", orderAnswer("q2a", ["football", "play", "They"])); // object first
    bad("q2b", orderAnswer("q2b", ["Sara", "books", "reads"])); // object before verb
    bad("q2c", orderAnswer("q2c", ["TV", "watches", "Khalil"]));
    bad("q2d", orderAnswer("q2d", ["runs", "The", "boy"]));
  });
  it("gives 2 marks for a correct sentence", () => {
    expect(getPart("q2a").marks).toBe(2);
  });
  it("is not complete until every word is placed", () => {
    expect(isAnswered(getPart("q2a"), [0, 1])).toBe(false);
    expect(isAnswered(getPart("q2a"), [0, 1, 1])).toBe(false); // duplicate tile
    expect(isAnswered(getPart("q2a"), [0, 1, 2])).toBe(true);
    expect(isAnswered(getPart("q2a"), [0, 1, 7])).toBe(false); // invalid index
    expect(earned("q2a", [0, 1])).toBe(0);
    expect(gradePart(getPart("q2a"), [0, 1]).status).toBe("unanswered");
  });
});

describe("Question 3 – pronoun selection", () => {
  it("accepts the right pronoun for people, animals, groups and things", () => {
    ok("q3a", "He");
    ok("q3b", "She");
    ok("q3c", "It"); // animal
    ok("q3d", "They"); // group of people
    ok("q3e", "We");
    ok("q3f", "I");
    ok("q3g", "You");
    ok("q3h", "They"); // things
  });
  it("tests all seven basic pronouns", () => {
    const set = new Set(
      ALL_PARTS.filter((p) => p.id.startsWith("q3") && p.kind === "choice").map((p) => (p.kind === "choice" ? p.correct : "")),
    );
    expect([...set].sort()).toEqual(["He", "I", "It", "She", "They", "We", "You"]);
  });
  it("rejects wrong pronouns", () => {
    bad("q3a", "She");
    bad("q3c", "He");
    bad("q3d", "We");
    bad("q3e", "They");
    bad("q3h", "It");
  });
});

describe("Question 4 – am / is / are agreement", () => {
  it("accepts correct agreement", () => {
    ok("q4a", "am");
    ok("q4b", "are");
    ok("q4c", "is");
    ok("q4d", "is");
    ok("q4e", "is");
    ok("q4f", "are");
    ok("q4g", "are");
    ok("q4h", "is");
    ok("q4i", "are");
    ok("q4j", "ARE ");
  });
  it("rejects Is with plural subjects", () => {
    bad("q4f", "is"); // We is
    bad("q4g", "is"); // They is
    bad("q4i", "is"); // The dogs is
    bad("q4j", "is"); // Sara and Mia is
    bad("q11e", "is"); // The men is
  });
  it("rejects Are with singular subjects", () => {
    bad("q4c", "are"); // He are
    bad("q4d", "are");
    bad("q4e", "are");
    bad("q4h", "are"); // The car are
    bad("q11f", "are"); // The woman are
  });
  it("rejects wrong forms for I and You", () => {
    bad("q4a", "is");
    bad("q4a", "are");
    bad("q4b", "am");
    bad("q4b", "is");
  });
});

describe("Question 5 – affirmative, negative and questions", () => {
  it("accepts correct negatives (full and short forms)", () => {
    ok("q5a", "She is not happy.");
    ok("q5a", "she isn't happy");
    ok("q5a", "She's not happy.");
    ok("q5b", "We are not late");
    ok("q5b", "We aren't late.");
    ok("q5b", "We're not late!");
    ok("q5c", "I am not ready.");
    ok("q5c", "I'm not ready");
  });
  it("rejects incorrect negatives", () => {
    bad("q5a", "She not is happy.");
    bad("q5a", "She does not happy.");
    bad("q5a", "She don't be happy.");
    bad("q5b", "We is not late.");
    bad("q5c", "I are not ready.");
    bad("q5c", "I is not ready.");
  });
  it("accepts correct questions and rejects wrong word order", () => {
    ok("q5d", "Are they friends?");
    ok("q5d", "are they friends");
    bad("q5d", "They are friends?");
    bad("q5d", "Do they friends?");
    bad("q5d", "Is they friends?");
    ok("q5e", orderAnswer("q5e", ["Is", "she", "tired"]));
    bad("q5e", orderAnswer("q5e", ["she", "Is", "tired"]));
    bad("q5e", orderAnswer("q5e", ["Is", "tired", "she"]));
  });
  it("grades short answers including all valid contractions", () => {
    ok("q5f", "Are");
    bad("q5f", "Is");
    bad("q5f", "Am");
    ok("q5g", "is");
    bad("q5g", "are");
    ok("q5h", "No, they are not.");
    ok("q5h", "no they aren't");
    ok("q5h", "No, they're not.");
    bad("q5h", "No, they is not.");
    bad("q5h", "Yes, they are.");
    ok("q5i", "Yes, I am.");
    bad("q5i", "Yes, you are.");
    bad("q5i", "Yes, I are.");
    bad("q5i", "Yes, I is.");
  });
  it("corrects a faulty question", () => {
    ok("q5j", "Is he ready?");
    bad("q5j", "Are he ready?");
    bad("q5j", "Does he ready?");
  });
});

describe("Questions 6 and 8 – noun and adjective classification", () => {
  it("gives full marks for exactly the right nouns", () => {
    expect(earned("q6a", ["teacher", "school", "dog"])).toBe(2);
    expect(earned("q6a", ["dog", "teacher", "school"])).toBe(2);
  });
  it("gives partial credit: lose 1 mark per missing or extra word", () => {
    expect(earned("q6a", ["teacher", "school"])).toBe(1); // missed dog
    expect(earned("q6a", ["teacher", "school", "dog", "happy"])).toBe(1); // extra adjective
    expect(earned("q6a", ["teacher", "happy"])).toBe(0);
    expect(earned("q6a", ["happy", "run", "tall"])).toBe(0);
    expect(gradePart(getPart("q6a"), ["teacher", "school"]).status).toBe("partial");
    expect(gradePart(getPart("q6a"), ["happy", "run", "tall"]).status).toBe("incorrect");
  });
  it("classifies people, places, animals and things", () => {
    ok("q6b", "Person");
    ok("q6c", "Place");
    ok("q6d", "Animal");
    ok("q6e", "Thing");
    bad("q6b", "Thing");
    bad("q6c", "Person");
    bad("q6d", "Thing");
    bad("q6e", "Animal");
  });
  it("tells nouns from verbs and adjectives", () => {
    ok("q6f", "book");
    bad("q6f", "tall");
    bad("q6f", "run");
    ok("q6g", "eat");
    bad("q6g", "cat");
    bad("q6g", "tall");
  });
  it("identifies adjectives and opposites", () => {
    expect(earned("q8a", ["tall", "happy", "strong"])).toBe(2);
    expect(earned("q8a", ["tall", "happy", "strong", "book"])).toBe(1);
    expect(earned("q8a", ["tall", "book"])).toBe(0);
    ok("q8b", "fast");
    bad("q8b", "car");
    ok("q8c", "girl");
    bad("q8c", "kind");
    ok("q8d", "small");
    ok("q8e", "cold");
    ok("q8f", "difficult");
    ok("q8g", "strong");
    ok("q8g", "Strong ");
    bad("q8g", "weak");
    bad("q8g", "stronger");
  });
});

describe("Question 7 – a / an / the", () => {
  it("uses the sound rule for a / an", () => {
    ok("q7a", "an"); // egg
    ok("q7b", "a"); // house
    ok("q7c", "an"); // engineer
    ok("q7d", "a"); // teacher
    ok("q7i", "a car");
    ok("q7j", "an");
    ok("q7j", "AN");
  });
  it("rejects incorrect a / an", () => {
    bad("q7a", "a"); // a egg
    bad("q7b", "an"); // an house
    bad("q7c", "a"); // a engineer
    bad("q7d", "an"); // an teacher
    bad("q7i", "an car");
    bad("q7j", "a"); // a old friend
    bad("q7g", "He is an teacher.");
    bad("q7g", "He is teacher.");
    ok("q7g", "He is a teacher.");
  });
  it("knows when to use the", () => {
    ok("q7e", "the");
    ok("q7f", "the");
    bad("q7e", "a");
    bad("q7f", "a");
  });
  it("does not allow a / an before plural nouns", () => {
    ok("q7h", "No article");
    bad("q7h", "a");
    bad("q7h", "an");
  });
});

describe("Question 9 – descriptive sentences and adjective placement", () => {
  it("completes descriptive sentences", () => {
    ok("q9a", "fast");
    bad("q9a", "a fast");
    bad("q9a", "fasts");
    ok("q9b", "are");
    bad("q9b", "is");
  });
  it("orders descriptive sentences", () => {
    ok("q9c", orderAnswer("q9c", ["She", "is", "happy"]));
    bad("q9c", orderAnswer("q9c", ["She", "happy", "is"]));
    ok("q9d", orderAnswer("q9d", ["He", "is", "a", "tall", "boy"]));
    bad("q9d", orderAnswer("q9d", ["He", "is", "a", "boy", "tall"])); // adjective after noun
    bad("q9d", orderAnswer("q9d", ["He", "is", "tall", "a", "boy"]));
  });
  it("chooses the correct adjective position and question order", () => {
    ok("q9e", "a big house");
    bad("q9e", "a house big");
    bad("q9e", "big a house");
    ok("q9f", "Is she happy?");
    bad("q9f", "Is happy she?");
    bad("q9f", "She is happy?");
  });
});

describe("Question 10 – regular plural transformations", () => {
  it("accepts correct S, ES, Y and F/FE plurals", () => {
    ok("q10a", "books");
    ok("q10b", "watches");
    ok("q10c", "tomatoes");
    ok("q10d", "cities");
    ok("q10e", "toys");
    ok("q10f", "knives");
    ok("q10g", "leaves");
    ok("q10h", "roofs"); // exception
    ok("q10a", " Books ");
  });
  it("rejects incorrect S / ES endings", () => {
    bad("q10a", "bookes");
    bad("q10a", "bookss");
    bad("q10b", "watchs"); // needs es
    bad("q10c", "tomatos");
    bad("q12e", "boxs");
    ok("q12e", "boxes");
  });
  it("rejects incorrect Y plurals", () => {
    bad("q10d", "citys");
    bad("q10d", "cityes");
    bad("q10e", "toies");
    bad("q10e", "toyes");
  });
  it("rejects incorrect F / FE plurals and the roof exception mistake", () => {
    bad("q10f", "knifes");
    bad("q10f", "knifves");
    bad("q10g", "leafs");
    bad("q10h", "rooves");
    bad("q10h", "roofes");
  });
  it("rejects blank answers and marks them unanswered", () => {
    expect(isAnswered(getPart("q10a"), "   ")).toBe(false);
    bad("q10a", "");
    expect(gradePart(getPart("q10a"), "   ")).toEqual({ earned: 0, status: "unanswered" });
  });
});

describe("Question 11 – irregular plurals and agreement", () => {
  it("identifies irregular plurals", () => {
    ok("q11a", "children");
    bad("q11a", "childs");
    bad("q11a", "childes");
    bad("q11a", "childrens");
    ok("q11c", "teeth");
    bad("q11c", "tooths");
    bad("q11c", "teeths");
  });
  it("tells regular from irregular", () => {
    ok("q11b", "cars");
    bad("q11b", "teeth");
    bad("q11b", "women");
    bad("q11b", "people");
  });
  it("handles same-form nouns", () => {
    ok("q11d", "sheep");
    bad("q11d", "sheeps");
    bad("q11d", "sheepes");
  });
  it("checks incorrect irregular forms in Q12-style and general input", () => {
    bad("q11a", "childs");
    bad("q11c", "tooth");
    bad("q11d", "sheeps");
  });
  it("uses is / are with singular and plural subjects", () => {
    ok("q11e", "are");
    ok("q11f", "is");
  });
});

describe("Question 12 – mixed challenge", () => {
  it("grades each integrated branch independently", () => {
    ok("q12a", "She");
    ok("q12b", "are");
    ok("q12c", "an");
    ok("q12d", "short");
    ok("q12e", "boxes");
    ok("q12f", "Sara reads a book.");
    bad("q12f", "Sara a book reads.");
    bad("q12f", "Reads Sara a book.");
    bad("q12c", "a");
    bad("q12d", "tall");
  });
});

describe("Answer validation, lesson distribution, and scoring", () => {
  it("scores 100 / 100 when every answer is correct and distributes marks across lessons", () => {
    const r = gradeExam(allCorrectAnswers());
    expect(r.total).toBe(100);
    expect(r.max).toBe(100);
    expect(r.percent).toBe(100);
    expect(r.counts).toEqual({
      correct: 92,
      partial: 0,
      incorrect: 0,
      unanswered: 0,
      parts: 92,
    });
    expect(r.questionCounts).toEqual({ full: 12, partial: 0, wrong: 0 });
    expect(r.byLesson.map((l) => [l.lesson, l.earned, l.max])).toEqual([
      [1, 19, 19],
      [2, 20, 20],
      [3, 10, 10],
      [4, 19, 19],
      [5, 17, 17],
      [18, 15, 15],
    ]);
    expect(r.byLesson.reduce((t, l) => t + l.max, 0)).toBe(100);
  });

  it("scores 0 for an empty exam and classifies all 92 parts as unanswered", () => {
    const r = gradeExam({});
    expect(r.total).toBe(0);
    expect(r.max).toBe(100);
    expect(r.counts).toEqual({
      correct: 0,
      partial: 0,
      incorrect: 0,
      unanswered: 92,
      parts: 92,
    });
    expect(r.questionCounts).toEqual({ full: 0, partial: 0, wrong: 12 });
    expect(r.parts[0].submitted).toBe("(no answer)");
  });

  it("computes mixed results (correct, partial, incorrect, unanswered), per-question and per-lesson marks", () => {
    const answers = allCorrectAnswers();
    answers.q1a = "plays"; // -1 incorrect (Lesson 1)
    answers.q2a = orderAnswer("q2a", ["play", "They", "football"]); // -2 incorrect (Lesson 1)
    answers.q6a = ["teacher", "school"]; // -1 partial (Lesson 4)
    delete answers.q10a; // -1 unanswered (Lesson 18)
    for (const p of ALL_PARTS.filter((x) => x.id.startsWith("q11"))) {
      delete answers[p.id]; // all 6 parts of Q11 unanswered (-6 Lesson 18)
    }

    const r = gradeExam(answers);
    expect(r.total).toBe(89);
    expect(r.counts.partial).toBe(1);
    expect(r.counts.incorrect).toBe(2);
    expect(r.counts.unanswered).toBe(7);
    expect(r.counts.correct).toBe(92 - 10);
    expect(r.questionCounts).toEqual({ full: 7, partial: 4, wrong: 1 });
    expect(r.byQuestion[0].earned).toBe(9);
    expect(r.byQuestion[1].earned).toBe(6);
    expect(r.byQuestion[5].earned).toBe(7);
    expect(r.byQuestion[10].earned).toBe(0);
    expect(r.byQuestion.reduce((t, q) => t + q.earned, 0)).toBe(r.total);
    expect(r.byLesson.reduce((t, l) => t + l.earned, 0)).toBe(r.total);
    expect(r.percent).toBe(89);
  });

  it("every correct answer key grades as fully correct on its own", () => {
    for (const p of ALL_PARTS) {
      expect(gradePart(p, correctAnswer(p)), p.id).toEqual({ earned: p.marks, status: "correct" });
    }
  });

  it("every wrong choice option scores zero with status incorrect", () => {
    for (const p of ALL_PARTS) {
      if (p.kind !== "choice") continue;
      for (const o of p.options.filter((x) => x !== p.correct)) {
        expect(gradePart(p, o), `${p.id}:${o}`).toEqual({ earned: 0, status: "incorrect" });
      }
    }
  });

  it("only one option is correct in each choice branch", () => {
    for (const p of ALL_PARTS) {
      if (p.kind === "choice") {
        expect(p.options.filter((o) => o === p.correct), p.id).toHaveLength(1);
        expect(new Set(p.options).size, p.id).toBe(p.options.length);
      }
    }
  });

  it("formats submitted and correct answers", () => {
    expect(formatSubmitted(getPart("q2a"), orderAnswer("q2a", ["They", "play", "football"]))).toBe("They play football.");
    expect(formatCorrect(getPart("q5e"))).toBe("Is she tired?");
    expect(formatSubmitted(getPart("q6a"), ["dog", "school"])).toBe("dog, school");
    expect(formatSubmitted(getPart("q1a"), undefined)).toBe("(no answer)");
  });

  it("gives friendly English messages", () => {
    expect(scoreMessage(95)).toMatch(/Excellent/);
    expect(scoreMessage(10)).toMatch(/effort/);
  });
});

describe("Completion tracking", () => {
  it("tracks remaining branches accurately", () => {
    expect(canSubmit({})).toBe(false);
    const answers = allCorrectAnswers();
    expect(canSubmit(answers)).toBe(true);
    expect(remainingCount(answers)).toBe(0);
    const { q12f: _removed, ...missingOne } = answers;
    void _removed;
    expect(canSubmit(missingOne)).toBe(false);
    expect(remainingCount(missingOne)).toBe(1);
  });
  it("treats blank text, empty selections and unfinished ordering as incomplete", () => {
    const answers = allCorrectAnswers();
    expect(canSubmit({ ...answers, q10a: "   " })).toBe(false);
    expect(canSubmit({ ...answers, q6a: [] })).toBe(false);
    expect(canSubmit({ ...answers, q2a: [0] })).toBe(false);
    expect(canSubmit({ ...answers, q1a: "not an option" })).toBe(false);
  });
  it("marks wrong filled-in answers as complete", () => {
    const answers = allCorrectAnswers();
    answers.q1a = "plays";
    expect(canSubmit(answers)).toBe(true);
  });
});
