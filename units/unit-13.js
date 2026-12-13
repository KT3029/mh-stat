
/* ==================================================
   M.H. STAT
   UNIT 13 — COMPREHENSIVE STATISTICAL REASONING

   Cumulative Final Exam Mastery

   10 lessons
   30 mastery questions
   10 interactive activities
   Progressive cheat sheets
================================================== */


/* ==================================================
   SHARED MATHEMATICAL HELPERS
================================================== */

const fmt = (value, digits = 3) =>
    Number(value).toFixed(digits);

const percent = value =>
    `${(value * 100).toFixed(2)}%`;

const density = z =>
    Math.exp(-0.5 * z ** 2) / Math.sqrt(2 * Math.PI);

function normalCDF(z) {

    const x = Math.abs(z);

    const t = 1 / (1 + 0.2316419 * x);

    const probability = 1 - density(x) * (
        0.319381530 * t
        - 0.356563782 * t ** 2
        + 1.781477937 * t ** 3
        - 1.821255978 * t ** 4
        + 1.330274429 * t ** 5
    );

    return z >= 0
        ? probability
        : 1 - probability;
}

const sigmoid = eta =>
    1 / (1 + Math.exp(-eta));


/* ==================================================
   QUESTIONS AND CHEAT SHEET HELPERS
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
   VISUAL DESIGN HELPERS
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

function button(text, onClick) {

    const node = element("button", text, {
        padding: "10px 14px",
        background: "#403452",
        color: palette.text,
        border: `1px solid ${palette.purple}`,
        borderRadius: "6px",
        cursor: "pointer",
        font: "inherit"
    });

    node.type = "button";

    node.addEventListener("click", onClick);

    return node;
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
        justifyContent: "space-between"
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
    input.step = step;
    input.value = value;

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

function selectControl(
    container,
    label,
    options,
    initial,
    onChange
) {

    const wrapper = element("label", undefined, {
        display: "flex",
        flexDirection: "column",
        gap: "7px"
    });

    wrapper.append(element("span", label));

    const select = element("select", undefined, {
        padding: "10px",
        background: palette.panel,
        color: palette.text,
        border: `1px solid ${palette.border}`,
        borderRadius: "6px",
        font: "inherit",
        width: "100%"
    });

    options.forEach(([value, text]) => {

        const option = element("option", text);

        option.value = value;

        select.append(option);
    });

    select.value = initial;

    select.addEventListener("change", () => {
        onChange(select.value);
    });

    wrapper.append(select);

    container.append(wrapper);

    return select;
}

function choices(container, options, onChange) {

    const row = element("div", undefined, {
        display: "flex",
        flexWrap: "wrap",
        gap: "8px"
    });

    const buttons = [];

    options.forEach((label, index) => {

        const item = button(label, () => {

            buttons.forEach((node, i) => {

                node.style.background =
                    i === index
                        ? "#403452"
                        : palette.panel;

                node.style.borderColor =
                    i === index
                        ? palette.purple
                        : palette.border;

                node.setAttribute(
                    "aria-pressed",
                    String(i === index)
                );
            });

            onChange(index);
        });

        item.style.background =
            index === 0
                ? "#403452"
                : palette.panel;

        item.style.borderColor =
            index === 0
                ? palette.purple
                : palette.border;

        item.setAttribute(
            "aria-pressed",
            String(index === 0)
        );

        buttons.push(item);

        row.append(item);
    });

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

function createSVG(container, label) {

    const svg = svgElement("svg", {
        viewBox: "0 0 600 340",
        width: "100%",
        role: "img",
        "aria-label": label
    });

    svg.style.maxWidth = "700px";
    svg.style.display = "block";
    svg.style.margin = "0 auto";

    container.append(svg);

    return svg;
}

function legend(container, entries) {

    const row = element("div", undefined, {
        display: "flex",
        flexWrap: "wrap",
        gap: "12px"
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


/* ==================================================
   REUSABLE EXAM-STYLE PRACTICE ACTIVITY
================================================== */

function scenarioActivity(
    container,
    title,
    description,
    scenarios
) {

    const panel = activityPanel(
        container,
        title,
        description
    );

    let index = 0;

    let selected = null;

    let checked = false;

    const content = element("div", undefined, {
        display: "flex",
        flexDirection: "column",
        gap: "10px"
    });

    panel.append(content);

    function render() {

        content.replaceChildren();

        const scenario = scenarios[index];

        content.append(
            element(
                "small",
                `Scenario ${index + 1} of ${scenarios.length}`,
                { color: palette.muted }
            ),
            element("p", scenario.prompt, {
                lineHeight: "1.7",
                margin: "4px 0"
            })
        );

        scenario.options.forEach((option, i) => {

            const choice = button(option, () => {

                if (checked) return;

                selected = i;

                render();
            });

            choice.style.textAlign = "left";

            choice.style.background =
                selected === i
                    ? "#403452"
                    : palette.panel;

            choice.style.borderColor =
                selected === i
                    ? palette.purple
                    : palette.border;

            choice.setAttribute(
                "aria-pressed",
                String(selected === i)
            );

            if (checked) {

                choice.disabled = true;

                if (i === scenario.answer) {
                    choice.style.borderColor = palette.green;
                    choice.style.background = "#253b32";
                } else if (i === selected) {
                    choice.style.borderColor = palette.red;
                    choice.style.background = "#40292d";
                }
            }

            content.append(choice);
        });

        if (checked) {

            const correct = selected === scenario.answer;

            content.append(
                element(
                    "strong",
                    correct
                        ? "Correct interpretation"
                        : "Review this distinction",
                    {
                        color: correct
                            ? palette.green
                            : palette.red
                    }
                ),
                element("p", scenario.explanation, {
                    lineHeight: "1.7"
                })
            );

            content.append(
                button("Next scenario", () => {

                    index = (index + 1) % scenarios.length;

                    selected = null;
                    checked = false;

                    render();
                })
            );

        } else {

            const check = button("Check answer", () => {

                if (selected === null) return;

                checked = true;

                render();
            });

            check.disabled = selected === null;

            check.style.opacity =
                selected === null ? ".5" : "1";

            content.append(check);
        }
    }

    render();
}


/* ==================================================
   LESSON 13.1
   STATISTICAL TERMINOLOGY AND REASONING
================================================== */

const lesson01 = {

    id: "u13-statistical-terminology",

    number: "13.1",

    title: "Statistical Terminology and Reasoning",

    icon: "book",

    theme: "blue",

    explanation: `
Statistical reasoning begins with identifying exactly what is being measured, who or what is being studied, and what population the conclusions concern.

An observational unit, also called a case or individual, is the entity represented by one observation in a dataset. Observational units do not have to be people.

A population is the entire group of interest.

A sample is the subset from which observations are collected.

A parameter describes a population.

A statistic is calculated from sample data.

Numerical variables describe meaningful quantities.

Categorical variables describe group membership or classifications.

Nominal categories have no meaningful natural ordering.

Ordinal categories have a meaningful ordering, but the distances between categories are not necessarily numerical measurements.

An explanatory variable is used to investigate or predict variation in a response variable.

These labels do not establish causation.

RANDOM SAMPLING VS. RANDOM ASSIGNMENT

Random sampling concerns how individuals are selected from a population. It supports population generalization when the sampling design and response process are appropriate.

Random assignment concerns how experimental treatments are allocated to participating individuals. It helps balance confounding characteristics across treatment groups in expectation.

An observational study records existing conditions.

An experiment deliberately imposes treatments or conditions.

FINAL EXAM FOCUS:

Use precise terminology. Do not treat similar statistical terms as interchangeable.
`,

    formula: "Population parameter → Sample statistic → Statistical inference",

    example: `
A researcher randomly selects 150 university students and records their study hours and exam scores.

Population:
The university students of interest.

Sample:
The 150 selected students.

Observational unit:
An individual student.

Explanatory variable:
Weekly study hours.

Response variable:
Exam score.

Both study hours and exam scores are numerical.

The sample average exam score is a statistic.

The unknown population average exam score is a parameter.

Because the researcher does not assign study hours, the study is observational.

An observed relationship between study hours and exam scores does not automatically establish causation.
`,

    remember: `
Parameters describe populations.

Statistics describe samples.

Random sampling supports generalization.

Random assignment supports causal comparisons.

Explanatory and response variable labels do not establish causation.
`,

    activity(container) {

        scenarioActivity(
            container,
            "Statistical terminology detective",
            "Identify the most precise interpretation of each research scenario.",
            [

                {
                    prompt:
                        "A dataset contains one row for each baseball game. What is the observational unit?",

                    options: [
                        "Each player",
                        "Each baseball game",
                        "The entire baseball league",
                        "Each numerical variable"
                    ],

                    answer: 1,

                    explanation:
                        "The observational unit is the entity represented by one row. Here, it is an individual game."
                },

                {
                    prompt:
                        "A researcher randomly samples students but records their existing sleep habits. What can random sampling establish?",

                    options: [
                        "Sleep necessarily causes higher grades.",
                        "Confounding has been eliminated.",
                        "Population generalization may be supported, but causation is not established.",
                        "The study is automatically an experiment."
                    ],

                    answer: 2,

                    explanation:
                        "Random sampling does not randomly assign sleep habits. The study remains observational."
                },

                {
                    prompt:
                        "Students rate course difficulty as easy, moderate, difficult, or very difficult. What variable type is this?",

                    options: [
                        "Nominal categorical",
                        "Ordinal categorical",
                        "Continuous numerical",
                        "Identifier"
                    ],

                    answer: 1,

                    explanation:
                        "The categories have a meaningful natural ordering, but their distances are not necessarily numerical."
                }
            ]
        );
    },

    questions: [

        mc(
            "Which quantity is a population parameter?",
            [
                "The average score of 80 sampled students.",
                "The true mean score of all students in the population.",
                "The number of students selected.",
                "The standard deviation calculated from the sample."
            ],
            1,
            "A parameter describes the entire population rather than a particular sample."
        ),

        mc(
            "A researcher randomly assigns participants to two training programs. What is the principal benefit of random assignment?",
            [
                "It guarantees a representative sample.",
                "It guarantees identical observed outcomes.",
                "It helps balance confounding variables across treatment groups.",
                "It removes every possible source of bias."
            ],
            2,
            "Random assignment helps balance confounding characteristics in expectation and supports causal comparisons."
        ),

        mc(
            "A baseball player's jersey number is recorded only to identify the player. How should this variable be interpreted?",
            [
                "A continuous numerical measurement.",
                "An ordinal performance ranking.",
                "A meaningful quantitative response.",
                "An identifier rather than a meaningful quantitative measurement."
            ],
            3,
            "Numerical labels do not automatically represent meaningful numerical quantities."
        )
    ],

    cheatSheet: sheet(

        "Begin every statistical problem by identifying the population, sample, variables and research design.",

        [
            "Population parameter versus sample statistic.",
            "Observational unit versus variable.",
            "Nominal versus ordinal categories.",
            "Random sampling versus random assignment.",
            "Association versus causation."
        ],

        [
            formula(
                "Sample mean and population mean",
                "x̄ = Σxᵢ/n; μ = population mean",
                "Use when distinguishing observed sample summaries from unknown population quantities.",
                [
                    ["xᵢ", "An individual sample observation"],
                    ["n", "Sample size"],
                    ["x̄", "Sample mean"],
                    ["μ", "Population mean"]
                ],
                "A sample contains scores of 70, 80 and 90.",
                [
                    "Sum = 70 + 80 + 90 = 240.",
                    "Sample size = 3.",
                    "x̄ = 240/3 = 80."
                ],
                "The sample mean is 80. The population mean is not necessarily 80."
            )
        ],

        "Randomly selecting students supports population inference; randomly assigning treatments supports causal comparisons.",

        "Do not claim that random sampling eliminates confounding."
    )
};


/* ==================================================
   LESSON 13.2
   GRAPH SELECTION AND INTERPRETATION
================================================== */

