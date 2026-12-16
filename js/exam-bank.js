
/* ==================================================
   M.H. STAT
   CENTRAL EXAM REGISTRY

   Complete Examination Collection

   Midterm 1:
   - Practice 1: Foundation Check
   - Practice 2: Applied Understanding
   - Practice 3: Midterm 1 Simulation

   Midterm 2:
   - Practice 1: Inference Foundations
   - Practice 2: Applied Statistical Inference
   - Practice 3: Midterm 2 Simulation

   Final:
   - Practice 1: Comprehensive Foundations
   - Practice 2: Applied Statistical Reasoning
   - Practice 3: Final Exam Simulation
================================================== */


/* ==================================================
   MIDTERM 1 IMPORTS
================================================== */

import {
    midtermOneExams as originalMidtermOneExams
} from "../exams/midterm-01/practice-01.js";


import {
    midtermOnePracticeTwo
} from "../exams/midterm-01/practice-02.js";


import {
    midtermOnePracticeThree
} from "../exams/midterm-01/practice-03.js";


/* ==================================================
   MIDTERM 2 IMPORTS
================================================== */

import {
    midtermTwoPracticeOne
} from "../exams/midterm-02/practice-01.js";


import {
    midtermTwoPracticeTwo
} from "../exams/midterm-02/practice-02.js";


import * as midtermTwoPracticeThreeModule
    from "../exams/midterm-02/practice-03-v2.js";


/* ==================================================
   FINAL EXAM IMPORTS
================================================== */

import * as finalPracticeOneModule
    from "../exams/final/practice-01.js";


import * as finalPracticeTwoModule
    from "../exams/final/practice-02.js";


import * as finalPracticeThreeModule
    from "../exams/final/practice-03.js";


/* ==================================================
   RESOLVE MODULE EXPORTS
================================================== */

function resolveExamModule(
    module,
    namedExport,
    description
) {

    const exam =
        module[namedExport] ||
        module.default;

    if (!exam) {

        throw new Error(

            `Unable to locate the examination export ` +
            `for ${description}. ` +
            `Check that the source file is complete and saved.`
        );
    }

    return exam;
}


/* ==================================================
   MIDTERM 1 EXAMINATIONS
================================================== */

const midtermOnePracticeOne =
    originalMidtermOneExams.find(

        exam => exam.number === 1
    );


if (!midtermOnePracticeOne) {

    throw new Error(

        "Midterm 1 Practice 1 could not be located."
    );
}


const midtermOneExams = [

    midtermOnePracticeOne,

    midtermOnePracticeTwo,

    midtermOnePracticeThree
];


/* ==================================================
   MIDTERM 2 EXAMINATIONS
================================================== */

const midtermTwoPracticeThree = resolveExamModule(

    midtermTwoPracticeThreeModule,

    "midtermTwoPracticeThree",

    "Midterm 2 Practice 3"
);


const midtermTwoExams = [

    midtermTwoPracticeOne,

    midtermTwoPracticeTwo,

    midtermTwoPracticeThree
];


/* ==================================================
   FINAL EXAMINATIONS
================================================== */

const finalPracticeOne = resolveExamModule(

    finalPracticeOneModule,

    "finalPracticeOne",

    "Final Exam Practice 1"
);


const finalPracticeTwo = resolveExamModule(

    finalPracticeTwoModule,

    "finalPracticeTwo",

    "Final Exam Practice 2"
);


const finalPracticeThree = resolveExamModule(

    finalPracticeThreeModule,

    "finalPracticeThree",

    "Final Exam Practice 3"
);


const finalExams = [

    finalPracticeOne,

    finalPracticeTwo,

    finalPracticeThree
];


/* ==================================================
   EXAMINATION STAGES
================================================== */

export const examStages = [

    {

        id: "midterm-01",

        title: "Midterm 1 Preparation",

        description:
            "Develop foundational statistical knowledge, interpret graphical displays, evaluate statistical study design, understand sampling and uncertainty, and prepare for a timed examination simulation.",

        exams: midtermOneExams
    },

    {

        id: "midterm-02",

        title: "Midterm 2 Preparation",

        description:
            "Develop statistical inference skills through hypothesis testing, proportions, means, chi-square procedures, ANOVA, procedural corrections, and test-statistic distribution sketches.",

        exams: midtermTwoExams
    },

    {

        id: "final",

        title: "Final Exam Preparation",

        description:
            "Prepare for the cumulative STAT 311 final through targeted review of both midterms, linear and logistic regression, confidence and prediction intervals, coefficient interpretation, interaction terms, and comprehensive statistical reasoning.",

        exams: finalExams
    }
];


