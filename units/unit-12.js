
/* ==================================================
   M.H. STAT
   UNIT 12 — LOGISTIC REGRESSION: FINAL EXAM MASTERY

   Instructor-aligned final exam preparation.

   10 lessons
   30 mastery questions
   10 interactive activities
   Progressive cheat sheet
================================================== */


/* ==================================================
   SHARED MATHEMATICAL HELPERS
================================================== */

const sigmoid = eta => {

    if (eta >= 0) {
        return 1 / (1 + Math.exp(-eta));
    }

    const e = Math.exp(eta);

    return e / (1 + e);
};

const odds = p => p / (1 - p);

const logit = p => Math.log(odds(p));

const oddsToProbability = o => o / (1 + o);

const fmt = (value, digits = 3) =>
    Number(value).toFixed(digits);

const percent = (value, digits = 2) =>
    `${(value * 100).toFixed(digits)}%`;

const signed = (value, digits = 2) =>
    `${value >= 0 ? "+" : ""}${fmt(value, digits)}`;


/* ==================================================
   QUESTION AND CHEAT SHEET HELPERS
================================================== */

const mc = (
    question,
    options,
    answer,
    explanation
) => ({
    question,
    options,
    answer,
    explanation
});

const numeric = (
    question,
    answer,
    explanation,
    tolerance = 0.01
) => ({
    type: "number",
    question,
    answer,
    tolerance,
    explanation
});

const formula = (
    name,
    equation,
    when,
    variables,
    scenario,
    steps,
    interpretation
) => ({
    name,
    equation,
    when,
    variables: variables.map(([symbol, meaning]) => ({
        symbol,
        meaning
    })),
    example: {
        scenario,
        steps,
        interpretation
    }
});

const sheet = (
    summary,
    keyPoints,
    formulas,
    example,
    commonMistake
) => ({
    summary,
    keyPoints,
    formulas,
    example,
    commonMistake
});


/* ==================================================
   VISUAL DESIGN
================================================== */

const palette = {
    purple: "#a18bd1",
    blue: "#829fc9",
    green: "#68a987",
    yellow: "#d4ad68",
    red: "#cf7272",
    muted: "#9898a7",
    border: "#41414c",
    background: "#1c1c23",
    panel: "#25252d",
    text: "#e7e7ec"
};

function element(tag, text, styles = {}) {

    const node = document.createElement(tag);

    if (text !== undefined) {
        node.textContent = text;
    }

    Object.assign(node.style, styles);

    return node;
}

function activityPanel(container, title, description) {

    const panel = element("div", undefined, {
        padding: "18px",
        background: palette.background,
        border: `1px solid ${palette.border}`,
        borderRadius: "9px",
        margin: "16px 0",
        display: "flex",
        flexDirection: "column",
        gap: "14px"
    });

    panel.append(

        element("h3", title, {
            color: palette.purple,
            margin: "0"
        }),

        element("p", description, {
            color: palette.muted,
            fontSize: "13px",
            lineHeight: "1.7",
            margin: "0"
        })
    );

    container.append(panel);

    return panel;
}

function resultBox(container) {

    const output = element("div", undefined, {
        padding: "14px",
        background: palette.panel,
        borderLeft: `3px solid ${palette.purple}`,
        borderRadius: "6px",
        whiteSpace: "pre-wrap",
        overflowWrap: "anywhere",
        lineHeight: "1.8"
    });

    container.append(output);

    return output;
}

function slider(
    container,
    label,
    min,
    max,
    value,
    step,
    onChange
) {

    const wrapper = element("label", undefined, {
        display: "flex",
        flexDirection: "column",
        gap: "8px"
    });

    const header = element("div", undefined, {
        display: "flex",
        justifyContent: "space-between",
        gap: "12px"
    });

    const output = element("strong", String(value), {
        color: palette.purple
    });

    header.append(
        element("span", label),
        output
    );

    const input = element("input");

    input.type = "range";
    input.min = min;
    input.max = max;
    input.value = value;
    input.step = step;

    input.style.width = "100%";
    input.style.accentColor = palette.purple;

    input.addEventListener("input", () => {

        const v = Number(input.value);

        output.textContent = String(v);

        onChange(v);
    });

    wrapper.append(header, input);
    container.append(wrapper);

    return input;
}

function choiceButtons(container, options, onChange) {

    const row = element("div", undefined, {
        display: "flex",
        flexWrap: "wrap",
        gap: "8px"
    });

    const buttons = [];

    options.forEach((option, index) => {

        const button = element("button", option, {
            padding: "9px 14px",
            border: `1px solid ${palette.border}`,
            borderRadius: "6px",
            background: palette.panel,
            color: palette.text,
            cursor: "pointer",
            font: "inherit"
        });

        button.type = "button";

        button.addEventListener("click", () => {

            buttons.forEach((item, i) => {

                item.style.borderColor =
                    i === index
                        ? palette.purple
                        : palette.border;

                item.style.background =
                    i === index
                        ? "#403452"
                        : palette.panel;

                item.setAttribute(
                    "aria-pressed",
                    String(i === index)
                );
            });

            onChange(index);
        });

        buttons.push(button);
        row.append(button);
    });

    buttons.forEach((item, i) => {
        item.setAttribute("aria-pressed", String(i === 0));
    });

    if (buttons[0]) {
        buttons[0].style.borderColor = palette.purple;
        buttons[0].style.background = "#403452";
    }

    container.append(row);

    return buttons;
}


/* ==================================================
   GRAPHING HELPERS
================================================== */

function svgElement(tag, attributes = {}, text) {

    const node = document.createElementNS(
        "http://www.w3.org/2000/svg",
        tag
    );

    Object.entries(attributes).forEach(([key, value]) => {
        node.setAttribute(key, value);
    });

    if (text !== undefined) {
        node.textContent = text;
    }

    return node;
}

function createSVG(container) {

    const svg = svgElement("svg", {
        viewBox: "0 0 600 340",
        width: "100%",
        role: "img",
        "aria-label": "Interactive logistic regression graph"
    });

    svg.style.display = "block";
    svg.style.maxWidth = "700px";
    svg.style.margin = "0 auto";

    container.append(svg);

    return svg;
}

function axes(
    svg,
    xLabel,
    yLabel,
    xMin = 0,
    xMax = 30,
    yMin = 0,
    yMax = 1
) {

    svg.replaceChildren();

    const left = 65;
    const right = 555;
    const top = 35;
    const bottom = 280;

    const sx = x =>
        left + (x - xMin) / (xMax - xMin) * (right - left);

    const sy = y =>
        bottom - (y - yMin) / (yMax - yMin) * (bottom - top);

    for (let i = 0; i <= 5; i++) {

        const x = xMin + (xMax - xMin) * i / 5;

        const y = yMin + (yMax - yMin) * i / 5;

        svg.append(

            svgElement("line", {
                x1: left,
                x2: right,
                y1: sy(y),
                y2: sy(y),
                stroke: palette.border,
                opacity: ".6"
            }),

            svgElement("text", {
                x: left - 10,
                y: sy(y) + 4,
                fill: palette.muted,
                "font-size": 12,
                "text-anchor": "end"
            }, Number(y.toFixed(2))),

            svgElement("text", {
                x: sx(x),
                y: bottom + 20,
                fill: palette.muted,
                "font-size": 12,
                "text-anchor": "middle"
            }, Number(x.toFixed(2)))
        );
    }

    svg.append(

        svgElement("path", {
            d: `M${left} ${top} V${bottom} H${right}`,
            stroke: palette.muted,
            fill: "none"
        }),

        svgElement("text", {
            x: 310,
            y: 325,
            fill: palette.muted,
            "font-size": 13,
            "text-anchor": "middle"
        }, xLabel),

        svgElement("text", {
            x: 17,
            y: 160,
            transform: "rotate(-90 17 160)",
            fill: palette.muted,
            "font-size": 13,
            "text-anchor": "middle"
        }, yLabel)
    );

    return { sx, sy };
}

function curve(
    svg,
    sx,
    sy,
    fn,
    min,
    max,
    color,
    dashed = false
) {

    const points = Array.from(
        { length: 161 },
        (_, i) => {

            const x = min + (max - min) * i / 160;

            return `${i === 0 ? "M" : "L"}${sx(x)},${sy(fn(x))}`;
        }
    );

    svg.append(
        svgElement("path", {
            d: points.join(" "),
            stroke: color,
            "stroke-width": 3,
            "stroke-dasharray": dashed ? "6 5" : "none",
            fill: "none"
        })
    );
}

function point(svg, sx, sy, x, y, color) {

    svg.append(
        svgElement("circle", {
            cx: sx(x),
            cy: sy(y),
            r: 5,
            fill: color
        })
    );
}

function guide(svg, sx, sy, x, y, color, bottom = 0) {

    svg.append(
        svgElement("path", {
            d: `M${sx(x)} ${sy(bottom)} V${sy(y)}`,
            fill: "none",
            stroke: color,
            "stroke-dasharray": "4 4",
            "stroke-width": 2
        })
    );
}

function legend(container, entries) {

    const row = element("div", undefined, {
        display: "flex",
        flexWrap: "wrap",
        gap: "14px"
    });

    entries.forEach(([color, text]) => {

        row.append(
            element("span", `● ${text}`, {
                color,
                fontSize: "12px"
            })
        );
    });

    container.append(row);
}

function probabilityBar(container, label, color) {

    const wrapper = element("div", undefined, {
        display: "flex",
        flexDirection: "column",
        gap: "6px"
    });

    const header = element("div", undefined, {
        display: "flex",
        justifyContent: "space-between"
    });

    const output = element("strong", "0%");

    header.append(
        element("span", label),
        output
    );

    const track = element("div", undefined, {
        height: "10px",
        borderRadius: "8px",
        overflow: "hidden",
        background: palette.border
    });

    const fill = element("div", undefined, {
        width: "0%",
        height: "100%",
        background: color,
        borderRadius: "8px"
    });

    track.append(fill);
    wrapper.append(header, track);
    container.append(wrapper);

    return value => {

        fill.style.width =
            `${Math.max(0, Math.min(1, value)) * 100}%`;

        output.textContent = percent(value);
    };
}


/* ==================================================
   LESSON 12.1
   LINEAR VS. LOGISTIC REGRESSION
================================================== */

