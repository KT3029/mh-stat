
/* ============================================
   M.H. STAT — EXAM PREPARATION WORKSPACE
============================================ */

import {
    examStages,
    practiceExams,
    getExam,
    validateExamBank
} from "./exam-bank.js";

import {
    automaticGrade,
    manualCriteria,
    gradeExam,
    gradeQuestion,
    aggregateResults,
    classifyTopic,
    isAnswered
} from "./exam-grading.js";

import {
    createSketchPad
} from "./exam-sketch.js";

const STORAGE_KEY = "mh-stat-structured-exams-v1";

function el(tag, className = "", text) {

    const node = document.createElement(tag);

    if (className) node.className = className;

    if (text !== undefined) {
        node.textContent = text;
    }

    return node;
}

function button(text, action, style = "") {

    const node = el(
        "button",
        `ex-button ${style}`,
        text
    );

    node.type = "button";
    node.addEventListener("click", action);

    return node;
}

function row(...children) {
    const node = el("div", "ex-row");
    node.append(...children);
    return node;
}

function card(...children) {
    const node = el("div", "ex-card");
    node.append(...children);
    return node;
}

function heading(title, subtitle) {

    const node = el("div");

    node.append(
        el("p", "ex-kicker", "M.H. STAT · EXAM PREPARATION"),
        el("h2", "ex-heading", title),
        el("p", "ex-muted", subtitle)
    );

    return node;
}

function stat(label, value) {

    const node = el("div", "ex-stat");

    node.append(
        el("div", "ex-stat-value", value),
        el("p", "ex-muted", label)
    );

    return node;
}

function progress(value) {

    const track = el("div", "ex-progress");
    const fill = el("div", "ex-progress-fill");

    fill.style.width =
        `${Math.max(0, Math.min(100, value))}%`;

    track.append(fill);

    return track;
}

function textarea(value, placeholder, update) {

    const input = el("textarea", "ex-textarea");

    input.value = value || "";
    input.placeholder = placeholder;
    input.maxLength = 20000;
    input.setAttribute("aria-label", placeholder);

    input.addEventListener("input", () => {
        update(input.value);
    });

    return input;
}

function dateLabel(value) {
    return new Date(value).toLocaleDateString();
}

function newState() {
    return {
        version: 1,
        attempts: [],
        drafts: {},
        paperExams: {}
    };
}

function loadState() {

    try {

        const raw = localStorage.getItem(STORAGE_KEY);

        if (!raw) return newState();

        const state = JSON.parse(raw);

        if (
            state.version !== 1 ||
            !Array.isArray(state.attempts) ||
            !state.drafts ||
            !state.paperExams
        ) {
            throw new Error("Invalid stored exam data.");
        }

        return state;

    } catch (error) {

        console.warn(error);

        return newState();
    }
}


/* ============================================
   GRAPH RENDERER
============================================ */

function renderChart(data) {

    const ns = "http://www.w3.org/2000/svg";

    function svgElement(tag, attributes, text) {

        const node = document.createElementNS(ns, tag);

        Object.entries(attributes).forEach(([key, value]) => {
            node.setAttribute(key, value);
        });

        if (text !== undefined) node.textContent = text;

        return node;
    }

    const svg = svgElement("svg", {
        viewBox: "0 0 650 350",
        class: "ex-chart",
        role: "img",
        "aria-label": data.title
    });

    const left = 75;
    const right = 610;
    const top = 55;
    const bottom = 265;

    const all = data.groups.flatMap(g => g.values);

    const min = Math.floor(Math.min(...all) / 10) * 10 - 10;

    const max = Math.ceil(Math.max(...all) / 10) * 10 + 10;

    const scaleX = index =>
        left + index * (right - left) / (data.x.length - 1);

    const scaleY = value =>
        bottom - (value - min) / (max - min) * (bottom - top);

    svg.append(
        svgElement("text", {
            x: 325, y: 25,
            fill: "#eeeeee",
            "font-size": 15,
            "text-anchor": "middle"
        }, data.title)
    );

    for (let i = 0; i <= 5; i++) {

        const value = min + i * (max - min) / 5;
        const y = scaleY(value);

        svg.append(
            svgElement("line", {
                x1: left, x2: right,
                y1: y, y2: y,
                stroke: "#41414c"
            }),
            svgElement("text", {
                x: left - 12, y: y + 4,
                fill: "#9898a7",
                "font-size": 12,
                "text-anchor": "end"
            }, Number(value.toFixed(1)))
        );
    }

    svg.append(
        svgElement("path", {
            d: `M${left} ${top} V${bottom} H${right}`,
            stroke: "#9898a7",
            fill: "none"
        })
    );

    data.x.forEach((value, index) => {

        svg.append(
            svgElement("text", {
                x: scaleX(index),
                y: bottom + 22,
                fill: "#9898a7",
                "font-size": 12,
                "text-anchor": "middle"
            }, value)
        );
    });

    const colors = ["#829fc9", "#d4ad68", "#a18bd1"];

    data.groups.forEach((group, index) => {

        const color = colors[index % colors.length];

        const points = group.values.map(
            (value, i) =>
                `${scaleX(i)},${scaleY(value)}`
        ).join(" ");

        svg.append(
            svgElement("polyline", {
                points,
                fill: "none",
                stroke: color,
                "stroke-width": 3
            })
        );

        group.values.forEach((value, i) => {

            svg.append(
                svgElement("circle", {
                    cx: scaleX(i),
                    cy: scaleY(value),
                    r: 4,
                    fill: color
                })
            );
        });

        svg.append(
            svgElement("text", {
                x: 150 + index * 180,
                y: 338,
                fill: color,
                "font-size": 13
            }, `● ${group.name}`)
        );
    });

    svg.append(
        svgElement("text", {
            x: 345, y: 310,
            fill: "#9898a7",
            "font-size": 13,
            "text-anchor": "middle"
        }, data.xLabel),

        svgElement("text", {
            x: 20, y: 160,
            transform: "rotate(-90 20 160)",
            fill: "#9898a7",
            "font-size": 13,
            "text-anchor": "middle"
        }, data.yLabel)
    );

    return svg;
}


