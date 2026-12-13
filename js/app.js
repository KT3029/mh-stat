import { loadCurriculum } from "./curriculum.js";
import { createStudyNotebook } from "./notebook.js";

console.log("M.H. STAT: App.js loaded successfully");

const STORAGE_KEY = "mh-stat-progress-v1";

const $ = id => document.getElementById(id);

let curriculum = [];
let progress = {};

let studyNotebook = null;
let examWorkspace = null;

let activeChapter = null;
let activeTopic = null;
let currentQuestion = 0;

let wrongAnswers = new Set();
let selectedAnswer = null;
let questionComplete = false;

const canvas = $("learning-canvas");
const navigation = $("chapter-navigation");
const dialog = $("lesson-dialog");
const quiz = $("quiz-container");

/* -----------------------------
   Helper functions
----------------------------- */

function element(tag, className, text) {
    const node = document.createElement(tag);

    if (className) {
        node.className = className;
    }

    if (text !== undefined) {
        node.textContent = text;
    }

    return node;
}

function button(text, className, action) {
    const node = element("button", className, text);
    node.type = "button";
    node.addEventListener("click", action);
    return node;
}

/* -----------------------------
   Progress storage
----------------------------- */

function loadProgress() {
    try {
        progress = JSON.parse(
            localStorage.getItem(STORAGE_KEY)
        ) || {};
    } catch {
        progress = {};
    }
}

function saveProgress() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(progress)
        );
    } catch {
        console.warn("Unable to save progress.");
    }
}

function isMastered(topic) {
    return progress[topic.id] === "mastered";
}

function chapterMastered(chapter) {
    return chapter.topics.length > 0 &&
        chapter.topics.every(isMastered);
}

function updateProgress() {
    const topics = curriculum.flatMap(
        chapter => chapter.topics
    );

    const completed = topics.filter(isMastered).length;

    const percentage = topics.length
        ? Math.round(completed / topics.length * 100)
        : 0;

    $("overall-progress").style.width =
        `${percentage}%`;

    $("overall-progress-text").textContent =
        `${percentage}% mastered`;

    $("mastered-count").textContent =
        `${completed}/${topics.length}`;
}

/* -----------------------------
   Navigation
----------------------------- */

function renderNavigation() {

    navigation.replaceChildren();

    curriculum.forEach(chapter => {

        const navButton = button(
            `${chapter.number} — ${chapter.title}`,
            "nav-item",
            () => showChapter(chapter.id)
        );

        navButton.classList.toggle(
            "active",
            activeChapter === chapter.id
        );

        navButton.classList.toggle(
            "mastered",
            chapterMastered(chapter)
        );

        navigation.append(navButton);
    });

    $("dashboard-button").classList.toggle(
        "active",
        activeChapter === null
    );

    $("exam-button").disabled = false;
    $("exam-button").textContent = "Exam Preparation";
}

function showChapter(id = null) {

    closeExamWorkspace();

    $("notebook-button").classList.remove("active");

    activeChapter = id;

    const chapter = curriculum.find(
        unit => unit.id === id
    );

    $("page-title").textContent = chapter
        ? chapter.title
        : "Learning Journey";

    renderNavigation();
    renderCanvas();
}



function showStudyNotebook() {

    if (!studyNotebook) return;

    // Stop the exam workspace if it has been installed.
    if (typeof closeExamWorkspace === "function") {
        closeExamWorkspace();
    }

    activeChapter = null;

    $("page-title").textContent = "Study Notebook";

    $("dashboard-button").classList.remove("active");

    $("exam-button").classList.remove("active");

    navigation.querySelectorAll(".active")
        .forEach(node => {
            node.classList.remove("active");
        });

    $("notebook-button").classList.add("active");

    studyNotebook.render();
}


function closeExamWorkspace() {

    if (examWorkspace) {

        examWorkspace.destroy();

        examWorkspace = null;
    }

    $("exam-button").classList.remove("active");
}


async function showExamPreparation() {

    closeExamWorkspace();

    activeChapter = null;

    $("page-title").textContent = "Exam Preparation";

    $("dashboard-button").classList.remove("active");
    $("notebook-button").classList.remove("active");

    navigation.querySelectorAll(".active")
        .forEach(node => {
            node.classList.remove("active");
        });

    $("exam-button").classList.add("active");

    canvas.replaceChildren(
        element("p", "", "Loading Exam Preparation...")
    );

    try {

        const { createExamWorkspace } =
            await import("./exam.js");

        examWorkspace = createExamWorkspace({

            container: canvas,

            curriculum,

            onOpenTopic(unit, topic) {

                closeExamWorkspace();

                showChapter(unit.id);

                if (topic) {
                    openLesson(topic);
                }
            }
        });

    } catch (error) {

        console.error("Exam Preparation error:", error);

        canvas.replaceChildren(
            element("h2", "", "Unable to load Exam Preparation"),
            element("p", "", error.message)
        );
    }
}