const lesson01 = {

    id: "u12-linear-vs-logistic",
    number: "12.1",

    title: "Linear vs. Logistic Regression",

    icon: "trend",
    theme: "purple",

    explanation: `
Linear regression and logistic regression describe relationships between explanatory variables and a response variable.

Their main difference concerns the type of response being modeled.

Ordinary linear regression is commonly used for numerical responses, such as house prices, exam scores, or running times.

It models the conditional mean of the response as a linear function of predictors.

Logistic regression is commonly used for binary responses, such as winning or losing, making or missing a basketball shot, or belonging to a particular species.

The binary outcome is usually encoded as:

Y = 1 for the event of interest.
Y = 0 otherwise.

Because Y is binary, its conditional mean is the probability of the event:

E(Y | X = x) = P(Y = 1 | X = x).

An ordinary linear equation can produce values below zero or above one. Such values cannot represent valid probabilities.

Logistic regression addresses this problem by modeling the log-odds of the event as a linear function of the predictors.

The sigmoid transformation converts that linear predictor into a valid probability.

Unlike the classical normal linear regression model, logistic regression typically assumes a Bernoulli response at a given predictor combination.

Its conditional variance is p(1 − p), which changes with the probability.

FINAL EXAM FOCUS:

Be able to compare the response variables, equations, conditional distributions, predictions, and interpretations of coefficients in both models.
`,

    formula: "Linear: E(Y | X) = β₀ + β₁X; Logistic: log[p/(1 − p)] = β₀ + β₁X",

    example: `
Suppose we want to predict basketball performance.

Question A:
What is a player's expected number of points?

The response is numerical. A linear regression model may be appropriate.

Question B:
What is the probability that the player's next shot is successful?

The response is binary. Logistic regression is appropriate.

A linear probability model might predict:

p = 1.2 − 0.05x.

At x = 0, the prediction is 1.2.

At x = 30, the prediction is −0.3.

Neither is a valid probability.

A logistic regression model such as:

log[p/(1 − p)] = 3 − 0.2x

produces probabilities strictly between zero and one for every finite predictor value.
`,

    remember: `
Linear regression models a numerical conditional mean directly.

Logistic regression models binary-event log-odds.

The sigmoid transformation produces valid probabilities.

Regression coefficients have different meanings in the two models.
`,

    activity(container) {

        const panel = activityPanel(
            container,
            "Compare the two regression models",
            "Explore how an ordinary linear probability model and a logistic model behave as shot distance increases."
        );

        let x = 15;

        const svg = createSVG(panel);

        legend(panel, [
            [palette.blue, "Illustrative linear probability model"],
            [palette.purple, "Logistic regression"]
        ]);

        const output = resultBox(panel);

        function draw() {

            const { sx, sy } = axes(
                svg,
                "Shot distance (feet)",
                "Predicted value",
                0, 30, -0.4, 1.4
            );

            [0, 1].forEach(y => {

                svg.append(
                    svgElement("line", {
                        x1: sx(0),
                        x2: sx(30),
                        y1: sy(y),
                        y2: sy(y),
                        stroke: palette.red,
                        "stroke-dasharray": "5 5",
                        opacity: ".7"
                    })
                );
            });

            const linear = v => 1.2 - 0.05 * v;

            const logistic = v => sigmoid(3 - 0.2 * v);

            curve(svg, sx, sy, linear, 0, 30, palette.blue);

            curve(svg, sx, sy, logistic, 0, 30, palette.purple);

            point(svg, sx, sy, x, linear(x), palette.blue);

            point(svg, sx, sy, x, logistic(x), palette.purple);

            output.textContent = [
                `Distance = ${x} feet`,
                "",
                `Linear prediction = ${fmt(linear(x))}`,
                `Logistic prediction = ${fmt(logistic(x))}`,
                "",
                linear(x) < 0 || linear(x) > 1
                    ? "The linear prediction falls outside the valid probability range."
                    : "Both predictions are currently within the probability range.",
                "",
                "The logistic prediction remains between zero and one."
            ].join("\n");
        }

        slider(panel, "Shot distance", 0, 30, x, 1, value => {
            x = value;
            draw();
        });

        draw();
    },

    questions: [

        mc(
            "Which response variable is most appropriate for ordinary binary logistic regression?",
            [
                "A player's total points scored.",
                "A player's height in centimeters.",
                "Whether a particular shot is made or missed.",
                "A player's average running speed."
            ],
            2,
            "Logistic regression is appropriate for binary outcomes, such as a successful or unsuccessful shot."
        ),

        mc(
            "What does logistic regression model as a linear function of its predictors?",
            [
                "The probability directly.",
                "The log-odds of the event.",
                "The conditional standard deviation.",
                "The observed binary outcome exactly."
            ],
            1,
            "The linear predictor equals the modeled log-odds. The sigmoid transforms it into a probability."
        ),

        mc(
            "Why is ordinary linear regression generally unsuitable for modeling binary-event probabilities?",
            [
                "Its predictions may fall below zero or above one.",
                "It cannot contain numerical predictors.",
                "Its coefficients must always be positive.",
                "It cannot include categorical predictors."
            ],
            0,
            "An unrestricted linear equation may produce invalid probabilities."
        )
    ],

    cheatSheet: sheet(

        "Logistic regression models the probability of a binary event through a linear model for its log-odds.",

        [
            "Linear regression: numerical response.",
            "Binary logistic regression: response coded 0 or 1.",
            "Logistic predictions are bounded between zero and one.",
            "The modeled log-odds are linear in the included predictor terms.",
            "A Bernoulli response has conditional variance p(1 − p)."
        ],

        [
            formula(
                "Conditional mean of a binary response",
                "E(Y | X = x) = P(Y = 1 | X = x) = p",
                "Use when interpreting the expected value of a binary response.",
                [
                    ["Y", "Binary response coded zero or one"],
                    ["X", "Explanatory variable"],
                    ["p", "Conditional probability of the event"]
                ],
                "The probability of a successful shot is 0.70.",
                [
                    "Y = 1 for success and 0 for failure.",
                    "E(Y | X = x) = 1(0.70) + 0(0.30).",
                    "E(Y | X = x) = 0.70."
                ],
                "The expected binary response equals the probability of success."
            ),

            formula(
                "Bernoulli conditional variance",
                "Var(Y | X = x) = p(1 − p)",
                "Use when describing variability of binary outcomes.",
                [
                    ["p", "Conditional probability of success"],
                    ["1 − p", "Conditional probability of failure"]
                ],
                "The conditional success probability is 0.70.",
                [
                    "Var(Y | X = x) = 0.70(0.30).",
                    "Variance = 0.21."
                ],
                "Binary-response variability depends on its probability."
            )
        ],

        "A numerical performance score may be modeled with linear regression, whereas a success/failure outcome can be modeled with logistic regression.",

        "Do not interpret the logistic linear predictor itself as a probability."
    )
};


/* ==================================================
   LESSON 12.2
   PROBABILITY, ODDS AND LOG-ODDS
================================================== */

const lesson02 = {

    id: "u12-three-scales",
    number: "12.2",

    title: "Probability, Odds and Log-Odds",

    icon: "ratio",
    theme: "blue",

    explanation: `
Probability, odds, and log-odds describe the same underlying likelihood on different mathematical scales.

PROBABILITY

Probability compares the chance of an event with the entire set of possible outcomes.

Its range is zero to one.

For a binary outcome, if p is the probability of success, then 1 − p is the probability of failure.

ODDS

Odds compare the probability of success with the probability of failure.

Odds = p/(1 − p).

Odds can range from zero to arbitrarily large positive values.

Odds greater than one mean success is more likely than failure.

Odds equal to one mean success and failure are equally likely.

Odds below one mean failure is more likely than success.

LOG-ODDS

Log-odds are the natural logarithm of the odds.

Log-odds = ln[p/(1 − p)].

For probabilities strictly between zero and one, log-odds can take any real value.

Positive log-odds correspond to probabilities greater than 0.5.

Zero log-odds correspond to probability 0.5.

Negative log-odds correspond to probabilities below 0.5.

FINAL EXAM FOCUS:

Always identify which scale an equation or coefficient uses before interpreting it.
`,

    formula: "Odds = p/(1 − p); Log-odds = ln[p/(1 − p)]",

    example: `
A basketball player makes 75% of their free throws.

Probability:

p = 0.75.

Probability of failure:

1 − p = 0.25.

Odds:

0.75/0.25 = 3.

Interpretation:

The odds of making the shot are 3 to 1.

Log-odds:

ln(3) ≈ 1.099.

These values describe the same likelihood:

Probability = 0.75
Odds = 3
Log-odds ≈ 1.099

Notice that 3 is not a probability. It is a ratio of success probability to failure probability.
`,

    remember: `
Probability: 0 to 1.

Odds: 0 to infinity, with infinity understood as a limiting value.

Log-odds: any real number for probabilities between 0 and 1.

p = 0.5 corresponds to odds = 1 and log-odds = 0.
`,

    activity(container) {

        const panel = activityPanel(
            container,
            "Three-scale explorer",
            "Adjust the probability and observe the corresponding odds and log-odds."
        );

        let p = 0.75;

        const success = probabilityBar(
            panel, "Probability of success", palette.green
        );

        const failure = probabilityBar(
            panel, "Probability of failure", palette.red
        );

        const output = resultBox(panel);

        function update() {

            success(p);
            failure(1 - p);

            output.textContent = [
                `Probability = ${fmt(p, 2)}`,
                `Failure probability = ${fmt(1 - p, 2)}`,
                "",
                `Odds = ${fmt(p, 2)} / ${fmt(1 - p, 2)}`,
                `Odds = ${fmt(odds(p))}`,
                "",
                `Log-odds = ln(${fmt(odds(p))})`,
                `Log-odds = ${fmt(logit(p))}`,
                "",
                p > 0.5
                    ? "Success is more likely than failure."
                    : p < 0.5
                        ? "Failure is more likely than success."
                        : "Success and failure are equally likely."
            ].join("\n");
        }

        slider(panel, "Probability", 0.01, 0.99, p, 0.01, value => {
            p = value;
            update();
        });

        update();
    },

    questions: [

        numeric(
            "If the probability of winning a game is 0.80, calculate the odds of winning.",
            4,
            "Odds = 0.80/(1 − 0.80) = 0.80/0.20 = 4."
        ),

        mc(
            "A log-odds value of zero corresponds to which probability?",
            ["0", "0.25", "0.50", "1"],
            2,
            "Log-odds zero means odds = e⁰ = 1, corresponding to probability 1/(1 + 1) = 0.5."
        ),

        mc(
            "What does a negative log-odds value imply?",
            [
                "The probability is negative.",
                "The odds are negative.",
                "The event is impossible.",
                "The event probability is less than 0.5."
            ],
            3,
            "Negative log-odds correspond to positive odds below one and a probability below 0.5."
        )
    ],

    cheatSheet: sheet(

        "Probability, odds, and log-odds express likelihood on different scales.",

        [
            "Probability is a proportion of all possible outcomes.",
            "Odds compare success probability with failure probability.",
            "Log-odds are the natural logarithm of odds.",
            "Odds = 1 corresponds to p = 0.5.",
            "Log-odds = 0 corresponds to p = 0.5."
        ],

        [
            formula(
                "Probability to odds",
                "Odds = p/(1 − p)",
                "Use to express the likelihood of success relative to failure.",
                [
                    ["p", "Probability of success"],
                    ["1 − p", "Probability of failure"],
                    ["Odds", "Success-to-failure probability ratio"]
                ],
                "A player has a 75% chance of making a shot.",
                [
                    "p = 0.75.",
                    "1 − p = 0.25.",
                    "Odds = 0.75/0.25 = 3."
                ],
                "The odds of success are 3 to 1."
            ),

            formula(
                "Probability to log-odds",
                "logit(p) = ln[p/(1 − p)]",
                "Use when converting a probability to the scale modeled by logistic regression.",
                [
                    ["p", "Probability strictly between zero and one"],
                    ["ln", "Natural logarithm"],
                    ["logit(p)", "Log-odds"]
                ],
                "The probability of an event is 0.75.",
                [
                    "Odds = 0.75/0.25 = 3.",
                    "Log-odds = ln(3).",
                    "Log-odds ≈ 1.099."
                ],
                "The positive log-odds indicate that success is more likely than failure."
            )
        ],

        "Probability 0.75, odds 3, and log-odds 1.099 describe the same likelihood.",

        "Odds of 3 do not mean a 300% probability."
    )
};