const lesson02 = {

    id: "u13-graph-reasoning",

    number: "13.2",

    title: "Graph Selection and Interpretation",

    icon: "chart",

    theme: "green",

    explanation: `
Selecting a statistical graph requires understanding the types of variables involved and the question being investigated.

ONE NUMERICAL VARIABLE

Histograms display distribution shape, spread and possible unusual observations.

Boxplots summarize the median, quartiles, spread and potential outliers.

NUMERICAL VARIABLE ACROSS GROUPS

Side-by-side boxplots allow comparisons of center, spread and distributional characteristics across categorical groups.

ONE CATEGORICAL VARIABLE

Bar charts display counts or proportions across categories.

Pie charts may represent mutually exclusive categories that form an entire whole.

A pie chart is inappropriate for multiple-response categories when their frequencies do not represent nonoverlapping parts of one whole.

TWO NUMERICAL VARIABLES

A scatterplot displays the relationship between paired numerical measurements.

When another categorical variable defines groups, a grouped scatterplot can display within-group relationships.

TIME-DEPENDENT OBSERVATIONS

A time-series plot displays changes in a quantity over time.

SPATIAL OBSERVATIONS

A map or spatial coordinate plot displays geographic patterns.

GRAPH INTERPRETATION

Describe the overall pattern, within-group patterns, between-group differences and relevant limitations.

Do not use group averages to make unsupported claims about every individual.

FINAL EXAM FOCUS:

Be able to select, sketch and label an appropriate graph using an unfamiliar research scenario.
`,

    formula: "Variable types + Research question → Appropriate graphical display",

    example: `
A researcher records batting averages for players from four baseball teams.

The response is numerical.

Team membership is categorical.

The objective is to compare distributions across groups.

An appropriate graph is a collection of four side-by-side boxplots.

The horizontal axis identifies each team.

The vertical axis represents batting average.

A full interpretation would compare medians, variability, unusual observations and the amount of overlap between distributions.

A bar chart of average batting averages would provide less information about the distributions within each team.
`,

    remember: `
One numerical variable: histogram or boxplot.

Numerical response across groups: grouped boxplots.

Two numerical variables: scatterplot.

Categorical counts: bar chart.

Changes over time: time series.

Geographic locations: spatial map.
`,

    activity(container) {

        scenarioActivity(
            container,
            "Graph selection challenge",
            "Select the display that best matches each research question.",
            [

                {
                    prompt:
                        "Compare the distributions of weekly study hours across four university majors.",

                    options: [
                        "Side-by-side boxplots",
                        "Pie chart",
                        "Spatial map",
                        "Single categorical bar chart"
                    ],

                    answer: 0,

                    explanation:
                        "Side-by-side boxplots display numerical distributions across categorical groups."
                },

                {
                    prompt:
                        "Students select every campus club they belong to. Several selections are permitted.",

                    options: [
                        "Pie chart",
                        "Bar chart of membership counts",
                        "Time-series plot",
                        "Histogram"
                    ],

                    answer: 1,

                    explanation:
                        "Multiple-response categories need not form mutually exclusive parts of one whole. Separate bars can show each count."
                },

                {
                    prompt:
                        "Display the relationship between training hours and performance scores for two teams.",

                    options: [
                        "Grouped scatterplot",
                        "Single boxplot",
                        "Pie chart",
                        "Bar chart of team names"
                    ],

                    answer: 0,

                    explanation:
                        "Both measured variables are numerical, while team membership defines groups."
                },

                {
                    prompt:
                        "Display changes in annual average rainfall over thirty years.",

                    options: [
                        "Pie chart",
                        "Grouped boxplots",
                        "Time-series plot",
                        "Categorical bar chart"
                    ],

                    answer: 2,

                    explanation:
                        "A time-series plot preserves chronological order and shows temporal changes."
                },

                {
                    prompt:
                        "Display the geographic locations of reported bicycle thefts.",

                    options: [
                        "Histogram",
                        "Pie chart",
                        "Normal probability plot",
                        "Spatial map"
                    ],

                    answer: 3,

                    explanation:
                        "Geographic coordinates or a map preserve spatial information."
                }
            ]
        );
    },

    questions: [

        mc(
            "Which graph is most suitable for comparing the distributions of exam scores across three classes?",
            [
                "Side-by-side boxplots",
                "Pie chart",
                "Spatial map",
                "Single categorical bar chart"
            ],
            0,
            "Side-by-side boxplots compare numerical distributions across groups."
        ),

        mc(
            "A survey permits respondents to select multiple favorite sports. Why is a conventional pie chart inappropriate for the raw response percentages?",
            [
                "Sports are numerical variables.",
                "The categories may overlap and need not form one whole.",
                "Pie charts cannot display percentages.",
                "The sample size is necessarily too small."
            ],
            1,
            "Multiple-response categories are not mutually exclusive parts of a single whole."
        ),

        mc(
            "Both teams' average performance scores increase over time. What can be concluded from the group-average graph alone?",
            [
                "Every player improved.",
                "Training caused the improvement.",
                "The displayed average scores increased, but individual changes are not established.",
                "The within-team variance necessarily decreased."
            ],
            2,
            "Group-average trends do not establish individual-level changes or causation."
        )
    ],

    cheatSheet: sheet(

        "Select a graph according to variable types and the research objective.",

        [
            "Histograms: numerical distribution shape.",
            "Boxplots: center, quartiles and spread.",
            "Grouped boxplots: numerical distributions across categories.",
            "Bar charts: categorical counts or proportions.",
            "Scatterplots: relationships between numerical variables.",
            "Time series: change over time.",
            "Maps: spatial patterns."
        ],

        [],

        "A grouped scatterplot can display both within-group numerical relationships and between-group differences.",

        "Do not infer individual outcomes or causal relationships from group-level graphical trends."
    )
};


/* ==================================================
   LESSON 13.3
   SAMPLING DISTRIBUTIONS AND UNCERTAINTY
================================================== */

const lesson03 = {

    id: "u13-sampling-uncertainty",

    number: "13.3",

    title: "Sampling Distributions and Statistical Uncertainty",

    icon: "distribution",

    theme: "purple",

    explanation: `
A population distribution describes individual values in a population.

A sample distribution describes individual values observed in one sample.

A sampling distribution describes the possible values of a statistic across repeated samples of the same size under a specified sampling process.

These are three different distributions.

The standard deviation describes variability among individual observations.

The standard error describes variability of a statistic across repeated samples.

For independent observations with population standard deviation σ, the standard error of the sample mean is:

SE(x̄) = σ/√n.

When σ is unknown, it is commonly estimated using the sample standard deviation s.

Increasing the sample size reduces the standard error of the sample mean.

It does not necessarily reduce the population standard deviation.

The central limit theorem states that, under appropriate conditions, the standardized sampling distribution of the sample mean approaches a normal distribution as sample size increases.

The original population distribution does not have to become normal.

FINAL EXAM FOCUS:

Whenever a question mentions a distribution, identify exactly what quantity is being distributed.
`,

    formula: "SE(x̄) = σ/√n",

    example: `
Suppose individual exam scores have population standard deviation σ = 12.

For samples of size n = 36:

SE(x̄) = 12/√36 = 2.

For samples of size n = 144:

SE(x̄) = 12/√144 = 1.

Increasing the sample size by a factor of four cuts the standard error in half.

The population standard deviation remains 12.

The sampling distribution becomes more concentrated around the population mean.
`,

    remember: `
Standard deviation describes individual variation.

Standard error describes statistic variation.

Increasing n reduces the standard error.

The central limit theorem concerns sampling distributions.
`,

    activity(container) {

        const panel = activityPanel(
            container,
            "Sampling distribution laboratory",
            "Compare the population distribution with the sampling distribution of the sample mean."
        );

        let n = 36;
        let sigma = 12;

        const svg = createSVG(
            panel,
            "Population and sampling distribution comparison"
        );

        legend(panel, [
            [palette.blue, "Population distribution"],
            [palette.purple, "Sampling distribution of x̄"]
        ]);

        const output = resultBox(panel);

        function draw() {

            svg.replaceChildren();

            const se = sigma / Math.sqrt(n);

            const mu = 70;

            const min = mu - 4 * sigma;
            const max = mu + 4 * sigma;

            const sx = x =>
                55 + (x - min) / (max - min) * 510;

            const peak = density(0) / se;

            const sy = y =>
                270 - y / peak * 210;

            function distribution(sd, color) {

                const points = Array.from(
                    { length: 801 },
                    (_, i) => {

                        const x =
                            min + (max - min) * i / 800;

                        const y =
                            density((x - mu) / sd) / sd;

                        return `${i === 0 ? "M" : "L"}${sx(x)},${sy(y)}`;
                    }
                );

                svg.append(
                    svgElement("path", {
                        d: points.join(" "),
                        stroke: color,
                        "stroke-width": 3,
                        fill: "none"
                    })
                );
            }

            svg.append(
                svgElement("line", {
                    x1: 55, x2: 565,
                    y1: 270, y2: 270,
                    stroke: palette.muted
                })
            );

            for (let i = -4; i <= 4; i++) {

                const value = mu + i * sigma;

                svg.append(
                    svgElement("text", {
                        x: sx(value),
                        y: 290,
                        fill: palette.muted,
                        "font-size": 12,
                        "text-anchor": "middle"
                    }, fmt(value, 0))
                );
            }

            distribution(sigma, palette.blue);
            distribution(se, palette.purple);

            svg.append(
                svgElement("line", {
                    x1: sx(mu),
                    x2: sx(mu),
                    y1: 35,
                    y2: 270,
                    stroke: palette.muted,
                    "stroke-dasharray": "5 5"
                }),

                svgElement("text", {
                    x: sx(mu),
                    y: 23,
                    fill: palette.muted,
                    "font-size": 13,
                    "text-anchor": "middle"
                }, "Population mean = 70"),

                svgElement("text", {
                    x: 310,
                    y: 323,
                    fill: palette.muted,
                    "font-size": 13,
                    "text-anchor": "middle"
                }, "Response values / sample means")
            );

            output.textContent = [
                `Population standard deviation = ${sigma}`,
                `Sample size = ${n}`,
                "",
                `SE(x̄) = ${sigma}/√${n}`,
                `SE(x̄) = ${fmt(se)}`,
                "",
                "The population and sampling distributions share the same mean in this illustrative model, but have different spreads."
            ].join("\n");
        }

        slider(panel, "Sample size", 4, 200, n, 1, value => {
            n = value;
            draw();
        });

        slider(
            panel,
            "Population standard deviation",
            2, 25, sigma, 1,
            value => {
                sigma = value;
                draw();
            }
        );

        draw();
    },

    questions: [

        numeric(
            "The population standard deviation is 18 and the sample size is 81. Calculate the standard error of the sample mean.",
            2,
            "SE = 18/√81 = 18/9 = 2."
        ),

        mc(
            "If the sample size increases from 25 to 100 while the population standard deviation remains unchanged, what happens to the standard error of the sample mean?",
            [
                "It doubles.",
                "It is cut in half.",
                "It increases fourfold.",
                "It remains unchanged."
            ],
            1,
            "The sample size increases by a factor of four, so the standard error decreases by a factor of two."
        ),

        mc(
            "Which distribution does the central limit theorem primarily concern?",
            [
                "The original distribution of individual population values.",
                "The distribution of categorical labels.",
                "The appropriately standardized sampling distribution of a statistic such as the sample mean.",
                "The distribution of all explanatory variables."
            ],
            2,
            "The central limit theorem describes sampling behavior under appropriate conditions."
        )
    ],

    cheatSheet: sheet(

        "Distinguish the variability of individual observations from the sampling variability of a statistic.",

        [
            "Population distribution: individual population values.",
            "Sample distribution: observed individual values.",
            "Sampling distribution: statistics across repeated samples.",
            "SD measures individual spread.",
            "SE measures sampling variability.",
            "Larger samples generally provide more precise estimates."
        ],

        [
            formula(
                "Standard error of the sample mean",
                "SE(x̄) = σ/√n",
                "Use for independent observations from a population with standard deviation σ.",
                [
                    ["σ", "Population standard deviation"],
                    ["n", "Sample size"],
                    ["SE(x̄)", "Standard deviation of the sampling distribution of the mean"]
                ],
                "σ = 18 and n = 81.",
                [
                    "SE = 18/√81.",
                    "SE = 18/9.",
                    "SE = 2."
                ],
                "Sample means typically vary around the population mean on a scale of two response units."
            ),

            formula(
                "Standard error of a sample proportion",
                "SE(p̂) = √[p(1 − p)/n]",
                "Use to describe independent Bernoulli sampling variability.",
                [
                    ["p", "Population probability"],
                    ["p̂", "Sample proportion"],
                    ["n", "Sample size"]
                ],
                "p = 0.60 and n = 100.",
                [
                    "SE = √[0.60(0.40)/100].",
                    "SE = √0.0024.",
                    "SE ≈ 0.049."
                ],
                "The sample proportion has sampling standard deviation approximately 0.049."
            )
        ],

        "Quadrupling the sample size halves the standard error of the sample mean.",

        "Do not confuse the sampling distribution with the distribution of raw observations."
    )
};


/* ==================================================
   LESSON 13.4
   CONFIDENCE INTERVALS AND HYPOTHESIS TESTING
================================================== */