/* ==================================================
   COMPLETE EXAMINATION COLLECTION
================================================== */

export const practiceExams = examStages.flatMap(

    stage => stage.exams
);


/* ==================================================
   FIND AN EXAMINATION BY ID
================================================== */

export function getExam(id) {

    return practiceExams.find(

        exam => exam.id === id

    ) || null;
}


/* ==================================================
   EXAMINATION BANK VALIDATION
================================================== */

export function validateExamBank() {

    const examIds = new Set();

    const questionIds = new Set();

    const validQuestionTypes = new Set([

        "tf",

        "choice",

        "number",

        "written",

        "sketch",

        "procedure"
    ]);


    /* ==============================================
       VALIDATE EXAMINATION STAGES
    ============================================== */

    for (const stage of examStages) {

        if (!Array.isArray(stage.exams)) {

            throw new Error(

                `Invalid examination collection: ${stage.id}`
            );
        }

        if (stage.exams.length !== 3) {

            throw new Error(

                `Stage ${stage.id} must contain three examinations. ` +
                `Found ${stage.exams.length}.`
            );
        }

        const examNumbers = new Set();


        /* ==========================================
           VALIDATE EXAMINATIONS
        ========================================== */

        for (const exam of stage.exams) {


            /* --------------------------------------
               Identity
            -------------------------------------- */

            if (!exam || !exam.id) {

                throw new Error(

                    `Missing examination ID in ${stage.id}.`
                );
            }


            if (examIds.has(exam.id)) {

                throw new Error(

                    `Duplicate examination ID: ${exam.id}`
                );
            }


            examIds.add(exam.id);


            if (exam.stage !== stage.id) {

                throw new Error(

                    `Incorrect examination stage: ${exam.id}`
                );
            }


            if (![1, 2, 3].includes(exam.number)) {

                throw new Error(

                    `Invalid examination number: ${exam.id}`
                );
            }


            if (examNumbers.has(exam.number)) {

                throw new Error(

                    `Duplicate examination number in ${stage.id}: ` +
                    `${exam.number}`
                );
            }


            examNumbers.add(exam.number);


            if (
                typeof exam.title !== "string" ||
                !exam.title.trim()
            ) {

                throw new Error(

                    `Missing examination title: ${exam.id}`
                );
            }


            /* --------------------------------------
               Time limit
            -------------------------------------- */

            if (
                exam.number !== 3 &&
                exam.durationMinutes !== null
            ) {

                throw new Error(

                    `Practice ${exam.number} must be untimed: ` +
                    `${exam.id}`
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

                    `Invalid examination time limit: ${exam.id}`
                );
            }


            /* --------------------------------------
               Question collection
            -------------------------------------- */

            if (
                !Array.isArray(exam.questions) ||
                exam.questions.length === 0
            ) {

                throw new Error(

                    `No questions found in ${exam.id}`
                );
            }


            let totalPoints = 0;


            /* ======================================
               VALIDATE INDIVIDUAL QUESTIONS
            ====================================== */

            for (const question of exam.questions) {


                /* ----------------------------------
                   Question identity
                ---------------------------------- */

                if (!question.id) {

                    throw new Error(

                        `A question in ${exam.id} is missing an ID.`
                    );
                }


                if (questionIds.has(question.id)) {

                    throw new Error(

                        `Duplicate question ID: ${question.id}`
                    );
                }


                questionIds.add(question.id);


                /* ----------------------------------
                   Required properties
                ---------------------------------- */

                if (!question.topicId) {

                    throw new Error(

                        `Missing topic ID: ${question.id}`
                    );
                }


                if (!question.section) {

                    throw new Error(

                        `Missing question section: ${question.id}`
                    );
                }


                if (
                    typeof question.prompt !== "string" ||
                    !question.prompt.trim()
                ) {

                    throw new Error(

                        `Missing question prompt: ${question.id}`
                    );
                }


                if (
                    !validQuestionTypes.has(question.type)
                ) {

                    throw new Error(

                        `Unsupported question type: ${question.type}`
                    );
                }


                if (
                    !Number.isFinite(question.points) ||
                    question.points <= 0
                ) {

                    throw new Error(

                        `Invalid question points: ${question.id}`
                    );
                }


                totalPoints += question.points;


                /* ==================================
                   TRUE / FALSE QUESTIONS
                ================================== */

                if (question.type === "tf") {

                    if (
                        typeof question.answer !== "boolean"
                    ) {

                        throw new Error(

                            `Invalid true/false answer: ${question.id}`
                        );
                    }


                    const expectedPoints =
                        question.answer ? 1 : 2;


                    if (
                        question.points !== expectedPoints
                    ) {

                        throw new Error(

                            `Incorrect true/false scoring: ${question.id}`
                        );
                    }
                }


                /* ==================================
                   MULTIPLE-CHOICE QUESTIONS
                ================================== */

                if (question.type === "choice") {

                    if (
                        !Array.isArray(question.options) ||
                        question.options.length === 0
                    ) {

                        throw new Error(

                            `Missing answer options: ${question.id}`
                        );
                    }


                    if (
                        !Number.isInteger(question.answer) ||
                        question.answer < 0 ||
                        question.answer >= question.options.length
                    ) {

                        throw new Error(

                            `Invalid answer index: ${question.id}`
                        );
                    }
                }


                /* ==================================
                   NUMERICAL QUESTIONS
                ================================== */

                if (question.type === "number") {

                    if (
                        !Number.isFinite(question.answer)
                    ) {

                        throw new Error(

                            `Invalid numerical answer: ${question.id}`
                        );
                    }


                    if (
                        question.tolerance !== undefined &&
                        (
                            !Number.isFinite(question.tolerance) ||
                            question.tolerance < 0
                        )
                    ) {

                        throw new Error(

                            `Invalid numerical tolerance: ${question.id}`
                        );
                    }
                }


                /* ==================================
                   WRITTEN AND SKETCH QUESTIONS
                ================================== */

                if (
                    question.type === "written" ||
                    question.type === "sketch"
                ) {

                    if (
                        !Array.isArray(question.rubric) ||
                        question.rubric.length === 0
                    ) {

                        throw new Error(

                            `Missing grading rubric: ${question.id}`
                        );
                    }


                    for (const criterion of question.rubric) {

                        if (
                            typeof criterion.label !== "string" ||
                            !criterion.label.trim() ||
                            !Number.isFinite(criterion.points) ||
                            criterion.points <= 0
                        ) {

                            throw new Error(

                                `Invalid rubric criterion: ${question.id}`
                            );
                        }
                    }


                    const rubricTotal =
                        question.rubric.reduce(

                            (sum, criterion) =>
                                sum + criterion.points,

                            0
                        );


                    if (rubricTotal !== question.points) {

                        throw new Error(

                            `Rubric mismatch: ${question.id}. ` +
                            `Expected ${question.points}, ` +
                            `found ${rubricTotal}.`
                        );
                    }
                }


                /* ==================================
                   PROCEDURAL CORRECTION QUESTIONS
                ================================== */

                if (question.type === "procedure") {

                    if (
                        !Array.isArray(question.statements) ||
                        question.statements.length === 0
                    ) {

                        throw new Error(

                            `Missing procedure statements: ${question.id}`
                        );
                    }


                    for (
                        const statement of question.statements
                    ) {

                        if (
                            typeof statement.text !== "string" ||
                            typeof statement.error !== "boolean" ||
                            typeof statement.correction !== "string"
                        ) {

                            throw new Error(

                                `Invalid procedure statement: ${question.id}`
                            );
                        }
                    }


                    const errorCount =
                        question.statements.filter(

                            statement => statement.error

                        ).length;


                    if (
                        question.points !== errorCount * 3
                    ) {

                        throw new Error(

                            `Procedure scoring mismatch: ${question.id}`
                        );
                    }
                }
            }


            /* ======================================
               VALIDATE EXAMINATION TOTAL
            ====================================== */

            if (totalPoints !== 100) {

                throw new Error(

                    `Examination "${exam.title}" must contain ` +
                    `exactly 100 points. Found ${totalPoints}.`
                );
            }
        }
    }


    /* ==============================================
       VALIDATE COMPLETE COLLECTION
    ============================================== */

    if (practiceExams.length !== 9) {

        throw new Error(

            `The complete examination bank must contain ` +
            `nine examinations. Found ${practiceExams.length}.`
        );
    }


    return true;
}


/* ==================================================
   END OF CENTRAL EXAM REGISTRY
================================================== */
