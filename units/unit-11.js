
/* ==================================================
   M.H. STAT
   UNIT 11 — LINEAR REGRESSION: FINAL EXAM MASTERY

   Based on the instructor's final exam study guide.

   10 lessons
   30 mastery questions
   Interactive demonstrations
   Progressive cheat sheet
================================================== */


/* ==================================================
   SHARED HELPERS
================================================== */

const mc = (question, options, answer, explanation) => ({
    question,
    options,
    answer,
    explanation
});

const numeric = (question, answer, explanation, tolerance = 0.01) => ({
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

function element(tag, text, styles = {}) {

    const node = document.createElement(tag);

    if (text !== undefined) {
        node.textContent = text;
    }

    Object.assign(node.style, styles);

    return node;
}

const palette = {
    purple: "#a18bd1",
    blue: "#829fc9",
    green: "#68a987",
    yellow: "#d4ad68",
    red: "#cf7272",
    muted: "#9898a7",
    border: "#41414c",
    background: "#1c1c23"
};

const fmt = (value, digits = 2) =>
    Number(value).toFixed(digits);


/* ==================================================
   INTERACTIVE ACTIVITY FRAMEWORK
================================================== */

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
            lineHeight: "1.6",
            fontSize: "13px",
            margin: "0"
        })
    );

    container.append(panel);

    return panel;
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
        alignItems: "center"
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

        const number = Number(input.value);

        output.textContent = String(number);

        onChange(number);
    });

    wrapper.append(header, input);
    container.append(wrapper);

    return input;
}

function resultBox(container) {

    const box = element("div", undefined, {
        padding: "14px",
        background: "#25252d",
        borderLeft: `3px solid ${palette.purple}`,
        borderRadius: "6px",
        whiteSpace: "pre-wrap",
        lineHeight: "1.8",
        overflowWrap: "anywhere"
    });

    container.append(box);

    return box;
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
            background: "#25252d",
            color: "#e7e7ec",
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
                        : "#25252d";
            });

            onChange(index);
        });

        buttons.push(button);

        row.append(button);
    });

    if (buttons[0]) {
        buttons[0].style.borderColor = palette.purple;
        buttons[0].style.background = "#403452";
    }

    container.append(row);

    return buttons;
}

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
        role: "img",
        width: "100%"
    });

    svg.style.display = "block";
    svg.style.maxWidth = "700px";
    svg.style.margin = "0 auto";

    container.append(svg);

    return svg;
}