const lesson04 = {

    id: "u13-inference-reasoning",

    number: "13.4",

    title: "Confidence Intervals and Hypothesis Testing",

    icon: "target",

    theme: "purple",

    explanation: `
Statistical inference uses sample information to make statements about unknown population quantities.

A confidence interval estimates a population parameter using a procedure with a specified long-run coverage rate.

A 95% confidence interval procedure captures the true parameter in approximately 95% of repeated samples when its assumptions hold.

Once a particular frequentist confidence interval has been calculated, the fixed population parameter either lies inside it or does not.

A hypothesis test evaluates evidence against a null hypothesis.

The hypotheses must be expressed in terms of population parameters, not observed sample statistics.

The null hypothesis provides the reference model used to evaluate the observed data.

The alternative hypothesis describes the departure for which evidence is sought.

A p-value is the probability, assuming the null hypothesis and model assumptions, of obtaining a test statistic at least as extreme as the observed statistic in the relevant direction or directions.

The significance level α determines the rejection threshold.

Reject the null when p ≤ α.

Otherwise, fail to reject the null.

Failing to reject does not establish that the null hypothesis is true.

FINAL EXAM FOCUS:

Always state what parameter is being tested, what evidence is available, and what conclusion the evidence supports.
`,

    formula: "Test statistic = (Estimate − Null value)/Null standard error",

    example: `
Suppose a researcher investigates whether the population mean exam score differs from 75.

H₀: μ = 75.

Hₐ: μ ≠ 75.

The hypothesis test produces p = 0.032.

At α = 0.05, reject H₀ because 0.032 is below 0.05.

Correct conclusion:

There is statistically significant evidence that the population mean exam score differs from 75.

At α = 0.01, fail to reject H₀.

The data have not changed. The required strength of evidence has changed.
`,

    remember: `
Hypotheses concern population parameters.

P-values are conditional on the null model.

Reject H₀ when p ≤ α.

Failing to reject is not accepting or proving H₀.

Statistical significance is not necessarily practical importance.
`,

    activity(container) {

        const panel = activityPanel(
            container,
            "Inference decision laboratory",
            "Adjust the p-value and significance level to practice writing statistical conclusions."
        );

        let p = 0.032;
        let alpha = 0.05;

        const output = resultBox(panel);

        function update() {

            const reject = p <= alpha;

            output.style.borderLeftColor =
                reject ? palette.green : palette.yellow;

            output.textContent = [
                "H₀: μ = 75",
                "Hₐ: μ ≠ 75",
                "",
                `Observed p-value = ${fmt(p)}`,
                `Significance level = ${fmt(alpha)}`,
                "",
                reject
                    ? "Decision: Reject H₀."
                    : "Decision: Fail to reject H₀.",
                "",
                reject
                    ? "Conclusion: There is statistically significant evidence that the population mean differs from 75."
                    : "Conclusion: There is insufficient statistical evidence that the population mean differs from 75.",
                "",
                "The decision does not tell us the probability that H₀ is true."
            ].join("\n");
        }

        slider(
            panel,
            "Observed p-value",
            0.001, 0.2, p, 0.001,
            value => {
                p = value;
                update();
            }
        );

        selectControl(
            panel,
            "Significance level",
            [
                ["0.01", "α = 0.01"],
                ["0.05", "α = 0.05"],
                ["0.10", "α = 0.10"]
            ],
            String(alpha),
            value => {
                alpha = Number(value);
                update();
            }
        );

        update();
    },

    questions: [

        mc(
            "A hypothesis test produces p = 0.032. Which decision is correct?",
            [
                "Reject at both α = 0.05 and α = 0.01.",
                "Reject at α = 0.05 but fail to reject at α = 0.01.",
                "Fail to reject at both significance levels.",
                "The null hypothesis has a 3.2% probability of being true."
            ],
            1,
            "0.032 is below 0.05 but above 0.01."
        ),

        mc(
            "Which is the correct interpretation of a 95% frequentist confidence procedure?",
            [
                "Every calculated interval contains 95% of observations.",
                "95% of population values equal the sample mean.",
                "The procedure captures the true parameter in approximately 95% of repeated samples under its assumptions.",
                "There is a 95% probability that the null hypothesis is true."
            ],
            2,
            "Confidence describes the long-run coverage of the interval procedure."
        ),

        mc(
            "Which hypotheses appropriately test whether two population means differ?",
            [
                "H₀: μ₁ = μ₂; Hₐ: μ₁ ≠ μ₂.",
                "H₀: x̄₁ = x̄₂; Hₐ: x̄₁ ≠ x̄₂.",
                "H₀: p-value = 0; Hₐ: p-value ≠ 0.",
                "H₀: μ₁ ≠ μ₂; Hₐ: μ₁ = μ₂."
            ],
            0,
            "The hypotheses must concern population means, with equality as the conventional null."
        )
    ],

    cheatSheet: sheet(

        "Confidence intervals estimate parameters, while hypothesis tests evaluate evidence against specified null hypotheses.",

        [
            "State hypotheses using population parameters.",
            "Identify the correct alternative direction.",
            "Calculate the appropriate test statistic.",
            "Compare the p-value with α.",
            "Write conclusions in the research context.",
            "Never interpret a p-value as P(H₀ is true)."
        ],

        [
            formula(
                "General confidence interval",
                "Estimate ± Critical value × SE",
                "Use for an interval procedure with a suitable approximately symmetric reference distribution.",
                [
                    ["Estimate", "Sample-based point estimate"],
                    ["Critical value", "Quantile for the desired confidence level"],
                    ["SE", "Appropriate estimated standard error"]
                ],
                "The estimated mean is 80, SE = 2 and the critical value is 1.96.",
                [
                    "Margin = 1.96 × 2 = 3.92.",
                    "Lower = 80 − 3.92 = 76.08.",
                    "Upper = 80 + 3.92 = 83.92."
                ],
                "The interval estimates the population mean using the specified confidence procedure."
            ),

            formula(
                "Standardized test statistic",
                "Z = (Estimate − Null value)/SE₀",
                "Use for a suitable Z test with a standard normal null reference distribution.",
                [
                    ["Estimate", "Observed sample statistic"],
                    ["Null value", "Parameter value specified by H₀"],
                    ["SE₀", "Standard error appropriate under H₀"]
                ],
                "Estimate = 80, null value = 75, SE₀ = 2.",
                [
                    "Z = (80 − 75)/2.",
                    "Z = 2.5."
                ],
                "The observed estimate is 2.5 standard errors above its null value."
            )
        ],

        "There is insufficient evidence for a difference is not equivalent to there is no difference.",

        "Do not use sample means or sample proportions as the parameters in hypotheses."
    )
};


/* ==================================================
   LESSON 13.5
   NULL DISTRIBUTIONS, ERRORS AND POWER
================================================== */