/* -----------------------------
   NotebookLM video introduction
----------------------------- */

function renderUnitVideo(unit) {

    if (!unit.video?.url) {
        return null;
    }

    const card = element("div", "unit-video");

    const icon = element(
        "div",
        "unit-video-icon",
        "▶"
    );

    const content = element(
        "div",
        "unit-video-content"
    );

    content.append(
        element("h3", "", "Before you begin"),

        element(
            "p",
            "",
            `Watch the Unit ${Number(unit.number) || unit.number} NotebookLM video before starting these lessons.`
        ),

        element(
            "span",
            "unit-video-meta",
            `${unit.video.duration || ""} · NotebookLM`
        )
    );

    const link = element(
        "a",
        "unit-video-button",
        "▶ Watch Unit Video ↗"
    );

    link.href = unit.video.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";

    card.append(icon, content, link);

    return card;
}


/* -----------------------------
   Progressive cheat sheets
----------------------------- */

function renderCheatSheetCard(unit) {

    const completed = unit.topics
        .filter(isMastered).length;

    const total = unit.topics.length;

    const percentage = total
        ? Math.round(completed / total * 100)
        : 0;

    const card = element(
        "div",
        "cheat-sheet-card"
    );

    const content = element(
        "div",
        "cheat-sheet-card-content"
    );

    content.append(
        element(
            "h3",
            "",
            "Your Unit Cheat Sheet"
        ),

        element(
            "p",
            "",
            "Complete lessons to unlock study notes, formulas, and worked examples."
        ),

        element(
            "span",
            "cheat-sheet-meta",
            `${completed}/${total} sections unlocked`
        )
    );

    const track = element(
        "div",
        "cheat-sheet-track"
    );

    const fill = element(
        "div",
        "cheat-sheet-fill"
    );

    fill.style.width = `${percentage}%`;

    track.append(fill);
    content.append(track);

    const openButton = button(
        "View Cheat Sheet ↗",
        "cheat-sheet-button",
        () => openCheatSheet(unit)
    );

    card.append(
        element("div", "cheat-sheet-icon", "▤"),
        content,
        openButton
    );

    if (completed === total && total > 0) {
        card.classList.add("complete");
    }

    return card;
}


/* -----------------------------
   Formula reference renderer
----------------------------- */

function renderFormulaReference(formula) {

    const card = element(
        "div",
        "formula-reference"
    );

    card.append(
        element(
            "h4",
            "",
            formula.name
        ),

        element(
            "div",
            "formula",
            formula.equation
        )
    );

    if (formula.when) {

        card.append(
            element(
                "p",
                "",
                `When to use: ${formula.when}`
            )
        );
    }

    if (formula.variables?.length) {

        const table = element(
            "table",
            "formula-table"
        );

        const head = element("thead");
        const header = element("tr");

        header.append(
            element("th", "", "Symbol"),
            element("th", "", "Meaning")
        );

        head.append(header);
        table.append(head);

        const body = element("tbody");

        formula.variables.forEach(variable => {

            const row = element("tr");

            row.append(
                element(
                    "td",
                    "formula-symbol",
                    variable.symbol
                ),

                element(
                    "td",
                    "",
                    variable.meaning
                )
            );

            body.append(row);
        });

        table.append(body);
        card.append(table);
    }

    if (formula.example) {

        const example = element(
            "div",
            "formula-worked-example"
        );

        example.append(
            element(
                "h4",
                "",
                "Worked Example"
            ),

            element(
                "p",
                "",
                formula.example.scenario
            )
        );

        if (formula.example.steps?.length) {

            formula.example.steps.forEach(
                (step, index) => {

                    const stepCard = element(
                        "div",
                        "formula-step"
                    );

                    stepCard.append(
                        element(
                            "span",
                            "formula-step-label",
                            `STEP ${index + 1}`
                        ),

                        element(
                            "p",
                            "",
                            step
                        )
                    );

                    example.append(stepCard);
                }
            );
        }

        if (formula.example.interpretation) {

            example.append(
                element(
                    "p",
                    "formula-interpretation",
                    `Interpretation: ${formula.example.interpretation}`
                )
            );
        }

        card.append(example);
    }

    return card;
}