/* ==================================================
   LESSON 12.3
   CONVERTING BETWEEN SCALES
================================================== */

const lesson03 = {

    id: "u12-scale-conversions",
    number: "12.3",

    title: "Converting Between the Three Scales",

    icon: "arrows",
    theme: "purple",

    explanation: `
Final exam questions may provide a probability, odds value, or log-odds value and ask you to calculate or interpret another quantity.

The most important skill is knowing which transformation to apply.

FROM PROBABILITY TO ODDS:

Odds = p/(1 − p).

FROM ODDS TO PROBABILITY:

p = Odds/(1 + Odds).

FROM ODDS TO LOG-ODDS:

Log-odds = ln(Odds).

FROM LOG-ODDS TO ODDS:

Odds = e^(Log-odds).

FROM LOG-ODDS TO PROBABILITY:

p = e^η/(1 + e^η).

The equivalent expression is:

p = 1/(1 + e^(−η)).

Here, η represents the linear predictor or log-odds.

Remember that ln and exponentiation with base e are inverse operations.

Exponentiating the log-odds produces odds, not a probability.

To obtain the probability, one more transformation is required.

FINAL EXAM FOCUS:

When solving a conversion question, explicitly identify the starting scale and the desired scale.
`,

    formula: "Odds = e^η; p = Odds/(1 + Odds) = 1/(1 + e^(−η))",

    example: `
Suppose the log-odds of winning a game are 1.2.

Step 1: Convert log-odds to odds.

Odds = e^1.2 ≈ 3.320.

Step 2: Convert odds to probability.

p = 3.320/(1 + 3.320).

p ≈ 0.7685.

Interpretation:

The probability of winning is approximately 76.85%.

Alternatively, calculate it directly:

p = 1/(1 + e^(−1.2)) ≈ 0.7685.

Both methods give the same probability.
`,

    remember: `
Exponentiate log-odds to obtain odds.

Divide odds by one plus odds to obtain probability.

Use the natural logarithm to convert odds to log-odds.
`,

    activity(container) {

        const panel = activityPanel(
            container,
            "Conversion calculator",
            "Choose your starting scale and adjust its value to explore every conversion."
        );

        let mode = 0;

        const controls = element("div");

        const output = resultBox(panel);

        function display(value) {

            let p;
            let o;
            let eta;

            if (mode === 0) {

                p = value;
                o = odds(p);
                eta = logit(p);

            } else if (mode === 1) {

                o = value;
                p = oddsToProbability(o);
                eta = Math.log(o);

            } else {

                eta = value;
                o = Math.exp(eta);
                p = sigmoid(eta);
            }

            output.textContent = [
                `Starting scale: ${["Probability", "Odds", "Log-odds"][mode]}`,
                "",
                `Probability = ${fmt(p, 4)} (${percent(p)})`,
                `Odds = ${fmt(o, 4)}`,
                `Log-odds = ${fmt(eta, 4)}`,
                "",
                `p → odds: ${fmt(p, 4)}/(1 − ${fmt(p, 4)})`,
                `Odds → log-odds: ln(${fmt(o, 4)})`,
                `Log-odds → odds: e^(${fmt(eta, 4)})`,
                `Odds → p: ${fmt(o, 4)}/(1 + ${fmt(o, 4)})`
            ].join("\n");
        }

        function buildControls() {

            controls.replaceChildren();

            const settings = [
                ["Probability", 0.01, 0.99, 0.75, 0.01],
                ["Odds", 0.1, 20, 3, 0.1],
                ["Log-odds", -5, 5, 1.2, 0.1]
            ][mode];

            const [label, min, max, initial, step] = settings;

            slider(
                controls,
                label,
                min,
                max,
                initial,
                step,
                display
            );

            display(initial);
        }

        choiceButtons(
            panel,
            ["Start with probability", "Start with odds", "Start with log-odds"],
            index => {
                mode = index;
                buildControls();
            }
        );

        panel.append(controls);

        buildControls();
    },

    questions: [

        numeric(
            "Convert odds of 4 into a probability. Enter a decimal.",
            0.8,
            "p = 4/(1 + 4) = 0.8."
        ),

        numeric(
            "Convert log-odds of 1.2 into odds. Round to three decimal places.",
            Math.exp(1.2),
            "Odds = e^1.2 ≈ 3.320.",
            0.005
        ),

        mc(
            "Which expression correctly converts log-odds η into probability?",
            [
                "e^η",
                "ln(η)",
                "1/(1 + e^(−η))",
                "η/(1 + η)"
            ],
            2,
            "The inverse-logit or sigmoid transformation converts any finite log-odds value into a probability."
        )
    ],

    cheatSheet: sheet(

        "Conversions between the three likelihood scales require logarithms, exponentiation, and probability transformations.",

        [
            "Probability to odds: p/(1 − p).",
            "Odds to probability: o/(1 + o).",
            "Odds to log-odds: ln(o).",
            "Log-odds to odds: e^η.",
            "Log-odds to probability: sigmoid(η)."
        ],

        [
            formula(
                "Odds to probability",
                "p = o/(1 + o)",
                "Use when odds are given and probability is requested.",
                [
                    ["o", "Odds of success"],
                    ["p", "Probability of success"]
                ],
                "The odds of winning are 4.",
                [
                    "p = 4/(1 + 4).",
                    "p = 4/5 = 0.8."
                ],
                "The probability of winning is 80%."
            ),

            formula(
                "Log-odds to odds",
                "o = e^η",
                "Use when converting a log-odds value into odds.",
                [
                    ["η", "Log-odds or linear predictor"],
                    ["e", "Base of the natural logarithm"],
                    ["o", "Odds of the event"]
                ],
                "Log-odds equal 1.2.",
                [
                    "o = e^1.2.",
                    "o ≈ 3.320."
                ],
                "Success is approximately 3.32 times as probable as failure."
            ),

            formula(
                "Log-odds to probability",
                "p = 1/(1 + e^(−η))",
                "Use when converting a logistic linear predictor into probability.",
                [
                    ["η", "Log-odds"],
                    ["e", "Base of the natural logarithm"],
                    ["p", "Predicted probability"]
                ],
                "The log-odds are 1.2.",
                [
                    "p = 1/(1 + e^(−1.2)).",
                    "p ≈ 0.7685."
                ],
                "The predicted event probability is approximately 76.85%."
            )
        ],

        "Odds of 4 correspond to probability 0.8 and log-odds approximately 1.386.",

        "Do not stop at e^η when the question asks for a probability."
    )
};


/* ==================================================
   LESSON 12.4
   THE LOGISTIC EQUATION AND SIGMOID
================================================== */