const lesson05 = {

    id: "u13-null-true-distributions",

    number: "13.5",

    title: "Null Distributions, Errors and Statistical Power",

    icon: "distribution",

    theme: "red",

    explanation: `
This lesson focuses on the test-statistic sketch questions emphasized in earlier examinations.

The horizontal axis of the required graph represents a standardized test statistic, such as Z.

It does not represent raw observations.

The null distribution describes the sampling behavior of the test statistic when the null hypothesis is true.

For a conventional standardized Z test, the null reference distribution is standard normal:

Z | H₀ ~ N(0, 1).

WHEN THE NULL IS TRUE

The true sampling distribution agrees with the null reference distribution.

The probability of rejecting a true null hypothesis equals the significance level for an exact continuous test.

This is the Type I error probability α.

WHEN THE NULL IS FALSE

The test statistic has a different true sampling distribution.

For an illustrative mean Z test with known standard deviation, the true distribution is shifted by a standardized effect δ.

The null reference distribution remains centered at zero.

The critical values remain fixed for the selected significance level and alternative.

A Type II error occurs when a false null hypothesis is not rejected.

Its probability β depends on the specified alternative.

Statistical power is the probability of rejecting the null under a specified alternative:

Power = 1 − β.

SKETCHING STRATEGY

1. Label the horizontal axis Z.

2. Draw the null reference distribution centered at zero.

3. Draw the true sampling distribution.

4. Identify whether the distributions overlap completely or are shifted.

5. Mark the critical value or values.

6. Identify rejection and nonrejection regions.

7. Shade the requested probabilities under the appropriate distribution.

8. Label α, β, or power when requested.

FINAL EXAM FOCUS:

The null distribution remains the reference for the test even when the null hypothesis is false.
`,

    formula: "α = P(Reject H₀ | H₀ true); β = P(Fail to reject H₀ | specified alternative); Power = 1 − β",

    example: `
Consider a right-tailed Z test at α = 0.05.

The null distribution is N(0, 1).

The critical value is approximately 1.645.

If the null hypothesis is true, the true sampling distribution also has mean zero and standard deviation one.

The probability above 1.645 is 0.05.

Now suppose the true sampling distribution is N(2.5, 1).

The critical value remains 1.645.

Type II error probability:

β = P(Z ≤ 1.645 | true mean = 2.5).

β = Φ(1.645 − 2.5).

β ≈ 0.196.

Power = 1 − 0.196 ≈ 0.804.

The test has approximately 80.4% power against this particular alternative.
`,

    remember: `
The horizontal axis is the test statistic.

The null reference distribution is fixed by H₀.

Type I error is calculated under the null.

Type II error and power are calculated under a specified alternative.

When H₀ is true, the null and true distributions overlap.
`,

    activity(container) {

        const panel = activityPanel(
            container,
            "Null and true test-statistic distributions",
            "Adjust the standardized true mean, significance level and alternative direction. Practice recreating the diagram on paper."
        );

        let delta = 2.5;
        let alpha = 0.05;
        let tail = "right";

        const svg = createSVG(
            panel,
            "Null and true standardized test statistic distributions"
        );

        legend(panel, [
            [palette.blue, "Null distribution"],
            [palette.purple, "True distribution"],
            [palette.red, "Type I error"],
            [palette.yellow, "Type II error"],
            [palette.green, "Power"]
        ]);

        const output = resultBox(panel);

        const criticalValues = {

            one: {
                "0.01": 2.326347874,
                "0.05": 1.644853627,
                "0.1": 1.281551566
            },

            two: {
                "0.01": 2.575829304,
                "0.05": 1.959963985,
                "0.1": 1.644853627
            }
        };

        function draw() {

            svg.replaceChildren();

            const critical =
                criticalValues[
                    tail === "two" ? "two" : "one"
                ][String(alpha)];

            const min = -8;
            const max = 8;
            const bottom = 275;

            const sx = x =>
                50 + (x - min) / (max - min) * 515;

            const sy = y =>
                bottom - y * 520;

            const intervals = tail === "right"
                ? [[critical, max]]
                : tail === "left"
                    ? [[min, -critical]]
                    : [[min, -critical], [critical, max]];

            const accepted = tail === "right"
                ? [min, critical]
                : tail === "left"
                    ? [-critical, max]
                    : [-critical, critical];

            function path(a, b, mean, close = false) {

                const points = Array.from(
                    { length: 301 },
                    (_, i) => {

                        const x = a + (b - a) * i / 300;

                        return `${i === 0 ? "M" : "L"}${sx(x)},${sy(density(x - mean))}`;
                    }
                );

                if (close) {

                    points.push(
                        `L${sx(b)},${bottom}`,
                        `L${sx(a)},${bottom}`,
                        "Z"
                    );
                }

                return points.join(" ");
            }

            function shade(a, b, mean, color, opacity) {

                svg.append(
                    svgElement("path", {
                        d: path(a, b, mean, true),
                        fill: color,
                        "fill-opacity": opacity,
                        stroke: "none"
                    })
                );
            }

            intervals.forEach(([a, b]) => {
                shade(a, b, 0, palette.red, ".48");
            });

            const nullTrue = Math.abs(delta) < 1e-9;

            if (!nullTrue) {

                shade(
                    accepted[0],
                    accepted[1],
                    delta,
                    palette.yellow,
                    ".30"
                );

                intervals.forEach(([a, b]) => {
                    shade(a, b, delta, palette.green, ".30");
                });
            }

            svg.append(

                svgElement("path", {
                    d: path(min, max, 0),
                    stroke: palette.blue,
                    "stroke-width": 3,
                    fill: "none"
                }),

                svgElement("path", {
                    d: path(min, max, delta),
                    stroke: palette.purple,
                    "stroke-width": 3,
                    "stroke-dasharray":
                        nullTrue ? "6 4" : "none",
                    fill: "none"
                }),

                svgElement("line", {
                    x1: 50,
                    x2: 565,
                    y1: bottom,
                    y2: bottom,
                    stroke: palette.muted
                })
            );

            for (let z = -8; z <= 8; z += 2) {

                svg.append(
                    svgElement("text", {
                        x: sx(z),
                        y: 296,
                        "font-size": 12,
                        fill: palette.muted,
                        "text-anchor": "middle"
                    }, z)
                );
            }

            const boundaries = tail === "right"
                ? [critical]
                : tail === "left"
                    ? [-critical]
                    : [-critical, critical];

            boundaries.forEach(z => {

                svg.append(
                    svgElement("line", {
                        x1: sx(z),
                        x2: sx(z),
                        y1: 45,
                        y2: bottom,
                        stroke: palette.red,
                        "stroke-dasharray": "5 4"
                    }),

                    svgElement("text", {
                        x: sx(z),
                        y: 35,
                        fill: palette.red,
                        "font-size": 12,
                        "text-anchor": "middle"
                    }, fmt(z))
                );
            });

            svg.append(

                svgElement("text", {
                    x: 310,
                    y: 327,
                    fill: palette.muted,
                    "font-size": 13,
                    "text-anchor": "middle"
                }, "Standardized test statistic Z"),

                svgElement("text", {
                    x: 18,
                    y: 160,
                    transform: "rotate(-90 18 160)",
                    fill: palette.muted,
                    "font-size": 12,
                    "text-anchor": "middle"
                }, "Probability density"),

                svgElement("text", {
                    x: sx(0),
                    y: sy(density(0)) - 10,
                    fill: palette.blue,
                    "font-size": 12,
                    "text-anchor": "middle"
                }, nullTrue ? "Null = True" : "Null")
            );

            if (!nullTrue) {

                svg.append(
                    svgElement("text", {
                        x: sx(delta),
                        y: sy(density(0)) - 10,
                        fill: palette.purple,
                        "font-size": 12,
                        "text-anchor": "middle"
                    }, "True")
                );
            }

            let beta;

            if (tail === "right") {

                beta = normalCDF(critical - delta);

            } else if (tail === "left") {

                beta = 1 - normalCDF(-critical - delta);

            } else {

                beta =
                    normalCDF(critical - delta)
                    - normalCDF(-critical - delta);
            }

            beta = Math.max(0, Math.min(1, beta));

            output.textContent = [

                "Null distribution: N(0, 1)",

                `True distribution: N(${fmt(delta, 1)}, 1)`,

                `Significance level: ${alpha}`,

                `Critical value(s): ${boundaries.map(z => fmt(z)).join(", ")}`,

                "",

                `Type I error probability α = ${percent(alpha)}`,

                nullTrue
                    ? "The null hypothesis is true. Type II error is not applicable."
                    : `Type II error probability β = ${percent(beta)}`,

                nullTrue
                    ? `Rejection probability = ${percent(alpha)}`
                    : `Power = ${percent(1 - beta)}`,

                "",

                nullTrue
                    ? "The null and true sampling distributions overlap completely."
                    : "The true sampling distribution is shifted. The null reference distribution and rejection boundaries remain fixed for the selected test."

            ].join("\n");
        }

        selectControl(
            panel,
            "Alternative hypothesis",
            [
                ["right", "Right-tailed test"],
                ["left", "Left-tailed test"],
                ["two", "Two-sided test"]
            ],
            tail,
            value => {
                tail = value;
                draw();
            }
        );

        selectControl(
            panel,
            "Significance level",
            [
                ["0.01", "α = 0.01"],
                ["0.05", "α = 0.05"],
                ["0.1", "α = 0.10"]
            ],
            String(alpha),
            value => {
                alpha = Number(value);
                draw();
            }
        );

        const deltaInput = slider(
            panel,
            "True standardized mean δ",
            -4, 4, delta, 0.1,
            value => {
                delta = value;
                draw();
            }
        );

        panel.append(
            button("Set the null hypothesis to true", () => {

                deltaInput.value = 0;

                deltaInput.dispatchEvent(
                    new Event("input")
                );
            })
        );

        panel.append(
            element(
                "p",
                "Sketch challenge: reproduce the graph on paper without looking at the screen. Label Z, both distributions, the critical values and the requested error or power regions.",
                {
                    color: palette.yellow,
                    lineHeight: "1.7"
                }
            )
        );

        draw();
    },

    questions: [

        mc(
            "When the null hypothesis is true, how should the null and true test-statistic distributions be drawn?",
            [
                "At unrelated locations.",
                "With the true distribution necessarily shifted right.",
                "Overlapping completely under the specified null model.",
                "With the null distribution removed."
            ],
            2,
            "If the null model is true, the true sampling distribution agrees with the null reference distribution."
        ),

        mc(
            "When the null hypothesis is false, which region represents Type II error?",
            [
                "The rejection region under the null distribution.",
                "The nonrejection region under the specified alternative distribution.",
                "The entire alternative distribution.",
                "The rejection region under the alternative distribution."
            ],
            1,
            "Type II error means failing to reject a false null hypothesis."
        ),

        numeric(
            "A hypothesis test has Type II error probability β = 0.18 against a specified alternative. Calculate its power.",
            0.82,
            "Power = 1 − β = 1 − 0.18 = 0.82."
        )
    ],

    cheatSheet: sheet(

        "Draw test-statistic distributions, not distributions of the raw measurements.",

        [
            "Null true: null and true distributions agree.",
            "Null false: true sampling behavior differs from the null.",
            "Critical values come from the selected null reference distribution.",
            "Type I error is a null-distribution rejection probability.",
            "Type II error is an alternative-distribution nonrejection probability.",
            "Power is an alternative-distribution rejection probability."
        ],

        [
            formula(
                "Standardized alternative mean",
                "δ = (μtrue − μ₀)/(σ/√n)",
                "Use for the illustrative known-σ one-sample mean Z test.",
                [
                    ["μtrue", "Specified true population mean"],
                    ["μ₀", "Null population mean"],
                    ["σ", "Known population standard deviation"],
                    ["n", "Sample size"],
                    ["δ", "Mean of the Z statistic under the specified alternative"]
                ],
                "μtrue = 105, μ₀ = 100, σ = 10 and n = 25.",
                [
                    "SE = 10/√25 = 2.",
                    "δ = (105 − 100)/2.",
                    "δ = 2.5."
                ],
                "The alternative Z distribution is N(2.5, 1) in this model."
            ),

            formula(
                "Type II error for a right-tailed Z test",
                "β = Φ(c − δ)",
                "Use for a right-tailed Z test with alternative distribution N(δ, 1).",
                [
                    ["Φ", "Standard normal cumulative distribution function"],
                    ["c", "Right-tail critical value"],
                    ["δ", "Specified standardized alternative mean"],
                    ["β", "Type II error probability"]
                ],
                "c = 1.645 and δ = 2.5.",
                [
                    "β = Φ(1.645 − 2.5).",
                    "β = Φ(−0.855).",
                    "β ≈ 0.196."
                ],
                "The probability of failing to reject under this alternative is approximately 19.6%."
            ),

            formula(
                "Statistical power",
                "Power = 1 − β",
                "Use for a specified alternative.",
                [
                    ["β", "Type II error probability"],
                    ["Power", "Probability of rejecting H₀ under the specified alternative"]
                ],
                "β = 0.196.",
                [
                    "Power = 1 − 0.196.",
                    "Power = 0.804."
                ],
                "The test has approximately 80.4% power against this alternative."
            )
        ],

        "Draw the null distribution centered at zero and the true distribution shifted when the specified alternative is true.",

        "Do not shift the null reference distribution merely because the null hypothesis is false."
    )
};


/* ==================================================
   LESSON 13.6
   STATISTICAL PROCEDURE SELECTION
================================================== */