/* -----------------------------
   Open a unit cheat sheet
----------------------------- */

function openCheatSheet(unit) {

    const completed = unit.topics
        .filter(isMastered).length;

    $("cheat-sheet-title").textContent =
        `Unit ${unit.number} — ${unit.title}`;

    $("cheat-sheet-summary").textContent =
        `${completed} of ${unit.topics.length} topics unlocked.`;

    const content = $("cheat-sheet-content");

    content.replaceChildren();

    unit.topics.forEach(topic => {

        const mastered = isMastered(topic);

        const section = element(
            "section",
            mastered
                ? "cheat-sheet-section unlocked"
                : "cheat-sheet-section locked"
        );

        section.append(
            element(
                "h3",
                "",
                `${mastered ? "✓" : "○"} ${topic.number} — ${topic.title}`
            )
        );

        if (!mastered) {

            section.append(
                element(
                    "p",
                    "locked-description",
                    "Complete all three mastery questions to unlock this section."
                )
            );

            content.append(section);

            return;
        }

        const notes = topic.cheatSheet;

        if (notes?.summary) {

            section.append(
                element(
                    "p",
                    "",
                    notes.summary
                )
            );

        } else {

            section.append(
                element(
                    "p",
                    "",
                    topic.explanation
                )
            );
        }

        if (notes?.keyPoints?.length) {

            const list = element(
                "ul",
                "cheat-sheet-points"
            );

            notes.keyPoints.forEach(point => {

                list.append(
                    element("li", "", point)
                );
            });

            section.append(list);
        }

        if (notes?.formulas?.length) {

            notes.formulas.forEach(formula => {

                section.append(
                    renderFormulaReference(formula)
                );
            });

        } else if (topic.formula) {

            section.append(
                element(
                    "div",
                    "formula",
                    topic.formula
                )
            );
        }

        if (notes?.example) {

            const example = element(
                "div",
                "example-box"
            );

            example.append(
                element("h4", "", "Example"),
                element("p", "", notes.example)
            );

            section.append(example);
        }

        const warning =
            notes?.commonMistake || topic.remember;

        if (warning) {

            section.append(
                element(
                    "div",
                    "remember-box",
                    `Remember: ${warning}`
                )
            );
        }

        content.append(section);
    });

    $("cheat-sheet-dialog").showModal();
}


/* -----------------------------
   Horizontal learning canvas
----------------------------- */

function renderCanvas() {

    canvas.replaceChildren();

    const visible = activeChapter
        ? curriculum.filter(
            unit => unit.id === activeChapter
        )
        : curriculum;

    visible.forEach(chapter => {

        const section = element(
            "section",
            "chapter"
        );

        section.classList.toggle(
            "mastered",
            chapterMastered(chapter)
        );

        const header = element(
            "div",
            "chapter-header"
        );

        const heading = element("div");

        heading.append(
            element(
                "p",
                "chapter-number",
                `UNIT ${chapter.number}`
            ),
            element(
                "h2",
                "chapter-title",
                chapter.title
            )
        );

        const mastered = chapter.topics
            .filter(isMastered).length;

        header.append(
            heading,
            element(
                "span",
                "chapter-progress",
                `${mastered}/${chapter.topics.length} mastered`
            )
        );

        section.append(header);

        // NotebookLM introductory video
        const videoCard = renderUnitVideo(chapter);

        if (videoCard) {
            section.append(videoCard);
        }

        // Automatically generated cheat sheet
        section.append(renderCheatSheetCard(chapter));

    

        const journey = element("div", "journey");

        chapter.topics.forEach((topic, index) => {

            if (index > 0) {
                journey.append(
                    element("div", "connector")
                );
            }

            const status =
                progress[topic.id] || "not-started";

            const node = button(
                "",
                `topic-node ${status}`,
                () => openLesson(topic)
            );

            const label = {
                "not-started": "Not started",
                "in-progress": "In progress",
                "mastered": "Mastered"
            }[status] || "Not started";

            node.append(
                element(
                    "span",
                    "node-number",
                    topic.number
                ),
                element(
                    "span",
                    "node-icon",
                    isMastered(topic) ? "✓" : topic.icon
                ),
                element(
                    "span",
                    "node-title",
                    topic.title
                ),
                element(
                    "span",
                    "node-status",
                    label
                )
            );

            node.dataset.topicId = topic.id;
            node.classList.toggle(
                "nb-bookmarked",
                studyNotebook?.isBookmarked(topic.id) || false
            );

            journey.append(node);
        });

        section.append(journey);
        canvas.append(section);
    });

    updateProgress();
}

