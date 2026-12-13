/* M.H. STAT — CENTRAL EXAM REGISTRY */

import {
    midtermOneExams as originalMidtermOneExams
} from "../exams/midterm-01/practice-01.js";

import {
    midtermOnePracticeTwo
} from "../exams/midterm-01/practice-02.js";

import {
    midtermOnePracticeThree
} from "../exams/midterm-01/practice-03.js";

import {
    midtermTwoPracticeOne
} from "../exams/midterm-02/practice-01.js";

import {
    midtermTwoPracticeTwo
} from "../exams/midterm-02/practice-02.js";

import * as practiceThreeModule
    from "../exams/midterm-02/practice-03-v2.js";


/* MIDTERM 1 */

const midtermOnePracticeOne =
    originalMidtermOneExams.find(
        exam => exam.number === 1
    );

const midtermOneExams = [
    midtermOnePracticeOne,
    midtermOnePracticeTwo,
    midtermOnePracticeThree
];


/* MIDTERM 2 */

const midtermTwoPracticeThree =
    practiceThreeModule.midtermTwoPracticeThree ||
    practiceThreeModule.default;

const midtermTwoExams = [
    midtermTwoPracticeOne,
    midtermTwoPracticeTwo
];

if (midtermTwoPracticeThree) {
    midtermTwoExams.push(midtermTwoPracticeThree);
} else {
    console.error(
        "Practice 3 could not be loaded.",
        practiceThreeModule
    );
}


/* FINAL EXAM */

const finalExams = [];


/* EXAMINATION STAGES */

export const examStages = [
    {
        id: "midterm-01",
        title: "Midterm 1 Preparation",
        description:
            "Develop foundational statistical knowledge, apply statistical reasoning, and complete a timed examination simulation.",
        exams: midtermOneExams
    },
    {
        id: "midterm-02",
        title: "Midterm 2 Preparation",
        description:
            "Review hypothesis testing, proportions, means, chi-square procedures, ANOVA, and statistical assumptions.",
        exams: midtermTwoExams
    },
    {
        id: "final",
        title: "Final Exam Preparation",
        description:
            "Complete comprehensive assessments covering statistical inference, linear regression, logistic regression, and interaction terms.",
        exams: finalExams
    }
];


export const practiceExams =
    examStages.flatMap(stage => stage.exams);


export function getExam(id) {
    return practiceExams.find(
        exam => exam.id === id
    ) || null;
}


/* EXAMINATION VALIDATION */