const lesson06 = {

    id: "u13-procedure-selection",

    number: "13.6",

    title: "Selecting the Correct Statistical Procedure",

    icon: "decision",

    theme: "green",

    explanation: `
Selecting a statistical test should begin with the research question rather than a memorized equation.

STEP 1 — IDENTIFY THE RESPONSE

Is the response numerical or categorical?

STEP 2 — IDENTIFY THE RESEARCH OBJECTIVE

Are you estimating a mean, comparing means, comparing proportions, testing categorical frequencies, or modeling a response?

STEP 3 — COUNT THE GROUPS

Is there one population, two populations, or three or more populations?

STEP 4 — DETERMINE THE STUDY STRUCTURE

Are observations independent or paired?

Paired observations may involve measurements before and after a treatment on the same individuals or deliberately matched subjects.

STEP 5 — CHECK THE RELEVANT ASSUMPTIONS

Determine whether normal approximations, independence conditions, expected counts, equal variances, or other assumptions are reasonable.

COMMON PROCEDURES

One-proportion Z test:
Compare one population proportion with a hypothesized value.

Two-proportion Z test:
Compare two independent population proportions.

One-sample t-test:
Compare one population mean with a hypothesized value when population standard deviation is unknown.

Welch's two-sample t-test:
Compare two independent means without assuming equal population variances.

Pooled two-sample t-test:
Compare two independent means when equal population variances are justified.

Paired t-test:
Analyze the mean of paired differences.

One-way ANOVA:
Compare means across independent groups under the relevant assumptions.

Chi-square goodness-of-fit:
Compare observed category counts with hypothesized category probabilities.

Chi-square independence:
Investigate association between two categorical variables.

Shapiro–Wilk:
Assess evidence against normality.

Bartlett's test:
Assess evidence against equal population variances, assuming normality.

Linear regression:
Model a numerical conditional mean.

Logistic regression:
Model a binary-event probability through log-odds.

FINAL EXAM FOCUS:

Explain why the procedure matches the response type, study design and research objective.
`,

    formula: "Response type → Objective → Groups → Dependence → Assumptions → Procedure",

    example: `
A researcher compares examination scores from two independent classes.

The response is numerical.

There are two independent groups.

The population standard deviations are unknown.

Equal population variances have not been justified.

The appropriate standard course procedure is Welch's independent two-sample t-test.

If the scores instead came from the same students before and after a new teaching method, a paired t-test would be appropriate.

The research question is similar, but the dependence structure changes the procedure.
`,

    remember: `
Select a test based on the research design.

Independent samples do not need equal sample sizes.

Paired data require analysis of differences.

Equal means do not imply equal variances.

Verify assumptions after identifying the candidate procedure.
`,

    activity(container) {

        const panel = activityPanel(
            container,
            "Statistical procedure selector",
            "Build a research scenario and identify an appropriate candidate procedure."
        );

        let goal = "means";
        let groups = "2";
        let paired = "no";
        let variance = "unknown";
        let categorical = "fit";

        const controls = element("div", undefined, {
            display: "flex",
            flexDirection: "column",
            gap: "12px"
        });

        panel.append(controls);

        const output = resultBox(panel);

        function update() {

            let name;
            let reason;
            let assumptions;

            if (goal === "means") {

                if (groups === "1") {

                    name = variance === "known"
                        ? "One-sample Z test"
                        : "One-sample t-test";

                    reason = "Compare one numerical population mean with a hypothesized value.";

                    assumptions = "Independent observations and appropriate normality or sampling-distribution conditions.";

                } else if (groups === "2") {

                    if (paired === "yes") {

                        name = "Paired t-test";

                        reason = "Analyze the mean of the within-pair differences.";

                        assumptions = "Independent pairs and appropriate conditions for inference on the differences.";

                    } else if (variance === "known") {

                        name = "Independent two-sample Z test";

                        reason = "Compare two independent means with known population standard deviations.";

                        assumptions = "Independent observations and groups, with suitable normal sampling behavior.";

                    } else if (variance === "equal") {

                        name = "Pooled two-sample t-test";

                        reason = "Compare independent means using a common variance estimate.";

                        assumptions = "Independent samples, suitable normality conditions and justified equal population variances.";

                    } else {

                        name = "Welch's two-sample t-test";

                        reason = "Compare independent means without requiring equal population variances.";

                        assumptions = "Independent samples and suitable normality or large-sample conditions.";
                    }

                } else {

                    name = "One-way ANOVA";

                    reason = "Compare means across three or more independent groups.";

                    assumptions = "Independent observations, approximately normal within-group errors and equal population variances for classical ANOVA.";
                }

            } else if (goal === "proportions") {

                if (groups === "1") {

                    name = "One-proportion Z test";

                    reason = "Compare one population proportion with a hypothesized proportion.";

                    assumptions = "Independent observations and sufficiently large expected success and failure counts under H₀.";

                } else if (groups === "2") {

                    name = paired === "yes"
                        ? "McNemar's test"
                        : "Two-proportion Z test";

                    reason = paired === "yes"
                        ? "Compare paired binary responses. This is an extension beyond the standard independent two-proportion test."
                        : "Compare two independent population proportions.";

                    assumptions = paired === "yes"
                        ? "Paired binary observations and an appropriate method for the discordant-pair counts."
                        : "Independent groups and suitable expected success and failure counts.";

                } else {

                    name = "Chi-square test for homogeneity";

                    reason = "Compare categorical response distributions across independent groups.";

                    assumptions = "Independent observations and sufficiently large expected cell counts.";
                }

            } else if (goal === "categorical") {

                if (categorical === "fit") {

                    name = "Chi-square goodness-of-fit";

                    reason = "Compare one categorical distribution with specified null probabilities.";

                } else {

                    name = "Chi-square test of independence";

                    reason = "Investigate association between two categorical variables.";
                }

                assumptions = "Independent observations and appropriate expected-count conditions.";

            } else if (goal === "linear") {

                name = "Linear regression";

                reason = "Model a numerical conditional mean.";

                assumptions = "Appropriate functional form, independence and suitable residual assumptions for inference.";

            } else if (goal === "logistic") {

                name = "Binary logistic regression";

                reason = "Model the log-odds of a binary event.";

                assumptions = "Appropriate logit specification, independent observations and adequate data without problematic separation.";

            } else if (goal === "normality") {

                name = "Shapiro–Wilk test";

                reason = "Evaluate evidence against a normal population distribution.";

                assumptions = "Appropriate independent observations. Failure to reject does not prove normality.";

            } else {

                name = "Bartlett's test";

                reason = "Evaluate evidence against equal population variances.";

                assumptions = "Independent observations and approximately normal populations. Bartlett's test is sensitive to nonnormality.";
            }

            output.textContent = [
                `Recommended candidate: ${name}`,
                "",
                `Reason: ${reason}`,
                "",
                `Check: ${assumptions}`
            ].join("\n");
        }

        function rebuild() {

            controls.replaceChildren();

            if (goal === "means" || goal === "proportions") {

                selectControl(
                    controls,
                    "Number of groups",
                    [
                        ["1", "One group"],
                        ["2", "Two groups"],
                        ["3", "Three or more independent groups"]
                    ],
                    groups,
                    value => {
                        groups = value;
                        rebuild();
                    }
                );

                if (groups === "2") {

                    selectControl(
                        controls,
                        "Observation structure",
                        [
                            ["no", "Independent groups"],
                            ["yes", "Paired or matched observations"]
                        ],
                        paired,
                        value => {
                            paired = value;
                            rebuild();
                        }
                    );
                }

                if (
                    goal === "means" &&
                    (
                        groups === "1" ||
                        (groups === "2" && paired === "no")
                    )
                ) {

                    const options = [
                        ["unknown", "Unknown population variance"],
                        ["known", "Known population standard deviation"]
                    ];

                    if (groups === "2") {

                        options.push([
                            "equal",
                            "Unknown but equal population variances justified"
                        ]);
                    }

                    if (!options.some(item => item[0] === variance)) {
                        variance = "unknown";
                    }

                    selectControl(
                        controls,
                        "Population variance information",
                        options,
                        variance,
                        value => {
                            variance = value;
                            update();
                        }
                    );
                }

            } else if (goal === "categorical") {

                selectControl(
                    controls,
                    "Categorical research question",
                    [
                        ["fit", "Compare frequencies with hypothesized probabilities"],
                        ["association", "Investigate association between two variables"]
                    ],
                    categorical,
                    value => {
                        categorical = value;
                        update();
                    }
                );
            }

            update();
        }

        selectControl(
            panel,
            "Research objective",
            [
                ["means", "Compare numerical means"],
                ["proportions", "Compare proportions"],
                ["categorical", "Analyze categorical frequencies"],
                ["linear", "Model a numerical response"],
                ["logistic", "Model a binary response"],
                ["normality", "Assess normality"],
                ["variance", "Assess equality of variances"]
            ],
            goal,
            value => {
                goal = value;
                rebuild();
            }
        );

        rebuild();
    },

    questions: [

        mc(
            "A researcher measures the same athletes' running times before and after training. Which test is most appropriate for a mean change?",
            [
                "Independent two-proportion Z test",
                "Paired t-test",
                "Chi-square goodness-of-fit",
                "Independent pooled t-test"
            ],
            1,
            "The observations are paired because the same athletes are measured twice."
        ),

        mc(
            "Two independent samples have unknown population variances that are not assumed equal. Which test should normally be used to compare their means?",
            [
                "Paired t-test",
                "Pooled two-sample t-test",
                "Welch's two-sample t-test",
                "Chi-square independence test"
            ],
            2,
            "Welch's procedure does not require equal population variances."
        ),

        mc(
            "A researcher compares observed counts from a ten-sided die with specified theoretical probabilities. Which test is appropriate?",
            [
                "One-way ANOVA",
                "Logistic regression",
                "Chi-square independence",
                "Chi-square goodness-of-fit"
            ],
            3,
            "The research question compares one observed categorical distribution with hypothesized probabilities."
        )
    ],

    cheatSheet: sheet(

        "Identify the research objective, variable type and dependence structure before choosing a statistical procedure.",

        [
            "One proportion: one-proportion Z test.",
            "Two independent proportions: two-proportion Z test.",
            "One mean with unknown σ: one-sample t-test.",
            "Two independent means: Welch or justified pooled t-test.",
            "Paired numerical measurements: paired t-test.",
            "Three or more independent means: ANOVA.",
            "Observed versus theoretical counts: goodness-of-fit.",
            "Two categorical variables: independence test.",
            "Normality: Shapiro–Wilk.",
            "Equal variances: Bartlett under normality.",
            "Numerical modeling: linear regression.",
            "Binary modeling: logistic regression."
        ],

        [
            formula(
                "Welch two-sample standard error",
                "SE = √(s₁²/n₁ + s₂²/n₂)",
                "Use to compare two independent means without assuming equal population variances.",
                [
                    ["s₁, s₂", "Sample standard deviations"],
                    ["n₁, n₂", "Independent sample sizes"]
                ],
                "s₁ = 12, n₁ = 36, s₂ = 15 and n₂ = 25.",
                [
                    "SE = √(144/36 + 225/25).",
                    "SE = √(4 + 9).",
                    "SE = √13 ≈ 3.606."
                ],
                "The estimated standard error of the difference in sample means is approximately 3.606."
            ),

            formula(
                "Paired t statistic",
                "t = (d̄ − μd,₀)/(sd/√n)",
                "Use for a mean difference across independent pairs.",
                [
                    ["d̄", "Sample mean of paired differences"],
                    ["μd,₀", "Hypothesized population mean difference"],
                    ["sd", "Sample standard deviation of differences"],
                    ["n", "Number of pairs"]
                ],
                "d̄ = 4, sd = 6, n = 36 and μd,₀ = 0.",
                [
                    "SE = 6/√36 = 1.",
                    "t = (4 − 0)/1.",
                    "t = 4."
                ],
                "The observed mean difference is four estimated standard errors above zero."
            )
        ],

        "The same before-and-after research objective requires different procedures depending on whether measurements are paired.",

        "Do not choose a test solely because its name contains the type of variable being measured."
    )
};


/* ==================================================
   LESSON 13.7
   IDENTIFYING STATISTICAL PROCEDURE ERRORS
================================================== */