/* -----------------------------
   Lesson content
----------------------------- */

function openLesson(topic) {

    activeTopic = topic;
    currentQuestion = 0;

    if (!isMastered(topic)) {
        progress[topic.id] = "in-progress";
        saveProgress();
    }

    $("lesson-number").textContent =
        `LESSON ${topic.number}`;

    const content = $("lesson-content");
    content.replaceChildren();

    const title = element("h2", "", topic.title);
    title.id = "lesson-title";

    content.append(title);

    if (topic.theme) {
        content.append(
            element("span", "lesson-tag", topic.theme)
        );
    }

    content.append(
        element("p", "", topic.explanation)
    );

    if (topic.cheatSheet?.formulas?.length) {

     topic.cheatSheet.formulas.forEach(formula => {
        content.append(
            renderFormulaReference(formula)
        );
     });

    } else if (topic.formula) {
        content.append(
            element("div", "formula", topic.formula)
        );
    }

    const example = element("div", "example-box");

    example.append(
        element("h3", "", "Worked Example"),
        element("p", "", topic.example)
    );

    content.append(example);

    if (topic.remember) {
        content.append(
            element(
                "div",
                "remember-box",
                `Remember: ${topic.remember}`
            )
        );
    }

    /*
        Individual units can supply their own
        interactive activities as functions.

        The shared engine does not need to know
        how every activity works.
    */

    if (typeof topic.activity === "function") {

        const activity = element("section", "activity");

        topic.activity(activity);

        content.append(activity);
    }

    renderQuestion();
    renderCanvas();
    dialog.showModal();

    studyNotebook?.attachLesson(
        topic,
        content
    );
}

/* -----------------------------
   Quiz configuration
----------------------------- */

function maximumWrongAttempts(question) {

    if (question.type === "number") {
        return 3;
    }

    return Math.max(
        1,
        question.options.length - 1
    );
}

/* -----------------------------
   Quiz interface
----------------------------- */

function renderQuestion() {

    wrongAnswers = new Set();
    selectedAnswer = null;
    questionComplete = false;

    const question =
        activeTopic.questions[currentQuestion];

    quiz.replaceChildren();

    const progressBar =
        element("div", "quiz-progress");

    activeTopic.questions.forEach((_, index) => {

        let status = "";

        if (index < currentQuestion) {
            status = "complete";
        } else if (index === currentQuestion) {
            status = "current";
        }

        progressBar.append(
            element(
                "div",
                `quiz-progress-step ${status}`
            )
        );
    });

    quiz.append(
        progressBar,
        element(
            "p",
            "quiz-counter",
            `QUESTION ${currentQuestion + 1} OF 3`
        ),
        element(
            "h3",
            "quiz-question",
            question.question
        )
    );

    const choices = element("div", "quiz-choices");

    const feedback = element("div");

    feedback.setAttribute("aria-live", "polite");

    const check = button(
        "Check Answer",
        "primary-button",
        () => checkAnswer(question, choices, feedback, check)
    );

    check.disabled = true;

    if (question.type === "number") {

        const input = element("input", "quiz-input");

        input.type = "number";
        input.step = "any";
        input.placeholder = "Enter your answer";
        input.setAttribute(
            "aria-label",
            "Numerical answer"
        );

        input.addEventListener("input", () => {

            selectedAnswer = input.value.trim() === ""
                ? null
                : Number(input.value);

            check.disabled =
                selectedAnswer === null ||
                !Number.isFinite(selectedAnswer);
        });

        choices.append(input);

    } else {

        question.options.forEach((option, index) => {

            const optionButton = button(
                option,
                "quiz-option",
                () => {

                    if (questionComplete) return;

                    choices.querySelectorAll("button")
                        .forEach(item => {

                            item.classList.remove("selected");

                            item.setAttribute(
                                "aria-pressed",
                                "false"
                            );
                        });

                    optionButton.classList.add("selected");

                    optionButton.setAttribute(
                        "aria-pressed",
                        "true"
                    );

                    selectedAnswer = index;
                    check.disabled = false;
                }
            );

            optionButton.setAttribute(
                "aria-pressed",
                "false"
            );

            choices.append(optionButton);
        });
    }

    quiz.append(choices, feedback, check);
}