export function validateExamBank() {

    const examIds = new Set();
    const questionIds = new Set();

    const validTypes = new Set([
        "tf",
        "choice",
        "number",
        "written",
        "sketch",
        "procedure"
    ]);

    for (const stage of examStages) {

        const examNumbers = new Set();

        for (const exam of stage.exams) {

            if (!exam || !exam.id) {
                throw new Error("Missing examination ID.");
            }

            if (examIds.has(exam.id)) {
                throw new Error(
                    `Duplicate exam ID: ${exam.id}`
                );
            }

            examIds.add(exam.id);

            if (exam.stage !== stage.id) {
                throw new Error(
                    `Incorrect stage: ${exam.id}`
                );
            }

            if (![1, 2, 3].includes(exam.number)) {
                throw new Error(
                    `Invalid exam number: ${exam.id}`
                );
            }

            if (examNumbers.has(exam.number)) {
                throw new Error(
                    `Duplicate practice number: ${exam.id}`
                );
            }

            examNumbers.add(exam.number);

            if (
                exam.number !== 3 &&
                exam.durationMinutes !== null
            ) {
                throw new Error(
                    `Practice must be untimed: ${exam.id}`
                );
            }

            if (
                exam.number === 3 &&
                (
                    !Number.isFinite(exam.durationMinutes) ||
                    exam.durationMinutes <= 0
                )
            ) {
                throw new Error(
                    `Invalid examination timer: ${exam.id}`
                );
            }

            if (
                !Array.isArray(exam.questions) ||
                exam.questions.length === 0
            ) {
                throw new Error(
                    `Missing questions: ${exam.id}`
                );
            }

            let totalPoints = 0;

            for (const q of exam.questions) {

                if (!q.id || questionIds.has(q.id)) {
                    throw new Error(
                        `Invalid or duplicate question ID: ${q.id}`
                    );
                }

                questionIds.add(q.id);

                if (
                    !q.topicId ||
                    !q.section ||
                    typeof q.prompt !== "string" ||
                    !q.prompt.trim()
                ) {
                    throw new Error(
                        `Missing question properties: ${q.id}`
                    );
                }

                if (!validTypes.has(q.type)) {
                    throw new Error(
                        `Unsupported question type: ${q.type}`
                    );
                }

                if (
                    !Number.isFinite(q.points) ||
                    q.points <= 0
                ) {
                    throw new Error(
                        `Invalid question points: ${q.id}`
                    );
                }

                totalPoints += q.points;


                /* TRUE / FALSE */

                if (q.type === "tf") {

                    if (typeof q.answer !== "boolean") {
                        throw new Error(
                            `Invalid true/false answer: ${q.id}`
                        );
                    }

                    if (q.points !== (q.answer ? 1 : 2)) {
                        throw new Error(
                            `Incorrect true/false scoring: ${q.id}`
                        );
                    }
                }


                /* MULTIPLE CHOICE */

                if (q.type === "choice") {

                    if (
                        !Array.isArray(q.options) ||
                        q.options.length === 0 ||
                        !Number.isInteger(q.answer) ||
                        q.answer < 0 ||
                        q.answer >= q.options.length
                    ) {
                        throw new Error(
                            `Invalid multiple-choice question: ${q.id}`
                        );
                    }
                }


                /* NUMERICAL QUESTIONS */

                if (q.type === "number") {

                    if (!Number.isFinite(q.answer)) {
                        throw new Error(
                            `Invalid numerical answer: ${q.id}`
                        );
                    }

                    if (
                        q.tolerance !== undefined &&
                        (
                            !Number.isFinite(q.tolerance) ||
                            q.tolerance < 0
                        )
                    ) {
                        throw new Error(
                            `Invalid tolerance: ${q.id}`
                        );
                    }
                }


                /* WRITTEN AND SKETCH QUESTIONS */

                if (
                    q.type === "written" ||
                    q.type === "sketch"
                ) {

                    if (
                        !Array.isArray(q.rubric) ||
                        q.rubric.length === 0
                    ) {
                        throw new Error(
                            `Missing rubric: ${q.id}`
                        );
                    }

                    for (const criterion of q.rubric) {

                        if (
                            !criterion.label ||
                            !Number.isFinite(criterion.points) ||
                            criterion.points <= 0
                        ) {
                            throw new Error(
                                `Invalid rubric criterion: ${q.id}`
                            );
                        }
                    }

                    const rubricPoints = q.rubric.reduce(
                        (sum, item) => sum + item.points,
                        0
                    );

                    if (rubricPoints !== q.points) {
                        throw new Error(
                            `Rubric scoring mismatch: ${q.id}`
                        );
                    }
                }


                /* PROCEDURAL CORRECTION QUESTIONS */

                if (q.type === "procedure") {

                    if (
                        !Array.isArray(q.statements) ||
                        q.statements.length === 0
                    ) {
                        throw new Error(
                            `Missing procedure statements: ${q.id}`
                        );
                    }

                    for (const statement of q.statements) {

                        if (
                            typeof statement.text !== "string" ||
                            typeof statement.error !== "boolean" ||
                            typeof statement.correction !== "string"
                        ) {
                            throw new Error(
                                `Invalid procedure statement: ${q.id}`
                            );
                        }
                    }

                    const errorCount = q.statements.filter(
                        statement => statement.error
                    ).length;

                    if (q.points !== errorCount * 3) {
                        throw new Error(
                            `Procedure scoring mismatch: ${q.id}`
                        );
                    }
                }
            }

            if (totalPoints !== 100) {
                throw new Error(
                    `${exam.title} must contain 100 points. Found ${totalPoints}.`
                );
            }
        }
    }

    return true;
}