const lesson04 = {

    id: "u12-logistic-sigmoid",
    number: "12.4",

    title: "The Logistic Equation and Sigmoid Function",

    icon: "curve",
    theme: "purple",

    explanation: `
Logistic regression connects explanatory variables to an event probability through a linear predictor.

For simple logistic regression:

η = β₀ + β₁x.

The linear predictor η represents log-odds.

Therefore:

ln[p/(1 − p)] = β₀ + β₁x.

To solve for probability, apply the inverse-logit transformation:

p = 1/(1 + e^(−η)).

Substituting the regression equation gives:

p = 1/(1 + e^(−(β₀ + β₁x))).

The sigmoid function maps every finite real number into a probability strictly between zero and one.

Its midpoint occurs when η = 0.

At that midpoint:

p = 1/(1 + e⁰) = 0.5.

A positive logistic slope produces an increasing probability curve.

A negative logistic slope produces a decreasing probability curve.

A zero slope produces a constant predicted probability.

The absolute size of the slope affects how rapidly the probability curve changes with the predictor.

The logit and sigmoid are inverse transformations:

Logit: probability → log-odds.
Sigmoid: log-odds → probability.

FINAL EXAM FOCUS:

Be able to sketch the sigmoid, identify its midpoint, explain its bounds, and connect its direction to the regression coefficient.
`,

    formula: "η = β₀ + β₁x; p = 1/(1 + e^(−η))",

    example: `
Consider the basketball model:

ln[p/(1 − p)] = 3 − 0.2x.

Here, x is distance from the basket in feet.

At 15 feet:

η = 3 − 0.2(15).

η = 0.

p = 1/(1 + e⁰).

p = 0.5.

At 20 feet:

η = 3 − 0.2(20) = −1.

p = 1/(1 + e¹).

p ≈ 0.2689.

The probability of making the shot decreases as distance increases.
`,

    remember: `
The linear predictor may be any real number.

The sigmoid converts it into a valid probability.

η = 0 always corresponds to p = 0.5.

Positive slope: increasing curve.
Negative slope: decreasing curve.
`,

    activity(container) {

        const panel = activityPanel(
            container,
            "Sigmoid function laboratory",
            "Adjust the intercept and slope to see how logistic probabilities change."
        );

        let b0 = 3;
        let b1 = -0.2;
        let x = 15;

        const svg = createSVG(panel);
        const output = resultBox(panel);

        function draw() {

            const { sx, sy } = axes(
                svg,
                "Predictor X",
                "Predicted probability",
                0, 30, 0, 1
            );

            const predict = v => sigmoid(b0 + b1 * v);

            curve(
                svg, sx, sy, predict,
                0, 30, palette.purple
            );

            svg.append(
                svgElement("line", {
                    x1: sx(0),
                    x2: sx(30),
                    y1: sy(0.5),
                    y2: sy(0.5),
                    stroke: palette.muted,
                    "stroke-dasharray": "5 5"
                })
            );

            const p = predict(x);

            guide(svg, sx, sy, x, p, palette.blue);
            point(svg, sx, sy, x, p, palette.green);

            const midpoint = b1 !== 0 ? -b0 / b1 : null;

            if (
                midpoint !== null &&
                midpoint >= 0 &&
                midpoint <= 30
            ) {
                point(svg, sx, sy, midpoint, 0.5, palette.yellow);
            }

            output.textContent = [
                `η = ${fmt(b0, 2)} ${signed(b1, 2)}x`,
                "",
                `At x = ${x}:`,
                `η = ${fmt(b0, 2)} + (${fmt(b1, 2)})(${x})`,
                `η = ${fmt(b0 + b1 * x)}`,
                "",
                `p = ${fmt(p, 4)}`,
                `Predicted probability = ${percent(p)}`,
                "",
                b1 === 0
                    ? "The probability is constant across X."
                    : `Probability reaches 0.5 at x = ${fmt(midpoint, 2)}.`
            ].join("\n");
        }

        slider(panel, "Intercept β₀", -6, 6, b0, 0.5, value => {
            b0 = value;
            draw();
        });

        slider(panel, "Slope β₁", -0.5, 0.5, b1, 0.05, value => {
            b1 = value;
            draw();
        });

        slider(panel, "Predictor X", 0, 30, x, 1, value => {
            x = value;
            draw();
        });

        draw();
    },

    questions: [

        numeric(
            "For η = 3 − 0.2x, calculate the predicted probability when x = 15.",
            0.5,
            "η = 3 − 0.2(15) = 0, and sigmoid(0) = 0.5."
        ),

        mc(
            "A simple logistic regression model has a negative slope. What happens to predicted probability as X increases?",
            [
                "It increases linearly.",
                "It decreases along a logistic curve.",
                "It becomes negative.",
                "It must remain exactly 0.5."
            ],
            1,
            "The sigmoid is increasing in η, so a negative slope causes probability to decrease as X increases."
        ),

        numeric(
            "For η = −4 + 0.5x, at what value of X is the predicted probability equal to 0.5?",
            8,
            "Set η = 0: −4 + 0.5x = 0, so x = 8."
        )
    ],

    cheatSheet: sheet(

        "The sigmoid transforms logistic regression's linear log-odds predictor into probability.",

        [
            "η = β₀ + β₁x.",
            "p = sigmoid(η).",
            "η = 0 gives p = 0.5.",
            "Positive slope gives an increasing probability curve.",
            "Negative slope gives a decreasing probability curve."
        ],

        [
            formula(
                "Simple logistic regression prediction",
                "p = 1/[1 + e^(−(β₀ + β₁x))]",
                "Use to predict the event probability at a specified numerical predictor value.",
                [
                    ["β₀", "Intercept on the log-odds scale"],
                    ["β₁", "Slope on the log-odds scale"],
                    ["x", "Specified predictor value"],
                    ["p", "Predicted event probability"]
                ],
                "β₀ = 3, β₁ = −0.2, x = 20.",
                [
                    "η = 3 − 0.2(20).",
                    "η = −1.",
                    "p = 1/(1 + e¹).",
                    "p ≈ 0.2689."
                ],
                "The model predicts a 26.89% event probability at X = 20."
            ),

            formula(
                "Probability midpoint",
                "x = −β₀/β₁",
                "Use to find where a simple logistic curve crosses probability 0.5 when β₁ is nonzero.",
                [
                    ["β₀", "Log-odds intercept"],
                    ["β₁", "Log-odds slope"],
                    ["x", "Predictor value at probability 0.5"]
                ],
                "β₀ = 3 and β₁ = −0.2.",
                [
                    "Set β₀ + β₁x = 0.",
                    "3 − 0.2x = 0.",
                    "x = 15."
                ],
                "The predicted probability equals 0.5 at 15 feet."
            )
        ],

        "The curve approaches zero and one without crossing either bound for finite predictor values.",

        "Do not confuse the logit transformation with its inverse, the sigmoid."
    )
};


/* ==================================================
   LESSON 12.5
   CONSTRUCTING PREDICTION EQUATIONS
================================================== */

const lesson05 = {

    id: "u12-prediction-construction",
    number: "12.5",

    title: "Constructing Prediction Equations",

    icon: "calculator",
    theme: "purple",

    explanation: `
The professor's final exam study guide explicitly mentions that you may be asked to construct a prediction equation without evaluating it.

A complete logistic prediction requires two distinct steps.

STEP 1:

Construct the linear predictor by substituting every relevant predictor value.

STEP 2:

Convert the linear predictor into the requested scale.

If the question asks for log-odds, the linear predictor is sufficient.

If it asks for odds, exponentiate the linear predictor.

If it asks for probability, apply the sigmoid.

When the model includes categorical predictors, substitute the correct indicator values.

When the model includes interaction terms, substitute the product of the interacting predictor values.

Parentheses are especially important because the negative sign in the sigmoid applies to the entire linear predictor.

FINAL EXAM STRATEGY:

Identify the requested scale first.

Write the complete linear predictor.

Substitute numerical and categorical values.

Include all interaction terms.

Apply the correct transformation.

Evaluate only when requested.
`,

    formula: "η = b₀ + b₁x + b₂D + b₃xD; p̂ = 1/(1 + e^(−η))",

    example: `
Consider the penguin classification model from lecture:

η = −28.418 + 0.00637x.

x is body mass in grams.

The event of interest is being a Gentoo penguin.

For a penguin weighing 4500 grams:

η = −28.418 + 0.00637(4500).

η = 0.247.

Predicted odds:

e^0.247 ≈ 1.280.

Predicted probability:

p̂ = 1/[1 + e^(−(−28.418 + 0.00637(4500)))].

p̂ ≈ 0.5614.

Interpretation:

The model estimates an approximately 56.14% probability of being Gentoo at this body mass.

If the exam only asks you to construct the prediction equation, the fully substituted expression is sufficient.
`,

    remember: `
Log-odds: stop at η.

Odds: calculate e^η.

Probability: calculate sigmoid(η).

Apply the negative sign to the entire linear predictor.
`,

    activity(container) {

        const panel = activityPanel(
            container,
            "Prediction equation builder",
            "Practice constructing complete expressions using the penguin model and a model containing an interaction."
        );

        let mode = 0;
        let mass = 4500;
        let x = 5;
        let d = 0;

        const controls = element("div");
        const output = resultBox(panel);

        function update() {

            let expression;
            let eta;

            if (mode === 0) {

                expression =
                    `−28.418 + 0.00637(${mass})`;

                eta = -28.418 + 0.00637 * mass;

            } else {

                expression =
                    `−2 + 0.3(${x}) + 0.8(${d}) + 0.2(${x})(${d})`;

                eta = -2 + 0.3 * x + 0.8 * d + 0.2 * x * d;
            }

            output.textContent = [
                "STEP 1 — Construct log-odds",
                `η = ${expression}`,
                `η = ${fmt(eta, 4)}`,
                "",
                "STEP 2 — Construct odds",
                `Odds = e^(${expression})`,
                `Odds = ${fmt(Math.exp(eta), 4)}`,
                "",
                "STEP 3 — Construct probability",
                `p̂ = 1/[1 + e^(−(${expression}))]`,
                `p̂ = ${fmt(sigmoid(eta), 4)}`,
                "",
                `Predicted probability = ${percent(sigmoid(eta))}`
            ].join("\n");
        }

        function buildControls() {

            controls.replaceChildren();

            if (mode === 0) {

                slider(
                    controls,
                    "Penguin body mass (grams)",
                    3000, 6000, mass, 100,
                    value => {
                        mass = value;
                        update();
                    }
                );

            } else {

                d = 0;

                choiceButtons(
                    controls,
                    ["Reference program (D = 0)", "New program (D = 1)"],
                    index => {
                        d = index;
                        update();
                    }
                );

                slider(
                    controls,
                    "Training hours",
                    0, 15, x, 1,
                    value => {
                        x = value;
                        update();
                    }
                );
            }

            update();
        }

        choiceButtons(
            panel,
            ["Penguin model", "Training interaction model"],
            index => {
                mode = index;
                buildControls();
            }
        );

        panel.append(controls);

        buildControls();
    },

    questions: [

        mc(
            "Given η = −2 + 0.3x + 0.8D + 0.2xD, which expression correctly predicts probability at x = 5 and D = 1?",
            [
                "−2 + 0.3(5) + 0.8(1) + 0.2(5)(1)",
                "e^(−2 + 0.3(5) + 0.8(1) + 0.2(5)(1))",
                "1/[1 + e^(−(−2 + 0.3(5) + 0.8(1) + 0.2(5)(1)))]",
                "1/[1 + e^(−2 + 0.3(5))]"
            ],
            2,
            "First substitute all predictors, including the interaction, then apply the sigmoid to the complete linear predictor."
        ),

        numeric(
            "For η = −28.418 + 0.00637x, calculate the log-odds at x = 4500.",
            0.247,
            "η = −28.418 + 0.00637(4500) = 0.247.",
            0.001
        ),

        numeric(
            "Convert the log-odds 0.247 into a predicted probability.",
            sigmoid(0.247),
            "p̂ = 1/(1 + e^(−0.247)) ≈ 0.5614.",
            0.005
        )
    ],

    cheatSheet: sheet(

        "Constructing a logistic prediction requires substituting every predictor and transforming to the requested scale.",

        [
            "Identify the event being modeled.",
            "Identify the requested scale.",
            "Substitute all numerical and indicator values.",
            "Include interaction products.",
            "Use parentheses around the complete linear predictor."
        ],

        [
            formula(
                "Prediction with an interaction",
                "η = b₀ + b₁x + b₂D + b₃xD",
                "Use when constructing log-odds for specified numerical and binary predictor values.",
                [
                    ["b₀", "Estimated reference-group intercept"],
                    ["b₁", "Estimated reference-group slope"],
                    ["b₂", "Estimated group difference in log-odds at x = 0"],
                    ["b₃", "Estimated difference in log-odds slopes"],
                    ["x", "Numerical predictor"],
                    ["D", "Binary indicator"]
                ],
                "η = −2 + 0.3x + 0.8D + 0.2xD. Predict at x = 5 and D = 1.",
                [
                    "η = −2 + 0.3(5) + 0.8(1) + 0.2(5)(1).",
                    "η = −2 + 1.5 + 0.8 + 1.",
                    "η = 1.3.",
                    "p̂ = 1/(1 + e^(−1.3)) ≈ 0.7858."
                ],
                "The estimated event probability is approximately 78.58%."
            )
        ],

        "A fully substituted sigmoid expression may be the entire required answer when evaluation is not requested.",

        "Do not omit categorical main effects or interaction products."
    )
};