/* -----------------------------
   Answer checking and coaching
----------------------------- */

function checkAnswer(question, choices, feedback, check) {

    if (questionComplete || selectedAnswer === null) {
        return;
    }

    const numeric = question.type === "number";

    const correct = numeric
        ? Math.abs(selectedAnswer - question.answer)
            <= (question.tolerance ?? 0.001)
        : selectedAnswer === question.answer;

    if (correct) {

        questionComplete = true;

        if (!numeric) {
            choices.children[selectedAnswer]
                .classList.add("correct");
        }

        choices.querySelectorAll("button, input")
            .forEach(item => item.disabled = true);

        feedback.className = "feedback success";

        feedback.textContent =
            `Correct! ${question.explanation}`;

        const next = button(
            currentQuestion === 2
                ? "Complete Lesson"
                : "Next Question",
            "primary-button",
            nextQuestion
        );

        check.replaceWith(next);
        next.focus();

        return;
    }

    const attemptedAnswer = selectedAnswer;

    if (!numeric) {

        choices.children[attemptedAnswer]
            .classList.add("incorrect");

        choices.children[attemptedAnswer]
            .classList.remove("selected");

        choices.children[attemptedAnswer]
            .setAttribute("aria-pressed", "false");

        choices.children[attemptedAnswer]
            .disabled = true;
    }

    wrongAnswers.add(attemptedAnswer);

    const limit = maximumWrongAttempts(question);

    if (wrongAnswers.size >= limit) {

        feedback.className = "feedback coaching";

        const correctAnswer = numeric
            ? question.answer
            : question.options[question.answer];

        feedback.textContent =
            `Coach's explanation: ${question.explanation}
             Correct answer: ${correctAnswer}.
             Try the question again.`;

    } else {

        const reason = question.feedback?.[attemptedAnswer];

        feedback.className = "feedback error";

        feedback.textContent =
            `${reason || "Not quite. Think about the concept and try again."}
             Incorrect attempts: ${wrongAnswers.size}/${limit}.`;
    }

    selectedAnswer = null;
    check.disabled = true;

    if (numeric) {
        const input = choices.querySelector("input");
        input.value = "";
        input.focus();
    }
}

/* -----------------------------
   Lesson mastery
----------------------------- */

function nextQuestion() {

    currentQuestion++;

    if (currentQuestion < activeTopic.questions.length) {
        renderQuestion();
        return;
    }

    completeLesson();
}

function completeLesson() {

    progress[activeTopic.id] = "mastered";

    saveProgress();
    renderNavigation();
    renderCanvas();

    quiz.replaceChildren();

    const message = element(
        "div",
        "mastery-message"
    );

    message.append(
        element("h2", "", "✓ Topic Mastered"),
        element(
            "p",
            "",
            "3/3 correct. One step closer to mastering statistics."
        ),
        button(
            "Return to Learning Journey",
            "primary-button",
            () => dialog.close()
        )
    );

    quiz.append(message);
}

/* -----------------------------
   Application initialization
----------------------------- */

$("close-lesson").addEventListener(
    "click",
    () => dialog.close()
);

$("dashboard-button").addEventListener(
    "click",
    () => showChapter()
);

$("notebook-button").addEventListener(
    "click",
    showStudyNotebook
);


$("exam-button").addEventListener(
    "click",
    showExamPreparation
);

async function initialize() {

    loadProgress();

    try {
        curriculum = await loadCurriculum(); 

        studyNotebook = createStudyNotebook({

            container: canvas,

            curriculum,

            onOpenTopic(unit, topic) {

                showChapter(unit.id);

                if (topic) {
                    openLesson(topic);
                }
            }
        });

        showChapter();

    } catch (error) {

        console.error(error);

        canvas.replaceChildren(
            element(
                "h2",
                "",
                "Unable to load the curriculum"
            ),
            element(
                "p",
                "",
                error.message
            ),
            element(
                "p",
                "",
                "Check manifest.json and run the project using a local web server."
            )
        );
    }
}

console.log("M.H. STAT: Starting initialization");

initialize();

$("close-cheat-sheet").addEventListener(
    "click",
    () => $("cheat-sheet-dialog").close()
);

$("print-cheat-sheet").addEventListener(
    "click",
    () => window.print()
);