const lesson07 = {

    id: "u13-procedure-errors",

    number: "13.7",

    title: "Identifying Statistical Procedure Errors",

    icon: "search",

    theme: "red",

    explanation: `
Statistical procedure questions may present an analysis that contains intentional errors.

Your task is to identify incorrect steps and provide precise corrections.

A complete correction has three components:

1. Identify the incorrect step.

2. Explain why it is incorrect.

3. Provide a specific corrected procedure or statement.

COMMON ERROR 1 — INCORRECT HYPOTHESES

Hypotheses must concern population parameters rather than sample statistics.

COMMON ERROR 2 — UNNECESSARY DATA REMOVAL

Independent two-sample tests do not require equal sample sizes. Do not discard valid observations merely to make group sizes equal.

COMMON ERROR 3 — INAPPROPRIATE POOLING

The ordinary equality test for two proportions uses a pooled estimate under the null.

The ordinary two-proportion confidence interval uses separate sample proportions.

Pooling sample variances for an independent means test requires a justified equal-population-variance assumption.

Equal population means do not imply equal population variances.

COMMON ERROR 4 — INCORRECT TAILS

The alternative hypothesis determines whether a test is left-tailed, right-tailed or two-sided.

COMMON ERROR 5 — INCORRECT DEGREES OF FREEDOM

Chi-square goodness-of-fit commonly uses k − 1 degrees of freedom when all probabilities are fully specified.

Chi-square independence uses (r − 1)(c − 1).

COMMON ERROR 6 — PREMATURE ROUNDING

Expected counts need not be integers. Preserve sufficient numerical precision until the final calculation.

COMMON ERROR 7 — UNSUPPORTED CONCLUSIONS

A significant omnibus test does not automatically identify which groups differ.

A hypothesis test does not determine an exact population effect.

Association is not automatically causation.

FINAL EXAM FOCUS:

Do not merely write "wrong formula." Identify the exact mistake and provide the appropriate correction.
`,

    formula: "Identify the error → Explain the error → Correct the procedure",

    example: `
A researcher compares mean performance scores between two independent training groups.

Group A has 87 participants.

Group B has 68 participants.

The researcher removes 19 valid observations from Group A so both groups contain 68 observations.

Error:

Independent two-sample tests do not require equal group sizes.

Correction:

Retain all 87 and 68 valid observations and use the appropriate independent two-sample test.

If equal population variances cannot be justified, use Welch's procedure.

Removing valid observations unnecessarily reduces information and can introduce bias depending on the removal method.
`,

    remember: `
Correct hypotheses use population parameters.

Keep valid independent observations.

Pool only when justified by the particular procedure.

Match the p-value tail to the alternative.

Do not make conclusions stronger than the evidence supports.
`,

    activity(container) {

        const panel = activityPanel(
            container,
            "Statistical error detective",
            "Identify every erroneous step and write a correction before revealing the model answers."
        );

        const scenarios = [

            {

                title: "Independent two-sample mean test",

                description:
                    "Two independent training groups contain 87 and 68 athletes. The researcher wants to determine whether Group A has a higher population mean performance score.",

                steps: [

                    {
                        text: "H₀: x̄A = x̄B; Hₐ: x̄A > x̄B.",
                        error: true,
                        correction:
                            "Use population parameters: H₀: μA = μB and Hₐ: μA > μB, with the null evaluated at equality."
                    },

                    {
                        text: "Discard 19 valid observations from Group A to make the sample sizes equal.",
                        error: true,
                        correction:
                            "Retain all valid observations. Independent two-sample tests permit unequal sample sizes."
                    },

                    {
                        text: "The population variances are equal because the null hypothesis states that the means are equal.",
                        error: true,
                        correction:
                            "Equality of means does not imply equality of variances."
                    },

                    {
                        text: "Use Welch's test if equal variances cannot be justified.",
                        error: false,
                        correction:
                            "Correct. Welch's procedure does not assume equal population variances."
                    },

                    {
                        text: "Calculate a two-sided p-value for the stated greater-than alternative.",
                        error: true,
                        correction:
                            "Use the appropriate right-tail p-value."
                    },

                    {
                        text: "If the test is significant, the exact population mean difference equals the observed sample mean difference.",
                        error: true,
                        correction:
                            "The observed difference estimates the population difference. The test does not establish its exact magnitude."
                    }
                ]
            },

            {

                title: "Chi-square goodness-of-fit",

                description:
                    "A store predicts that 20%, 30% and 50% of 103 customers will select three product categories. The observed counts are 18, 27 and 58.",

                steps: [

                    {
                        text: "The null probabilities are 0.20, 0.30 and 0.50.",
                        error: false,
                        correction:
                            "Correct. These are the fully specified hypothesized probabilities."
                    },

                    {
                        text: "The alternative hypothesis states that every category probability must be larger than its null probability.",
                        error: true,
                        correction:
                            "The alternative states that at least one category probability differs from its hypothesized value."
                    },

                    {
                        text: "Calculate expected counts as 20.6, 30.9 and 51.5.",
                        error: false,
                        correction:
                            "Correct. Multiply each specified probability by 103."
                    },

                    {
                        text: "Round the expected counts to integers before calculating the chi-square statistic.",
                        error: true,
                        correction:
                            "Keep expected counts at sufficient precision. They need not be integers."
                    },

                    {
                        text: "Use six degrees of freedom because there are three observed counts and three expected counts.",
                        error: true,
                        correction:
                            "Use k − 1 = 3 − 1 = 2 degrees of freedom."
                    },

                    {
                        text: "Obtain the p-value from the upper tail of the chi-square distribution.",
                        error: false,
                        correction:
                            "Correct. Larger chi-square statistics provide evidence against the null."
                    }
                ]
            },

            {

                title: "Comparing independent proportions",

                description:
                    "A researcher compares the proportion of successful shots between two independent training programs.",

                steps: [

                    {
                        text: "State the hypotheses using p₁ and p₂.",
                        error: false,
                        correction:
                            "Correct. These represent the population proportions."
                    },

                    {
                        text: "For the conventional test of H₀: p₁ = p₂, calculate a pooled sample proportion.",
                        error: false,
                        correction:
                            "Correct. The ordinary pooled equality test estimates the common null proportion."
                    },

                    {
                        text: "Use the same pooled standard error for the ordinary confidence interval for p₁ − p₂.",
                        error: true,
                        correction:
                            "The ordinary difference-in-proportions confidence interval uses separate sample proportions."
                    },

                    {
                        text: "If p = 0.04, the null hypothesis has a 4% probability of being true.",
                        error: true,
                        correction:
                            "The p-value is calculated assuming the null hypothesis and relevant model assumptions."
                    },

                    {
                        text: "A significant result automatically establishes a causal effect.",
                        error: true,
                        correction:
                            "Causal interpretation depends on the study design and relevant assumptions."
                    }
                ]
            }
        ];

        let index = 0;

        const content = element("div", undefined, {
            display: "flex",
            flexDirection: "column",
            gap: "12px"
        });

        panel.append(content);

        function render() {

            content.replaceChildren();

            const scenario = scenarios[index];

            content.append(
                element("h4", scenario.title, {
                    color: palette.purple,
                    margin: "0"
                }),

                element("p", scenario.description, {
                    lineHeight: "1.7"
                })
            );

            const entries = [];

            scenario.steps.forEach((step, i) => {

                const wrapper = element("div", undefined, {
                    padding: "12px",
                    background: palette.panel,
                    border: `1px solid ${palette.border}`,
                    borderRadius: "6px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px"
                });

                const label = element("label", undefined, {
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "8px"
                });

                const check = element("input");

                check.type = "checkbox";
                check.style.accentColor = palette.purple;

                label.append(
                    check,
                    element("span", `${i + 1}. ${step.text}`)
                );

                const correction = element("textarea", undefined, {
                    width: "100%",
                    boxSizing: "border-box",
                    background: palette.background,
                    color: palette.text,
                    border: `1px solid ${palette.border}`,
                    borderRadius: "5px",
                    padding: "9px",
                    minHeight: "70px",
                    font: "inherit",
                    display: "none"
                });

                correction.placeholder =
                    "Explain the mistake and provide a correction.";

                check.addEventListener("change", () => {

                    correction.style.display =
                        check.checked ? "block" : "none";
                });

                const feedback = element("div", "", {
                    display: "none",
                    lineHeight: "1.7",
                    fontSize: "13px"
                });

                wrapper.append(label, correction, feedback);

                content.append(wrapper);

                entries.push({
                    step,
                    check,
                    correction,
                    feedback,
                    wrapper
                });
            });

            const output = resultBox(content);

            output.textContent =
                "Select incorrect steps and write your corrections.";

            const checkButton = button("Reveal corrections", () => {

                let correct = 0;
                let score = 0;
                let max = 0;

                entries.forEach(entry => {

                    const { step, check, correction, feedback, wrapper } = entry;

                    if (step.error) {
                        max += 3;
                    }

                    const accurate = check.checked === step.error;

                    if (accurate) correct++;

                    if (check.checked && step.error) {
                        score += 1;
                    }

                    if (check.checked && !step.error) {
                        score -= 1;
                    }

                    wrapper.style.borderColor =
                        accurate ? palette.green : palette.red;

                    feedback.style.display = "block";

                    feedback.style.color =
                        accurate ? palette.green : palette.red;

                    feedback.textContent =
                        `${step.error ? "Incorrect step." : "Valid step."} ${step.correction}`;

                    check.disabled = true;
                    correction.disabled = true;
                });

                output.textContent = [
                    `Classification accuracy: ${correct}/${entries.length}`,
                    "",
                    `Identification subtotal: ${score} points`,
                    `Full exercise maximum: ${max} points`,
                    "",
                    "For each correctly identified error, compare your written correction with the model answer.",
                    "Award yourself up to two additional points for a correct explanation and correction.",
                    "",
                    "Written corrections require self-assessment; they are not automatically graded."
                ].join("\n");

                checkButton.disabled = true;

                content.append(
                    button("Retry this scenario", render),
                    button("Next procedure", () => {

                        index = (index + 1) % scenarios.length;

                        render();
                    })
                );
            });

            content.append(checkButton);
        }

        render();
    },

    questions: [

        mc(
            "A researcher discards valid observations from a larger independent sample solely to make both sample sizes equal. What is the correct response?",
            [
                "This is necessary for Welch's test.",
                "This is required for all two-sample tests.",
                "Retain the valid observations because equal independent sample sizes are not required.",
                "Replace the discarded observations with the sample mean."
            ],
            2,
            "Independent two-sample inference permits unequal sample sizes."
        ),

        mc(
            "Which procedure normally uses a pooled proportion under the equality null hypothesis?",
            [
                "An ordinary confidence interval for p₁ − p₂.",
                "The conventional two-proportion Z test for H₀: p₁ = p₂.",
                "A paired t-test.",
                "An independent means confidence interval."
            ],
            1,
            "Pooling estimates a common proportion under the equality null hypothesis."
        ),

        mc(
            "A goodness-of-fit test has five categories with fully specified probabilities. Which degrees of freedom should be used?",
            [
                "4",
                "5",
                "9",
                "10"
            ],
            0,
            "For fully specified null probabilities, df = k − 1 = 5 − 1 = 4."
        )
    ],

    cheatSheet: sheet(

        "A complete procedural correction identifies the error, explains why it is wrong and gives the correct replacement.",

        [
            "Use population parameters in hypotheses.",
            "Do not discard observations merely to equalize sample sizes.",
            "Equal means do not imply equal variances.",
            "Pool proportions only in the appropriate equality test.",
            "Retain unrounded expected counts.",
            "Match the test direction to the alternative.",
            "Do not overstate statistical conclusions."
        ],

        [
            formula(
                "Pooled sample proportion",
                "p̂pool = (x₁ + x₂)/(n₁ + n₂)",
                "Use for the conventional two-proportion Z test under H₀: p₁ = p₂.",
                [
                    ["x₁, x₂", "Observed success counts"],
                    ["n₁, n₂", "Sample sizes"],
                    ["p̂pool", "Estimated common null proportion"]
                ],
                "Group 1 has 40 successes out of 100. Group 2 has 30 out of 100.",
                [
                    "Total successes = 40 + 30 = 70.",
                    "Total observations = 200.",
                    "p̂pool = 70/200 = 0.35."
                ],
                "The estimated common proportion under the equality null is 0.35."
            ),

            formula(
                "Unpooled proportion-difference standard error",
                "SE = √[p̂₁(1 − p̂₁)/n₁ + p̂₂(1 − p̂₂)/n₂]",
                "Use for the ordinary two-independent-proportion confidence interval.",
                [
                    ["p̂₁, p̂₂", "Separate sample proportions"],
                    ["n₁, n₂", "Sample sizes"]
                ],
                "p̂₁ = 0.4, p̂₂ = 0.3 and both sample sizes are 100.",
                [
                    "SE = √[0.4(0.6)/100 + 0.3(0.7)/100].",
                    "SE = √0.0045.",
                    "SE ≈ 0.0671."
                ],
                "The interval uses separate estimates of the two proportion variances."
            )
        ],

        "A full-credit correction specifies the replacement formula or procedure, rather than simply saying that a step is wrong.",

        "Do not flag a valid step simply because it looks unfamiliar."
    )
};


/* ==================================================
   LESSON 13.8
   CHI-SQUARE, ANOVA AND COMPARISONS
================================================== */

