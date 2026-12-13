
/* ============================================
   M.H. STAT — EXAM GRADING ENGINE
============================================ */

export const totalPoints = exam =>
    exam.questions.reduce((sum, q) => sum + q.points, 0);

export function automaticGrade(q, response = {}) {

    switch (q.type) {

        case "choice":
            return Number.isInteger(response.choice)
                && response.choice === q.answer
                ? q.points : 0;

        case "number": {
            const value = String(response.value ?? "").trim();

            if (!value || !Number.isFinite(Number(value))) {
                return 0;
            }

            return Math.abs(Number(value) - q.answer)
                <= (q.tolerance ?? 0.001)
                ? q.points : 0;
        }

        case "tf":
            return response.choice === q.answer ? 1 : 0;

        case "procedure":
            return q.statements.reduce((sum, statement, index) => {
                const flagged = response.flags?.[index];

                if (!flagged) return sum;

                return sum + (statement.error ? 1 : -1);
            }, 0);

        default:
            return 0;
    }
}

export function manualCriteria(q, response = {}) {

    if (q.type === "tf") {

        if (
            q.answer === false &&
            response.choice === false &&
            response.text?.trim()
        ) {
            return [{
                label: q.explanation,
                points: 1
            }];
        }

        return [];
    }

    if (q.type === "procedure") {

        return q.statements.flatMap((statement, index) => {

            if (
                !statement.error ||
                !response.flags?.[index] ||
                !response.corrections?.[index]?.trim()
            ) {
                return [];
            }

            return [{
                label: `Statement ${index + 1}: ${statement.correction}`,
                points: 2
            }];
        });
    }

    if (q.type === "written" || q.type === "sketch") {

        const hasResponse =
            response.text?.trim() ||
            response.strokes?.some(stroke => stroke.points?.length);

        return hasResponse ? (q.rubric || []) : [];
    }

    return [];
}

export function gradeQuestion(q, response = {}, assessment) {

    const automatic = automaticGrade(q, response);

    const criteria = manualCriteria(q, response);

    const selected = assessment?.criteria || [];

    const reviewed =
        criteria.length === 0 ||
        assessment?.confirmed === true;

    const manual = reviewed
        ? criteria.reduce((sum, item, index) =>
            sum + (selected.includes(index) ? item.points : 0), 0)
        : 0;

    return {
        questionId: q.id,
        topicId: q.topicId,
        type: q.type,
        section: q.section,
        possible: q.points,
        earned: Math.max(0, Math.min(q.points, automatic + manual)),
        automatic,
        manual,
        pending: !reviewed,
        reviewer: assessment?.reviewer || null
    };
}

export function isAnswered(q, response = {}) {

    switch (q.type) {

        case "choice":
            return Number.isInteger(response.choice);

        case "tf":
            return typeof response.choice === "boolean" &&
                (
                    response.choice === true ||
                    Boolean(response.text?.trim())
                );

        case "number":
            return String(response.value ?? "").trim() !== "";

        case "written":
            return Boolean(response.text?.trim());

        case "sketch":
            return Boolean(
                response.text?.trim() &&
                response.strokes?.some(stroke => stroke.points?.length)
            );

        case "procedure":
            return response.completed === true;

        default:
            return false;
    }
}

export function gradeExam(exam, attempt) {

    const results = exam.questions.map(q =>
        gradeQuestion(
            q,
            attempt.answers[q.id],
            attempt.assessments[q.id]
        )
    );

    const possible = totalPoints(exam);

    const earned = results.reduce(
        (sum, item) => sum + item.earned, 0
    );

    const pending = results.filter(item => item.pending).length;

    return {
        results,
        earned,
        possible,
        pending,
        percentage: possible ? earned / possible * 100 : 0,
        complete: pending === 0
    };
}

export function aggregateResults(results, field) {

    const groups = new Map();

    results
        .filter(result => !result.pending)
        .forEach(result => {

            const key = result[field];

            if (!key) return;

            const group = groups.get(key) || {
                key,
                earned: 0,
                possible: 0,
                count: 0
            };

            group.earned += result.earned;
            group.possible += result.possible;
            group.count++;

            groups.set(key, group);
        });

    return [...groups.values()]
        .map(group => ({
            ...group,
            percentage: group.possible
                ? group.earned / group.possible * 100
                : 0
        }))
        .sort((a, b) => a.percentage - b.percentage);
}

export function classifyTopic(group) {

    if (group.count < 3) {
        return {
            label: "Insufficient evidence",
            color: "neutral"
        };
    }

    if (group.percentage < 60) {
        return {
            label: "Priority review",
            color: "red"
        };
    }

    if (group.percentage < 80) {
        return {
            label: "Needs practice",
            color: "yellow"
        };
    }

    return {
        label: "Strong understanding",
        color: "green"
    };
}