/* ==================================================
   LESSON 12.6
   INTERPRETING LOGISTIC COEFFICIENTS
================================================== */

const lesson06 = {

    id: "u12-coefficient-interpretation",
    number: "12.6",

    title: "Interpreting Logistic Regression Coefficients",

    icon: "slope",
    theme: "blue",

    explanation: `
A logistic regression coefficient represents an additive change in modeled log-odds per unit increase in its predictor, holding other predictors constant when appropriate.

Unlike a linear regression slope, a logistic regression slope does not directly represent a change in predicted probability.

Consider:

η = β₀ + β₁x.

The intercept β₀ represents the log-odds when x equals zero.

The coefficient β₁ represents the change in log-odds associated with a one-unit increase in x.

A positive coefficient increases log-odds.

A negative coefficient decreases log-odds.

Since the sigmoid is increasing in log-odds, these directions also correspond to increasing or decreasing probabilities in a simple model.

The coefficient's magnitude is not the magnitude of the probability change.

For a change of Δx units, the corresponding log-odds change is:

Δη = β₁Δx.

When an interaction is present, use the appropriate conditional slope rather than interpreting the main coefficient as a universal effect.

FINAL EXAM ANSWER TEMPLATE:

"For each additional [predictor unit], the predicted log-odds of [event] increase/decrease by [coefficient magnitude], holding the other predictors constant."
`,

    formula: "Δη = bⱼ × Δxⱼ",

    example: `
Consider the basketball logistic regression model:

η = 3 − 0.2x.

The response is whether a shot is successful.

x is shot distance in feet.

The coefficient of x is −0.2.

Correct interpretation:

Each additional foot of shot distance is associated with a decrease of 0.2 in the predicted log-odds of making the shot.

If shot distance increases by five feet:

Δη = −0.2(5) = −1.

The predicted log-odds decrease by one.

Incorrect interpretation:

"The probability decreases by 20% per additional foot."

The coefficient is expressed on the log-odds scale, not the probability scale.
`,

    remember: `
Logistic coefficient = additive change in log-odds.

Exponentiated coefficient = multiplicative change in odds.

Probability change depends on the starting predictor values.
`,

    activity(container) {

        const panel = activityPanel(
            container,
            "Explore coefficient effects",
            "Compare changes in log-odds, odds, and probability when a numerical predictor changes."
        );

        let beta = -0.2;
        let change = 5;
        let initialEta = 0;

        const output = resultBox(panel);

        function update() {

            const delta = beta * change;

            const eta2 = initialEta + delta;

            const p1 = sigmoid(initialEta);
            const p2 = sigmoid(eta2);

            output.textContent = [
                `Coefficient = ${fmt(beta, 2)}`,
                `Predictor change = ${change}`,
                "",
                `Change in log-odds = ${fmt(beta, 2)} × ${change}`,
                `Δη = ${fmt(delta)}`,
                "",
                `Original log-odds = ${fmt(initialEta)}`,
                `New log-odds = ${fmt(eta2)}`,
                "",
                `Odds multiplier = e^(${fmt(delta)})`,
                `Odds multiplier = ${fmt(Math.exp(delta))}`,
                "",
                `Original probability = ${percent(p1)}`,
                `New probability = ${percent(p2)}`,
                `Probability change = ${signed((p2 - p1) * 100)} percentage points`
            ].join("\n");
        }

        slider(panel, "Coefficient", -1, 1, beta, 0.1, value => {
            beta = value;
            update();
        });

        slider(panel, "Predictor change", 0, 10, change, 1, value => {
            change = value;
            update();
        });

        slider(panel, "Starting log-odds", -4, 4, initialEta, 0.5, value => {
            initialEta = value;
            update();
        });

        update();
    },

    questions: [

        mc(
            "In a logistic model, the coefficient of shot distance is −0.2. Which interpretation is correct?",
            [
                "Each additional foot reduces probability by 0.2.",
                "Each additional foot reduces the predicted log-odds of success by 0.2.",
                "Each additional foot reduces the odds by exactly 0.2.",
                "Each additional foot reduces probability by 20 percentage points."
            ],
            1,
            "An ordinary logistic coefficient represents an additive change in log-odds per predictor unit."
        ),

        numeric(
            "A logistic coefficient is 0.3. Calculate the change in log-odds for a four-unit increase in the predictor.",
            1.2,
            "Change in log-odds = 0.3 × 4 = 1.2."
        ),

        mc(
            "Why does a constant logistic coefficient not imply a constant probability change?",
            [
                "The coefficient changes randomly for every observation.",
                "Logistic regression has no intercept.",
                "The sigmoid transformation is nonlinear.",
                "Predicted probabilities are always equal to 0.5."
            ],
            2,
            "Equal changes in log-odds produce different probability changes depending on the starting log-odds."
        )
    ],

    cheatSheet: sheet(

        "A logistic regression coefficient describes a change in predicted log-odds, not a direct change in probability.",

        [
            "Positive coefficients increase log-odds.",
            "Negative coefficients decrease log-odds.",
            "Interpret coefficients per predictor unit.",
            "Hold other predictors constant when appropriate.",
            "With interactions, use the relevant conditional coefficient."
        ],

        [
            formula(
                "Change in log-odds",
                "Δη = bⱼΔxⱼ",
                "Use for a predictor with a constant conditional log-odds slope.",
                [
                    ["Δη", "Change in predicted log-odds"],
                    ["bⱼ", "Relevant logistic coefficient"],
                    ["Δxⱼ", "Change in the predictor"]
                ],
                "A coefficient is −0.2 and distance increases by five feet.",
                [
                    "Δη = −0.2(5).",
                    "Δη = −1."
                ],
                "The predicted log-odds decrease by one."
            )
        ],

        "A coefficient of 0.3 means an increase of 0.3 in modeled log-odds per predictor unit.",

        "Do not interpret a logistic coefficient as a percentage-point change in probability."
    )
};


/* ==================================================
   LESSON 12.7
   ODDS RATIOS AND PERCENTAGE CHANGES
================================================== */

const lesson07 = {

    id: "u12-odds-ratio-interpretation",
    number: "12.7",

    title: "Odds Ratios and Percentage Changes",

    icon: "percent",
    theme: "green",

    explanation: `
Exponentiating a logistic regression coefficient converts its additive log-odds effect into a multiplicative odds effect.

For a one-unit increase in a predictor with a constant conditional slope:

Odds ratio = e^β.

An odds ratio greater than one indicates increasing odds.

An odds ratio less than one indicates decreasing odds.

An odds ratio equal to one indicates no change in odds.

The percentage change in odds is:

(e^β − 1) × 100%.

If the odds ratio is below one, the percentage decrease can also be expressed as:

(1 − e^β) × 100%.

For a change of k predictor units:

Odds ratio = e^(kβ).

A constant odds ratio does not imply a constant change in probability.

For example, doubling odds from 1 to 2 changes probability from 0.5 to approximately 0.667.

Doubling odds from 4 to 8 changes probability from 0.8 to approximately 0.889.

Both changes have the same odds ratio of 2, but different probability changes.

FINAL EXAM FOCUS:

Explicitly distinguish an odds multiplier, percentage change in odds, and percentage-point change in probability.
`,

    formula: "OR = e^(βΔx); Percentage change in odds = 100(OR − 1)%",

    example: `
From the lecture's penguin model:

η = −28.418 + 0.00637x.

The body mass coefficient is 0.00637 per gram.

For one additional gram:

OR = e^0.00637 ≈ 1.00639.

Percentage change in odds:

(1.00639 − 1) × 100% ≈ 0.639%.

The estimated odds of being Gentoo increase by approximately 0.639% per additional gram.

For an additional 100 grams:

OR = e^(0.00637 × 100).

OR = e^0.637 ≈ 1.891.

The estimated odds increase by approximately 89.1%.

These are changes in odds, not changes in probability.
`,

    remember: `
OR > 1: odds increase.

OR < 1: odds decrease.

OR = 1: odds unchanged.

Odds are multiplied; log-odds are added.

The effect over multiple units is e^(βΔx).
`,

    activity(container) {

        const panel = activityPanel(
            container,
            "Same odds ratio, different probabilities",
            "Hold an odds multiplier constant while changing the starting probability."
        );

        let p = 0.75;
        let beta = 0.7;
        let change = 1;

        const before = probabilityBar(
            panel, "Original probability", palette.blue
        );

        const after = probabilityBar(
            panel, "New probability", palette.green
        );

        const output = resultBox(panel);

        function update() {

            const originalOdds = odds(p);

            const ratio = Math.exp(beta * change);

            const newOdds = originalOdds * ratio;

            const newP = oddsToProbability(newOdds);

            before(p);
            after(newP);

            output.textContent = [
                `Starting probability = ${percent(p)}`,
                `Starting odds = ${fmt(originalOdds)}`,
                "",
                `Odds ratio = e^(${fmt(beta, 2)} × ${change})`,
                `Odds ratio = ${fmt(ratio, 4)}`,
                "",
                `New odds = ${fmt(originalOdds)} × ${fmt(ratio)}`,
                `New odds = ${fmt(newOdds)}`,
                "",
                `New probability = ${percent(newP)}`,
                `Change in odds = ${signed((ratio - 1) * 100)}%`,
                `Change in probability = ${signed((newP - p) * 100)} percentage points`,
                "",
                "Changing the starting probability changes the probability effect, but not the odds ratio."
            ].join("\n");
        }

        slider(panel, "Starting probability", 0.01, 0.99, p, 0.01, value => {
            p = value;
            update();
        });

        slider(panel, "Coefficient", -2, 2, beta, 0.1, value => {
            beta = value;
            update();
        });

        slider(panel, "Predictor increase", 1, 5, change, 1, value => {
            change = value;
            update();
        });

        update();
    },

    questions: [

        numeric(
            "A logistic coefficient is −0.2. Calculate the odds ratio for a one-unit increase.",
            Math.exp(-0.2),
            "OR = e^(−0.2) ≈ 0.8187.",
            0.005
        ),

        mc(
            "An odds ratio of 0.75 means which of the following?",
            [
                "The probability decreases by 25 percentage points.",
                "The probability is always 0.75.",
                "The log-odds decrease by exactly 0.75.",
                "The odds decrease by 25%."
            ],
            3,
            "Percentage change in odds = (0.75 − 1) × 100% = −25%."
        ),

        numeric(
            "A coefficient is 0.00637 per gram. Calculate the odds ratio for a 100-gram increase.",
            Math.exp(0.637),
            "OR = e^(0.00637 × 100) = e^0.637 ≈ 1.891.",
            0.01
        )
    ],

    cheatSheet: sheet(

        "Exponentiated logistic coefficients describe multiplicative changes in odds.",

        [
            "Exponentiate the relevant conditional slope.",
            "OR > 1 indicates greater odds.",
            "OR < 1 indicates lower odds.",
            "OR = 1 indicates equal odds.",
            "For multiple predictor units, exponentiate the total log-odds change."
        ],

        [
            formula(
                "Odds ratio",
                "OR = e^(βΔx)",
                "Use to compare odds across a specified numerical predictor change.",
                [
                    ["β", "Relevant log-odds slope"],
                    ["Δx", "Change in predictor"],
                    ["OR", "New odds divided by original odds"]
                ],
                "β = −0.2 and the predictor increases by one unit.",
                [
                    "OR = e^(−0.2 × 1).",
                    "OR ≈ 0.8187."
                ],
                "The new odds are approximately 0.8187 times the original odds."
            ),

            formula(
                "Percentage change in odds",
                "Percentage change = (OR − 1) × 100%",
                "Use to express an odds ratio as a percentage increase or decrease.",
                [
                    ["OR", "Odds ratio"],
                    ["100%", "Conversion from proportional change to percentage"]
                ],
                "The odds ratio is 0.8187.",
                [
                    "(0.8187 − 1) × 100%.",
                    "Approximately −18.13%."
                ],
                "The odds decrease by approximately 18.13%."
            ),

            formula(
                "New probability after changing odds",
                "p₂ = OR × p₁/[1 − p₁ + OR × p₁]",
                "Use to convert a baseline probability and odds ratio into a new probability.",
                [
                    ["p₁", "Original probability"],
                    ["OR", "Odds multiplier"],
                    ["p₂", "New probability"]
                ],
                "The original probability is 0.8 and the odds ratio is 2.",
                [
                    "Original odds = 0.8/0.2 = 4.",
                    "New odds = 4 × 2 = 8.",
                    "New probability = 8/(1 + 8) ≈ 0.8889."
                ],
                "Doubling the odds increases probability from 80% to approximately 88.89%."
            )
        ],

        "An odds ratio of 1.5 means a 50% increase in odds, not necessarily a 50% increase in probability.",

        "Never replace the word odds with probability when interpreting an odds ratio."
    )
};