const lesson08 = {

    id: "u13-omnibus-tests",

    number: "13.8",

    title: "Chi-Square, ANOVA and Follow-Up Comparisons",

    icon: "table",

    theme: "purple",

    explanation: `
Chi-square tests and ANOVA are commonly used as omnibus procedures.

An omnibus test evaluates a broad null hypothesis without automatically identifying every specific difference responsible for rejection.

CHI-SQUARE GOODNESS-OF-FIT

Compare observed categorical counts with counts expected under hypothesized probabilities.

Expected count:

Eᵢ = npᵢ.

The chi-square statistic is:

χ² = Σ[(Oᵢ − Eᵢ)²/Eᵢ].

For k categories with fully specified probabilities:

df = k − 1.

CHI-SQUARE INDEPENDENCE

Investigate whether two categorical variables are associated.

Under independence:

E = Row total × Column total / Grand total.

Degrees of freedom:

df = (r − 1)(c − 1).

Both conventional chi-square procedures use an upper-tail rejection region.

Large chi-square statistics represent larger discrepancies between observed and expected counts.

ANOVA

One-way ANOVA compares population means across independent groups.

H₀: μ₁ = μ₂ = ... = μk.

Hₐ: Not all population means are equal.

The F statistic compares between-group mean square with within-group mean square.

Large F values provide evidence against equality of means.

Rejecting H₀ does not establish that every pair of population means differs.

Follow-up pairwise comparisons can investigate specific differences.

Multiple comparisons increase the chance of at least one false-positive result when tests are considered as a family.

Methods such as Bonferroni or Tukey adjustments may be appropriate.

FINAL EXAM FOCUS:

Distinguish what an omnibus rejection establishes from what requires additional comparisons.
`,

    formula: "χ² = Σ[(O − E)²/E]; F = MSbetween/MSwithin",

    example: `
Suppose 100 customers choose among four categories.

The null model predicts equal category probabilities.

Expected counts:

25, 25, 25, 25.

Observed counts:

30, 20, 35, 15.

Chi-square statistic:

(30 − 25)²/25
+ (20 − 25)²/25
+ (35 − 25)²/25
+ (15 − 25)²/25.

χ² = 1 + 1 + 4 + 4 = 10.

Degrees of freedom:

4 − 1 = 3.

The upper-tail p-value is approximately 0.0186.

At α = 0.05, reject the equal-probabilities null.

There is evidence that the category probabilities do not all equal 0.25.

The omnibus result alone does not establish every individual category difference.
`,

    remember: `
Goodness-of-fit compares counts with specified probabilities.

Independence compares observed counts with an independence model.

Chi-square tests reject in the upper tail.

ANOVA compares between-group and within-group variability.

Omnibus rejection does not identify all individual differences.
`,

    activity(container) {

        const panel = activityPanel(
            container,
            "Chi-square expected count laboratory",
            "Change the observed counts in a two-by-two table and examine the expected counts under independence."
        );

        let a = 40;
        let b = 20;
        let c = 20;
        let d = 40;

        const table = element("div", undefined, {
            overflowX: "auto"
        });

        panel.append(table);

        const output = resultBox(panel);

        function update() {

            const r1 = a + b;
            const r2 = c + d;

            const c1 = a + c;
            const c2 = b + d;

            const n = r1 + r2;

            const observed = [a, b, c, d];

            const expected = [
                r1 * c1 / n,
                r1 * c2 / n,
                r2 * c1 / n,
                r2 * c2 / n
            ];

            const statistic = observed.reduce(
                (sum, value, i) =>
                    sum + (value - expected[i]) ** 2 / expected[i],
                0
            );

            const pValue =
                Math.max(
                    0,
                    Math.min(
                        1,
                        2 * (1 - normalCDF(Math.sqrt(statistic)))
                    )
                );

            table.replaceChildren();

            const grid = element("table", undefined, {
                borderCollapse: "collapse",
                width: "100%",
                fontSize: "13px"
            });

            const rows = [

                ["", "Success", "Failure", "Total"],

                [
                    "Group A",
                    `${a} (E = ${fmt(expected[0], 2)})`,
                    `${b} (E = ${fmt(expected[1], 2)})`,
                    r1
                ],

                [
                    "Group B",
                    `${c} (E = ${fmt(expected[2], 2)})`,
                    `${d} (E = ${fmt(expected[3], 2)})`,
                    r2
                ],

                ["Total", c1, c2, n]
            ];

            rows.forEach((row, i) => {

                const tr = element("tr");

                row.forEach(value => {

                    tr.append(
                        element(
                            i === 0 ? "th" : "td",
                            String(value),
                            {
                                padding: "10px",
                                border: `1px solid ${palette.border}`,
                                textAlign: "center"
                            }
                        )
                    );
                });

                grid.append(tr);
            });

            table.append(grid);

            output.textContent = [

                "Expected count = Row total × Column total / Grand total",

                "",

                `First expected count = ${r1} × ${c1} / ${n}`,

                `= ${fmt(expected[0], 3)}`,

                "",

                ...observed.map(
                    (value, i) =>
                        `Cell ${i + 1} contribution = ${fmt((value - expected[i]) ** 2 / expected[i])}`
                ),

                "",

                `Chi-square statistic = ${fmt(statistic)}`,

                "Degrees of freedom = (2 − 1)(2 − 1) = 1",

                `Approximate upper-tail p-value = ${pValue < 0.000001 ? "< 0.000001" : fmt(pValue, 6)}`,

                "",

                expected.some(value => value < 5)
                    ? "Caution: at least one expected count is below five. The ordinary chi-square approximation may be inappropriate."
                    : pValue <= 0.05
                        ? "At α = 0.05, there is evidence of an association between group and outcome."
                        : "At α = 0.05, there is insufficient evidence of an association between group and outcome."

            ].join("\n");
        }

        slider(panel, "Group A successes", 1, 60, a, 1, value => {
            a = value;
            update();
        });

        slider(panel, "Group A failures", 1, 60, b, 1, value => {
            b = value;
            update();
        });

        slider(panel, "Group B successes", 1, 60, c, 1, value => {
            c = value;
            update();
        });

        slider(panel, "Group B failures", 1, 60, d, 1, value => {
            d = value;
            update();
        });

        update();
    },

    questions: [

        numeric(
            "In a contingency table, a row total is 60, a column total is 45, and the grand total is 150. Calculate the expected cell count under independence.",
            18,
            "Expected count = 60 × 45 / 150 = 18."
        ),

        numeric(
            "Calculate the degrees of freedom for a chi-square independence test with four rows and three columns.",
            6,
            "df = (4 − 1)(3 − 1) = 3 × 2 = 6."
        ),

        mc(
            "A one-way ANOVA comparing four population means produces p = 0.003. What conclusion is justified at α = 0.05?",
            [
                "Every population mean differs from every other mean.",
                "The largest sample mean must be significantly different from all other means.",
                "There is evidence that not all population means are equal.",
                "The population variances must differ."
            ],
            2,
            "ANOVA rejection supports at least one difference among the population means. Specific differences require suitable follow-up comparisons."
        )
    ],

    cheatSheet: sheet(

        "Omnibus tests provide evidence against broad null hypotheses without automatically identifying every specific difference.",

        [
            "Chi-square goodness-of-fit: observed versus hypothesized distribution.",
            "Chi-square independence: categorical association.",
            "Chi-square tests use upper-tail probabilities.",
            "ANOVA tests equality of population means.",
            "Large F values indicate greater between-group variability relative to within-group variability.",
            "Follow-up comparisons may require multiplicity adjustments."
        ],

        [
            formula(
                "Goodness-of-fit expected count",
                "Eᵢ = npᵢ",
                "Use when null category probabilities are specified.",
                [
                    ["n", "Total sample size"],
                    ["pᵢ", "Null probability of category i"],
                    ["Eᵢ", "Expected category count"]
                ],
                "n = 103 and pᵢ = 0.30.",
                [
                    "Eᵢ = 103(0.30).",
                    "Eᵢ = 30.9."
                ],
                "The expected count is 30.9 and should not be prematurely rounded."
            ),

            formula(
                "Independence expected count",
                "E = Row total × Column total / Grand total",
                "Use for a contingency table under the independence null.",
                [
                    ["Row total", "Total observations in the relevant row"],
                    ["Column total", "Total observations in the relevant column"],
                    ["Grand total", "Total observations in the table"]
                ],
                "Row total = 60, column total = 45, grand total = 150.",
                [
                    "E = 60 × 45 / 150.",
                    "E = 18."
                ],
                "Under independence, the expected count for this cell is 18."
            ),

            formula(
                "Chi-square statistic",
                "χ² = Σ[(Oᵢ − Eᵢ)²/Eᵢ]",
                "Use for the conventional Pearson chi-square procedures.",
                [
                    ["Oᵢ", "Observed count"],
                    ["Eᵢ", "Expected count under H₀"],
                    ["Σ", "Sum over all relevant categories or cells"]
                ],
                "One cell has O = 30 and E = 25.",
                [
                    "Contribution = (30 − 25)²/25.",
                    "Contribution = 25/25 = 1."
                ],
                "This cell contributes one unit to the total chi-square statistic."
            ),

            formula(
                "ANOVA F statistic",
                "F = MSbetween/MSwithin",
                "Use in classical one-way ANOVA.",
                [
                    ["MSbetween", "Between-group mean square"],
                    ["MSwithin", "Within-group mean square"]
                ],
                "MSbetween = 120 and MSwithin = 30.",
                [
                    "F = 120/30.",
                    "F = 4."
                ],
                "Between-group mean square is four times the within-group mean square."
            ),

            formula(
                "Bonferroni significance threshold",
                "αadjusted = αfamily/m",
                "Use for a Bonferroni adjustment across m planned tests.",
                [
                    ["αfamily", "Desired familywise significance level"],
                    ["m", "Number of comparisons"]
                ],
                "αfamily = 0.05 and m = 5.",
                [
                    "αadjusted = 0.05/5.",
                    "αadjusted = 0.01."
                ],
                "Each comparison uses a significance threshold of 0.01 under this adjustment."
            )
        ],

        "A significant ANOVA indicates that at least one population mean differs, not that all pairwise differences are significant.",

        "Do not draw specific directional conclusions solely from an omnibus p-value."
    )
};


/* ==================================================
   LESSON 13.9
   CONNECTING LINEAR AND LOGISTIC REGRESSION
================================================== */

const lesson09 = {

    id: "u13-regression-comparison",

    number: "13.9",

    title: "Connecting Linear and Logistic Regression",

    icon: "trend",

    theme: "purple",

    explanation: `
The final exam requires connecting several statistical modeling concepts.

LINEAR REGRESSION

Models the conditional mean of a numerical response.

A fitted numerical coefficient represents an additive change in the predicted mean response per predictor unit, holding other predictors constant when appropriate.

Under the classical normal model, the conditional distribution of the response has a shifting mean and constant variance.

A confidence interval estimates the conditional mean.

A prediction interval predicts an individual new response.

LOGISTIC REGRESSION

Models binary-event log-odds as a linear function of included predictor terms.

A fitted numerical coefficient represents an additive change in log-odds per predictor unit.

Exponentiating the appropriate coefficient gives a multiplicative odds effect.

The sigmoid converts log-odds to probability.

CATEGORICAL PREDICTORS

Both models can include indicator variables and reference groups.

A categorical coefficient must be interpreted relative to the correct reference category.

INTERACTIONS

In linear regression, an interaction can change conditional mean-response slopes or group differences.

In logistic regression, an interaction changes conditional log-odds slopes or log-odds differences.

The logistic interaction operates on the log-odds scale, not directly on the probability scale.

COEFFICIENT INFERENCE

Both models can evaluate evidence against zero population coefficients.

Ordinary linear regression commonly uses t statistics for individual coefficients.

Large-sample logistic Wald inference commonly uses Z statistics.

FINAL EXAM FOCUS:

Identify the model's response scale before interpreting any coefficient, prediction or interaction.
`,

    formula: "Linear: ŷ = b₀ + b₁x; Logistic: p̂ = 1/[1 + e^(−η)]",

    example: `
Consider a numerical performance model:

ŷ = 40 + 3x + 8D + 1.5xD.

For the new program, D = 1:

ŷ = 48 + 4.5x.

Each additional training hour is associated with a 4.5-point increase in fitted mean performance for the new program.

Now consider a binary success model:

η = −2 + 0.3x + 0.8D + 0.2xD.

For the new program:

η = −1.2 + 0.5x.

Each additional training hour is associated with an increase of 0.5 in predicted log-odds of success.

The corresponding odds multiplier is:

e^0.5 ≈ 1.649.

The estimated odds increase by approximately 64.9% per additional hour.

This is not a 64.9% increase in probability.
`,

    remember: `
Linear coefficients operate on the response scale.

Logistic coefficients operate on the log-odds scale.

Exponentiated logistic coefficients operate on the odds scale.

Interactions modify conditional effects.

Always identify the reference group.
`,

    activity(container) {

        const panel = activityPanel(
            container,
            "Compare linear and logistic predictions",
            "Use the same training scenario to compare the two model types."
        );

        let x = 5;
        let d = 0;

        const output = resultBox(panel);

        function update() {

            const linear =
                40 + 3 * x + 8 * d + 1.5 * x * d;

            const eta =
                -2 + 0.3 * x + 0.8 * d + 0.2 * x * d;

            const p = sigmoid(eta);

            const linearSlope = 3 + 1.5 * d;

            const logisticSlope = 0.3 + 0.2 * d;

            output.textContent = [

                `Training hours: ${x}`,

                `Program indicator: D = ${d}`,

                "",

                "LINEAR REGRESSION",

                `ŷ = 40 + 3(${x}) + 8(${d}) + 1.5(${x})(${d})`,

                `Predicted mean score = ${fmt(linear, 2)}`,

                `Conditional slope = ${fmt(linearSlope, 2)} score points per hour`,

                "",

                "LOGISTIC REGRESSION",

                `η = −2 + 0.3(${x}) + 0.8(${d}) + 0.2(${x})(${d})`,

                `Predicted log-odds = ${fmt(eta)}`,

                `Predicted odds = ${fmt(Math.exp(eta))}`,

                `Predicted probability = ${percent(p)}`,

                `Conditional log-odds slope = ${fmt(logisticSlope, 2)}`,

                `Per-hour odds multiplier = ${fmt(Math.exp(logisticSlope))}`,

                "",

                "The linear coefficient describes a response-scale change. The logistic coefficient describes a log-odds change."

            ].join("\n");
        }

        choices(
            panel,
            [
                "Reference program (D = 0)",
                "New program (D = 1)"
            ],
            index => {
                d = index;
                update();
            }
        );

        slider(panel, "Training hours", 0, 15, x, 1, value => {
            x = value;
            update();
        });

        update();
    },

    questions: [

        mc(
            "A logistic regression coefficient equals 0.4. Which quantity is directly changed by 0.4 for a one-unit increase in the predictor, assuming no interaction involving it?",
            [
                "Predicted probability",
                "Predicted log-odds",
                "Predicted odds",
                "The significance level"
            ],
            1,
            "The logistic coefficient directly represents an additive log-odds change."
        ),

        numeric(
            "For η = −2 + 0.3x + 0.8D + 0.2xD, calculate the per-unit odds multiplier of x when D = 1.",
            Math.exp(0.5),
            "The conditional slope is 0.3 + 0.2 = 0.5. The odds multiplier is e^0.5 ≈ 1.649.",
            0.01
        ),

        mc(
            "In ordinary simple linear regression, why is a prediction interval wider than a confidence interval for the mean response at the same predictor value?",
            [
                "Prediction intervals use a different fitted line.",
                "Confidence intervals contain every observation.",
                "Prediction intervals include individual residual variability in addition to mean-estimation uncertainty.",
                "Prediction intervals assume every observation is independent of X."
            ],
            2,
            "A new individual response has variability around the conditional mean in addition to uncertainty about the estimated mean."
        )
    ],

    cheatSheet: sheet(

        "Always identify whether a model describes numerical responses, log-odds, odds or probability.",

        [
            "Linear numerical slope: additive mean-response change.",
            "Logistic numerical slope: additive log-odds change.",
            "Exponentiated logistic slope: multiplicative odds change.",
            "Main effects in interaction models are conditional.",
            "Confidence intervals estimate the mean response.",
            "Prediction intervals account for individual variability."
        ],

        [
            formula(
                "Linear interaction slope",
                "Slope of X = b₁ + b₃D",
                "Use for a linear regression model with numerical-by-binary interaction.",
                [
                    ["b₁", "Reference-group slope"],
                    ["b₃", "Difference between group slopes"],
                    ["D", "Binary group indicator"]
                ],
                "b₁ = 3, b₃ = 1.5 and D = 1.",
                [
                    "Slope = 3 + 1.5(1).",
                    "Slope = 4.5."
                ],
                "The comparison-group fitted mean changes by 4.5 response units per predictor unit."
            ),

            formula(
                "Logistic interaction odds multiplier",
                "OR = e^(b₁ + b₃D)",
                "Use to interpret a one-unit numerical predictor increase at a specified binary indicator value.",
                [
                    ["b₁", "Reference-group log-odds slope"],
                    ["b₃", "Interaction coefficient"],
                    ["D", "Binary indicator"]
                ],
                "b₁ = 0.3, b₃ = 0.2 and D = 1.",
                [
                    "Conditional slope = 0.3 + 0.2 = 0.5.",
                    "OR = e^0.5 ≈ 1.649."
                ],
                "The comparison-group estimated odds increase by approximately 64.9% per predictor unit."
            ),

            formula(
                "Logistic probability",
                "p̂ = 1/(1 + e^(−η))",
                "Use after constructing the complete logistic linear predictor.",
                [
                    ["η", "Predicted log-odds"],
                    ["p̂", "Predicted event probability"]
                ],
                "The fitted linear predictor is 1.3.",
                [
                    "p̂ = 1/(1 + e^(−1.3)).",
                    "p̂ ≈ 0.7858."
                ],
                "The predicted event probability is approximately 78.58%."
            )
        ],

        "A linear coefficient of 0.5 describes a mean-response change, whereas a logistic coefficient of 0.5 describes a log-odds change.",

        "Do not interpret logistic regression coefficients as direct percentage-point changes in probability."
    )
};