function axes(svg, xLabel, yLabel, xMax = 100, yMax = 100) {

    const sx = x => 65 + x / xMax * 490;
    const sy = y => 280 - y / yMax * 240;

    svg.replaceChildren();

    for (let i = 0; i <= 5; i++) {

        const x = xMax * i / 5;
        const y = yMax * i / 5;

        svg.append(

            svgElement("line", {
                x1: 65,
                x2: 555,
                y1: sy(y),
                y2: sy(y),
                stroke: palette.border,
                opacity: ".5"
            }),

            svgElement("text", {
                x: 53,
                y: sy(y) + 4,
                fill: palette.muted,
                "font-size": 12,
                "text-anchor": "end"
            }, Number(y.toFixed(1))),

            svgElement("text", {
                x: sx(x),
                y: 299,
                fill: palette.muted,
                "font-size": 12,
                "text-anchor": "middle"
            }, Number(x.toFixed(1)))
        );
    }

    svg.append(

        svgElement("path", {
            d: "M65 40 V280 H555",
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


/* ==================================================
   SHARED REGRESSION EXAMPLE

   Fitted model:
   y-hat = 20 + 0.55x

   n = 20
   x-bar = 50
   Sxx = 5000
   residual standard deviation = 2.5
   t critical = 2.101
================================================== */

const model = {
    intercept: 20,
    slope: 0.55,
    n: 20,
    xMean: 50,
    Sxx: 5000,
    s: 2.5,
    tCritical: 2.101
};

function predicted(x) {
    return model.intercept + model.slope * x;
}

function meanSE(x) {

    return model.s * Math.sqrt(
        1 / model.n +
        (x - model.xMean) ** 2 / model.Sxx
    );
}

function confidenceMargin(x) {

    return model.tCritical * meanSE(x);
}

function predictionMargin(x) {

    return model.tCritical * Math.sqrt(
        model.s ** 2 + meanSE(x) ** 2
    );
}


/* ==================================================
   INTERACTIVE REGRESSION INTERVAL ACTIVITY
================================================== */

function intervalActivity(container, mode = "both") {

    const panel = activityPanel(
        container,
        "Explore regression uncertainty",
        "Move the predictor value and observe how the fitted mean and interval widths change."
    );

    let x = 50;

    const svg = createSVG(panel);

    const output = resultBox(panel);

    function draw() {

        const { sx, sy } = axes(
            svg,
            "Predictor X",
            "Response Y"
        );

        const values = Array.from(
            { length: 101 },
            (_, i) => i
        );

        function band(margin, color, opacity) {

            const upper = values.map(
                (v, i) =>
                    `${i === 0 ? "M" : "L"}${sx(v)},${sy(predicted(v) + margin(v))}`
            );

            const lower = [...values].reverse().map(
                v =>
                    `L${sx(v)},${sy(predicted(v) - margin(v))}`
            );

            svg.append(
                svgElement("path", {
                    d: [...upper, ...lower, "Z"].join(" "),
                    fill: color,
                    "fill-opacity": opacity,
                    stroke: color,
                    "stroke-width": 1.2
                })
            );
        }

        if (mode !== "confidence") {
            band(predictionMargin, palette.blue, ".12");
        }

        if (mode !== "prediction") {
            band(confidenceMargin, palette.purple, ".28");
        }

        svg.append(

            svgElement("line", {
                x1: sx(0),
                y1: sy(predicted(0)),
                x2: sx(100),
                y2: sy(predicted(100)),
                stroke: palette.green,
                "stroke-width": 3
            }),

            svgElement("line", {
                x1: sx(50),
                x2: sx(50),
                y1: 40,
                y2: 280,
                stroke: palette.muted,
                "stroke-dasharray": "5 5"
            }),

            svgElement("text", {
                x: sx(50),
                y: 30,
                fill: palette.muted,
                "font-size": 12,
                "text-anchor": "middle"
            }, "Mean of X")
        );

        function marker(margin, color, width) {

            svg.append(
                svgElement("line", {
                    x1: sx(x),
                    x2: sx(x),
                    y1: sy(predicted(x) + margin(x)),
                    y2: sy(predicted(x) - margin(x)),
                    stroke: color,
                    "stroke-width": width
                })
            );
        }

        if (mode !== "confidence") {
            marker(predictionMargin, palette.blue, 4);
        }

        if (mode !== "prediction") {
            marker(confidenceMargin, palette.purple, 8);
        }

        svg.append(
            svgElement("circle", {
                cx: sx(x),
                cy: sy(predicted(x)),
                r: 5,
                fill: palette.green
            })
        );

        const y = predicted(x);
        const ci = confidenceMargin(x);
        const pi = predictionMargin(x);

        const lines = [
            `Predictor value: x = ${x}`,
            `Fitted mean: 20 + 0.55(${x}) = ${fmt(y)}`
        ];

        if (mode !== "prediction") {

            lines.push(
                "",
                `95% confidence interval:`,
                `(${fmt(y - ci)}, ${fmt(y + ci)})`,
                `CI width: ${fmt(2 * ci)}`
            );
        }

        if (mode !== "confidence") {

            lines.push(
                "",
                `95% prediction interval:`,
                `(${fmt(y - pi)}, ${fmt(y + pi)})`,
                `PI width: ${fmt(2 * pi)}`
            );
        }

        if (mode === "both") {

            lines.push(
                "",
                `Distance from mean of X: ${Math.abs(x - 50)}`,
                "Both intervals widen as this distance increases."
            );
        }

        output.textContent = lines.join("\n");
    }

    const legend = element(
        "p",
        mode === "confidence"
            ? "Purple = confidence interval for the mean response."
            : mode === "prediction"
                ? "Blue = prediction interval for an individual response."
                : "Purple = confidence interval · Blue = prediction interval · Green = fitted mean",
        {
            color: palette.muted,
            fontSize: "12px"
        }
    );

    panel.append(legend);

    slider(
        panel,
        "Predictor value",
        0, 100, x, 1,
        value => {
            x = value;
            draw();
        }
    );

    draw();
}


/* ==================================================
   LESSON 11.1
   REGRESSION AS A CONDITIONAL DISTRIBUTION
================================================== */

const lesson01 = {

    id: "u11-conditional-distribution",
    number: "11.1",

    title: "Regression as a Conditional Distribution",

    icon: "bell",
    theme: "purple",

    explanation: `
Linear regression does not describe a single exact value of Y for every value of X. Instead, it describes how the distribution of the response changes as the explanatory variable changes.

Under the classical normal linear regression model, the response Y has a conditional normal distribution at each fixed value of X.

The center of this distribution is the conditional mean β₀ + β₁x.

As X changes, this mean shifts along the regression line. Under the constant-variance assumption, the conditional standard deviation σ remains the same.

Imagine comparing basketball performance at several different amounts of weekly training. Players who train the same number of hours may still achieve different scores.

The regression line describes the expected performance at each training level, while the conditional distribution describes individual variation around that expectation.

The response variable itself does not have to follow one overall normal distribution across all values of X. The normality assumption concerns the conditional errors at fixed predictor values.

FINAL EXAM FOCUS:

Be able to explain or sketch several normal distributions centered at different points along a regression line.

Distinguish the distribution of Y given X from the sampling distribution of an estimated regression coefficient.
`,

    formula: "Y | X = x ~ N(β₀ + β₁x, σ²)",

    example: `
Suppose the population regression model is:

Y = 20 + 0.55X + ε

where ε follows a normal distribution with mean 0 and standard deviation 2.5.

At X = 20:

E(Y | X = 20) = 20 + 0.55(20) = 31.

At X = 50:

E(Y | X = 50) = 47.5.

At X = 80:

E(Y | X = 80) = 64.

The three conditional distributions have different means but the same variance of 6.25.

This illustrates a shifting mean with constant conditional variability.
`,

    remember: `
The regression line is the center of the conditional response distributions.

A change in X changes the conditional mean.

Under homoscedasticity, the conditional variance remains constant.
`,

    activity(container) {

        const panel = activityPanel(
            container,
            "A shifting normal distribution",
            "Adjust X to move the center of the conditional response distribution."
        );

        const svg = createSVG(panel);

        const output = resultBox(panel);

        let x = 50;

        function draw() {

            const { sx, sy } = axes(
                svg,
                "Predictor X",
                "Response Y"
            );

            svg.append(
                svgElement("line", {
                    x1: sx(0),
                    y1: sy(predicted(0)),
                    x2: sx(100),
                    y2: sy(predicted(100)),
                    stroke: palette.green,
                    "stroke-width": 3
                })
            );

            [20, 50, 80].forEach(value => {

                const mean = predicted(value);

                const points = [];

                for (let i = 0; i <= 60; i++) {

                    const z = -3 + i / 10;

                    const y = mean + 2.5 * z;

                    const width =
                        38 * Math.exp(-0.5 * z ** 2);

                    points.push(
                        `${i === 0 ? "M" : "L"}${sx(value) + width},${sy(y)}`
                    );
                }

                svg.append(

                    svgElement("path", {
                        d: points.join(" "),
                        fill: "none",
                        stroke: palette.blue,
                        "stroke-width": 2,
                        opacity: ".65"
                    }),

                    svgElement("circle", {
                        cx: sx(value),
                        cy: sy(mean),
                        r: 3,
                        fill: palette.blue
                    })
                );
            });

            const mean = predicted(x);

            const points = [];

            for (let i = 0; i <= 80; i++) {

                const z = -4 + i / 10;

                points.push(
                    `${i === 0 ? "M" : "L"}${sx(x) + 45 * Math.exp(-0.5 * z ** 2)},${sy(mean + 2.5 * z)}`
                );
            }

            svg.append(

                svgElement("path", {
                    d: points.join(" "),
                    stroke: palette.purple,
                    "stroke-width": 3,
                    fill: "none"
                }),

                svgElement("circle", {
                    cx: sx(x),
                    cy: sy(mean),
                    r: 5,
                    fill: palette.purple
                })
            );

            output.textContent = [
                `X = ${x}`,
                `Conditional mean = ${fmt(mean)}`,
                `Conditional standard deviation = 2.5`,
                `Conditional variance = 6.25`,
                "",
                `Y | X = ${x} ~ N(${fmt(mean)}, 6.25)`,
                "",
                "The mean changes, but the variance stays constant."
            ].join("\n");
        }

        slider(panel, "Predictor X", 5, 90, x, 1, value => {
            x = value;
            draw();
        });

        draw();
    },

    questions: [

        mc(
            "Under the classical normal linear regression model, what changes as X increases when the slope is positive?",
            [
                "The conditional mean increases while the conditional variance remains constant.",
                "The conditional variance increases but the mean remains constant.",
                "Every individual response becomes identical.",
                "The regression errors always become positive."
            ],
            0,
            "A positive slope shifts the conditional mean upward. Constant variance means that the conditional spread does not change."
        ),

        mc(
            "Which statement correctly describes the normality assumption in classical linear regression?",
            [
                "Every explanatory variable must be normally distributed.",
                "The marginal distribution of all Y observations must be normal.",
                "The conditional errors are normally distributed at fixed predictor values.",
                "The fitted regression line must have a normal shape."
            ],
            2,
            "Normality concerns the conditional error distribution, not the marginal distribution of X or Y."
        ),

        numeric(
            "Suppose Y | X = x follows N(15 + 2x, 9). What is the conditional mean when x = 8?",
            31,
            "Substitute x = 8: 15 + 2(8) = 31. The variance remains 9."
        )
    ],

    cheatSheet: sheet(

        "Regression describes the conditional distribution of the response around a shifting mean.",

        [
            "The regression line represents E(Y | X = x).",
            "Normal errors produce conditional normal response distributions.",
            "Homoscedasticity means constant conditional variance.",
            "Different predictor values may have different conditional means."
        ],

        [
            formula(
                "Conditional normal regression model",
                "Y | X = x ~ N(β₀ + β₁x, σ²)",
                "Use when describing the population response distribution at a fixed predictor value.",
                [
                    ["Y", "Numerical response variable"],
                    ["x", "Specified explanatory variable value"],
                    ["β₀", "Population intercept"],
                    ["β₁", "Population slope"],
                    ["σ²", "Conditional error variance"]
                ],
                "The population intercept is 15, slope is 2, error variance is 9, and X = 8.",
                [
                    "Conditional mean = 15 + 2(8).",
                    "Conditional mean = 31.",
                    "Conditional variance = 9.",
                    "Therefore Y | X = 8 ~ N(31, 9)."
                ],
                "At X = 8, the response has conditional mean 31 and standard deviation 3."
            )
        ],

        "Draw several bell-shaped distributions with centers lying along the regression line.",

        "Do not interpret the regression line as the exact outcome of every individual observation."
    )
};


/* ==================================================
   LESSON 11.2
   INTERPRETING THE REGRESSION EQUATION
================================================== */

const lesson02 = {

    id: "u11-regression-interpretation",
    number: "11.2",

    title: "Interpreting the Regression Equation",

    icon: "trend",
    theme: "blue",

    explanation: `
A fitted regression equation estimates the conditional mean of a numerical response.

The fitted value is the model's estimate of the expected or typical value of Y at a specified X.

It does not guarantee that an individual observation will equal the fitted value.

The difference between the observed response and its fitted value is called the residual.

A positive residual means the observed response is greater than the model's prediction.

A negative residual means the observed response is smaller than the model's prediction.

The population regression equation uses unknown coefficients β₀ and β₁. A fitted regression equation uses estimated coefficients b₀ and b₁.

FINAL EXAM FOCUS:

Use language such as "the predicted mean response" or "the estimated average response."

Avoid language implying that all individuals with the same predictor value must have the same outcome.
`,

    formula: "ŷ = b₀ + b₁x;  e = y − ŷ",

    example: `
A fitted model predicts basketball performance from weekly training hours:

ŷ = 40 + 3x.

For a player training 10 hours per week:

ŷ = 40 + 3(10) = 70.

The model estimates a mean performance score of 70 for players who train 10 hours per week.

Suppose an individual player actually scores 78.

Residual = 78 − 70 = 8.

The player scored eight points higher than predicted.
`,

    remember: `
Predicted response is not guaranteed response.

Residual = observed − predicted.

Use population coefficients for the theoretical model and fitted coefficients for estimates.
`,

    activity(container) {

        const panel = activityPanel(
            container,
            "Prediction versus observation",
            "Compare the fitted mean with an individual's observed performance."
        );

        let x = 10;
        let observed = 78;

        const output = resultBox(panel);

        function update() {

            const fit = 40 + 3 * x;
            const residual = observed - fit;

            output.textContent = [
                `Fitted equation: ŷ = 40 + 3x`,
                `Predicted mean = 40 + 3(${x}) = ${fit}`,
                `Observed response = ${observed}`,
                `Residual = ${observed} − ${fit} = ${residual}`,
                "",
                residual > 0
                    ? "The observation is above the fitted regression line."
                    : residual < 0
                        ? "The observation is below the fitted regression line."
                        : "The observation lies on the fitted regression line."
            ].join("\n");
        }

        slider(panel, "Training hours", 0, 20, x, 1, value => {
            x = value;
            update();
        });

        slider(panel, "Observed performance", 20, 120, observed, 1, value => {
            observed = value;
            update();
        });

        update();
    },

    questions: [

        mc(
            "A fitted regression model predicts a score of 82 at X = 10. What does 82 represent?",
            [
                "The guaranteed score of every individual with X = 10.",
                "The estimated mean score for observations with X = 10.",
                "The largest possible score at X = 10.",
                "The population standard deviation."
            ],
            1,
            "The fitted regression equation estimates the conditional mean response."
        ),

        numeric(
            "Given ŷ = 25 + 2.5x, calculate the fitted response at x = 12.",
            55,
            "ŷ = 25 + 2.5(12) = 55."
        ),

        numeric(
            "The fitted response is 55 and the observed response is 49. Calculate the residual.",
            -6,
            "Residual = observed − predicted = 49 − 55 = −6."
        )
    ],

    cheatSheet: sheet(

        "A fitted regression equation estimates the mean response at a particular predictor value.",

        [
            "Fitted value is the estimated conditional mean.",
            "Individual observations may differ from fitted values.",
            "Positive residuals are above the line.",
            "Negative residuals are below the line."
        ],

        [
            formula(
                "Fitted regression equation",
                "ŷ = b₀ + b₁x",
                "Use when estimating the mean response at a specified value of X.",
                [
                    ["ŷ", "Fitted or predicted response"],
                    ["b₀", "Estimated intercept"],
                    ["b₁", "Estimated slope"],
                    ["x", "Specified predictor value"]
                ],
                "A model has intercept 25 and slope 2.5. Predict at x = 12.",
                [
                    "Substitute: ŷ = 25 + 2.5(12).",
                    "Multiply: 2.5(12) = 30.",
                    "Add: ŷ = 55."
                ],
                "The estimated mean response at X = 12 is 55."
            ),

            formula(
                "Residual",
                "e = y − ŷ",
                "Use when comparing an observation with its fitted response.",
                [
                    ["e", "Residual"],
                    ["y", "Observed response"],
                    ["ŷ", "Fitted response"]
                ],
                "The observed response is 49 and the prediction is 55.",
                [
                    "e = 49 − 55.",
                    "e = −6."
                ],
                "The observed response is six units below the fitted value."
            )
        ],

        "A fitted value of 82 is an estimate of the mean, not a guarantee that every response equals 82.",

        "Do not reverse the residual calculation."
    )
};


/* ==================================================
   LESSON 11.3
   CONFIDENCE INTERVALS FOR THE MEAN RESPONSE
================================================== */

const lesson03 = {

    id: "u11-mean-response-ci",
    number: "11.3",

    title: "Confidence Intervals for the Mean Response",

    icon: "interval",
    theme: "purple",

    explanation: `
A fitted regression line is estimated from a sample. Therefore, the estimated mean response is subject to sampling uncertainty.

A confidence interval for regression estimates the unknown population mean response at a specified predictor value.

The target parameter is E(Y | X = x₀).

A 95% confidence interval procedure, under its assumptions, produces intervals that contain the true conditional mean in approximately 95% of repeated samples.

The interval does not describe the range containing 95% of individual observations.

For simple linear regression, the standard error of the fitted mean depends on sample size, residual variation and the distance between the chosen predictor value and the sample mean of X.

FINAL EXAM FOCUS:

When interpreting a confidence interval, explicitly refer to the population mean response at the specified predictor value.
`,

    formula: "ŷ₀ ± t* × SE(ŷ₀)",

    example: `
Suppose a fitted regression equation predicts a mean response of 70 for athletes who train 10 hours each week.

The standard error of the fitted mean is 2, and the critical t-value is 2.1.

Margin of error = 2.1 × 2 = 4.2.

95% confidence interval:

70 ± 4.2 = (65.8, 74.2).

We are 95% confident that the population mean performance score for athletes training 10 hours per week lies between 65.8 and 74.2, under the model assumptions.

This is not an interval for the score of a particular athlete.
`,

    remember: `
Confidence interval = uncertainty about the conditional mean.

The interval estimates a population parameter, not an individual response.
`,

    activity(container) {
        intervalActivity(container, "confidence");
    },

    questions: [

        mc(
            "A regression confidence interval of (68, 74) is calculated at X = 10. What is its target?",
            [
                "The mean of the predictor variable.",
                "The response of every individual with X = 10.",
                "The unknown population mean response at X = 10.",
                "The population regression slope."
            ],
            2,
            "A confidence interval for regression at X = 10 estimates E(Y | X = 10)."
        ),

        numeric(
            "A fitted mean is 80, its standard error is 3, and t* = 2. Calculate the lower confidence limit.",
            74,
            "Lower limit = 80 − 2(3) = 74."
        ),

        mc(
            "Which interpretation of a 95% confidence interval for the mean response is correct?",
            [
                "95% of individual observations must fall inside the interval.",
                "The procedure captures the true conditional mean in approximately 95% of repeated samples.",
                "The realized interval contains exactly 95% of the population.",
                "There is a 95% chance that every fitted value is correct."
            ],
            1,
            "Frequentist confidence concerns repeated-sampling coverage of the interval procedure."
        )
    ],

    cheatSheet: sheet(

        "Confidence intervals for regression quantify uncertainty about the conditional population mean.",

        [
            "Target: E(Y | X = x₀).",
            "Centered at the fitted response.",
            "Use the standard error of the fitted mean.",
            "Not intended to contain individual observations."
        ],

        [
            formula(
                "Confidence interval for the mean response",
                "ŷ₀ ± t* × SE(ŷ₀)",
                "Use when estimating the population mean response at x₀.",
                [
                    ["ŷ₀", "Fitted response at x₀"],
                    ["t*", "Critical t-value for the confidence level"],
                    ["SE(ŷ₀)", "Standard error of the fitted mean"]
                ],
                "Fitted mean 80, standard error 3, critical value 2.",
                [
                    "Margin of error = 2 × 3 = 6.",
                    "Lower endpoint = 80 − 6 = 74.",
                    "Upper endpoint = 80 + 6 = 86."
                ],
                "The confidence interval for the mean response is (74, 86)."
            ),

            formula(
                "Standard error of the fitted mean",
                "SE(ŷ₀) = s√[1/n + (x₀ − x̄)²/Sxx]",
                "Use under the ordinary simple linear regression assumptions.",
                [
                    ["s", "Residual standard deviation"],
                    ["n", "Sample size"],
                    ["x₀", "Predictor value of interest"],
                    ["x̄", "Sample mean of predictor values"],
                    ["Sxx", "Σ(xᵢ − x̄)²"]
                ],
                "s = 2.5, n = 20, x₀ = x̄ = 50, Sxx = 5000.",
                [
                    "SE = 2.5√[1/20 + (50 − 50)²/5000].",
                    "SE = 2.5√0.05.",
                    "SE ≈ 0.559."
                ],
                "The fitted mean has an estimated standard error of approximately 0.559 response units."
            )
        ],

        "We are 95% confident that the conditional population mean lies within the calculated interval.",

        "Do not interpret the interval as containing 95% of individual responses."
    )
};


/* ==================================================
   LESSON 11.4
   PREDICTION INTERVALS
================================================== */

const lesson04 = {

    id: "u11-individual-pi",
    number: "11.4",

    title: "Prediction Intervals for Individual Observations",

    icon: "target",
    theme: "blue",

    explanation: `
A prediction interval estimates a plausible range for a new individual response at a specified predictor value.

Unlike a confidence interval for the mean response, a prediction interval must account for two sources of uncertainty:

1. Uncertainty in estimating the conditional population mean.

2. Individual variation around that mean.

Because individual observations vary around the regression line, a prediction interval is wider than a confidence interval for the mean response when both use the same confidence level and predictor value.

Both intervals are centered at the same fitted response under the classical linear regression formulas.

FINAL EXAM FOCUS:

Determine whether the question concerns an average response or an individual future observation.

If the question asks about one particular future athlete, use a prediction interval.

If it asks about the population mean for athletes at a given training level, use a confidence interval.
`,

    formula: "ŷ₀ ± t* × √[s² + SE(ŷ₀)²]",

    example: `
Suppose the estimated mean score is 70.

The standard error of the fitted mean is 2.

The residual standard deviation is 5.

The critical t-value is 2.

Prediction standard error:

√(5² + 2²) = √29 ≈ 5.385.

Prediction margin of error:

2 × 5.385 ≈ 10.77.

Prediction interval:

70 ± 10.77 = (59.23, 80.77).

The corresponding confidence interval for the mean is:

70 ± 2(2) = (66, 74).

The prediction interval is wider because it accounts for individual variation as well as uncertainty about the mean.
`,

    remember: `
CI = mean response.

PI = new individual response.

At the same confidence level and predictor value, the prediction interval is wider.
`,

    activity(container) {
        intervalActivity(container, "both");
    },

    questions: [

        mc(
            "Which interval should be used to predict the score of one new athlete who trains 12 hours per week?",
            [
                "A confidence interval for the population slope.",
                "A confidence interval for the mean response.",
                "A confidence interval for the predictor mean.",
                "A prediction interval for an individual response."
            ],
            3,
            "The target is an individual future response, so a prediction interval is appropriate."
        ),

        mc(
            "Why is a prediction interval wider than a confidence interval for the mean response?",
            [
                "It accounts for both uncertainty about the mean and individual response variability.",
                "It always uses a larger significance level.",
                "It estimates a different regression line.",
                "It ignores the sample size."
            ],
            0,
            "Individual observations vary around the conditional mean, adding an extra source of uncertainty."
        ),

        numeric(
            "If the residual standard deviation is 4 and the standard error of the fitted mean is 3, calculate the prediction standard error.",
            5,
            "Prediction SE = √(4² + 3²) = √25 = 5."
        )
    ],

    cheatSheet: sheet(

        "A prediction interval accounts for uncertainty about both the mean and a new individual response.",

        [
            "Use for a new observation at a specified predictor value.",
            "Includes residual variability.",
            "Usually much wider than a mean-response confidence interval.",
            "Both intervals share the fitted response as their center."
        ],

        [
            formula(
                "Prediction interval",
                "ŷ₀ ± t* × √[s² + SE(ŷ₀)²]",
                "Use to predict an individual future response.",
                [
                    ["ŷ₀", "Fitted response at x₀"],
                    ["t*", "Critical t-value"],
                    ["s", "Residual standard deviation"],
                    ["SE(ŷ₀)", "Standard error of the fitted mean"]
                ],
                "Fitted response 70, s = 4, SE(ŷ₀) = 3, t* = 2.",
                [
                    "Prediction SE = √(16 + 9) = 5.",
                    "Margin of error = 2 × 5 = 10.",
                    "PI = 70 ± 10 = (60, 80)."
                ],
                "The model gives a prediction interval from 60 to 80 for one new individual response."
            )
        ],

        "A confidence interval estimates an average performance, whereas a prediction interval estimates an individual performance.",

        "Do not use a mean-response confidence interval to describe a future individual."
    )
};


/* ==================================================
   LESSON 11.5
   BEHAVIOR OF REGRESSION INTERVALS
================================================== */

const lesson05 = {

    id: "u11-interval-behavior",
    number: "11.5",

    title: "How Regression Interval Widths Change",

    icon: "expand",
    theme: "purple",

    explanation: `
The professor's final exam guide explicitly asks how confidence and prediction intervals behave closer to and farther from the mean of X.

In ordinary simple linear regression, both types of intervals are narrowest at the sample mean of the predictor, x̄.

They become wider as the chosen predictor value moves away from x̄.

This happens because the fitted mean is estimated more precisely near the center of the observed predictor values.

Farther from the predictor mean, uncertainty about the fitted regression line increases.

The mathematical reason is the squared-distance term:

(x₀ − x̄)² / Sxx.

This term is zero when x₀ = x̄ and increases as the absolute distance from x̄ grows.

The prediction interval also includes individual residual variation. Therefore, it remains wider than the confidence interval at the same predictor value.

This does not mean that the conditional population standard deviation becomes larger away from x̄.

Under constant variance, individual conditional variability remains the same. It is uncertainty in estimating the regression line that increases.

FINAL EXAM FOCUS:

Be prepared to explain the shape of regression confidence and prediction bands, not merely identify which one is wider.
`,

    formula: "SE(ŷ₀) = s√[1/n + (x₀ − x̄)²/Sxx]",

    example: `
Consider two predictions from a fitted regression model.

The mean of X is 50.

Prediction A is at x = 50.

Prediction B is at x = 90.

For A, the squared-distance term is:

(50 − 50)² = 0.

For B:

(90 − 50)² = 1600.

Because the second prediction is farther from the mean of X, its mean-response standard error is larger.

Both the confidence interval and prediction interval are therefore wider at x = 90, all other model quantities being equal.
`,

    remember: `
Both intervals are narrowest at x̄.

Both widen as |x₀ − x̄| increases.

The prediction interval is wider than the confidence interval at a fixed X and confidence level.

Extrapolation can be unreliable even when a mathematical interval can be calculated.
`,

    activity(container) {
        intervalActivity(container, "both");
    },

    questions: [

        mc(
            "The sample mean of X is 40. At which predictor value is the usual regression confidence interval narrowest?",
            ["X = 0", "X = 40", "X = 80", "The interval has equal width everywhere."],
            1,
            "The squared-distance term is minimized at the sample predictor mean."
        ),

        mc(
            "If x̄ = 50, compare the interval widths at X = 30 and X = 70 under the standard simple regression formulas.",
            [
                "The interval at X = 70 is wider.",
                "The interval at X = 30 is wider.",
                "The widths are equal.",
                "Their widths depend on whether the slope is positive."
            ],
            2,
            "Both predictor values are 20 units from the sample mean, so their interval widths are equal under the same fitted model."
        ),

        mc(
            "Why do regression confidence bands widen farther from the mean of X?",
            [
                "Uncertainty in estimating the fitted mean increases with distance from the predictor mean.",
                "The conditional response variance necessarily increases.",
                "The regression coefficient becomes larger.",
                "The sample size changes at every predictor value."
            ],
            0,
            "The squared-distance term increases the fitted mean's standard error. Constant conditional variance can still hold."
        )
    ],

    cheatSheet: sheet(

        "Regression confidence and prediction intervals are narrowest near the predictor mean and widen farther away.",

        [
            "Minimum width occurs at x₀ = x̄ in simple regression.",
            "Equal distances on opposite sides of x̄ produce equal widths.",
            "Prediction intervals remain wider than confidence intervals.",
            "Greater fitted-line uncertainty is distinct from increasing residual variance.",
            "Avoid relying on predictions far outside the observed predictor range."
        ],

        [
            formula(
                "Squared-distance contribution",
                "(x₀ − x̄)² / Sxx",
                "Use to explain why uncertainty increases away from the center of the predictor values.",
                [
                    ["x₀", "Predictor value of interest"],
                    ["x̄", "Sample predictor mean"],
                    ["Sxx", "Sum of squared deviations of X from its mean"]
                ],
                "x̄ = 50 and Sxx = 5000. Compare x₀ = 50 and x₀ = 90.",
                [
                    "At 50: (50 − 50)²/5000 = 0.",
                    "At 90: (90 − 50)²/5000 = 0.32.",
                    "The second prediction has a larger mean-response standard error."
                ],
                "Both interval types are wider at X = 90."
            )
        ],

        "If x̄ = 50, predictions at X = 30 and X = 70 have equal interval widths under the ordinary simple regression formulas.",

        "Do not claim that wider regression intervals necessarily mean that the conditional population variance increases."
    )
};


/* ==================================================
   LESSON 11.6
   CONSTRUCTING PREDICTION EQUATIONS
================================================== */

const lesson06 = {

    id: "u11-prediction-equations",
    number: "11.6",

    title: "Constructing Prediction Equations",

    icon: "calculator",
    theme: "purple",

    explanation: `
The instructor's study guide mentions that students may be asked to write a prediction equation without evaluating it.

This means correctly substituting every relevant variable into the fitted model may be the primary skill being tested.

Begin by identifying the intercept, all predictors, their coefficients and any indicator variables.

For a categorical indicator, determine whether its value is 0 or 1.

For an interaction term, multiply the relevant predictor values before applying the interaction coefficient.

Do not omit a term simply because another term contains the same predictor.

The main effect and interaction terms contribute separately to the prediction.

FINAL EXAM STRATEGY:

Step 1: Copy the fitted model accurately.

Step 2: Identify the values of every predictor.

Step 3: Substitute each value with parentheses.

Step 4: Include interaction products.

Step 5: Evaluate only if requested.

Step 6: Interpret the result in the original response units.
`,

    formula: "ŷ = b₀ + b₁x + b₂D + b₃xD",

    example: `
A model predicts an athlete's performance score:

ŷ = 40 + 3x + 8D + 1.5xD.

x represents weekly training hours.

D = 0 for the reference training program.

D = 1 for the new training program.

For an athlete training 10 hours in the new program:

x = 10 and D = 1.

The prediction equation is:

ŷ = 40 + 3(10) + 8(1) + 1.5(10)(1).

If evaluation is requested:

ŷ = 40 + 30 + 8 + 15 = 93.

For the reference program:

ŷ = 40 + 3(10) + 8(0) + 1.5(10)(0) = 70.
`,

    remember: `
Substitution may be the complete answer when evaluation is not requested.

Always substitute indicator variables and interaction terms explicitly.
`,

    activity(container) {

        const panel = activityPanel(
            container,
            "Build a complete prediction",
            "Adjust training hours and the program indicator."
        );

        let x = 10;
        let d = 0;

        const output = resultBox(panel);

        function update() {

            const estimate = 40 + 3 * x + 8 * d + 1.5 * x * d;

            output.textContent = [
                "Model: ŷ = 40 + 3x + 8D + 1.5xD",
                "",
                `x = ${x}`,
                `D = ${d}`,
                "",
                `Substitution:`,
                `ŷ = 40 + 3(${x}) + 8(${d}) + 1.5(${x})(${d})`,
                "",
                `Evaluation:`,
                `ŷ = 40 + ${3 * x} + ${8 * d} + ${1.5 * x * d}`,
                `ŷ = ${fmt(estimate)}`,
                "",
                "This is the fitted mean performance for the specified predictor combination."
            ].join("\n");
        }

        choiceButtons(
            panel,
            ["Reference program (D = 0)", "New program (D = 1)"],
            index => {
                d = index;
                update();
            }
        );

        slider(panel, "Training hours", 0, 20, x, 1, value => {
            x = value;
            update();
        });

        update();
    },

    questions: [

        mc(
            "Given ŷ = 10 + 2x + 5D + 3xD, which is the complete substitution for x = 4 and D = 1?",
            [
                "10 + 2(4) + 5(0) + 3(4)(0)",
                "10 + 2(4) + 5(1)",
                "10 + 2(4) + 5(1) + 3(1)",
                "10 + 2(4) + 5(1) + 3(4)(1)"
            ],
            3,
            "Every term must be included, and the interaction is the product of x and D."
        ),

        numeric(
            "Evaluate ŷ = 10 + 2(4) + 5(1) + 3(4)(1).",
            35,
            "10 + 8 + 5 + 12 = 35."
        ),

        numeric(
            "For ŷ = 10 + 2x + 5D + 3xD, calculate the prediction when x = 4 and D = 0.",
            18,
            "Both terms containing D disappear: 10 + 2(4) = 18."
        )
    ],

    cheatSheet: sheet(

        "Construct predictions by substituting every predictor value into the fitted equation.",

        [
            "Identify the response and its units.",
            "Substitute numerical predictors.",
            "Encode categories with indicators.",
            "Evaluate interaction products correctly.",
            "Do not evaluate the final expression unless requested."
        ],

        [
            formula(
                "Prediction with an interaction",
                "ŷ = b₀ + b₁x + b₂D + b₃xD",
                "Use when a numerical predictor interacts with a binary categorical predictor.",
                [
                    ["b₀", "Reference-group intercept"],
                    ["b₁", "Reference-group slope"],
                    ["b₂", "Intercept difference at x = 0"],
                    ["b₃", "Slope difference between groups"],
                    ["x", "Numerical predictor value"],
                    ["D", "Indicator equal to 0 or 1"]
                ],
                "b₀ = 10, b₁ = 2, b₂ = 5, b₃ = 3, x = 4, D = 1.",
                [
                    "ŷ = 10 + 2(4) + 5(1) + 3(4)(1).",
                    "ŷ = 10 + 8 + 5 + 12.",
                    "ŷ = 35."
                ],
                "The fitted mean response for the specified predictor values is 35."
            )
        ],

        "Writing the complete substituted expression can demonstrate understanding even without numerical evaluation.",

        "Do not forget the interaction term or replace xD with D alone."
    )
};


/* ==================================================
   LESSON 11.7
   NUMERICAL COEFFICIENTS
================================================== */

const lesson07 = {

    id: "u11-numerical-coefficients",
    number: "11.7",

    title: "Interpreting Numerical Coefficients",

    icon: "slope",
    theme: "green",

    explanation: `
A numerical regression coefficient describes how the conditional mean response changes when its predictor increases by one unit.

In a multiple regression model without interactions, the coefficient is interpreted while holding the other predictors constant.

The units of a slope are response units per predictor unit.

A positive coefficient indicates an increasing fitted mean.

A negative coefficient indicates a decreasing fitted mean.

The intercept is the estimated mean response when every numerical predictor equals zero and every indicator is at its reference value.

Sometimes zero is outside the meaningful range of the data. In that case, the intercept may be mathematically necessary without having a useful practical interpretation.

When an interaction involving the predictor is present, its slope depends on the interacting variable. The main coefficient alone is no longer a universal slope.

FINAL EXAM ANSWER TEMPLATE:

"For each additional [predictor unit], the predicted mean [response] increases/decreases by [coefficient in response units], holding the other predictors constant."

Use association language unless the study design supports a causal conclusion.
`,

    formula: "Δŷ = bⱼ × Δxⱼ",

    example: `
Suppose a baseball performance model is:

ŷ = 25 + 2.5x − 1.2z.

x = training hours per week.

z = hours of missed sleep.

The coefficient of x is 2.5.

For each additional weekly training hour, the fitted mean performance score increases by 2.5 points, holding missed sleep constant.

The coefficient of z is −1.2.

For each additional hour of missed sleep, the fitted mean performance score decreases by 1.2 points, holding training hours constant.

An increase of four training hours corresponds to an estimated change of:

2.5 × 4 = 10 performance points.
`,

    remember: `
Mention the direction, coefficient magnitude, predictor units, response units and relevant held-constant variables.

An association is not automatically causal.
`,

    activity(container) {

        const panel = activityPanel(
            container,
            "Interpret a changing predictor",
            "Change training hours while holding missed sleep constant."
        );

        let change = 4;
        let slope = 2.5;

        const output = resultBox(panel);

        function update() {

            const effect = slope * change;

            output.textContent = [
                `Slope = ${slope} performance points per training hour`,
                `Change in training hours = ${change}`,
                "",
                `Change in predicted mean = ${slope} × (${change})`,
                `= ${fmt(effect)} points`,
                "",
                "All other predictors are held constant."
            ].join("\n");
        }

        slider(panel, "Slope", -5, 5, slope, 0.5, value => {
            slope = value;
            update();
        });

        slider(panel, "Change in training hours", -10, 10, change, 1, value => {
            change = value;
            update();
        });

        update();
    },

    questions: [

        mc(
            "In a model predicting performance score from training hours and sleep, the training coefficient is 2.5. Which interpretation is best?",
            [
                "Every athlete gains exactly 2.5 points from training.",
                "One additional training hour is associated with a 2.5-point increase in fitted mean performance, holding sleep constant.",
                "Training explains 2.5% of the variation.",
                "Training increases performance by a factor of 2.5."
            ],
            1,
            "A linear regression coefficient represents an additive change in the fitted mean per predictor unit, holding other predictors constant."
        ),

        numeric(
            "A numerical predictor has coefficient −1.2. What is the predicted mean change when that predictor increases by five units?",
            -6,
            "Multiply the coefficient by the predictor change: −1.2 × 5 = −6."
        ),

        mc(
            "When might a fitted intercept have little practical meaning?",
            [
                "When the model contains more than one observation.",
                "Whenever the slope is positive.",
                "When zero-valued predictors are outside the meaningful or observed range.",
                "Whenever the coefficient p-value is below 0.05."
            ],
            2,
            "The intercept describes the fitted mean at zero-valued predictors and reference categories, which may not be a meaningful situation."
        )
    ],

    cheatSheet: sheet(

        "Numerical coefficients describe additive changes in the fitted mean response.",

        [
            "Positive slope: increasing fitted mean.",
            "Negative slope: decreasing fitted mean.",
            "Units: response units per predictor unit.",
            "Hold other predictors constant.",
            "With interactions, determine the appropriate conditional slope."
        ],

        [
            formula(
                "Change in fitted mean",
                "Δŷ = bⱼ × Δxⱼ",
                "Use when changing a numerical predictor with a constant conditional slope.",
                [
                    ["Δŷ", "Change in fitted mean response"],
                    ["bⱼ", "Relevant slope coefficient"],
                    ["Δxⱼ", "Change in predictor value"]
                ],
                "Training coefficient = 2.5. Training increases by four hours.",
                [
                    "Δŷ = 2.5 × 4.",
                    "Δŷ = 10."
                ],
                "The fitted mean increases by ten response units, holding other predictors constant."
            )
        ],

        "Each additional hour of training is associated with a 2.5-point increase in predicted mean performance, holding sleep constant.",

        "Do not interpret an ordinary linear coefficient as a percentage or multiplicative change unless the model transformation justifies that interpretation."
    )
};


/* ==================================================
   LESSON 11.8
   CATEGORICAL PREDICTORS AND REFERENCE GROUPS
================================================== */

const lesson08 = {

    id: "u11-categorical-coefficients",
    number: "11.8",

    title: "Categorical Predictors and Reference Groups",

    icon: "groups",
    theme: "blue",

    explanation: `
Categorical predictors represent group membership rather than numerical measurements.

Regression models commonly represent categories using indicator variables.

A binary indicator equals 1 for the indicated group and 0 otherwise.

When a categorical predictor has k mutually exclusive categories, a conventional model containing an intercept uses k − 1 indicator variables.

The omitted category is the reference group.

Each categorical coefficient represents an estimated difference in the conditional mean response relative to the reference group, holding the other predictors constant.

Without an interaction, different categories have different intercepts but share the same numerical predictor slope.

With an interaction, the difference between categories may depend on the numerical predictor value.

FINAL EXAM FOCUS:

Identify the reference category before interpreting a categorical coefficient.

Never interpret a category coefficient without explaining which groups are being compared.
`,

    formula: "ŷ = b₀ + b₁x + b₂D₁ + b₃D₂",

    example: `
Consider a Seattle housing model with price measured in thousands of dollars.

ŷ = 150 + 0.3x + 60R + 120C.

x = house size in square feet.

R = 1 for Ravenna, otherwise 0.

C = 1 for Capitol Hill, otherwise 0.

The omitted reference category is the University District.

At the same house size:

Ravenna homes have an estimated mean price $60,000 higher than University District homes.

Capitol Hill homes have an estimated mean price $120,000 higher than University District homes.

Comparing Capitol Hill with Ravenna:

120 − 60 = 60.

Capitol Hill homes have an estimated mean price $60,000 higher, holding square footage constant.
`,

    remember: `
With an intercept, k categories usually require k − 1 indicators.

The reference group has every indicator equal to zero.

Categorical coefficients describe comparisons, not standalone group means.
`,

    activity(container) {

        const panel = activityPanel(
            container,
            "Explore neighborhood indicators",
            "Choose a neighborhood and hold house size constant."
        );

        let group = 0;
        let sqft = 1000;

        const output = resultBox(panel);

        function update() {

            const r = group === 1 ? 1 : 0;
            const c = group === 2 ? 1 : 0;

            const price = 150 + 0.3 * sqft + 60 * r + 120 * c;

            output.textContent = [
                `Neighborhood: ${["University District", "Ravenna", "Capitol Hill"][group]}`,
                `R = ${r}, C = ${c}`,
                "",
                `ŷ = 150 + 0.3(${sqft}) + 60(${r}) + 120(${c})`,
                `ŷ = ${fmt(price)} thousand dollars`,
                "",
                `Difference from reference group: ${60 * r + 120 * c} thousand dollars`
            ].join("\n");
        }

        choiceButtons(
            panel,
            ["University District", "Ravenna", "Capitol Hill"],
            index => {
                group = index;
                update();
            }
        );

        slider(panel, "House size (sq ft)", 500, 2500, sqft, 100, value => {
            sqft = value;
            update();
        });

        update();
    },

    questions: [

        mc(
            "A categorical predictor has four mutually exclusive categories. How many indicator variables are normally needed in a regression model containing an intercept?",
            ["One", "Two", "Three", "Four"],
            2,
            "With an intercept, k categories require k − 1 indicators to avoid redundant coding."
        ),

        mc(
            "The Ravenna coefficient is 60 in a housing model where price is measured in thousands of dollars and University District is the reference. What does 60 mean?",
            [
                "Ravenna homes have an estimated mean price $60,000 higher than University District homes of the same size.",
                "Every Ravenna home costs $60,000.",
                "Ravenna homes are 60% more expensive.",
                "Ravenna has a 60-square-foot larger average house size."
            ],
            0,
            "The indicator coefficient compares fitted mean prices between Ravenna and the reference neighborhood, holding house size constant."
        ),

        numeric(
            "The Capitol Hill coefficient is 120 and the Ravenna coefficient is 60, with the same reference group. What is their fitted mean price difference in thousands of dollars?",
            60,
            "Compare the two group coefficients: 120 − 60 = 60."
        )
    ],

    cheatSheet: sheet(

        "Indicator variables allow categorical predictors to enter regression models.",

        [
            "Indicator values are 0 or 1.",
            "A conventional intercept model uses k − 1 indicators for k groups.",
            "The omitted group is the reference category.",
            "Without interactions, category effects are intercept differences.",
            "Compare nonreference groups by subtracting their coefficients."
        ],

        [
            formula(
                "Categorical predictor model",
                "ŷ = b₀ + b₁x + b₂D₁ + b₃D₂",
                "Use for a three-category predictor and a numerical predictor, without interactions.",
                [
                    ["b₀", "Reference-group intercept"],
                    ["b₁", "Common numerical predictor slope"],
                    ["b₂", "Group 1 difference from reference"],
                    ["b₃", "Group 2 difference from reference"],
                    ["D₁", "Indicator for group 1"],
                    ["D₂", "Indicator for group 2"]
                ],
                "Price model: ŷ = 150 + 0.3x + 60R + 120C.",
                [
                    "University District: R = 0, C = 0.",
                    "Ravenna: R = 1, C = 0.",
                    "Capitol Hill: R = 0, C = 1.",
                    "At x = 1000, fitted prices are 450, 510 and 570 thousand dollars."
                ],
                "Compare fitted mean prices at the same square footage."
            )
        ],

        "A coefficient of 60 thousand dollars is a difference from the reference group, not the entire predicted price.",

        "Do not include an indicator for every category together with an intercept unless using a different explicitly constrained parameterization."
    )
};


/* ==================================================
   LESSON 11.9
   INTERACTION TERMS
================================================== */

const lesson09 = {

    id: "u11-interaction-interpretation",
    number: "11.9",

    title: "Interpreting Interaction Terms",

    icon: "interaction",
    theme: "purple",

    explanation: `
An interaction occurs when the relationship between one explanatory variable and the response depends on another explanatory variable.

For a numerical predictor X and a binary predictor D, consider:

ŷ = b₀ + b₁X + b₂D + b₃XD.

When D = 0:

ŷ = b₀ + b₁X.

When D = 1:

ŷ = (b₀ + b₂) + (b₁ + b₃)X.

The reference-group slope is b₁.

The indicated-group slope is b₁ + b₃.

The interaction coefficient b₃ is the difference between the two slopes.

The group difference at a specified X is:

b₂ + b₃X.

A numerical-by-numerical interaction works similarly.

For the model:

ŷ = b₀ + b₁X + b₂Z + b₃XZ,

the slope of X at a fixed Z is b₁ + b₃Z.

The slope of Z at a fixed X is b₂ + b₃X.

For two binary predictors, the interaction coefficient represents a difference in differences between the four group combinations.

FINAL EXAM FOCUS:

An interaction coefficient is not automatically the slope of either group.

Interpret the main effect of a predictor at the zero or reference value of the variable with which it interacts.
`,

    formula: "Reference slope = b₁; Group 1 slope = b₁ + b₃",

    example: `
A fitted model predicts performance:

ŷ = 40 + 3x + 8D + 1.5xD.

D = 0:

ŷ = 40 + 3x.

D = 1:

ŷ = 48 + 4.5x.

Reference-group slope = 3.

New-program slope = 3 + 1.5 = 4.5.

Interaction coefficient = 1.5.

The interaction means that the fitted increase in performance per additional training hour is 1.5 points greater in the new program.

At x = 10, the fitted group difference is:

8 + 1.5(10) = 23 points.
`,

    remember: `
Main effect = effect at the interacting variable's zero or reference value.

Interaction coefficient = change in an effect.

Indicated-group slope = main slope + interaction coefficient.
`,

    activity(container) {

        const panel = activityPanel(
            container,
            "Explore interaction effects",
            "Change the interaction coefficient and compare the two fitted regression lines."
        );

        let interaction = 1.5;
        let x = 10;

        const svg = createSVG(panel);
        const output = resultBox(panel);

        function draw() {

            const { sx, sy } = axes(
                svg,
                "Training hours",
                "Performance score",
                20,
                180
            );

            const fit0 = v => 40 + 3 * v;

            const fit1 = v => 48 + (3 + interaction) * v;

            [
                [fit0, palette.blue],
                [fit1, palette.green]
            ].forEach(([fit, color]) => {

                svg.append(
                    svgElement("line", {
                        x1: sx(0),
                        y1: sy(fit(0)),
                        x2: sx(20),
                        y2: sy(fit(20)),
                        stroke: color,
                        "stroke-width": 3
                    })
                );
            });

            svg.append(

                svgElement("line", {
                    x1: sx(x),
                    x2: sx(x),
                    y1: sy(fit0(x)),
                    y2: sy(fit1(x)),
                    stroke: palette.purple,
                    "stroke-width": 3,
                    "stroke-dasharray": "4 4"
                }),

                svgElement("circle", {
                    cx: sx(x),
                    cy: sy(fit0(x)),
                    r: 4,
                    fill: palette.blue
                }),

                svgElement("circle", {
                    cx: sx(x),
                    cy: sy(fit1(x)),
                    r: 4,
                    fill: palette.green
                })
            );

            output.textContent = [
                `Reference group: ŷ = 40 + 3x`,
                `New program: ŷ = 48 + ${fmt(3 + interaction)}x`,
                "",
                `Reference slope = 3`,
                `New-program slope = ${fmt(3 + interaction)}`,
                `Slope difference = ${fmt(interaction)}`,
                "",
                `At x = ${x}:`,
                `Reference prediction = ${fmt(fit0(x))}`,
                `New-program prediction = ${fmt(fit1(x))}`,
                `Group difference = ${fmt(fit1(x) - fit0(x))}`,
                "",
                interaction === 0
                    ? "The lines are parallel: the interaction is zero."
                    : "The lines have different slopes: the group effect depends on X."
            ].join("\n");
        }

        panel.append(
            element(
                "p",
                "Blue = reference program · Green = new program",
                { color: palette.muted, fontSize: "12px" }
            )
        );

        slider(panel, "Interaction coefficient", -3, 3, interaction, 0.5, value => {
            interaction = value;
            draw();
        });

        slider(panel, "Training hours", 0, 20, x, 1, value => {
            x = value;
            draw();
        });

        draw();
    },

    questions: [

        numeric(
            "Given ŷ = 25 + 2x + 10D + 0.5xD, what is the numerical predictor slope when D = 1?",
            2.5,
            "The indicated-group slope is b₁ + b₃ = 2 + 0.5 = 2.5."
        ),

        numeric(
            "For the same model, what is the fitted difference between D = 1 and D = 0 when x = 30?",
            25,
            "The group difference is b₂ + b₃x = 10 + 0.5(30) = 25."
        ),

        mc(
            "In the model ŷ = 10 + 2X + 3Z + 0.5XZ, how is the slope of X interpreted?",
            [
                "The slope of X is always 2.",
                "The slope of X is always 0.5.",
                "The slope of X is 2 + 0.5Z, so it depends on Z.",
                "The slope of X is 3 + 0.5X."
            ],
            2,
            "Collect the terms involving X: (2 + 0.5Z)X. The conditional slope depends on Z."
        )
    ],

    cheatSheet: sheet(

        "An interaction means that the effect of one predictor depends on another predictor.",

        [
            "Different slopes indicate a numerical-by-group interaction.",
            "Main coefficients are conditional on zero or reference values.",
            "The interaction coefficient represents a change in an effect.",
            "For two numerical predictors, each slope depends on the other predictor.",
            "For two binary predictors, the interaction is a difference in differences."
        ],

        [
            formula(
                "Numerical-by-binary interaction",
                "ŷ = b₀ + b₁x + b₂D + b₃xD",
                "Use when comparing numerical predictor slopes across two groups.",
                [
                    ["b₀", "Reference-group intercept"],
                    ["b₁", "Reference-group slope"],
                    ["b₂", "Group difference when x = 0"],
                    ["b₃", "Difference between group slopes"],
                    ["D", "Binary group indicator"]
                ],
                "ŷ = 25 + 2x + 10D + 0.5xD.",
                [
                    "D = 0: ŷ = 25 + 2x.",
                    "D = 1: ŷ = 35 + 2.5x.",
                    "Slope difference = 0.5.",
                    "At x = 30: group difference = 10 + 0.5(30) = 25."
                ],
                "The indicated group has a slope 0.5 units larger than the reference group."
            ),

            formula(
                "Numerical-by-numerical interaction",
                "Slope of X = b₁ + b₃Z",
                "Use when a numerical predictor interacts with another numerical predictor.",
                [
                    ["b₁", "Slope of X when Z = 0"],
                    ["b₃", "Change in the slope of X per unit of Z"],
                    ["Z", "Specified value of the interacting predictor"]
                ],
                "ŷ = 10 + 2X + 3Z + 0.5XZ. Evaluate the slope of X when Z = 4.",
                [
                    "Slope of X = 2 + 0.5Z.",
                    "Substitute Z = 4.",
                    "Slope = 2 + 0.5(4) = 4."
                ],
                "At Z = 4, each additional unit of X is associated with a four-unit increase in the fitted mean."
            ),

            formula(
                "Binary-by-binary interaction",
                "b₃ = (μ₁₁ − μ₀₁) − (μ₁₀ − μ₀₀)",
                "Use when both predictors are binary indicators in a linear model.",
                [
                    ["μ₁₁", "Conditional mean when both indicators equal 1"],
                    ["μ₀₁", "Conditional mean when the first is 0 and second is 1"],
                    ["μ₁₀", "Conditional mean when the first is 1 and second is 0"],
                    ["μ₀₀", "Conditional mean when both are 0"],
                    ["b₃", "Difference in the first indicator's effect across levels of the second"]
                ],
                "Four fitted group means are 80, 65, 60 and 50 respectively.",
                [
                    "First effect when second indicator is 1: 80 − 65 = 15.",
                    "First effect when second indicator is 0: 60 − 50 = 10.",
                    "Interaction = 15 − 10 = 5."
                ],
                "The first indicator's fitted effect is five units larger when the second indicator equals 1."
            )
        ],

        "Different group slopes require interpreting the main effect and interaction coefficient together.",

        "Do not interpret the interaction coefficient alone as the indicated group's complete slope."
    )
};


/* ==================================================
   LESSON 11.10
   P-VALUES FOR REGRESSION MODEL TERMS
================================================== */

const lesson10 = {

    id: "u11-model-term-pvalues",
    number: "11.10",

    title: "Interpreting P-Values for Model Terms",

    icon: "test",
    theme: "red",

    explanation: `
A regression coefficient estimated from a sample may differ from zero due to sampling variability.

A coefficient hypothesis test evaluates evidence against a specified population coefficient value, usually zero.

For a conventional two-sided coefficient test:

H₀: βⱼ = 0.

Hₐ: βⱼ ≠ 0.

The test statistic compares the estimated coefficient with its standard error.

A large absolute test statistic indicates that the estimated coefficient is far from zero relative to its uncertainty.

The p-value is the probability, assuming the null hypothesis and statistical model are valid, of obtaining a test statistic at least as extreme as the observed test statistic.

When p is below the chosen significance level, we reject the null hypothesis.

In multiple regression without interactions, a significant numerical coefficient provides evidence of a conditional association after accounting for the other included predictors.

When an interaction is present, a main-effect coefficient test concerns the effect at the interacting variable's zero or reference value.

A significant interaction coefficient provides evidence that the effect of one predictor differs depending on the interacting predictor.

An insignificant interaction coefficient does not prove that the effects are identical.

Statistical significance does not establish causation or practical importance.

FINAL EXAM FOCUS:

Always identify the specific coefficient being tested and interpret its significance in the context of the fitted model.
`,

    formula: "t = (bⱼ − βⱼ,₀) / SE(bⱼ)",

    example: `
Suppose a fitted regression model has the following coefficient table:

Term             Estimate    SE       p-value
Intercept          25.00     5.00       <0.001
Training            2.00     0.50       0.0004
New program         8.00     5.00       0.120
Training × Program  0.75     0.30       0.018

At α = 0.05:

Training is statistically significant for the reference program.

The new-program main effect is not statistically significant at training hours equal to zero.

The interaction is statistically significant.

There is evidence that the training slope differs between the two programs.

This does not establish the significance of the new-program slope by itself. That slope is the sum of the training and interaction coefficients, and testing it requires its own standard error.
`,

    remember: `
Coefficient p-values test particular population coefficients.

Main effects in interaction models are conditional effects.

A significant interaction indicates evidence of different effects.

Failing to reject is not proof of equality.
`,

    activity(container) {

        const panel = activityPanel(
            container,
            "Read a regression coefficient table",
            "Change the significance threshold and determine which coefficient null hypotheses are rejected."
        );

        let alpha = 0.05;

        const coefficients = [

            {
                name: "Intercept",
                estimate: 25,
                se: 5,
                p: 0.000025,
                meaning: "Evidence concerning the reference-group intercept."
            },

            {
                name: "Training",
                estimate: 2,
                se: 0.5,
                p: 0.0004,
                meaning: "Evidence concerning the training slope in the reference program."
            },

            {
                name: "New program",
                estimate: 8,
                se: 5,
                p: 0.12,
                meaning: "Evidence concerning the program difference when training hours equal zero."
            },

            {
                name: "Training × Program",
                estimate: 0.75,
                se: 0.3,
                p: 0.018,
                meaning: "Evidence concerning the difference between the program-specific training slopes."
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

            ["Term", "Estimate", "SE", "t", "p", "Decision"].forEach(label => {

                header.append(
                    element("th", label, {
                        padding: "10px",
                        textAlign: "left",
                        color: palette.muted,
                        borderBottom: `1px solid ${palette.border}`
                    })
                );
            });

            grid.append(header);

            coefficients.forEach(item => {

                const significant = item.p <= alpha;

                const tr = element("tr");

                [
                    item.name,
                    fmt(item.estimate),
                    fmt(item.se),
                    fmt(item.estimate / item.se),
                    item.p.toFixed(5),
                    significant ? "Reject H₀" : "Fail to reject"
                ].forEach((value, index) => {

                    tr.append(
                        element("td", value, {
                            padding: "10px",
                            borderBottom: `1px solid ${palette.border}`,
                            color: index === 5
                                ? significant
                                    ? palette.green
                                    : palette.yellow
                                : "#e7e7ec"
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

                    return `${item.name}: ${decision}\n${item.meaning}`;
                })
            ].join("\n\n");
        }

        slider(
            panel,
            "Significance level α",
            0.005, 0.1, alpha, 0.005,
            value => {
                alpha = value;
                update();
            }
        );

        update();
    },

    questions: [

        mc(
            "What is the usual null hypothesis for a two-sided test of an individual population regression coefficient?",
            [
                "H₀: bⱼ = 0",
                "H₀: βⱼ = 0",
                "H₀: p-value = 0",
                "H₀: R² = 1"
            ],
            1,
            "The hypothesis concerns the unknown population coefficient βⱼ, not its observed sample estimate."
        ),

        numeric(
            "An estimated regression coefficient is 2.4 and its standard error is 0.6. Calculate the t statistic for testing a null coefficient of zero.",
            4,
            "t = (2.4 − 0)/0.6 = 4."
        ),

        mc(
            "An interaction coefficient has p = 0.012. At α = 0.05, which conclusion is appropriate?",
            [
                "The null hypothesis has a 1.2% probability of being true.",
                "Both main effects must be statistically significant.",
                "The interaction proves that the explanatory variables cause the response.",
                "There is evidence that the effect of one predictor depends on the other predictor."
            ],
            3,
            "Reject the zero-interaction null hypothesis. The result supports differing conditional effects, not automatic causation or significance of every other coefficient."
        )
    ],

    cheatSheet: sheet(

        "A coefficient hypothesis test evaluates evidence about a particular population regression coefficient.",

        [
            "Usual null: βⱼ = 0.",
            "Usual two-sided alternative: βⱼ ≠ 0.",
            "Compare the p-value with the chosen α.",
            "Main effects in interaction models are conditional.",
            "A significant interaction supports differences in effects.",
            "Statistical significance does not prove causation or practical importance."
        ],

        [
            formula(
                "Coefficient test statistic",
                "t = (bⱼ − βⱼ,₀)/SE(bⱼ)",
                "Use to test a specified population regression coefficient under the classical model assumptions.",
                [
                    ["bⱼ", "Estimated regression coefficient"],
                    ["βⱼ,₀", "Hypothesized population coefficient, usually zero"],
                    ["SE(bⱼ)", "Standard error of the coefficient estimate"],
                    ["t", "Calculated test statistic"]
                ],
                "The coefficient estimate is 2.4, SE = 0.6 and the null value is zero.",
                [
                    "t = (2.4 − 0)/0.6.",
                    "t = 4.",
                    "Use the appropriate t reference distribution to obtain the p-value."
                ],
                "The coefficient estimate is four standard errors above its hypothesized null value."
            ),

            formula(
                "Residual degrees of freedom",
                "df = n − k − 1",
                "Use for an ordinary full-rank linear regression with an intercept and k nonintercept coefficients.",
                [
                    ["n", "Number of observations used in the model"],
                    ["k", "Number of estimated nonintercept coefficients, including indicators and interactions"],
                    ["df", "Residual degrees of freedom"]
                ],
                "A model uses 40 observations and estimates three nonintercept coefficients.",
                [
                    "df = 40 − 3 − 1.",
                    "df = 36."
                ],
                "Use a t distribution with 36 degrees of freedom for ordinary coefficient tests."
            )
        ],

        "If the interaction p-value is 0.012 and α = 0.05, there is evidence against a zero interaction coefficient.",

        "Do not treat the p-value as the probability that the null hypothesis is true."
    )
};


/* ==================================================
   UNIT EXPORT
================================================== */

const unit11 = {

    id: "unit-11",

    number: "11",

    title: "Linear Regression — Final Exam Mastery",

    description:
        "Instructor-aligned final exam review covering conditional distributions, regression predictions, confidence and prediction intervals, numerical and categorical coefficients, interactions, and coefficient hypothesis tests.",

    video: {
        title: "Linear Regression: From Equations to Statistical Interpretation",

        duration: "",

        platform: "NotebookLM",

        url: "https://notebook.google.com/notebook/b938f82f-7c47-4e5f-9a30-5cddfa851461/artifact/9fe69f24-cb1d-43c6-87d5-fb074d3453d0"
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

export default unit11;