/* ==================================================
   LESSON 12.8
   CATEGORICAL PREDICTORS
================================================== */

const lesson08 = {

    id: "u12-categorical-reference",
    number: "12.8",

    title: "Categorical Predictors and Reference Groups",

    icon: "groups",
    theme: "blue",

    explanation: `
Categorical explanatory variables can be incorporated into logistic regression using indicator variables.

For a binary categorical predictor D:

D = 0 identifies the reference group.

D = 1 identifies the comparison group.

Consider:

η = β₀ + β₁x + β₂D.

When D = 0:

η = β₀ + β₁x.

When D = 1:

η = β₀ + β₂ + β₁x.

Without an interaction, β₂ represents the constant difference in log-odds between the comparison group and reference group at the same numerical predictor value.

Exponentiating this coefficient gives the group odds ratio:

OR = e^β₂.

A categorical predictor with k mutually exclusive categories generally requires k − 1 indicators in a conventional model containing an intercept.

The omitted category is the reference group.

Although the group difference in log-odds is constant without interactions, the group difference in predicted probability does not have to be constant.

FINAL EXAM FOCUS:

Identify the reference group, the event being modeled, and the scale of the comparison before interpreting a categorical coefficient.
`,

    formula: "η = b₀ + b₁x + b₂D; Group OR = e^b₂",

    example: `
Suppose a fitted model predicts whether a baseball player records a hit.

η = −1.5 + 0.15x + 0.6D.

x = weekly batting practice hours.

D = 0 for the standard training program.

D = 1 for the new training program.

The coefficient for the program indicator is 0.6.

Log-odds interpretation:

At the same practice hours, the new program has fitted log-odds of a hit that are 0.6 higher.

Odds interpretation:

OR = e^0.6 ≈ 1.822.

The new program has approximately 82.2% higher fitted odds of recording a hit than the standard program, holding practice hours constant.

This does not establish that the training program causes the increase.
`,

    remember: `
The omitted category is the reference.

Indicator coefficients compare groups.

Exponentiate the category coefficient to obtain the group odds ratio.

Without an interaction, the odds ratio is constant across the numerical predictor.
`,

    activity(container) {

        const panel = activityPanel(
            container,
            "Compare categorical groups",
            "Explore a model containing three training programs, with the standard program as the reference."
        );

        let x = 5;
        let group = 0;

        const groupNames = [
            "Standard",
            "Program A",
            "Program B"
        ];

        const coefficients = [0, 0.6, -0.4];

        const svg = createSVG(panel);

        legend(panel, [
            [palette.blue, "Standard"],
            [palette.green, "Program A"],
            [palette.yellow, "Program B"]
        ]);

        const output = resultBox(panel);

        function draw() {

            const { sx, sy } = axes(
                svg,
                "Practice hours",
                "Predicted probability",
                0, 15, 0, 1
            );

            const colors = [
                palette.blue,
                palette.green,
                palette.yellow
            ];

            const predict = (v, g) =>
                sigmoid(-1.5 + 0.15 * v + coefficients[g]);

            groupNames.forEach((name, i) => {

                curve(
                    svg,
                    sx,
                    sy,
                    v => predict(v, i),
                    0,
                    15,
                    colors[i]
                );
            });

            point(
                svg, sx, sy, x,
                predict(x, group),
                palette.purple
            );

            const a = group === 1 ? 1 : 0;
            const b = group === 2 ? 1 : 0;

            const eta = -1.5 + 0.15 * x + 0.6 * a - 0.4 * b;

            output.textContent = [
                "Model: η = −1.5 + 0.15x + 0.6A − 0.4B",
                "",
                `Selected group: ${groupNames[group]}`,
                `A = ${a}, B = ${b}`,
                "",
                `η = −1.5 + 0.15(${x}) + 0.6(${a}) − 0.4(${b})`,
                `η = ${fmt(eta)}`,
                `Probability = ${percent(sigmoid(eta))}`,
                "",
                `Odds ratio vs. reference = ${fmt(Math.exp(coefficients[group]))}`,
                "",
                ...groupNames.map(
                    (name, i) =>
                        `${name}: ${percent(predict(x, i))}`
                )
            ].join("\n");
        }

        choiceButtons(panel, groupNames, index => {
            group = index;
            draw();
        });

        slider(panel, "Practice hours", 0, 15, x, 1, value => {
            x = value;
            draw();
        });

        draw();
    },

    questions: [

        mc(
            "A logistic regression model with an intercept includes a categorical predictor with five levels. How many indicators are conventionally required?",
            ["Four", "Five", "One", "Six"],
            0,
            "A conventional reference-category model uses k − 1 indicators."
        ),

        mc(
            "In a logistic regression model without an interaction, a binary group coefficient is 0.6. What is its interpretation?",
            [
                "The comparison group's probability is 0.6.",
                "The comparison group's predicted probability is always 60 percentage points higher.",
                "The comparison group's predicted log-odds are 0.6 higher than the reference group's, holding other predictors constant.",
                "The comparison group's odds are exactly 0.6."
            ],
            2,
            "An indicator coefficient is a difference in modeled log-odds relative to the reference group."
        ),

        numeric(
            "Calculate the group odds ratio associated with a categorical coefficient of 0.6.",
            Math.exp(0.6),
            "OR = e^0.6 ≈ 1.822.",
            0.01
        )
    ],

    cheatSheet: sheet(

        "Categorical logistic coefficients compare log-odds or odds between specified groups.",

        [
            "The reference group has all corresponding indicators equal to zero.",
            "A model with k categories and an intercept normally needs k − 1 indicators.",
            "Indicator coefficients are log-odds differences.",
            "Exponentiated indicator coefficients are group odds ratios.",
            "Probability differences can vary across predictor values."
        ],

        [
            formula(
                "Categorical group odds ratio",
                "OR = e^b₂",
                "Use for a binary group coefficient without an interaction involving that group.",
                [
                    ["b₂", "Log-odds difference relative to the reference group"],
                    ["OR", "Comparison-group odds divided by reference-group odds"]
                ],
                "The new-program coefficient is 0.6.",
                [
                    "OR = e^0.6.",
                    "OR ≈ 1.822.",
                    "(1.822 − 1) × 100% ≈ 82.2%."
                ],
                "The comparison group has approximately 82.2% higher estimated odds, holding other predictors constant."
            ),

            formula(
                "Comparing two nonreference groups",
                "OR(A versus B) = e^(bA − bB)",
                "Use when both categorical coefficients share the same reference and do not interact with other predictors.",
                [
                    ["bA", "Group A log-odds coefficient"],
                    ["bB", "Group B log-odds coefficient"]
                ],
                "Program A coefficient = 0.6 and Program B coefficient = −0.4.",
                [
                    "Log-odds difference = 0.6 − (−0.4) = 1.",
                    "OR = e¹ ≈ 2.718."
                ],
                "Program A has approximately 2.718 times the estimated odds of Program B at the same other predictor values."
            )
        ],

        "A categorical coefficient is interpreted relative to its reference category, not as an absolute probability.",

        "Do not claim that equal log-odds differences produce equal probability differences everywhere."
    )
};


/* ==================================================
   LESSON 12.9
   LOGISTIC REGRESSION INTERACTIONS
================================================== */