/* ==================================================
   LESSON 13.10
   WRITING FULL-CREDIT STATISTICAL ANSWERS
================================================== */

const lesson10 = {

    id: "u13-exam-communication",

    number: "13.10",

    title: "Writing Full-Credit Statistical Answers",

    icon: "clipboard",

    theme: "green",

    explanation: `
Knowing the correct statistical procedure is not enough if the resulting answer is incomplete or imprecise.

A strong written statistical answer communicates the relevant quantity, calculation, reasoning and conclusion.

CONFIDENCE INTERVAL TEMPLATE

"We are [confidence level]% confident that the population [parameter in context] lies between [lower endpoint] and [upper endpoint], under the relevant assumptions."

HYPOTHESIS TEST TEMPLATE

"Because the p-value of [value] is [below/above] α = [value], we [reject/fail to reject] the null hypothesis. There is [statistically significant/insufficient] evidence that [contextual alternative hypothesis]."

LINEAR COEFFICIENT TEMPLATE

"For each additional [predictor unit], the predicted mean [response] increases/decreases by [coefficient and response units], holding other predictors constant."

LOGISTIC COEFFICIENT TEMPLATE

"For each additional [predictor unit], the predicted log-odds of [event] increase/decrease by [coefficient magnitude], holding other predictors constant."

ODDS RATIO TEMPLATE

"For each additional [predictor unit], the estimated odds of [event] are multiplied by [odds ratio], holding other predictors constant."

INTERACTION TEMPLATE

"The estimated effect of [predictor] differs according to [interacting variable]. At [specified value], the conditional slope is [main coefficient plus relevant interaction contribution]."

PROCEDURAL CORRECTION TEMPLATE

"The step is incorrect because [specific statistical reason]. Instead, use [specific corrected formula, hypothesis, procedure or conclusion]."

GRAPH INTERPRETATION TEMPLATE

"Describe the overall pattern, compare the groups, identify within-group trends, and acknowledge what the graph cannot establish."

FINAL EXAM STRATEGY

Read the requested action carefully.

Identify the relevant parameter or model scale.

Write the appropriate equation.

Substitute values explicitly.

Preserve units.

Interpret the result in context.

Avoid unsupported causal or directional claims.

Check whether the question requests evaluation or only equation construction.

The goal is to communicate reasoning that another person can follow and verify.
`,

    formula: "Context + Correct quantity + Reasoning + Interpretation + Limitations",

    example: `
Question:

A fitted logistic regression model has coefficient −0.2 for basketball shot distance in feet.

Interpret this coefficient in terms of odds.

Incomplete answer:

"The chance decreases by 20%."

Problems:

The answer confuses odds with probability.

It omits the exponential transformation.

It omits the predictor unit.

It does not identify the event.

Full-credit model answer:

For each additional foot of shot distance, the estimated odds of making the basketball shot are multiplied by e^(−0.2), approximately 0.819.

Equivalently, the estimated odds decrease by approximately 18.1% per additional foot, holding other included predictors constant.

This is a change in odds, not a direct change in probability.
`,

    remember: `
Identify the statistical quantity.

Include units and reference conditions.

Explain the calculation.

State conclusions in context.

Never claim more than the statistical evidence supports.
`,

    activity(container) {

        const panel = activityPanel(
            container,
            "Written answer workshop",
            "Write your own answer before revealing the model response and self-assessment criteria."
        );

        const tasks = [

            {

                prompt:
                    "A 95% confidence interval for the population mean exam score is (72, 78). Interpret the interval.",

                answer:
                    "We are 95% confident that the population mean exam score lies between 72 and 78 points, under the relevant assumptions.",

                criteria: [
                    "States the confidence level.",
                    "Identifies the population mean.",
                    "Includes both endpoints and the response units.",
                    "Does not claim that 95% of individual scores lie inside the interval."
                ]
            },

            {

                prompt:
                    "A researcher tests H₀: μ₁ = μ₂ against Hₐ: μ₁ ≠ μ₂. The p-value is 0.08 and α = 0.05. Write the conclusion.",

                answer:
                    "Because 0.08 exceeds 0.05, we fail to reject H₀. There is insufficient statistical evidence that the two population means differ.",

                criteria: [
                    "Correctly compares the p-value with α.",
                    "Uses fail to reject rather than accept.",
                    "States the conclusion using population means.",
                    "Does not claim that the population means are proven equal."
                ]
            },

            {

                prompt:
                    "In a linear model predicting performance from training hours and sleep, the training coefficient is 2.5. Interpret it.",

                answer:
                    "Each additional hour of training is associated with a 2.5-unit increase in predicted mean performance, holding sleep constant.",

                criteria: [
                    "Identifies a one-unit predictor increase.",
                    "Identifies the predicted mean response.",
                    "Includes the coefficient magnitude and direction.",
                    "States that sleep is held constant."
                ]
            },

            {

                prompt:
                    "A logistic regression coefficient for shot distance is −0.2 per foot. Interpret the coefficient using odds.",

                answer:
                    "Each additional foot of shot distance multiplies the estimated odds of making the shot by e^(−0.2), approximately 0.819. The estimated odds decrease by approximately 18.1%, holding other included predictors constant.",

                criteria: [
                    "Identifies the event being modeled.",
                    "Uses the exponential transformation.",
                    "Correctly states the direction and size of the odds effect.",
                    "Includes the predictor unit.",
                    "Does not confuse odds with probability."
                ]
            },

            {

                prompt:
                    "For η = −2 + 0.3x + 0.8D + 0.2xD, interpret the interaction coefficient.",

                answer:
                    "The log-odds slope associated with training hours is 0.2 greater in the indicated program than in the reference program. The reference slope is 0.3 and the indicated-program slope is 0.5.",

                criteria: [
                    "Identifies the log-odds scale.",
                    "Compares the two program-specific effects.",
                    "Explains the difference of 0.2.",
                    "Does not interpret 0.2 as the complete indicated-group slope."
                ]
            }
        ];

        let index = 0;

        const content = element("div", undefined, {
            display: "flex",
            flexDirection: "column",
            gap: "12px"
        });

        panel.append(content);

        function render() {

            content.replaceChildren();

            const task = tasks[index];

            content.append(
                element(
                    "small",
                    `Written response ${index + 1}/${tasks.length}`,
                    { color: palette.muted }
                ),

                element("p", task.prompt, {
                    lineHeight: "1.7"
                })
            );

            const response = element("textarea", undefined, {
                minHeight: "140px",
                background: palette.panel,
                color: palette.text,
                border: `1px solid ${palette.border}`,
                borderRadius: "6px",
                padding: "12px",
                resize: "vertical",
                font: "inherit",
                lineHeight: "1.7"
            });

            response.placeholder =
                "Write a complete exam-quality statistical answer.";

            content.append(response);

            const reveal = button("Reveal model answer", () => {

                if (!response.value.trim()) return;

                reveal.disabled = true;

                const model = resultBox(content);

                model.style.borderLeftColor = palette.green;

                model.textContent = `MODEL ANSWER\n\n${task.answer}`;

                content.append(
                    element("strong", "Self-assessment rubric")
                );

                let earned = 0;

                const score = element(
                    "p",
                    `0/${task.criteria.length} criteria met`,
                    { color: palette.purple }
                );

                task.criteria.forEach(criterion => {

                    const label = element("label", undefined, {
                        display: "flex",
                        gap: "8px",
                        alignItems: "flex-start"
                    });

                    const check = element("input");

                    check.type = "checkbox";
                    check.style.accentColor = palette.green;

                    check.addEventListener("change", () => {

                        earned += check.checked ? 1 : -1;

                        score.textContent =
                            `${earned}/${task.criteria.length} criteria met`;
                    });

                    label.append(
                        check,
                        element("span", criterion)
                    );

                    content.append(label);
                });

                content.append(score);

                content.append(
                    element(
                        "small",
                        "This rubric is self-assessed. Written responses are not automatically scored.",
                        { color: palette.muted }
                    )
                );

                content.append(
                    button("Next written response", () => {

                        index = (index + 1) % tasks.length;

                        render();
                    })
                );
            });

            reveal.disabled = true;

            response.addEventListener("input", () => {

                reveal.disabled =
                    !response.value.trim();
            });

            content.append(reveal);
        }

        render();
    },

    questions: [

        mc(
            "Which is the strongest conclusion when a hypothesis test produces p = 0.12 at α = 0.05?",
            [
                "The null hypothesis is true.",
                "There is a 12% probability that the null is true.",
                "There is insufficient evidence to reject the null hypothesis at the specified significance level.",
                "The alternative hypothesis is impossible."
            ],
            2,
            "A nonsignificant result indicates insufficient evidence against the null, not proof of the null."
        ),

        mc(
            "Which interpretation correctly describes a logistic odds ratio of 1.5?",
            [
                "Probability increases by 50 percentage points.",
                "The event probability is 1.5.",
                "The event becomes exactly 50% more likely on the probability scale.",
                "The estimated odds are multiplied by 1.5, representing a 50% increase in odds."
            ],
            3,
            "An odds ratio describes multiplicative change in odds, not a direct probability change."
        ),

        mc(
            "The question requests construction of a logistic probability prediction without evaluation. What should your answer contain?",
            [
                "Only the linear predictor.",
                "The complete sigmoid expression with all predictor and interaction values substituted.",
                "Only the coefficient with the smallest p-value.",
                "A verbal description without an equation."
            ],
            1,
            "The complete prediction requires the appropriate transformation and substitution of all relevant predictor terms."
        )
    ],

    cheatSheet: sheet(

        "Full-credit statistical answers identify the correct quantity, explain the reasoning and interpret results in context.",

        [
            "Name the population parameter.",
            "Include relevant units.",
            "State the reference group.",
            "Identify the model's response scale.",
            "Explain the calculation or decision.",
            "Avoid claims of proof or unsupported causation.",
            "Follow instructions about whether numerical evaluation is required."
        ],

        [
            formula(
                "Percentage change in odds",
                "Percentage change = (e^b − 1) × 100%",
                "Use to communicate a logistic coefficient as a percentage change in odds.",
                [
                    ["b", "Relevant conditional log-odds coefficient"],
                    ["e^b", "Odds ratio"]
                ],
                "b = −0.2.",
                [
                    "OR = e^(−0.2) ≈ 0.8187.",
                    "Percentage change = (0.8187 − 1) × 100%.",
                    "Percentage change ≈ −18.13%."
                ],
                "The estimated odds decrease by approximately 18.13% per predictor unit."
            )
        ],

        "A precise statistical interpretation names the quantity, its magnitude, its direction, its units and the relevant context.",

        "Do not replace an explanation with a numerical result when the question asks for interpretation."
    )
};


/* ==================================================
   UNIT EXPORT
================================================== */

const unit13 = {

    id: "unit-13",

    number: "13",

    title: "Comprehensive Statistical Reasoning — Final Exam Mastery",

    description:
        "Cumulative final exam preparation covering statistical terminology, graphical reasoning, sampling distributions, inference, null and true test-statistic distributions, statistical procedure selection, procedural corrections, omnibus tests, regression interpretation, and exam-quality written responses.",

    video: {
        title: "Statistical Reasoning: The Complete Final Exam Review",

        duration: "",

        platform: "NotebookLM",

        url: "https://notebook.google.com/notebook/b938f82f-7c47-4e5f-9a30-5cddfa851461/artifact/6803aa5e-1fad-4863-b8dd-0fc582b6dbf1"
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

export default unit13;