/* ============================================
   EXAM WORKSPACE CONTROLLER
============================================ */

export function createExamWorkspace({

    container,
    curriculum,
    onOpenTopic

}) {

    validateExamBank();

    let state = loadState();

    let root = null;
    let timer = null;
    let currentExam = null;
    let attempt = null;
    let storageError = "";

    const topics = new Map();

    curriculum.forEach(unit => {
        unit.topics.forEach(topic => {
            topics.set(topic.id, { unit, topic });
        });
    });

    function save() {

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(state)
            );

            storageError = "";

            return true;

        } catch (error) {

            storageError =
                "Exam storage is full or unavailable. " +
                "Your latest changes may not survive a reload.";

            console.error(error);

            return false;
        }
    }

    function stopTimer() {

        if (timer !== null) {
            clearInterval(timer);
            timer = null;
        }
    }

    function screen(title, subtitle) {

        stopTimer();

        root = el("section", "ex-workspace");

        root.append(
            heading(title, subtitle)
        );

        container.replaceChildren(root);

        if (storageError) {
            root.append(
                el("div", "ex-notice", storageError)
            );
        }

        return root;
    }

    function openLesson(topicId) {

        const info = topics.get(topicId);

        if (!info) {
            alert("The linked lesson is unavailable.");
            return;
        }

        stopTimer();

        onOpenTopic(info.unit, info.topic);
    }

    function lessonButton(topicId) {

        const info = topics.get(topicId);

        const node = button(
            info
                ? `Review ${info.topic.number} · ${info.topic.title} ↗`
                : "Linked lesson unavailable",
            () => openLesson(topicId),
            "secondary"
        );

        node.disabled = !info;

        return node;
    }

    function finalizedAttempts() {

        return state.attempts.filter(item => {

            const exam = getExam(item.examId);

            return exam && gradeExam(exam, item).complete;
        });
    }

    function latestFinalizedAttempts() {

        const latest = new Map();

        finalizedAttempts()
            .sort((a, b) => a.submittedAt - b.submittedAt)
            .forEach(item => latest.set(item.examId, item));

        return [...latest.values()];
    }

    function getTopicResults() {

        const results = latestFinalizedAttempts()
            .flatMap(item =>
                gradeExam(
                    getExam(item.examId), item
                ).results
            );

        return aggregateResults(results, "topicId");
    }


    /* ========================================
       DASHBOARD
    ======================================== */

    function showDashboard() {

        currentExam = null;
        attempt = null;

        screen(
            "Road to the Final",
            "Practice, identify weaknesses, review and demonstrate mastery."
        );

        const completed = finalizedAttempts();

        const scores = completed.map(item =>
            gradeExam(getExam(item.examId), item).percentage
        );

        const unique = new Set(
            completed.map(item => item.examId)
        );

        const pending = state.attempts.filter(item => {

            const exam = getExam(item.examId);

            return exam && !gradeExam(exam, item).complete;
        });

        const stats = el("div", "ex-grid");

        stats.append(

            stat(
                "Practice exams completed",
                `${unique.size}/9`
            ),

            stat(
                "Best practice score",
                scores.length
                    ? `${Math.max(...scores).toFixed(0)}%`
                    : "—"
            ),

            stat(
                "Attempts awaiting grading",
                pending.length
            )
        );

        root.append(stats);

        root.append(
            card(
                row(
                    button(
                        "Performance analytics",
                        showAnalytics
                    ),
                    button(
                        "Mistake review",
                        showMistakes
                    ),
                    button(
                        "Exam history",
                        showHistory,
                        "secondary"
                    ),
                    button(
                        "Notebook review",
                        showNotebookReview,
                        "secondary"
                    )
                )
            )
        );

        for (const stage of examStages) {

            const section = card();

            section.classList.add("ex-stage");

            section.style.setProperty(
                "--stage-color",
                stage.color
            );

            section.append(
                el("h3", "ex-stage-title", stage.title),
                el("p", "ex-muted", stage.description)
            );

            const stageCompleted = stage.exams.filter(
                exam => unique.has(exam.id)
            ).length;

            section.append(
                el(
                    "p", "ex-muted",
                    `${stageCompleted} of 3 digital exams completed`
                ),
                progress(stageCompleted / 3 * 100)
            );

            const grid = el("div", "ex-grid");

            for (let number = 1; number <= 3; number++) {

                const exam = stage.exams.find(
                    item => item.number === number
                );

                const panel = el("div", "ex-exam-card");

                panel.append(
                    el("p", "ex-kicker", `Practice ${number}`),
                    el(
                        "h3", "",
                        exam?.title || "Coming soon"
                    ),
                    el(
                        "p", "ex-muted",
                        exam?.description ||
                        "This question bank has not been installed yet."
                    )
                );

                panel.append(
                    el(
                        "p", "ex-muted",
                        number === 3
                            ? exam
                                ? `100 points · ${exam.durationMinutes} minutes`
                                : "Timed simulation"
                            : "100 points · Untimed"
                    )
                );

                if (!exam) {

                    const disabled = button(
                        "Upcoming", () => {}
                    );

                    disabled.disabled = true;

                    panel.append(disabled);
                    grid.append(panel);

                    continue;
                }

                const history = state.attempts
                    .filter(item => item.examId === exam.id)
                    .sort((a, b) => b.submittedAt - a.submittedAt);

                const last = history[0];

                if (last) {

                    const grade = gradeExam(exam, last);

                    panel.append(
                        el(
                            "p",
                            grade.complete
                                ? "ex-green"
                                : "ex-yellow",
                            grade.complete
                                ? `Latest result: ${grade.earned}/100`
                                : "Written grading pending"
                        ),
                        button(
                            "Review latest result",
                            () => showResults(last),
                            "secondary"
                        )
                    );
                }

                panel.append(
                    button(

                        state.drafts[exam.id]
                            ? "Resume exam"
                            : history.length
                                ? "Retake exam"
                                : "Begin exam",

                        () => startExam(exam),

                        "primary"
                    )
                );

                grid.append(panel);
            }

            section.append(grid);

            const offline = el("div", "ex-topic-row");

            offline.append(
                el("h4", "", "Printed in-person examination"),
                el(
                    "p", "ex-muted",
                    "A separate assessment to complete after the three digital practice exams."
                )
            );

            const savedPaper = state.paperExams[stage.id];

            if (savedPaper) {
                offline.append(
                    el(
                        "p", "ex-green",
                        `Recorded score: ${savedPaper.score}/100`
                    )
                );
            }

            offline.append(
                button(
                    savedPaper
                        ? "Edit in-person result"
                        : "Record in-person result",
                    () => recordPaperExam(stage),
                    "secondary"
                )
            );

            section.append(offline);

            root.append(section);
        }

        root.append(
            el(
                "p", "ex-muted",
                "These are original practice assessments, not official university exams. " +
                "Answers and results are saved in this browser."
            )
        );
    }


    /* ========================================
       START, RESUME AND AUTOSAVE
    ======================================== */

    function startExam(exam) {

        currentExam = exam;

        if (state.drafts[exam.id]) {

            attempt = state.drafts[exam.id];

            if (
                attempt.deadline &&
                Date.now() >= attempt.deadline
            ) {
                submitExam(true);
                return;
            }

            renderQuestion();
            return;
        }

        screen(
            exam.title,
            `Practice Exam ${exam.number} · 100 points`
        );

        const instructions = card(
            el("h3", "", "Before you begin"),
            el(
                "p", "",
                "Answer all questions. False statements require a written correction. " +
                "Sketches should include meaningful labels. " +
                "Solutions are revealed after submission."
            ),
            el(
                "p", "",
                exam.durationMinutes
                    ? `This simulation has a ${exam.durationMinutes}-minute countdown. ` +
                      "The countdown continues if you leave or refresh the page."
                    : "This practice exam is untimed. Work at your own pace."
            ),
            el(
                "p", "ex-muted",
                "True statements are worth one point; false statements are worth two, including the correction. " +
                "Written explanations and sketches will be scored using rubrics after submission."
            )
        );

        instructions.append(
            row(
                button(
                    "Start exam",
                    () => {

                        attempt = {

                            id: globalThis.crypto?.randomUUID?.()
                                || `${Date.now()}-${Math.random()}`,

                            examId: exam.id,

                            startedAt: Date.now(),

                            deadline: exam.durationMinutes
                                ? Date.now() +
                                    exam.durationMinutes * 60000
                                : null,

                            submittedAt: null,

                            index: 0,

                            answers: {},

                            flags: {},

                            assessments: {}
                        };

                        state.drafts[exam.id] = attempt;

                        save();

                        renderQuestion();
                    },
                    "primary"
                ),
                button(
                    "Back",
                    showDashboard,
                    "secondary"
                )
            )
        );

        root.append(instructions);
    }

    function responseFor(question) {

        if (!attempt.answers[question.id]) {
            attempt.answers[question.id] = {};
        }

        return attempt.answers[question.id];
    }


    /* ========================================
       QUESTION INPUTS
    ======================================== */

    function renderInputs(q, response, target, onUpdate) {

        if (q.type === "choice" || q.type === "tf") {

            const choices = q.type === "tf"

                ? [
                    [true, "True"],
                    [false, "False"]
                ]

                : q.options.map(
                    (label, index) => [index, label]
                );

            const options = el("div");

            const justification = el("div");

            choices.forEach(([value, label]) => {

                const wrapper = el(
                    "label", "ex-option"
                );

                const input = el("input");

                input.type = "radio";
                input.name = `answer-${q.id}`;
                input.checked = response.choice === value;

                wrapper.classList.toggle(
                    "selected", input.checked
                );

                input.addEventListener("change", () => {

                    response.choice = value;

                    options.querySelectorAll(".ex-option")
                        .forEach(node =>
                            node.classList.toggle(
                                "selected",
                                node.querySelector("input").checked
                            )
                        );

                    justification.hidden =
                        response.choice !== false;

                    onUpdate();
                });

                wrapper.append(
                    input,
                    el("span", "", label)
                );

                options.append(wrapper);
            });

            target.append(options);

            if (q.type === "tf") {

                justification.hidden =
                    response.choice !== false;

                justification.append(
                    el(
                        "p", "ex-label",
                        "Correct the false statement or explain its error."
                    ),
                    textarea(
                        response.text,
                        "Write your justification...",
                        value => {
                            response.text = value;
                            onUpdate();
                        }
                    )
                );

                target.append(justification);
            }

            return;
        }

        if (q.type === "number") {

            const input = el("input", "ex-input");

            input.type = "number";
            input.step = "any";
            input.value = response.value ?? "";
            input.placeholder = "Enter your numerical answer";

            input.addEventListener("input", () => {

                response.value = input.value;

                onUpdate();
            });

            target.append(input);

            return;
        }

        if (q.type === "sketch") {

            target.append(
                el(
                    "p", "ex-muted",
                    "Draw your graph below. Include axes, labels and a legend when needed."
                )
            );

            createSketchPad(
                target,
                response.strokes,
                strokes => {

                    response.strokes = strokes;

                    onUpdate();
                }
            );
        }

        if (q.type === "written" || q.type === "sketch") {

            target.append(
                textarea(
                    response.text,
                    q.type === "sketch"
                        ? "Explain or justify your sketch..."
                        : "Write your statistical response...",
                    value => {

                        response.text = value;

                        onUpdate();
                    }
                )
            );

            return;
        }

        if (q.type === "procedure") {

            response.flags ||= {};
            response.corrections ||= {};

            target.append(
                el(
                    "p", "ex-muted",
                    "Flag each incorrect statement and explain how to correct it. Incorrect flags may reduce your score."
                )
            );

            q.statements.forEach((statement, index) => {

                const panel = el("div", "ex-topic-row");

                const label = el("label", "ex-row");

                const check = el("input");

                check.type = "checkbox";

                check.checked =
                    Boolean(response.flags[index]);

                label.append(
                    check,
                    el(
                        "strong", "",
                        `Statement ${index + 1} — Incorrect`
                    )
                );

                const correction = textarea(
                    response.corrections[index],
                    "Identify and correct the error...",
                    value => {

                        response.corrections[index] = value;
                        onUpdate();
                    }
                );

                correction.hidden = !check.checked;

                check.addEventListener("change", () => {

                    response.flags[index] = check.checked;

                    correction.hidden = !check.checked;

                    response.completed = false;

                    done.checked = false;

                    onUpdate();
                });

                panel.append(
                    label,
                    el("p", "ex-prompt", statement.text),
                    correction
                );

                target.append(panel);
            });

            const done = el("input");

            done.type = "checkbox";
            done.checked = Boolean(response.completed);

            done.addEventListener("change", () => {

                response.completed = done.checked;

                onUpdate();
            });

            target.append(
                row(
                    done,
                    el(
                        "span", "",
                        "I have reviewed all statements."
                    )
                )
            );
        }
    }


    /* ========================================
       ACTIVE EXAM
    ======================================== */

    function renderQuestion() {

        if (!currentExam || !attempt) return;

        if (
            attempt.deadline &&
            Date.now() >= attempt.deadline
        ) {
            submitExam(true);
            return;
        }

        const exam = currentExam;

        const q = exam.questions[attempt.index];

        screen(
            exam.title,
            `Practice ${exam.number} · ${
                exam.durationMinutes ? "Timed simulation" : "Untimed"
            }`
        );

        const status = el("p", "ex-muted");

        const fillContainer = el("div");

        const navigation = el("div", "ex-navigator");

        const timerBox = attempt.deadline
            ? el("div", "ex-timer")
            : null;

        const header = row(status);

        header.classList.add("ex-spread");

        if (timerBox) {
            header.append(timerBox);
        }

        const saveStatus = el("p", "ex-muted");

        const flag = button(
            "Flag for review",
            () => {

                attempt.flags[q.id] =
                    !attempt.flags[q.id];

                update();
            },
            "secondary"
        );

        function updateNavigation() {

            const answered = exam.questions.filter(item =>
                isAnswered(
                    item,
                    attempt.answers[item.id]
                )
            ).length;

            status.textContent =
                `${answered}/${exam.questions.length} answered`;

            fillContainer.replaceChildren(
                progress(
                    answered / exam.questions.length * 100
                )
            );

            navigation.replaceChildren();

            exam.questions.forEach((item, index) => {

                const node = el(
                    "button",
                    "ex-number",
                    index + 1
                );

                node.type = "button";

                node.classList.toggle(
                    "active",
                    index === attempt.index
                );

                node.classList.toggle(
                    "answered",
                    isAnswered(
                        item,
                        attempt.answers[item.id]
                    )
                );

                node.classList.toggle(
                    "flagged",
                    Boolean(attempt.flags[item.id])
                );

                node.title =
                    `${item.label} · ${item.section}`;

                node.addEventListener("click", () => {
                    attempt.index = index;
                    save();
                    renderQuestion();
                });

                navigation.append(node);
            });

            flag.textContent = attempt.flags[q.id]

                ? "⚑ Flagged"

                : "⚐ Flag for review";
        }

        function update() {

            const saved = save();

            saveStatus.textContent = saved
                ? "Saved in this browser."
                : storageError;

            updateNavigation();
        }

        const questionPanel = card();

        questionPanel.append(

            row(
                el("p", "ex-kicker", q.section),
                flag
            ),

            el(
                "h3", "",
                `Question ${q.label}`
            )
        );

        if (q.type !== "tf") {

            questionPanel.append(
                el("p", "ex-muted", `${q.points} points`)
            );
        }

        questionPanel.append(
            el("p", "ex-prompt", q.prompt)
        );

        if (q.chart) {
            questionPanel.append(
                renderChart(q.chart)
            );
        }

        const inputArea = el("div");

        renderInputs(
            q,
            responseFor(q),
            inputArea,
            update
        );

        questionPanel.append(inputArea);

        const previous = button(
            "← Previous",
            () => {
                attempt.index--;
                save();
                renderQuestion();
            },
            "secondary"
        );

        previous.disabled = attempt.index === 0;

        const next = button(
            "Next →",
            () => {
                attempt.index++;
                save();
                renderQuestion();
            },
            "primary"
        );

        next.disabled =
            attempt.index === exam.questions.length - 1;

        const controls = row(
            previous,
            next,
            button(
                "Submit exam",
                () => submitExam(false)
            )
        );

        controls.classList.add("ex-spread");

        root.append(

            header,

            fillContainer,

            navigation,

            el(
                "p", "ex-muted",
                "Green = answered · Gold underline = flagged"
            ),

            questionPanel,

            controls,

            row(
                saveStatus,
                button(
                    "Save and exit",
                    () => {

                        save();

                        showDashboard();
                    },
                    "secondary"
                )
            )
        );

        updateNavigation();

        saveStatus.textContent = storageError
            || "Answers are saved automatically.";

        /*
           No timer element and no timer interval
           are created for Practice Exams 1 and 2.
        */

        if (timerBox) {

            function tick() {

                const remaining = Math.max(
                    0,
                    Math.ceil(
                        (attempt.deadline - Date.now()) / 1000
                    )
                );

                const minutes =
                    Math.floor(remaining / 60);

                const seconds =
                    remaining % 60;

                timerBox.textContent =
                    `${minutes}:${String(seconds).padStart(2, "0")}`;

                timerBox.classList.toggle(
                    "warning",
                    remaining <= 300
                );

                if (remaining === 0) {
                    submitExam(true);
                }
            }

            timer = setInterval(tick, 1000);

            tick();
        }
    }


    /* ========================================
       SUBMISSION
    ======================================== */

    function submitExam(expired = false) {

        if (
            !currentExam ||
            !attempt ||
            attempt.submittedAt
        ) {
            return;
        }

        const unanswered = currentExam.questions.filter(
            q => !isAnswered(q, attempt.answers[q.id])
        ).length;

        if (!expired) {

            const message = unanswered

                ? `${unanswered} question part(s) are incomplete. Submit anyway?`

                : "Submit this exam? Your original responses will be locked.";

            if (!confirm(message)) return;
        }

        stopTimer();

        attempt.submittedAt = Date.now();

        attempt.expired = expired;

        state.attempts.push(attempt);

        delete state.drafts[currentExam.id];

        save();

        showResults(attempt);
    }


    /* ========================================
       ANSWER REVIEW AND RUBRICS
    ======================================== */

    function answerDescription(q, response) {

        if (!response) return "No response.";

        if (q.type === "tf") {

            const choice =
                response.choice === true ? "True"
                : response.choice === false ? "False"
                : "No selection";

            return choice +
                (
                    response.choice === false &&
                    response.text
                        ? `\n\n${response.text}`
                        : ""
                );
        }

        if (q.type === "choice") {

            return q.options[response.choice]
                || "No selection.";
        }

        if (q.type === "number") {

            return response.value !== undefined
                && response.value !== ""
                ? String(response.value)
                : "No response.";
        }

        return response.text || "No written response.";
    }

    function modelAnswer(q) {

        if (q.type === "tf") {

            return `${q.answer ? "True" : "False"}\n${q.explanation}`;
        }

        if (q.type === "choice") {

            return `${q.options[q.answer]}\n${q.explanation || ""}`;
        }

        if (q.type === "number") {

            return `${q.answer}\n${q.explanation || ""}`;
        }

        if (q.type === "procedure") {

            return q.statements.map(
                (statement, index) =>
                    `${index + 1}. ${
                        statement.error
                            ? statement.correction
                            : "Correct procedure."
                    }`
            ).join("\n\n");
        }

        return q.rubric.map(
            item => `${item.label} (${item.points} pt)`
        ).join("\n\n");
    }

    function renderReviewCard(q, item, onRefresh) {

        const response = item.answers[q.id] || {};

        const grade = gradeQuestion(
            q,
            response,
            item.assessments[q.id]
        );

        const panel = card(
            el(
                "p", "ex-kicker",
                `${q.section} · Question ${q.label}`
            ),
            el("p", "ex-prompt", q.prompt),
            el(
                "p",
                grade.pending
                    ? "ex-yellow"
                    : grade.earned === grade.possible
                        ? "ex-green"
                        : "ex-red",
                grade.pending
                    ? "Awaiting rubric grading"
                    : `Score: ${grade.earned}/${grade.possible}`
            )
        );

        if (q.chart) {
            panel.append(
                renderChart(q.chart)
            );
        }

        panel.append(
            el("h4", "", "Your response")
        );

        if (q.type === "procedure") {

            q.statements.forEach((statement, index) => {

                panel.append(
                    el(
                        "p", "ex-muted",
                        `Statement ${index + 1}: ${statement.text}`
                    ),
                    el(
                        "div", "ex-feedback",
                        response.flags?.[index]
                            ? `Flagged as incorrect\n${
                                response.corrections?.[index] || "No correction provided."
                            }`
                            : "Not flagged"
                    )
                );
            });

        } else {

            panel.append(
                el(
                    "div", "ex-feedback",
                    answerDescription(q, response)
                )
            );
        }

        if (q.type === "sketch") {

            createSketchPad(
                panel,
                response.strokes,
                () => {},
                true
            );
        }

        panel.append(

            el("h4", "", "Model answer and scoring guide"),

            el(
                "div", "ex-feedback",
                modelAnswer(q)
            )
        );

        const criteria = manualCriteria(q, response);

        if (criteria.length) {

            const rubric = el("div", "ex-rubric");

            rubric.append(
                el("h4", "", "Grade written response"),
                el(
                    "p", "ex-muted",
                    "Award points only for criteria demonstrated in the response."
                )
            );

            const existing =
                item.assessments[q.id] || {};

            const checks = [];

            criteria.forEach((criterion, index) => {

                const label = el("label");

                const check = el("input");

                check.type = "checkbox";

                check.checked =
                    existing.criteria?.includes(index) || false;

                checks.push(check);

                label.append(
                    check,
                    el(
                        "span", "",
                        `${criterion.label} — ${criterion.points} pt`
                    )
                );

                rubric.append(label);
            });

            const reviewer = el("select", "ex-select");

            [
                ["self", "Self-assessed"],
                ["tutor", "Tutor-assessed"]
            ].forEach(([value, name]) => {

                const option = el("option", "", name);

                option.value = value;

                reviewer.append(option);
            });

            reviewer.value =
                existing.reviewer || "self";

            const feedback = textarea(
                existing.feedback,
                "Optional reviewer feedback...",
                () => {}
            );

            rubric.append(
                reviewer,
                feedback,
                button(
                    "Save rubric grade",
                    () => {

                        item.assessments[q.id] = {

                            criteria: checks.flatMap(
                                (check, index) =>
                                    check.checked ? [index] : []
                            ),

                            confirmed: true,

                            reviewer: reviewer.value,

                            feedback: feedback.value
                        };

                        save();

                        onRefresh();
                    },
                    "primary"
                )
            );

            panel.append(rubric);
        }

        panel.append(
            lessonButton(q.topicId)
        );

        return panel;
    }


    /* ========================================
       RESULTS PAGE
    ======================================== */

    function showResults(item) {

        const exam = getExam(item.examId);

        if (!exam) return showDashboard();

        const grade = gradeExam(exam, item);

        screen(
            `${exam.title} — Results`,
            grade.complete
                ? "Completed and graded"
                : "Submitted — written grading pending"
        );

        const summary = el("div", "ex-grid");

        summary.append(
            stat(
                grade.complete
                    ? "Final score"
                    : "Points earned so far",
                `${grade.earned}/${grade.possible}`
            ),
            stat(
                "Question parts awaiting grading",
                grade.pending
            ),
            stat(
                "Fully correct parts",
                grade.results.filter(
                    result => !result.pending &&
                        result.earned === result.possible
                ).length
            )
        );

        root.append(summary);

        if (!grade.complete) {

            root.append(
                el(
                    "div", "ex-notice",
                    "This is a provisional score. Grade the written responses and sketches before using the total as a completed exam result."
                )
            );
        }

        if (item.expired) {

            root.append(
                el(
                    "div", "ex-notice",
                    "The timer expired and this exam was automatically submitted."
                )
            );
        }

        root.append(
            card(
                row(
                    button(
                        "Back to dashboard",
                        showDashboard,
                        "secondary"
                    ),
                    button(
                        "Performance analytics",
                        showAnalytics
                    ),
                    button(
                        "Review mistakes",
                        showMistakes,
                        "secondary"
                    )
                )
            )
        );

        const results = aggregateResults(
            grade.results, "section"
        );

        const sectionSummary = card(
            el("h3", "", "Graded section performance")
        );

        results.forEach(group => {

            sectionSummary.append(
                row(
                    el("strong", "", group.key),
                    el(
                        "span", "ex-muted",
                        `${group.earned}/${group.possible} graded points`
                    )
                ),
                progress(group.percentage)
            );
        });

        root.append(sectionSummary);

        const filter = el("select", "ex-select");

        [
            ["all", "All question parts"],
            ["pending", "Awaiting grading"],
            ["incorrect", "Lost points"],
            ["correct", "Fully correct"]
        ].forEach(([value, text]) => {

            const option = el("option", "", text);

            option.value = value;
            filter.append(option);
        });

        const list = el("div");

        function refreshReview() {

            list.replaceChildren();

            const updated = gradeExam(exam, item);

            exam.questions.forEach((q, index) => {

                const result = updated.results[index];

                if (
                    filter.value === "pending" &&
                    !result.pending
                ) return;

                if (
                    filter.value === "incorrect" &&
                    (
                        result.pending ||
                        result.earned === result.possible
                    )
                ) return;

                if (
                    filter.value === "correct" &&
                    (
                        result.pending ||
                        result.earned !== result.possible
                    )
                ) return;

                list.append(
                    renderReviewCard(
                        q, item,
                        () => {

                            const y = window.scrollY;

                            showResults(item);

                            window.scrollTo(0, y);
                        }
                    )
                );
            });

            if (!list.children.length) {

                list.append(
                    card(
                        el(
                            "p", "ex-muted",
                            "No question parts match this filter."
                        )
                    )
                );
            }
        }

        filter.addEventListener(
            "change",
            refreshReview
        );

        root.append(filter, list);

        refreshReview();
    }


    /* ========================================
       ANALYTICS
    ======================================== */

    function showAnalytics() {

        screen(
            "Performance Analytics",
            "Review graded performance and identify topics that need more attention."
        );

        root.append(
            button(
                "← Back to dashboard",
                showDashboard,
                "secondary"
            )
        );

        const completed = finalizedAttempts();

        if (!completed.length) {

            root.append(
                card(
                    el("h3", "", "Not enough completed exams"),
                    el(
                        "p", "ex-muted",
                        "Complete an exam and finish its written grading to unlock the full performance report."
                    )
                )
            );

            return;
        }

        const scores = completed.map(
            item => gradeExam(
                getExam(item.examId), item
            ).percentage
        );

        const average = scores.reduce(
            (sum, score) => sum + score, 0
        ) / scores.length;

        const stats = el("div", "ex-grid");

        stats.append(
            stat("Average completed score", `${average.toFixed(1)}%`),
            stat("Best score", `${Math.max(...scores).toFixed(0)}%`),
            stat("Fully graded attempts", completed.length)
        );

        root.append(stats);

        const trends = card(
            el("h3", "", "Performance by exam stage")
        );

        examStages.forEach(stage => {

            const latest = latestFinalizedAttempts()
                .filter(item =>
                    getExam(item.examId).stage === stage.id
                )
                .sort(
                    (a, b) =>
                        getExam(a.examId).number -
                        getExam(b.examId).number
                );

            if (!latest.length) return;

            trends.append(
                el("h4", "", stage.title)
            );

            latest.forEach(item => {

                const exam = getExam(item.examId);

                const score =
                    gradeExam(exam, item).percentage;

                trends.append(
                    row(
                        el(
                            "span", "",
                            `Practice ${exam.number}`
                        ),
                        el(
                            "strong", "",
                            `${score.toFixed(0)}%`
                        )
                    ),
                    progress(score)
                );
            });

            if (latest.length >= 2) {

                const first = gradeExam(
                    getExam(latest[0].examId),
                    latest[0]
                ).percentage;

                const lastItem =
                    latest[latest.length - 1];

                const last = gradeExam(
                    getExam(lastItem.examId),
                    lastItem
                ).percentage;

                const change = last - first;

                trends.append(
                    el(
                        "p",
                        change >= 0
                            ? "ex-green" : "ex-red",
                        `${change >= 0 ? "+" : ""}${change.toFixed(1)} percentage points between the displayed practice forms.`
                    )
                );
            }
        });

        root.append(trends);

        const latestResults =
            latestFinalizedAttempts().flatMap(item =>
                gradeExam(
                    getExam(item.examId), item
                ).results
            );

        const formats = card(
            el("h3", "", "Performance by question format")
        );

        const labels = {
            tf: "True/false and correction",
            written: "Written responses",
            sketch: "Graph and distribution sketches",
            choice: "Multiple-choice",
            number: "Numerical response",
            procedure: "Procedural error analysis"
        };

        aggregateResults(
            latestResults, "type"
        ).forEach(group => {

            formats.append(
                row(
                    el(
                        "span", "",
                        labels[group.key] || group.key
                    ),
                    el(
                        "strong", "",
                        `${group.percentage.toFixed(0)}%`
                    )
                ),
                progress(group.percentage)
            );
        });

        root.append(formats);

        const weaknesses = card(
            el("h3", "", "Personalized topic review"),
            el(
                "p", "ex-muted",
                "Based on the latest fully graded attempt for each practice exam. " +
                "At least three graded question parts are required before assigning a strength classification."
            )
        );

        getTopicResults().forEach(group => {

            const info = topics.get(group.key);

            const classification =
                classifyTopic(group);

            const panel = el(
                "div", "ex-topic-row"
            );

            panel.append(
                el(
                    "p", "ex-kicker",
                    info
                        ? `Unit ${info.unit.number}`
                        : "Unmapped topic"
                ),
                el(
                    "h4", "",
                    info?.topic.title || group.key
                ),
                el(
                    "p",
                    `ex-${classification.color}`,
                    `${group.percentage.toFixed(0)}% · ${classification.label}`
                ),
                progress(group.percentage),
                el(
                    "p", "ex-muted",
                    `${group.earned}/${group.possible} points across ${group.count} graded question part(s)`
                ),
                lessonButton(group.key)
            );

            weaknesses.append(panel);
        });

        root.append(weaknesses);
    }


    /* ========================================
       MISTAKE REVIEW
    ======================================== */

    function showMistakes() {

        screen(
            "Mistake Review",
            "Review lost points without changing your original exam scores."
        );

        root.append(
            button(
                "← Back to dashboard",
                showDashboard,
                "secondary"
            )
        );

        const mistakes = [];

        latestFinalizedAttempts().forEach(item => {

            const exam = getExam(item.examId);

            const grade = gradeExam(exam, item);

            grade.results.forEach((result, index) => {

                if (
                    !result.pending &&
                    result.earned < result.possible
                ) {

                    mistakes.push({
                        item,
                        exam,
                        question: exam.questions[index],
                        result
                    });
                }
            });
        });

        root.append(
            el(
                "p", "ex-muted",
                `${mistakes.length} question parts with lost points`
            )
        );

        mistakes.forEach(
            ({ item, exam, question, result }) => {

                const panel = card(

                    el(
                        "p", "ex-kicker",
                        `Practice ${exam.number} · ${question.section}`
                    ),

                    el(
                        "h4", "",
                        question.prompt
                    ),

                    el(
                        "p", "ex-red",
                        `${result.possible - result.earned} points lost`
                    ),

                    lessonButton(question.topicId),

                    button(
                        "View answer and feedback",
                        () => showResults(item),
                        "secondary"
                    )
                );

                root.append(panel);
            }
        );

        if (!mistakes.length) {

            root.append(
                card(
                    el(
                        "p", "ex-muted",
                        "No graded mistakes are available yet."
                    )
                )
            );
        }
    }


    /* ========================================
       STUDY NOTEBOOK CONNECTION
    ======================================== */

    function showNotebookReview() {

        screen(
            "Notebook Review",
            "Return to concepts you have highlighted in red."
        );

        root.append(
            button(
                "← Back to dashboard",
                showDashboard,
                "secondary"
            )
        );

        let highlights = [];

        try {

            const notebook = JSON.parse(
                localStorage.getItem(
                    "mh-stat-notebook-v1"
                ) || "{}"
            );

            highlights = (
                notebook.highlights || []
            ).filter(entry => entry.color === "red");

        } catch (error) {

            console.warn(error);
        }

        highlights.forEach(entry => {

            const info = topics.get(entry.topicId);

            root.append(
                card(
                    el(
                        "p", "ex-kicker",
                        info
                            ? `Unit ${info.unit.number}`
                            : "Saved highlight"
                    ),
                    el(
                        "h4", "",
                        info?.topic.title || "Priority review"
                    ),
                    el(
                        "div", "ex-feedback",
                        entry.quote
                    ),
                    el(
                        "p", "ex-muted",
                        entry.note || ""
                    ),
                    lessonButton(entry.topicId)
                )
            );
        });

        if (!highlights.length) {

            root.append(
                card(
                    el(
                        "p", "ex-muted",
                        "Highlight important passages in red to include them here."
                    )
                )
            );
        }
    }


    /* ========================================
       EXAM HISTORY
    ======================================== */

    function showHistory() {

        screen(
            "Exam History",
            "Review previous assessments and unfinished grading."
        );

        root.append(
            button(
                "← Back to dashboard",
                showDashboard,
                "secondary"
            )
        );

        const history = [...state.attempts].sort(
            (a, b) => b.submittedAt - a.submittedAt
        );

        history.forEach(item => {

            const exam = getExam(item.examId);

            if (!exam) return;

            const grade = gradeExam(exam, item);

            root.append(
                card(
                    el(
                        "p", "ex-kicker",
                        dateLabel(item.submittedAt)
                    ),
                    el(
                        "h3", "",
                        exam.title
                    ),
                    el(
                        "p",
                        grade.complete
                            ? "ex-green"
                            : "ex-yellow",
                        grade.complete
                            ? `${grade.earned}/${grade.possible}`
                            : `${grade.pending} question parts awaiting grading`
                    ),
                    button(
                        "Open result",
                        () => showResults(item)
                    )
                )
            );
        });

        if (!history.length) {

            root.append(
                card(
                    el(
                        "p", "ex-muted",
                        "No submitted practice exams yet."
                    )
                )
            );
        }
    }


    /* ========================================
       IN-PERSON SCORE RECORDING
    ======================================== */

    function recordPaperExam(stage) {

        screen(
            "Record In-Person Exam",
            stage.title
        );

        const existing =
            state.paperExams[stage.id] || {};

        const score = el("input", "ex-input");

        score.type = "number";
        score.min = "0";
        score.max = "100";
        score.step = "0.5";
        score.placeholder = "Score out of 100";
        score.value = existing.score ?? "";

        const notes = textarea(
            existing.notes,
            "Reviewer feedback and topics to revisit...",
            () => {}
        );

        root.append(
            card(
                el("p", "ex-label", "Score out of 100"),
                score,
                el("p", "ex-label", "Reviewer feedback"),
                notes,
                row(
                    button(
                        "Save result",
                        () => {

                            const value =
                                Number(score.value);

                            if (
                                score.value.trim() === "" ||
                                !Number.isFinite(value) ||
                                value < 0 ||
                                value > 100
                            ) {

                                alert(
                                    "Enter a valid score between 0 and 100."
                                );

                                return;
                            }

                            state.paperExams[stage.id] = {
                                score: value,
                                notes: notes.value,
                                recordedAt: Date.now()
                            };

                            save();

                            showDashboard();
                        },
                        "primary"
                    ),
                    button(
                        "Cancel",
                        showDashboard,
                        "secondary"
                    )
                )
            )
        );
    }


    /* ========================================
       PUBLIC API
    ======================================== */

    showDashboard();

    return {

        destroy() {

            stopTimer();

            save();
        }
    };
}