const lesson09 = {

    id: "u12-logistic-interactions",
    number: "12.9",

    title: "Interpreting Logistic Regression Interactions",

    icon: "interaction",
    theme: "purple",

    explanation: `
An interaction means that the association between one explanatory variable and the modeled log-odds depends on another explanatory variable.

NUMERICAL-BY-CATEGORICAL INTERACTION

Consider:

η = β₀ + β₁x + β₂D + β₃xD.

For D = 0:

η = β₀ + β₁x.

For D = 1:

η = (β₀ + β₂) + (β₁ + β₃)x.

The reference-group log-odds slope is β₁.

The comparison-group log-odds slope is β₁ + β₃.

The interaction coefficient β₃ represents the difference between the two log-odds slopes.

The per-unit odds multipliers are:

Reference group: e^β₁.

Comparison group: e^(β₁ + β₃).

Their ratio is e^β₃.

The group difference in log-odds at a specified x is:

β₂ + β₃x.

Therefore, the group odds ratio at x is:

e^(β₂ + β₃x).

NUMERICAL-BY-NUMERICAL INTERACTION

For:

η = β₀ + β₁X + β₂Z + β₃XZ,

the conditional log-odds slope of X is:

β₁ + β₃Z.

Its per-unit odds ratio is:

e^(β₁ + β₃Z).

BINARY-BY-BINARY INTERACTION

The interaction coefficient is a difference in log-odds differences.

Exponentiating the interaction coefficient gives a ratio of odds ratios.

IMPORTANT DISTINCTION:

Even without an interaction term, probability curves can have different slopes or probability differences because the sigmoid is nonlinear.

The logistic interaction is defined on the log-odds scale.

FINAL EXAM FOCUS:

Write group-specific equations, interpret conditional slopes, and identify exactly which scale the interaction operates on.
`,

    formula: "Conditional slope = b₁ + b₃D; Group OR at x = e^(b₂ + b₃x)",

    example: `
Consider:

η = −2 + 0.3x + 0.8D + 0.2xD.

Reference program, D = 0:

η = −2 + 0.3x.

New program, D = 1:

η = −1.2 + 0.5x.

Reference-program log-odds slope:

0.3.

New-program log-odds slope:

0.3 + 0.2 = 0.5.

Reference-program odds multiplier:

e^0.3 ≈ 1.350.

New-program odds multiplier:

e^0.5 ≈ 1.649.

The ratio of these odds multipliers is:

e^0.2 ≈ 1.221.

At x = 5, the group difference in log-odds is:

0.8 + 0.2(5) = 1.8.

The group odds ratio at five training hours is:

e^1.8 ≈ 6.050.

The estimated odds in the new program are approximately 6.05 times those in the reference program at five training hours.
`,

    remember: `
The interaction coefficient changes the conditional effect.

The indicated-group slope equals the main slope plus the interaction coefficient.

Interactions operate on the log-odds scale.

Exponentiating an interaction coefficient gives a ratio of odds ratios.
`,

    activity(container) {

        const panel = activityPanel(
            container,
            "Logistic interaction explorer",
            "Change the interaction coefficient and compare the two programs on both the log-odds and probability scales."
        );

        let interaction = 0.2;
        let x = 5;
        let scale = 0;

        const svg = createSVG(panel);

        legend(panel, [
            [palette.blue, "Reference program"],
            [palette.green, "New program"]
        ]);

        const output = resultBox(panel);

        function draw() {

            const eta0 = v => -2 + 0.3 * v;

            const eta1 = v =>
                -1.2 + (0.3 + interaction) * v;

            const p0 = v => sigmoid(eta0(v));

            const p1 = v => sigmoid(eta1(v));

            const fn0 = scale === 0 ? p0 : eta0;
            const fn1 = scale === 0 ? p1 : eta1;

            const endpoints = [
                eta0(0), eta0(15),
                eta1(0), eta1(15)
            ];

            const yMin = scale === 0
                ? 0
                : Math.floor(Math.min(...endpoints)) - 1;

            const yMax = scale === 0
                ? 1
                : Math.ceil(Math.max(...endpoints)) + 1;

            const { sx, sy } = axes(
                svg,
                "Training hours",
                scale === 0 ? "Probability" : "Log-odds",
                0, 15, yMin, yMax
            );

            curve(svg, sx, sy, fn0, 0, 15, palette.blue);

            curve(svg, sx, sy, fn1, 0, 15, palette.green);

            point(svg, sx, sy, x, fn0(x), palette.blue);

            point(svg, sx, sy, x, fn1(x), palette.green);

            svg.append(
                svgElement("line", {
                    x1: sx(x),
                    x2: sx(x),
                    y1: sy(fn0(x)),
                    y2: sy(fn1(x)),
                    stroke: palette.purple,
                    "stroke-width": 2,
                    "stroke-dasharray": "4 4"
                })
            );

            const slope0 = 0.3;

            const slope1 = 0.3 + interaction;

            const groupDifference = 0.8 + interaction * x;

            output.textContent = [
                `Model: η = −2 + 0.3x + 0.8D ${signed(interaction, 2)}xD`,
                "",
                `Reference: η = −2 + 0.3x`,
                `New program: η = −1.2 ${signed(slope1, 2)}x`,
                "",
                `Reference log-odds slope = ${fmt(slope0, 2)}`,
                `New-program log-odds slope = ${fmt(slope1, 2)}`,
                "",
                `Reference per-unit OR = ${fmt(Math.exp(slope0))}`,
                `New-program per-unit OR = ${fmt(Math.exp(slope1))}`,
                `Ratio of odds ratios = ${fmt(Math.exp(interaction))}`,
                "",
                `At x = ${x}:`,
                `Reference probability = ${percent(p0(x))}`,
                `New-program probability = ${percent(p1(x))}`,
                `Group log-odds difference = ${fmt(groupDifference)}`,
                `Group odds ratio = ${fmt(Math.exp(groupDifference))}`,
                "",
                interaction === 0
                    ? "No interaction on the log-odds scale. The log-odds lines are parallel, but probability differences may still vary."
                    : "The effect of training hours on log-odds differs between programs."
            ].join("\n");
        }

        choiceButtons(
            panel,
            ["Probability scale", "Log-odds scale"],
            index => {
                scale = index;
                draw();
            }
        );

        slider(
            panel,
            "Interaction coefficient",
            -0.5, 0.5, interaction, 0.1,
            value => {
                interaction = value;
                draw();
            }
        );

        slider(panel, "Training hours", 0, 15, x, 1, value => {
            x = value;
            draw();
        });

        draw();
    },

    questions: [

        numeric(
            "Given η = −2 + 0.3x + 0.8D + 0.2xD, what is the log-odds slope of x when D = 1?",
            0.5,
            "The comparison-group slope is 0.3 + 0.2 = 0.5."
        ),

        numeric(
            "For the same model, calculate the group odds ratio comparing D = 1 with D = 0 at x = 5.",
            Math.exp(1.8),
            "The log-odds difference is 0.8 + 0.2(5) = 1.8. The odds ratio is e^1.8 ≈ 6.050.",
            0.01
        ),

        mc(
            "For η = −1 + 0.4X + 0.2Z + 0.1XZ, what is the per-unit odds multiplier of X when Z = 3?",
            [
                "e^0.4",
                "e^0.7",
                "e^0.1",
                "0.7"
            ],
            1,
            "The conditional log-odds slope is 0.4 + 0.1(3) = 0.7, so the odds multiplier is e^0.7."
        )
    ],

    cheatSheet: sheet(

        "Logistic interactions describe how conditional log-odds effects depend on other predictors.",

        [
            "Interpret main effects at the interacting variable's zero or reference value.",
            "Add relevant interaction coefficients to obtain conditional slopes.",
            "Exponentiate a conditional slope to obtain its odds multiplier.",
            "Exponentiating an interaction coefficient gives a ratio of odds ratios.",
            "A probability-scale interaction is not the same as a log-odds-scale interaction."
        ],

        [
            formula(
                "Numerical-by-binary interaction",
                "η = b₀ + b₁x + b₂D + b₃xD",
                "Use when the numerical predictor's log-odds slope differs across two groups.",
                [
                    ["b₀", "Reference-group log-odds intercept"],
                    ["b₁", "Reference-group log-odds slope"],
                    ["b₂", "Group log-odds difference at x = 0"],
                    ["b₃", "Difference between group log-odds slopes"],
                    ["D", "Binary group indicator"]
                ],
                "η = −2 + 0.3x + 0.8D + 0.2xD.",
                [
                    "D = 0: η = −2 + 0.3x.",
                    "D = 1: η = −1.2 + 0.5x.",
                    "Reference OR = e^0.3.",
                    "New-program OR = e^0.5."
                ],
                "The new-program log-odds slope is 0.2 larger than the reference-program slope."
            ),

            formula(
                "Conditional group odds ratio",
                "OR(x) = e^(b₂ + b₃x)",
                "Use when comparing groups at a specific numerical predictor value in an interaction model.",
                [
                    ["b₂", "Group log-odds difference when x = 0"],
                    ["b₃", "Interaction coefficient"],
                    ["x", "Specified numerical predictor value"]
                ],
                "b₂ = 0.8, b₃ = 0.2, x = 5.",
                [
                    "Log-odds difference = 0.8 + 0.2(5).",
                    "Difference = 1.8.",
                    "OR = e^1.8 ≈ 6.050."
                ],
                "At x = 5, the comparison group has approximately 6.05 times the reference group's estimated odds."
            ),

            formula(
                "Numerical-by-numerical interaction",
                "OR of X per unit = e^(b₁ + b₃Z)",
                "Use when X interacts with another numerical predictor Z.",
                [
                    ["b₁", "Log-odds slope of X when Z = 0"],
                    ["b₃", "Interaction coefficient"],
                    ["Z", "Specified interacting predictor value"]
                ],
                "b₁ = 0.4, b₃ = 0.1, Z = 3.",
                [
                    "Conditional slope = 0.4 + 0.1(3).",
                    "Conditional slope = 0.7.",
                    "OR = e^0.7 ≈ 2.014."
                ],
                "At Z = 3, each additional unit of X multiplies the odds by approximately 2.014."
            ),

            formula(
                "Binary-by-binary interaction",
                "Ratio of odds ratios = e^b₃",
                "Use for a model containing two binary indicators and their interaction.",
                [
                    ["b₃", "Difference between conditional log-odds effects"],
                    ["e^b₃", "Ratio comparing the corresponding conditional odds ratios"]
                ],
                "An interaction coefficient is ln(2), approximately 0.6931.",
                [
                    "Ratio of odds ratios = e^(ln(2)).",
                    "Ratio of odds ratios = 2."
                ],
                "The odds ratio associated with one binary predictor is twice as large at the indicated level of the other predictor."
            )
        ],

        "An interaction of zero implies equal conditional log-odds slopes, not necessarily equal probability-scale slopes.",

        "Do not interpret the interaction coefficient alone as the entire comparison-group effect."
    )
};


/* ==================================================
   LESSON 12.10
   P-VALUES FOR LOGISTIC MODEL TERMS
================================================== */

const lesson10 = {

    id: "u12-logistic-term-pvalues",
    number: "12.10",

    title: "Interpreting P-Values for Logistic Model Terms",

    icon: "test",
    theme: "red",

    explanation: `
Like linear regression, logistic regression estimates population coefficients from observed sample data.

A fitted logistic coefficient has sampling uncertainty.

Statistical inference evaluates whether the data provide evidence against a specified population coefficient value.

The usual coefficient hypotheses are:

H₀: βⱼ = 0.

Hₐ: βⱼ ≠ 0.

For ordinary large-sample Wald inference, the test statistic is:

Z = (bⱼ − βⱼ,₀)/SE(bⱼ).

Under appropriate regularity conditions, this statistic approximately follows a standard normal distribution under the null hypothesis.

The p-value measures how unusual the observed test statistic would be under the null model.

Reject H₀ when the p-value is at or below the chosen significance level.

Because e⁰ = 1, testing whether a coefficient equals zero is equivalent to testing whether its corresponding odds ratio equals one.

A statistically significant numerical coefficient provides evidence of a conditional association on the log-odds scale.

A statistically significant categorical coefficient provides evidence of a difference relative to its reference category.

A statistically significant interaction coefficient provides evidence that an association differs across levels or values of the interacting predictor.

When an interaction is included, main-effect tests concern effects at the interacting predictor's zero or reference value.

An insignificant coefficient does not prove that no association exists.

Statistical significance does not establish causation, practical importance, predictive accuracy, or overall model validity.

FINAL EXAM FOCUS:

Be able to interpret a regression coefficient table using the specific coefficient, its reference conditions, its p-value, and its statistical context.
`,

    formula: "Z = (bⱼ − βⱼ,₀)/SE(bⱼ); H₀: βⱼ = 0 ↔ OR = 1",

    example: `
Consider an illustrative fitted logistic regression coefficient table:

Term                  Estimate    SE       p-value
Intercept               −2.00     0.50     0.000063
Training                 0.30     0.10     0.002700
New program              0.80     0.50     0.109599
Training × Program       0.20     0.08     0.012419

At α = 0.05:

The training coefficient is significant.

There is evidence of a positive training association in the reference program.

The new-program main effect is not significant at training hours equal to zero.

The interaction is significant.

There is evidence that training's log-odds slope differs between programs.

However, the interaction's significance does not automatically establish the significance of the new-program slope.

That slope is the sum of the training and interaction coefficients.

Testing that combined effect requires its own standard error.
`,

    remember: `
H₀: β = 0 is equivalent to OR = 1.

Use the relevant model term's p-value.

Main effects are conditional when interactions are present.

Statistical significance is evidence, not proof.
`,

    activity(container) {

        const panel = activityPanel(
            container,
            "Interpret logistic regression output",
            "Adjust the significance threshold and evaluate the evidence for each model term."
        );

        let alpha = 0.05;

        const coefficients = [

            {
                name: "Intercept",
                estimate: -2,
                se: 0.5,
                p: 0.000063,
                interpretation:
                    "Tests whether the reference-group log-odds equal zero when training is zero."
            },

            {
                name: "Training",
                estimate: 0.3,
                se: 0.1,
                p: 0.002700,
                interpretation:
                    "Tests whether the training log-odds slope is zero in the reference program."
            },

            {
                name: "New program",
                estimate: 0.8,
                se: 0.5,
                p: 0.109599,
                interpretation:
                    "Tests whether the programs differ in log-odds when training hours equal zero."
            },

            {
                name: "Training × Program",
                estimate: 0.2,
                se: 0.08,
                p: 0.012419,
                interpretation:
                    "Tests whether the training log-odds slope differs between programs."
            }
        ];

        const table = element("div", undefined, {
            overflowX: "auto"
        });

        panel.append(table);

        const output = resultBox(panel);

        function update() {

            table.replaceChildren();

            const grid = element("table", undefined, {
                width: "100%",
                borderCollapse: "collapse",
                fontSize: "12px"
            });

            const header = element("tr");

            [
                "Term",
                "Estimate",
                "SE",
                "Z",
                "Odds ratio",
                "p-value",
                "Decision"
            ].forEach(label => {

                header.append(
                    element("th", label, {
                        padding: "9px",
                        textAlign: "left",
                        color: palette.muted,
                        borderBottom: `1px solid ${palette.border}`
                    })
                );
            });

            grid.append(header);

            coefficients.forEach(item => {

                const reject = item.p <= alpha;

                const tr = element("tr");

                [
                    item.name,
                    fmt(item.estimate, 2),
                    fmt(item.se, 2),
                    fmt(item.estimate / item.se, 2),
                    fmt(Math.exp(item.estimate)),
                    item.p.toFixed(6),
                    reject ? "Reject H₀" : "Fail to reject"
                ].forEach((value, index) => {

                    tr.append(
                        element("td", value, {
                            padding: "9px",
                            borderBottom: `1px solid ${palette.border}`,
                            color: index === 6
                                ? reject
                                    ? palette.green
                                    : palette.yellow
                                : palette.text
                        })
                    );
                });

                grid.append(tr);
            });

            table.append(grid);

            output.textContent = [
                `Significance threshold α = ${fmt(alpha, 3)}`,
                "",
                ...coefficients.map(item => {

                    const decision = item.p <= alpha
                        ? "Reject H₀."
                        : "Fail to reject H₀.";

                    return `${item.name}: ${decision}\n${item.interpretation}`;
                })
            ].join("\n\n");
        }

        slider(
            panel,
            "Significance level α",
            0.005, 0.15, alpha, 0.005,
            value => {
                alpha = value;
                update();
            }
        );

        update();
    },

    questions: [

        mc(
            "What is the odds-ratio form of the null hypothesis H₀: βⱼ = 0?",
            [
                "H₀: OR = 0",
                "H₀: OR = 0.5",
                "H₀: OR = 1",
                "H₀: OR = 2"
            ],
            2,
            "Because e⁰ = 1, a zero log-odds coefficient corresponds to an odds multiplier of one."
        ),

        numeric(
            "A logistic coefficient is 0.6 and its standard error is 0.2. Calculate the Wald Z statistic for testing a null coefficient of zero.",
            3,
            "Z = (0.6 − 0)/0.2 = 3."
        ),

        mc(
            "A training-by-program interaction has p = 0.012. At α = 0.05, what is the correct conclusion?",
            [
                "There is a 1.2% probability that the null hypothesis is true.",
                "There is evidence that the training log-odds slope differs between programs.",
                "The training program necessarily causes better outcomes.",
                "Both program-specific slopes must be individually significant."
            ],
            1,
            "Reject the zero-interaction null. This supports a difference in conditional log-odds slopes, not automatic causation or significance of every slope."
        )
    ],

    cheatSheet: sheet(

        "Logistic coefficient tests evaluate evidence about individual population log-odds coefficients.",

        [
            "Usual null hypothesis: βⱼ = 0.",
            "Equivalent odds-ratio null: OR = 1.",
            "Large-sample Wald inference uses an approximate standard normal reference distribution.",
            "Compare the p-value with the chosen significance level.",
            "Interpret main effects conditionally when interactions are included.",
            "Do not equate statistical significance with predictive accuracy."
        ],

        [
            formula(
                "Wald Z statistic",
                "Z = (bⱼ − βⱼ,₀)/SE(bⱼ)",
                "Use to test an individual logistic coefficient under appropriate large-sample conditions.",
                [
                    ["bⱼ", "Estimated logistic coefficient"],
                    ["βⱼ,₀", "Hypothesized population coefficient"],
                    ["SE(bⱼ)", "Estimated standard error"],
                    ["Z", "Wald test statistic"]
                ],
                "Estimated coefficient = 0.6, SE = 0.2, null value = 0.",
                [
                    "Z = (0.6 − 0)/0.2.",
                    "Z = 3.",
                    "Two-sided p-value ≈ 0.0027."
                ],
                "There is evidence against the zero-coefficient null at α = 0.05."
            ),

            formula(
                "Coefficient confidence interval",
                "bⱼ ± z*SE(bⱼ)",
                "Use for an approximate Wald confidence interval for a population logistic coefficient.",
                [
                    ["bⱼ", "Estimated log-odds coefficient"],
                    ["z*", "Standard normal critical value"],
                    ["SE(bⱼ)", "Standard error of the estimate"]
                ],
                "bⱼ = 0.6, SE = 0.2, and z* = 1.96.",
                [
                    "Margin = 1.96(0.2) = 0.392.",
                    "Lower endpoint = 0.208.",
                    "Upper endpoint = 0.992."
                ],
                "The approximate 95% confidence interval for the log-odds coefficient is (0.208, 0.992)."
            ),

            formula(
                "Odds-ratio confidence interval",
                "(e^L, e^U)",
                "Use to transform a coefficient confidence interval into an odds-ratio confidence interval.",
                [
                    ["L", "Lower log-odds coefficient confidence limit"],
                    ["U", "Upper log-odds coefficient confidence limit"],
                    ["e", "Base of the natural logarithm"]
                ],
                "The coefficient confidence interval is (0.208, 0.992).",
                [
                    "Lower OR limit = e^0.208 ≈ 1.231.",
                    "Upper OR limit = e^0.992 ≈ 2.697."
                ],
                "The approximate odds-ratio interval is entirely above one, consistent with rejecting the zero-coefficient null at the corresponding level."
            )
        ],

        "A significant interaction indicates evidence that conditional log-odds effects differ, after accounting for the model's other terms.",

        "Do not interpret a nonsignificant main effect as proof that a predictor has no association at every interacting predictor value."
    )
};


/* ==================================================
   UNIT EXPORT
================================================== */

const unit12 = {

    id: "unit-12",

    number: "12",

    title: "Logistic Regression — Final Exam Mastery",

    description:
        "Instructor-aligned final exam review covering binary responses, probability, odds, log-odds, logistic predictions, coefficient interpretation, odds ratios, categorical predictors, interactions, and statistical significance.",

    video: {
        title: "Logistic Regression: Final Exam Mastery",

        duration: "",

        platform: "NotebookLM",

        url: "https://notebook.google.com/notebook/b938f82f-7c47-4e5f-9a30-5cddfa851461/artifact/bf597f8f-8de1-4a5c-8fca-39526683b050"
    },

    topics: [

        lesson01,
        lesson02,
        lesson03,
        lesson04,
        lesson05,
        lesson06,
        lesson07,
        lesson08,
        lesson09,
        lesson10

    ]
};

export default unit12;
