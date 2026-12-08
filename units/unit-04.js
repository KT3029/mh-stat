
/* ==================================================
   M.H. STAT
   UNIT 04 — RANDOM VARIABLES & DISTRIBUTIONS

   11 lessons
   33 mastery questions
   11 interactive activities
   Progressive cheat sheet

   All example datasets are hypothetical.
================================================== */


/* ==================================================
   1. SHARED HELPERS
================================================== */

function el(tag, text, className) {
    const node = document.createElement(tag);

    if (text !== undefined) {
        node.textContent = text;
    }

    if (className) {
        node.className = className;
    }

    return node;
}

function format(value, digits = 4) {
    return Number(value.toFixed(digits));
}

function percent(value) {
    return `${format(value * 100, 3)}%`;
}

function mc(question, options, answer, explanation) {
    return {
        question,
        options,
        answer,
        explanation
    };
}

function tf(question, answer, explanation) {
    return mc(
        question,
        ["True", "False"],
        answer ? 0 : 1,
        explanation
    );
}

function numeric(
    question,
    answer,
    explanation,
    tolerance = 0.01
) {
    return {
        question,
        type: "number",
        answer,
        tolerance,
        explanation
    };
}

function formula(
    name,
    equation,
    when,
    variables,
    scenario,
    steps,
    interpretation
) {
    return {
        name,
        equation,
        when,

        variables: variables.map(
            ([symbol, meaning]) => ({
                symbol,
                meaning
            })
        ),

        example: {
            scenario,
            steps,
            interpretation
        }
    };
}


/* ==================================================
   2. STATISTICAL CALCULATIONS
================================================== */

function expectedValue(values, probabilities) {
    return values.reduce(
        (sum, value, i) =>
            sum + value * probabilities[i],
        0
    );
}

function distributionVariance(values, probabilities) {
    const mu = expectedValue(values, probabilities);

    return values.reduce(
        (sum, value, i) =>
            sum + (value - mu) ** 2 * probabilities[i],
        0
    );
}

function combination(n, k) {

    if (k < 0 || k > n) {
        return 0;
    }

    k = Math.min(k, n - k);

    let result = 1;

    for (let i = 1; i <= k; i++) {
        result *= (n - i + 1) / i;
    }

    return result;
}

function binomialPMF(n, p, k) {

    if (k < 0 || k > n || !Number.isInteger(k)) {
        return 0;
    }

    return combination(n, k)
        * p ** k
        * (1 - p) ** (n - k);
}

function binomialCDF(n, p, k) {

    let total = 0;

    for (let i = 0; i <= Math.min(n, k); i++) {
        total += binomialPMF(n, p, i);
    }

    return Math.min(1, total);
}

function normalPDF(x, mu = 0, sigma = 1) {

    const z = (x - mu) / sigma;

    return Math.exp(-0.5 * z ** 2)
        / (sigma * Math.sqrt(2 * Math.PI));
}

/*
    Standard normal CDF approximation.
    Accurate enough for introductory
    statistics demonstrations.
*/

function normalCDF(z) {

    if (z === 0) return 0.5;

    const x = Math.abs(z);

    const t = 1 / (1 + 0.2316419 * x);

    const polynomial =
        0.319381530 * t
        - 0.356563782 * t ** 2
        + 1.781477937 * t ** 3
        - 1.821255978 * t ** 4
        + 1.330274429 * t ** 5;

    const tail =
        normalPDF(x) * polynomial;

    const result = z >= 0
        ? 1 - tail
        : tail;

    return Math.max(0, Math.min(1, result));
}

/*
    Inverse normal CDF using binary search.
*/

function inverseNormal(p) {

    if (p <= 0) return -Infinity;
    if (p >= 1) return Infinity;

    let low = -10;
    let high = 10;

    for (let i = 0; i < 100; i++) {

        const middle = (low + high) / 2;

        if (normalCDF(middle) < p) {
            low = middle;
        } else {
            high = middle;
        }
    }

    return (low + high) / 2;
}


/* ==================================================
   3. VISUALIZATION HELPERS
================================================== */

const SVG_NS = "http://www.w3.org/2000/svg";

const colors = {
    purple: "#a18bd1",
    green: "#68a987",
    amber: "#d4ad68",
    blue: "#829fc9",
    red: "#cf7272",
    muted: "#91919f",
    grid: "#383840",
    surface: "#25252d",
    background: "#17171b",
    text: "#e5e5e9"
};

function svgEl(tag, attributes = {}, text = "") {

    const node = document.createElementNS(
        SVG_NS,
        tag
    );

    Object.entries(attributes).forEach(
        ([key, value]) => {
            node.setAttribute(key, value);
        }
    );

    if (text !== "") {
        node.textContent = text;
    }

    return node;
}

function chart(height = 260, label = "Probability graph") {

    const svg = svgEl("svg", {
        viewBox: `0 0 520 ${height}`,
        role: "img",
        "aria-label": label
    });

    svg.style.width = "100%";
    svg.style.display = "block";
    svg.style.margin = "16px auto";

    return svg;
}

function text(
    svg,
    x,
    y,
    value,
    color = colors.text,
    size = 12,
    anchor = "middle"
) {
    svg.append(
        svgEl("text", {
            x,
            y,
            fill: color,
            "font-size": size,
            "text-anchor": anchor
        }, String(value))
    );
}

function line(
    svg,
    x1,
    y1,
    x2,
    y2,
    color = colors.grid,
    width = 1,
    dashed = false
) {

    const attrs = {
        x1,
        y1,
        x2,
        y2,
        stroke: color,
        "stroke-width": width
    };

    if (dashed) {
        attrs["stroke-dasharray"] = "5 4";
    }

    svg.append(svgEl("line", attrs));
}


/* --------------------------------------------------
   Discrete probability distribution chart
-------------------------------------------------- */

function distributionChart(
    values,
    probabilities,
    options = {}
) {

    const svg = chart(
        280,
        options.title || "Discrete probability distribution"
    );

    const left = 55;
    const right = 500;
    const top = 35;
    const bottom = 220;

    const width = right - left;

    const maximum = options.maximum ||
        Math.max(...probabilities, 0.25);

    const slot = width / values.length;

    const scaleY = p =>
        bottom - p / maximum * (bottom - top);

    text(
        svg,
        260,
        18,
        options.title || "Probability distribution"
    );

    for (let i = 0; i <= 4; i++) {

        const p = maximum * i / 4;
        const y = scaleY(p);

        line(svg, left, y, right, y);

        text(
            svg,
            45,
            y + 4,
            format(p, 2),
            colors.muted,
            11,
            "end"
        );
    }

    values.forEach((value, i) => {

        const barWidth = Math.min(65, slot * 0.72);

        const center =
            left + slot * (i + 0.5);

        const height =
            bottom - scaleY(probabilities[i]);

        const highlighted = options.highlight
            ? options.highlight(value)
            : false;

        svg.append(
            svgEl("rect", {
                x: center - barWidth / 2,
                y: bottom - height,
                width: barWidth,
                height,
                rx: 3,
                fill: highlighted
                    ? colors.green
                    : colors.purple,
                "fill-opacity": highlighted
                    ? 1
                    : 0.75
            })
        );

        text(
            svg,
            center,
            bottom + 19,
            value
        );

        if (values.length <= 10) {

            text(
                svg,
                center,
                bottom - height - 7,
                format(probabilities[i], 3),
                colors.text,
                11
            );
        }
    });

    line(svg, left, top, left, bottom, colors.muted);
    line(svg, left, bottom, right, bottom, colors.muted);

    if (
        options.mean !== undefined &&
        values.length > 1 &&
        values[values.length - 1] !== values[0]
    ) {

        const minimum = values[0];
        const maximumValue = values[values.length - 1];

        const meanX = left + slot / 2
            + (options.mean - minimum)
            / (maximumValue - minimum)
            * (width - slot);

        line(
            svg,
            meanX,
            top,
            meanX,
            bottom,
            colors.amber,
            2,
            true
        );

        text(
            svg,
            meanX,
            top - 8,
            `μ = ${format(options.mean, 2)}`,
            colors.amber
        );
    }

    text(
        svg,
        280,
        266,
        options.axis || "Possible values of X",
        colors.muted
    );

    return svg;
}


/* --------------------------------------------------
   Normal distribution chart

   Uses a fixed x-axis when comparing changes in
   mean and standard deviation.
-------------------------------------------------- */

function normalChart({
    mu = 90,
    sigma = 3,
    lower = -Infinity,
    upper = Infinity,
    xmin = mu - 4 * sigma,
    xmax = mu + 4 * sigma,
    marker = null,
    title = "Normal distribution",
    axis = "Observed value",
    peak = null
} = {}) {

    const svg = chart(300, title);

    const left = 50;
    const right = 500;
    const top = 35;
    const bottom = 225;

    const maxDensity = peak ||
        normalPDF(mu, mu, sigma) * 1.12;

    const xScale = x =>
        left + (x - xmin) / (xmax - xmin)
        * (right - left);

    const yScale = y =>
        bottom - y / maxDensity
        * (bottom - top);

    text(svg, 260, 18, title);

    const points = [];

    for (let i = 0; i <= 240; i++) {

        const x =
            xmin + (xmax - xmin) * i / 240;

        points.push([
            xScale(x),
            yScale(normalPDF(x, mu, sigma))
        ]);
    }

    const curve = points.map(
        ([x, y], i) =>
            `${i === 0 ? "M" : "L"} ${x} ${y}`
    ).join(" ");

    const shadeStart = Math.max(xmin, lower);
    const shadeEnd = Math.min(xmax, upper);

    if (shadeStart < shadeEnd) {

        let shaded =
            `M ${xScale(shadeStart)} ${bottom} `;

        for (let i = 0; i <= 180; i++) {

            const x = shadeStart +
                (shadeEnd - shadeStart) * i / 180;

            shaded +=
                `L ${xScale(x)} ` +
                `${yScale(normalPDF(x, mu, sigma))} `;
        }

        shaded +=
            `L ${xScale(shadeEnd)} ${bottom} Z`;

        svg.append(
            svgEl("path", {
                d: shaded,
                fill: colors.green,
                "fill-opacity": 0.35
            })
        );
    }

    svg.append(
        svgEl("path", {
            d: curve,
            fill: "none",
            stroke: colors.purple,
            "stroke-width": 2.5
        })
    );

    line(
        svg,
        left,
        bottom,
        right,
        bottom,
        colors.muted
    );

    for (let i = 0; i <= 8; i++) {

        const x =
            xmin + (xmax - xmin) * i / 8;

        line(
            svg,
            xScale(x),
            bottom,
            xScale(x),
            bottom + 6,
            colors.muted
        );

        text(
            svg,
            xScale(x),
            bottom + 21,
            format(x, 1),
            colors.text,
            11
        );
    }

    if (mu >= xmin && mu <= xmax) {

        line(
            svg,
            xScale(mu),
            top,
            xScale(mu),
            bottom,
            colors.purple,
            1.5,
            true
        );

        text(
            svg,
            xScale(mu),
            bottom + 40,
            `μ = ${format(mu, 2)}`,
            colors.purple
        );
    }

    if (
        marker !== null &&
        marker >= xmin &&
        marker <= xmax
    ) {

        line(
            svg,
            xScale(marker),
            top,
            xScale(marker),
            bottom,
            colors.amber,
            2,
            true
        );

        text(
            svg,
            xScale(marker),
            top - 8,
            `x = ${format(marker, 2)}`,
            colors.amber
        );
    }

    text(
        svg,
        270,
        289,
        axis,
        colors.muted
    );

    return svg;
}


/* ==================================================
   4. INTERACTIVE ACTIVITY BUILDERS
================================================== */

function choiceActivity(title, description, choices) {

    return function(container) {

        container.append(
            el("h3", title),
            el("p", description)
        );

        const controls = el(
            "div",
            undefined,
            "activity-controls"
        );

        const visual = el("div");

        const output = el(
            "div",
            undefined,
            "activity-output"
        );

        output.setAttribute("aria-live", "polite");

        const buttons = [];

        function select(index) {

            buttons.forEach((button, i) => {

                button.classList.toggle(
                    "selected",
                    i === index
                );

                button.setAttribute(
                    "aria-pressed",
                    String(i === index)
                );
            });

            visual.replaceChildren();

            if (choices[index].chart) {
                visual.append(
                    choices[index].chart()
                );
            }

            output.textContent =
                choices[index].explanation;
        }

        choices.forEach((choice, i) => {

            const button = el(
                "button",
                choice.label,
                "activity-button"
            );

            button.type = "button";

            button.addEventListener(
                "click",
                () => select(i)
            );

            buttons.push(button);
            controls.append(button);
        });

        container.append(
            controls,
            visual,
            output
        );

        select(0);
    };
}


/*
    Supports several sliders in one activity.

    The render function receives an object
    containing the current slider values.
*/

function slidersActivity(
    title,
    instructions,
    configurations,
    render
) {

    return function(container) {

        container.append(
            el("h3", title),
            el("p", instructions)
        );

        const controls = el("div");
        const visual = el("div");

        const output = el(
            "div",
            undefined,
            "activity-output"
        );

        const sliders = {};

        function redraw() {

            const values = {};

            configurations.forEach(config => {

                const entry = sliders[config.key];

                values[config.key] =
                    Number(entry.input.value);

                entry.label.textContent =
                    `${config.label}: ${entry.input.value}`;
            });

            visual.replaceChildren();
            output.replaceChildren();

            render(values, visual, output);
        }

        configurations.forEach(config => {

            const label = el("label");
            const slider = document.createElement("input");

            slider.type = "range";

            slider.min = config.min;
            slider.max = config.max;
            slider.step = config.step || 1;
            slider.value = config.value;

            slider.setAttribute(
                "aria-label",
                config.label
            );

            sliders[config.key] = {
                input: slider,
                label
            };

            slider.addEventListener("input", redraw);

            controls.append(label, slider);
        });

        output.setAttribute("aria-live", "polite");

        container.append(
            controls,
            visual,
            output
        );

        redraw();
    };
}


/* ==================================================
   5. INTERACTIVE ACTIVITIES
================================================== */


/* --------------------------------------------------
   4.1 — Random variables
-------------------------------------------------- */

const randomVariableActivity = choiceActivity(
    "Turn Outcomes into Numbers",

    "Select an example and determine what numerical random variable represents its outcome.",

    [
        {
            label: "Baseball hits",
            explanation:
                "X = number of hits in four at-bats.\n\n" +
                "Possible values: 0, 1, 2, 3, 4.\n\n" +
                "Discrete random variable."
        },
        {
            label: "Exchange attendance",
            explanation:
                "X = number of members attending a hypothetical exchange.\n\n" +
                "Possible values are nonnegative whole-number counts.\n\n" +
                "Discrete random variable."
        },
        {
            label: "Pitch velocity",
            explanation:
                "X = velocity of a randomly selected pitch.\n\n" +
                "Possible values lie within a continuous numerical range.\n\n" +
                "Continuous random variable."
        },
        {
            label: "MTG opening hand",
            explanation:
                "X = number of lands in a seven-card opening hand.\n\n" +
                "Possible values: 0 through 7, assuming the deck contains enough lands and nonlands.\n\n" +
                "Discrete random variable."
        },
        {
            label: "Steel Ball Run",
            explanation:
                "X = time needed to complete a race stage.\n\n" +
                "Time is a measurement rather than a count.\n\n" +
                "Continuous random variable."
        }
    ]
);


/* --------------------------------------------------
   4.2 — Probability distributions
-------------------------------------------------- */

const distributionActivity = choiceActivity(
    "Three Ways to Describe a Distribution",

    "Explore the difference between probability mass, probability density, and cumulative probability.",

    [
        {
            label: "PMF",

            explanation:
                "Probability Mass Function.\n\n" +
                "For a fair die, P(X = x) = 1/6 for each outcome from 1 to 6.\n\n" +
                "The bar heights represent individual probabilities. All six probabilities sum to one.",

            chart: () => distributionChart(
                [1, 2, 3, 4, 5, 6],
                Array(6).fill(1 / 6),
                {
                    title: "PMF of a fair die",
                    maximum: 0.25,
                    axis: "Die outcome"
                }
            )
        },

        {
            label: "PDF",

            explanation:
                "Probability Density Function.\n\n" +
                "A continuous variable has probabilities represented by areas under a curve.\n\n" +
                "The probability of one exact value is zero for a continuous distribution.\n\n" +
                "The total area under the density curve equals one.",

            chart: () => normalChart({
                mu: 90,
                sigma: 3,
                lower: 87,
                upper: 93,
                title: "Normal probability density",
                axis: "Pitch velocity (mph)"
            })
        },

        {
            label: "CDF",

            explanation:
                "Cumulative Distribution Function.\n\n" +
                "F(x) = P(X ≤ x).\n\n" +
                "For a fair die, F(3) = P(X ≤ 3) = 3/6 = .50.\n\n" +
                "A CDF adds probabilities up to and including the selected value.",

            chart: () => {

                const svg = chart(
                    275,
                    "Cumulative probability of a fair die"
                );

                const left = 45;
                const bottom = 220;
                const top = 30;
                const width = 450;

                const sx = x =>
                    left + x / 7 * width;

                const sy = p =>
                    bottom - p * (bottom - top);

                for (let i = 0; i <= 4; i++) {

                    const p = i / 4;

                    line(
                        svg,
                        left,
                        sy(p),
                        495,
                        sy(p)
                    );

                    text(
                        svg,
                        36,
                        sy(p) + 4,
                        p,
                        colors.muted,
                        11,
                        "end"
                    );
                }

                let path = `M ${sx(0)} ${sy(0)}`;

                for (let i = 1; i <= 6; i++) {

                    path += ` H ${sx(i)}`;

                    path += ` V ${sy(i / 6)}`;

                    svg.append(
                        svgEl("circle", {
                            cx: sx(i),
                            cy: sy(i / 6),
                            r: 4,
                            fill: colors.green
                        })
                    );

                    text(svg, sx(i), 240, i);
                }

                path += ` H ${sx(7)}`;

                svg.append(
                    svgEl("path", {
                        d: path,
                        fill: "none",
                        stroke: colors.purple,
                        "stroke-width": 2.5
                    })
                );

                text(
                    svg,
                    260,
                    265,
                    "Die outcome",
                    colors.muted
                );

                return svg;
            }
        }
    ]
);


/* --------------------------------------------------
   4.3 — Expected value
-------------------------------------------------- */

const expectedValueActivity = slidersActivity(
    "Expected Runs per Inning",

    "This simplified model allows zero, one or two runs per inning. Adjust the probabilities of zero and two runs. The remaining probability belongs to one run.",

    [
        {
            key: "zero",
            label: "Probability of zero runs (%)",
            min: 0,
            max: 50,
            value: 30
        },
        {
            key: "two",
            label: "Probability of two runs (%)",
            min: 0,
            max: 50,
            value: 20
        }
    ],

    ({ zero, two }, visual, output) => {

        const p0 = zero / 100;
        const p2 = two / 100;
        const p1 = 1 - p0 - p2;

        const probabilities = [p0, p1, p2];

        const mu = expectedValue(
            [0, 1, 2],
            probabilities
        );

        visual.append(
            distributionChart(
                [0, 1, 2],
                probabilities,
                {
                    title: "Runs per inning",
                    maximum: 1,
                    mean: mu,
                    axis: "Number of runs"
                }
            )
        );

        output.textContent =
            `P(X = 0) = ${format(p0)}\n` +
            `P(X = 1) = ${format(p1)}\n` +
            `P(X = 2) = ${format(p2)}\n\n` +

            "E(X) = ΣxP(X = x)\n\n" +

            `= 0(${format(p0)}) + ` +
            `1(${format(p1)}) + ` +
            `2(${format(p2)})\n\n` +

            `E(X) = ${format(mu)} runs\n\n` +

            "Expected value is the long-run average, not a guaranteed result from one inning.";
    }
);


/* --------------------------------------------------
   4.4 — Variance and standard deviation
-------------------------------------------------- */

const varianceActivity = slidersActivity(
    "Same Mean, Different Variability",

    "Two simplified basketball scoring models both have an expected value of 20 points. Change the spread of Player B's distribution.",

    [
        {
            key: "spread",
            label: "Distance from the mean",
            min: 1,
            max: 15,
            value: 10
        }
    ],

    ({ spread }, visual, output) => {

        const probabilities = [0.25, 0.5, 0.25];

        const a = [18, 20, 22];

        const b = [
            20 - spread,
            20,
            20 + spread
        ];

        const va = distributionVariance(a, probabilities);
        const vb = distributionVariance(b, probabilities);

        visual.append(

            distributionChart(
                a,
                probabilities,
                {
                    title: "Player A",
                    maximum: 1,
                    mean: 20,
                    axis: "Points"
                }
            ),

            distributionChart(
                b,
                probabilities,
                {
                    title: "Player B",
                    maximum: 1,
                    mean: 20,
                    axis: "Points"
                }
            )
        );

        output.textContent =
            "Player A:\n" +
            "Expected value = 20 points\n" +
            `Variance = ${format(va)} points²\n` +
            `SD = ${format(Math.sqrt(va))} points\n\n` +

            "Player B:\n" +
            "Expected value = 20 points\n" +
            `Variance = ${format(vb)} points²\n` +
            `SD = ${format(Math.sqrt(vb))} points\n\n` +

            (
                vb === va
                    ? "Both players have the same variability."
                    : vb > va
                        ? "Player A is more consistent."
                        : "Player B is more consistent."
            );
    }
);


/* --------------------------------------------------
   4.5 — Linear transformations
-------------------------------------------------- */

const transformationActivity = slidersActivity(
    "Transform an Event Budget",

    "Suppose the cost per member of a hypothetical fraternity event has a mean of $20 and a standard deviation of $4. Explore Y = aX + b.",

    [
        {
            key: "a",
            label: "Multiplier a",
            min: 0,
            max: 3,
            step: 0.25,
            value: 1.5
        },
        {
            key: "b",
            label: "Added amount b ($)",
            min: 0,
            max: 30,
            value: 10
        }
    ],

    ({ a, b }, visual, output) => {

        const newMean = a * 20 + b;

        const newVariance = a ** 2 * 16;

        const newSD = Math.abs(a) * 4;

        const svg = chart(
            150,
            "Original and transformed mean"
        );

        const scale = x =>
            40 + x / 100 * 440;

        line(svg, 40, 120, 480, 120, colors.muted);

        for (let i = 0; i <= 100; i += 20) {
            text(svg, scale(i), 142, `$${i}`, colors.muted);
        }

        line(
            svg,
            scale(20),
            35,
            scale(20),
            120,
            colors.purple,
            3
        );

        line(
            svg,
            scale(newMean),
            65,
            scale(newMean),
            120,
            colors.green,
            3
        );

        text(
            svg,
            scale(20),
            25,
            "Original",
            colors.purple
        );

        text(
            svg,
            scale(newMean),
            55,
            "Transformed",
            colors.green
        );

        visual.append(svg);

        output.textContent =
            `Y = ${a}X + ${b}\n\n` +

            "Original mean = 20\n" +
            "Original variance = 16\n" +
            "Original SD = 4\n\n" +

            `E(Y) = ${a}(20) + ${b}\n` +
            `= ${format(newMean)} dollars\n\n` +

            `Var(Y) = ${a}²(16)\n` +
            `= ${format(newVariance)} dollars²\n\n` +

            `SD(Y) = |${a}|(4)\n` +
            `= ${format(newSD)} dollars\n\n` +

            "Adding a constant changes the mean, but not the spread.";
    }
);


/* --------------------------------------------------
   4.6 — Bernoulli distribution
-------------------------------------------------- */

const bernoulliActivity = slidersActivity(
    "One Football Pass",

    "Define X = 1 if a pass is completed and X = 0 otherwise. Change the probability of completion.",

    [
        {
            key: "success",
            label: "Completion probability (%)",
            min: 0,
            max: 100,
            value: 70
        }
    ],

    ({ success }, visual, output) => {

        const p = success / 100;

        visual.append(
            distributionChart(
                [0, 1],
                [1 - p, p],
                {
                    title: "Bernoulli distribution",
                    maximum: 1,
                    mean: p,
                    axis: "0 = failure, 1 = success"
                }
            )
        );

        output.textContent =
            `P(X = 0) = ${format(1 - p)}\n` +
            `P(X = 1) = ${format(p)}\n\n` +

            `E(X) = p = ${format(p)}\n\n` +

            `Var(X) = p(1 − p)\n` +
            `= ${format(p)}(${format(1 - p)})\n` +
            `= ${format(p * (1 - p))}\n\n` +

            `SD(X) = ${format(Math.sqrt(p * (1 - p)))}\n\n` +

            "Bernoulli variance is greatest when success and failure are equally likely.";
    }
);


/* --------------------------------------------------
   4.7 — Binomial laboratory
-------------------------------------------------- */

function binomialActivity(container) {

    container.append(
        el("h3", "Basketball Free-Throw Laboratory"),

        el(
            "p",
            "Assume independent attempts with a constant success probability. Adjust n, p and the target number of made shots."
        )
    );

    const controls = el("div");

    const modes = el(
        "div",
        undefined,
        "activity-controls"
    );

    const visual = el("div");

    const output = el(
        "div",
        undefined,
        "activity-output"
    );

    let mode = "exact";

    function makeSlider(labelText, min, max, value) {

        const label = el("label", labelText);

        const slider = document.createElement("input");

        slider.type = "range";
        slider.min = min;
        slider.max = max;
        slider.step = 1;
        slider.value = value;

        slider.setAttribute(
            "aria-label",
            labelText
        );

        controls.append(label, slider);

        return { label, slider };
    }

    const nControl = makeSlider(
        "Number of free throws",
        1,
        20,
        5
    );

    const pControl = makeSlider(
        "Success probability (%)",
        0,
        100,
        80
    );

    const kControl = makeSlider(
        "Target made shots",
        0,
        5,
        4
    );

    const modeButtons = [];

    [
        ["Exactly", "exact"],
        ["At least", "atleast"],
        ["At most", "atmost"]
    ].forEach(([label, value]) => {

        const button = el(
            "button",
            label,
            "activity-button"
        );

        button.type = "button";

        button.addEventListener("click", () => {
            mode = value;
            redraw();
        });

        modes.append(button);

        modeButtons.push({
            button,
            value
        });
    });

    function redraw() {

        const n = Number(nControl.slider.value);
        const p = Number(pControl.slider.value) / 100;

        kControl.slider.max = n;

        if (Number(kControl.slider.value) > n) {
            kControl.slider.value = n;
        }

        const k = Number(kControl.slider.value);

        nControl.label.textContent =
            `Number of free throws (n): ${n}`;

        pControl.label.textContent =
            `Success probability (p): ${percent(p)}`;

        kControl.label.textContent =
            `Target successful shots (k): ${k}`;

        modeButtons.forEach(({ button, value }) => {

            button.classList.toggle(
                "selected",
                value === mode
            );

            button.setAttribute(
                "aria-pressed",
                String(value === mode)
            );
        });

        const values = Array.from(
            { length: n + 1 },
            (_, i) => i
        );

        const probabilities = values.map(
            value => binomialPMF(n, p, value)
        );

        const highlight = value =>
            mode === "exact"
                ? value === k
                : mode === "atleast"
                    ? value >= k
                    : value <= k;

        const probability = probabilities.reduce(
            (sum, value, index) =>
                sum + (highlight(index) ? value : 0),
            0
        );

        visual.replaceChildren(
            distributionChart(
                values,
                probabilities,
                {
                    title: `Binomial distribution: n=${n}, p=${p}`,
                    highlight,
                    mean: n * p,
                    axis: "Number of successful shots"
                }
            )
        );

        let calculation = "";

        if (mode === "exact") {

            calculation =
                `P(X = ${k}) = C(${n}, ${k})` +
                `(${p})^${k}` +
                `(${format(1 - p)})^${n - k}\n\n` +

                `Number of arrangements = ${combination(n, k)}`;

        } else if (mode === "atleast") {

            calculation =
                `P(X ≥ ${k}) = ` +
                `P(X = ${k}) + ... + P(X = ${n})`;

        } else {

            calculation =
                `P(X ≤ ${k}) = ` +
                `P(X = 0) + ... + P(X = ${k})`;
        }

        output.textContent =
            calculation +

            `\n\nProbability = ${format(probability, 6)}\n` +

            `Percentage = ${percent(probability)}\n\n` +

            `Expected value = np = ${format(n * p)}\n` +

            `Variance = np(1 − p) = ${format(n * p * (1 - p))}\n` +

            `SD = ${format(Math.sqrt(n * p * (1 - p)))}`;
    }

    [nControl, pControl, kControl].forEach(
        control => {

            control.slider.addEventListener(
                "input",
                redraw
            );
        }
    );

    output.setAttribute("aria-live", "polite");

    container.append(
        controls,
        modes,
        visual,
        output
    );

    redraw();
}


/* --------------------------------------------------
   4.8 — Normal distribution
-------------------------------------------------- */

const normalActivity = slidersActivity(
    "Shape the Normal Distribution",

    "Adjust the mean and standard deviation of a hypothetical pitch-velocity distribution. The horizontal axis remains fixed so you can see the curve move and change shape.",

    [
        {
            key: "mu",
            label: "Mean pitch velocity (mph)",
            min: 85,
            max: 95,
            value: 90
        },
        {
            key: "sigma",
            label: "Standard deviation (mph)",
            min: 1,
            max: 6,
            value: 3
        }
    ],

    ({ mu, sigma }, visual, output) => {

        visual.append(
            normalChart({
                mu,
                sigma,
                xmin: 60,
                xmax: 120,
                lower: mu - sigma,
                upper: mu + sigma,
                peak: 0.45,
                axis: "Pitch velocity (mph)",
                title: "Normal distribution"
            })
        );

        output.textContent =
            `X follows N(${mu}, ${sigma ** 2})\n\n` +

            `Mean = ${mu} mph\n` +

            `Variance = ${sigma ** 2} mph²\n` +

            `Standard deviation = ${sigma} mph\n\n` +

            `Central one-SD interval:\n` +
            `${mu - sigma} to ${mu + sigma} mph\n\n` +

            "Increasing the mean moves the curve horizontally.\n\n" +

            "Increasing the SD makes the curve wider and lower. The total area remains one.";
    }
);


/* --------------------------------------------------
   4.9 — Z-scores
-------------------------------------------------- */

const zScoreActivity = slidersActivity(
    "How Unusual Is This Pitch?",

    "Assume pitch velocities have a population mean of 90 mph and a standard deviation of 3 mph.",

    [
        {
            key: "x",
            label: "Observed pitch velocity (mph)",
            min: 78,
            max: 102,
            value: 96
        }
    ],

    ({ x }, visual, output) => {

        const z = (x - 90) / 3;

        visual.append(
            normalChart({
                mu: 90,
                sigma: 3,
                marker: x,
                lower: -Infinity,
                upper: x,
                title: "Standardizing an observation",
                axis: "Pitch velocity (mph)"
            })
        );

        output.textContent =
            "Formula:\nz = (x − μ) / σ\n\n" +

            `x = ${x} mph\n` +
            "μ = 90 mph\n" +
            "σ = 3 mph\n\n" +

            `z = (${x} − 90) / 3\n` +
            `z = ${format(z)}\n\n` +

            (
                z === 0
                    ? "The observation is exactly at the mean."
                    : `The observation is ${format(Math.abs(z))} standard deviations ${z > 0 ? "above" : "below"} the mean.`
            ) +

            `\n\nNormal percentile ≈ ${percent(normalCDF(z))}`;
    }
);


/* --------------------------------------------------
   4.10 — Normal probability calculator
-------------------------------------------------- */

function normalProbabilityActivity(container) {

    container.append(
        el("h3", "Normal Probability Laboratory"),

        el(
            "p",
            "Assume pitch velocity follows a normal distribution with μ = 90 mph and σ = 3 mph. Choose the probability or percentile you want to calculate."
        )
    );

    const controls = el(
        "div",
        undefined,
        "activity-controls"
    );

    const inputArea = el("div");

    const visual = el("div");

    const output = el(
        "div",
        undefined,
        "activity-output"
    );

    let mode = "left";

    const buttons = [];

    const entries = {};

    [
        ["Below", "left"],
        ["Above", "right"],
        ["Between", "between"],
        ["Find percentile value", "inverse"]
    ].forEach(([label, value]) => {

        const button = el(
            "button",
            label,
            "activity-button"
        );

        button.type = "button";

        button.addEventListener("click", () => {

            mode = value;

            buildInputs();
            redraw();
        });

        controls.append(button);

        buttons.push({ button, value });
    });

    function addInput(key, labelText, min, max, value) {

        const label = el("label");

        const input = document.createElement("input");

        input.type = "range";

        input.min = min;
        input.max = max;
        input.step = 1;
        input.value = value;

        input.setAttribute("aria-label", labelText);

        entries[key] = {
            label,
            input,
            labelText
        };

        input.addEventListener("input", redraw);

        inputArea.append(label, input);
    }

    function buildInputs() {

        inputArea.replaceChildren();

        Object.keys(entries).forEach(
            key => delete entries[key]
        );

        if (mode === "between") {

            addInput(
                "a",
                "Lower velocity",
                78,
                90,
                87
            );

            addInput(
                "b",
                "Upper velocity",
                90,
                102,
                96
            );

        } else if (mode === "inverse") {

            addInput(
                "p",
                "Percentile",
                1,
                99,
                95
            );

        } else {

            addInput(
                "x",
                "Pitch velocity",
                78,
                102,
                96
            );
        }
    }

    function redraw() {

        const mu = 90;
        const sigma = 3;

        const values = {};

        Object.entries(entries).forEach(
            ([key, entry]) => {

                values[key] =
                    Number(entry.input.value);

                entry.label.textContent =
                    `${entry.labelText}: ${entry.input.value}`;
            }
        );

        buttons.forEach(({ button, value }) => {

            button.classList.toggle(
                "selected",
                value === mode
            );

            button.setAttribute(
                "aria-pressed",
                String(value === mode)
            );
        });

        let lower = -Infinity;
        let upper = Infinity;
        let marker = null;
        let explanation = "";

        if (mode === "left") {

            const x = values.x;
            const z = (x - mu) / sigma;
            const p = normalCDF(z);

            upper = x;
            marker = x;

            explanation =
                `z = (${x} − ${mu}) / ${sigma}\n` +
                `z = ${format(z)}\n\n` +

                `P(X ≤ ${x}) = Φ(${format(z)})\n` +

                `≈ ${format(p, 6)}\n\n` +

                `${percent(p)} of pitches are at or below ${x} mph.`;

        } else if (mode === "right") {

            const x = values.x;
            const z = (x - mu) / sigma;
            const p = 1 - normalCDF(z);

            lower = x;
            marker = x;

            explanation =
                `z = (${x} − ${mu}) / ${sigma}\n` +
                `z = ${format(z)}\n\n` +

                `P(X > ${x}) = 1 − Φ(${format(z)})\n` +

                `≈ ${format(p, 6)}\n\n` +

                `${percent(p)} of pitches exceed ${x} mph.`;

        } else if (mode === "between") {

            const a = values.a;
            const b = values.b;

            const za = (a - mu) / sigma;
            const zb = (b - mu) / sigma;

            const p =
                normalCDF(zb) - normalCDF(za);

            lower = a;
            upper = b;

            explanation =
                `Lower z = (${a} − ${mu}) / ${sigma}\n` +
                `= ${format(za)}\n\n` +

                `Upper z = (${b} − ${mu}) / ${sigma}\n` +
                `= ${format(zb)}\n\n` +

                `P(${a} ≤ X ≤ ${b})\n` +
                `= Φ(${format(zb)}) − Φ(${format(za)})\n` +

                `≈ ${format(p, 6)}\n\n` +

                `${percent(p)} of pitches fall within this interval.`;

        } else {

            const p = values.p / 100;

            const z = inverseNormal(p);

            const x = mu + z * sigma;

            upper = x;
            marker = x;

            explanation =
                `Target cumulative probability = ${p}\n\n` +

                `Find z such that Φ(z) = ${p}\n` +
                `z ≈ ${format(z, 4)}\n\n` +

                "Convert back to the original units:\n" +

                `x = μ + zσ\n` +

                `x = 90 + (${format(z, 4)})(3)\n` +

                `x ≈ ${format(x, 2)} mph\n\n` +

                `Approximately ${values.p}% of pitches are at or below this velocity.`;
        }

        visual.replaceChildren(
            normalChart({
                mu,
                sigma,
                lower,
                upper,
                marker,
                title: "Shaded probability region",
                axis: "Pitch velocity (mph)"
            })
        );

        output.textContent = explanation;
    }

    output.setAttribute("aria-live", "polite");

    container.append(
        controls,
        inputArea,
        visual,
        output
    );

    buildInputs();
    redraw();
}


/* --------------------------------------------------
   4.11 — Empirical rule
-------------------------------------------------- */

const empiricalActivity = choiceActivity(
    "The 68–95–99.7 Rule",

    "Assume a hypothetical quarterback's passing yards per game follow an approximately normal distribution with μ = 250 yards and σ = 40 yards.",

    [1, 2, 3].map(k => {

        const approximate = {
            1: 68,
            2: 95,
            3: 99.7
        }[k];

        const lower = 250 - k * 40;
        const upper = 250 + k * 40;

        return {

            label: `Within ${k} SD`,

            explanation:
                `μ ± ${k}σ\n\n` +

                `= 250 ± ${k}(40)\n\n` +

                `Lower boundary = ${lower} yards\n` +

                `Upper boundary = ${upper} yards\n\n` +

                `Approximately ${approximate}% of observations fall within this interval.`,

            chart: () => normalChart({

                mu: 250,
                sigma: 40,

                lower,
                upper,

                title:
                    `Approximately ${approximate}% of observations`,

                axis: "Passing yards"
            })
        };
    })
);


/* ==================================================
   6. UNIT CONTENT
================================================== */

const unit04 = {

    id: "random-variables-distributions",

    number: "04",

    title: "Random Variables & Probability Distributions",

    description:
        "Model uncertain outcomes, calculate expected values, " +
        "and explore discrete and continuous probability distributions.",

    video: {

        title: "Unit 04 — Random Variables and Probability Distributions",
        duration: "",
        platform: "NotebookLM",
        url: "https://notebook.google.com/notebook/b938f82f-7c47-4e5f-9a30-5cddfa851461/artifact/0382c6df-4cfc-4f74-bd91-c2c50f75101c"
    },

    topics: [

        /* ==========================================
           4.1 — RANDOM VARIABLES
        ========================================== */

        {
            id: "u04-random-variables",

            number: "4.1",

            title: "Random Variables",

            icon: "X",

            theme: "Sports, Greek Life & MTG",

            explanation: `
A random variable assigns a numerical value to the outcome of a random experiment.

We usually represent a random variable with an uppercase letter, such as X.

A lowercase letter, such as x, represents a particular possible or observed value.

A discrete random variable has a countable set of possible values.

A continuous random variable can take values across a continuous interval.

Random variables are not the same as individual outcomes.

Several different outcomes may produce the same random-variable value.

A random variable has a probability distribution describing how likely its possible values are.
            `.trim(),

            example: `
A basketball player attempts two free throws.

Possible ordered outcomes:

MM = miss both
MH = miss, then make
HM = make, then miss
HH = make both

Define X as the number of made shots.

MM gives X = 0.

MH and HM both give X = 1.

HH gives X = 2.

The possible values of X are:

0, 1, 2.

There are four possible sequences but only three possible values of the random variable.
            `.trim(),

            remember:
                "A random variable converts uncertain outcomes into numerical quantities.",

            activity: randomVariableActivity,

            questions: [

                mc(
                    "Define X as the number of lands in a seven-card MTG opening hand. What kind of random variable is X?",
                    [
                        "Discrete",
                        "Continuous",
                        "Nominal categorical"
                    ],
                    0,
                    "The number of lands is a count with possible whole-number values."
                ),

                mc(
                    "Which variable is continuous?",
                    [
                        "Number of touchdowns",
                        "Number of exchange attendees",
                        "Steel Ball Run stage completion time",
                        "Number of successful free throws"
                    ],
                    2,
                    "Completion time is measured on a continuous scale."
                ),

                tf(
                    "Several different experimental outcomes can correspond to the same random-variable value.",
                    true,
                    "For two shots, make-miss and miss-make are different sequences but both produce one successful shot."
                )
            ],

            cheatSheet: {

                summary:
                    "A random variable assigns a numerical value to each outcome of a random experiment.",

                keyPoints: [
                    "X: Random variable.",
                    "x: A particular value of X.",
                    "Discrete: Countable possible values.",
                    "Continuous: Values across an interval.",
                    "Several outcomes can map to the same value."
                ],

                example:
                    "For two free throws, X = number of makes. " +
                    "The possible values are 0, 1 and 2.",

                commonMistake:
                    "Do not confuse the number of experimental outcomes with the number of possible random-variable values."
            }
        },


        /* ==========================================
           4.2 — PROBABILITY DISTRIBUTIONS
        ========================================== */

        {
            id: "u04-distributions",

            number: "4.2",

            title: "Probability Distributions",

            icon: "f(x)",

            theme: "Dice & Baseball Analytics",

            explanation: `
A probability distribution describes how probability is assigned across the possible values of a random variable.

PMF stands for probability mass function.

For a discrete random variable, the PMF gives the probability of each exact value.

All PMF probabilities must be nonnegative and sum to one.

PDF stands for probability density function.

For a continuous random variable, probabilities are represented by areas under a density curve.

A density value is not itself a probability.

The total area under a PDF equals one.

For a continuous distribution, the probability of any one exact value is zero.

CDF stands for cumulative distribution function.

The CDF is defined as F(x) = P(X ≤ x).

It gives the accumulated probability at or below a particular value.

A CDF works for both discrete and continuous random variables.
            `.trim(),

            example: `
Consider a fair six-sided die.

Each possible outcome has probability 1/6.

The PMF describes each individual outcome.

P(X = 3) = 1/6.

The CDF accumulates the probabilities:

F(3) = P(X ≤ 3)

= 3/6

= .50.

Now consider continuous pitch velocity.

The probability of a pitch velocity between 87 and 93 mph is represented by an area under its probability density curve.

An exact value such as 90 mph has probability zero in a continuous mathematical model.
            `.trim(),

            remember:
                "PMF gives exact discrete probabilities. PDF gives density. CDF gives accumulated probability.",

            activity: distributionActivity,

            questions: [

                mc(
                    "Which function gives P(X = x) for a discrete random variable?",
                    [
                        "PMF",
                        "PDF",
                        "CDF"
                    ],
                    0,
                    "The probability mass function assigns probabilities to individual discrete outcomes."
                ),

                tf(
                    "For a continuous random variable, the height of the density curve at x equals P(X = x).",
                    false,
                    "Continuous probabilities are represented by areas. The probability of one exact value is zero."
                ),

                numeric(
                    "A fair six-sided die is rolled. Calculate F(4) = P(X ≤ 4) as a decimal.",
                    4 / 6,
                    "Four of the six equally likely outcomes are at or below 4. The probability is 4/6 ≈ .6667.",
                    0.001
                )
            ],

            cheatSheet: {

                summary:
                    "Probability distributions describe how probability is allocated across possible values.",

                keyPoints: [
                    "PMF: Discrete probability mass.",
                    "PDF: Continuous probability density.",
                    "CDF: Cumulative probability.",
                    "Discrete probabilities sum to one.",
                    "Continuous density integrates to one.",
                    "A CDF is nondecreasing and ranges from zero to one."
                ],

                formulas: [

                    formula(
                        "Discrete Probability Mass Function",

                        "p(x) = P(X = x)",

                        "Find the probability of an exact discrete outcome.",

                        [
                            ["X", "Discrete random variable"],
                            ["x", "A possible value"],
                            ["p(x)", "Probability mass at x"]
                        ],

                        "A fair die is rolled.",

                        [
                            "X = die outcome",
                            "x = 3",
                            "Each outcome has probability 1/6",
                            "P(X = 3) = 1/6 ≈ .1667"
                        ],

                        "The chance of rolling a three is approximately 16.67%."
                    ),

                    formula(
                        "Cumulative Distribution Function",

                        "F(x) = P(X ≤ x)",

                        "Find the probability of an outcome at or below x.",

                        [
                            ["F(x)", "Cumulative probability"],
                            ["X", "Random variable"],
                            ["x", "Selected boundary"]
                        ],

                        "Find the cumulative probability at four for a fair die.",

                        [
                            "x = 4",
                            "Include outcomes 1, 2, 3 and 4",
                            "F(4) = 4/6",
                            "≈ .6667"
                        ],

                        "Approximately two-thirds of rolls are at or below four."
                    ),

                    formula(
                        "Continuous Interval Probability",

                        "P(a ≤ X ≤ b) = F(b) − F(a)",

                        "Calculate the probability between two boundaries for a continuous variable.",

                        [
                            ["a", "Lower boundary"],
                            ["b", "Upper boundary"],
                            ["F(a)", "Cumulative probability below a"],
                            ["F(b)", "Cumulative probability below b"]
                        ],

                        "A pitch-velocity model gives F(87) = .1587 and F(93) = .8413.",

                        [
                            "a = 87; b = 93",
                            "F(a) = .1587",
                            "F(b) = .8413",
                            "P(87 ≤ X ≤ 93) = .8413 − .1587",
                            "= .6826"
                        ],

                        "Approximately 68.26% of pitches fall within this interval."
                    )
                ],

                commonMistake:
                    "The height of a PDF is density, not the probability of an exact value."
            }
        },


        /* ==========================================
           4.3 — EXPECTED VALUE
        ========================================== */

        {
            id: "u04-expected-value",

            number: "4.3",

            title: "Expected Value",

            icon: "E(X)",

            theme: "Baseball Analytics",

            explanation: `
Expected value is the theoretical mean of a random variable's probability distribution.

It describes the long-run average across repeated observations.

For a discrete random variable, multiply each possible value by its probability.

Then add the weighted values.

The formula is:

E(X) = ΣxP(X = x)

Expected value is a probability-weighted average.

More probable outcomes contribute more heavily.

The expected value does not need to be one of the possible outcomes.

An expected value of 0.9 runs does not mean that a baseball team can literally score 0.9 runs in one inning.
            `.trim(),

            example: `
Consider a simplified baseball model.

Runs       Probability

0              .30
1              .50
2              .20

Check:

.30 + .50 + .20 = 1

Calculate the expected runs:

E(X) = 0(.30) + 1(.50) + 2(.20)

= 0 + .50 + .40

= .90 runs.

Across many innings generated by this model, the average runs per inning would tend toward 0.90.
            `.trim(),

            remember:
                "Expected value is the long-run average, not the most likely outcome or a guaranteed result.",

            activity: expectedValueActivity,

            questions: [

                numeric(
                    "A simplified baseball model has P(X=0)=.30, P(X=1)=.50 and P(X=2)=.20. Calculate E(X).",
                    0.9,
                    "E(X) = 0(.30) + 1(.50) + 2(.20) = .90."
                ),

                mc(
                    "A random variable counts successful dice rolls. Its expected value is 2.5. What does that mean?",
                    [
                        "Exactly 2.5 successes occur every time",
                        "The long-run average is 2.5 successes",
                        "The most likely outcome must be 2.5"
                    ],
                    1,
                    "Expected value is a theoretical long-run average and does not need to be a possible individual outcome."
                ),

                numeric(
                    "A fictional event model gives 20 attendees with probability .25, 40 with probability .50, and 60 with probability .25. Find expected attendance.",
                    40,
                    "E(X) = 20(.25) + 40(.50) + 60(.25) = 5 + 20 + 15 = 40."
                )
            ],

            cheatSheet: {

                summary:
                    "Expected value is the probability-weighted mean of a random variable.",

                keyPoints: [
                    "E(X) is also written μ for a population distribution.",
                    "Multiply each value by its probability.",
                    "Add all weighted values.",
                    "Expected value is a long-run average.",
                    "Expected value need not be a possible outcome."
                ],

                formulas: [

                    formula(
                        "Discrete Expected Value",

                        "μ = E(X) = ΣxP(X = x)",

                        "Calculate the theoretical mean of a discrete probability distribution.",

                        [
                            ["μ", "Population or distribution mean"],
                            ["E(X)", "Expected value of X"],
                            ["x", "Possible value"],
                            ["P(X = x)", "Probability of that value"],
                            ["Σ", "Sum over all possible values"]
                        ],

                        "Runs per inning are 0, 1 or 2 with probabilities .30, .50 and .20.",

                        [
                            "x = 0, 1, 2",
                            "Probabilities = .30, .50, .20",
                            "E(X) = 0(.30) + 1(.50) + 2(.20)",
                            "= 0 + .50 + .40",
                            "= .90 runs"
                        ],

                        "The model predicts a long-run average of 0.90 runs per inning."
                    )
                ],

                commonMistake:
                    "Do not simply average the possible values unless all values are equally likely."
            }
        },


        /* ==========================================
           4.4 — VARIANCE AND SD
        ========================================== */

        {
            id: "u04-variance",

            number: "4.4",

            title: "Variance & Standard Deviation",

            icon: "σ²",

            theme: "Basketball Consistency",

            explanation: `
Variance measures how far a random variable's values tend to be from its expected value.

First calculate the expected value.

Subtract that mean from each possible value.

Square each deviation.

Multiply each squared deviation by the probability of that value.

Add the weighted squared deviations.

Var(X) = Σ(x − μ)²P(X = x)

The standard deviation is the square root of variance.

SD(X) = √Var(X)

An equivalent variance formula is:

Var(X) = E(X²) − [E(X)]²

These formulas describe a probability distribution.

Do not divide by n−1 when calculating variance directly from a probability distribution.

The n−1 formula from Unit 2 estimates variance using observed sample data.
            `.trim(),

            example: `
Use the baseball runs model:

x = 0, 1, 2

P(X=x) = .30, .50, .20

Expected value:

μ = .90

Calculate variance:

Var(X)

= (0−.90)²(.30)
+ (1−.90)²(.50)
+ (2−.90)²(.20)

= .243 + .005 + .242

= .490 runs²

Standard deviation:

SD(X) = √.490

= .700 runs.

The standard deviation expresses the distribution's variability in the original measurement units.
            `.trim(),

            remember:
                "Distribution variance uses probabilities as weights. Sample variance uses observed deviations and divides by n−1.",

            activity: varianceActivity,

            questions: [

                numeric(
                    "A random variable has possible values 0 and 2, each with probability .50. Its mean is 1. Calculate its variance.",
                    1,
                    "Var(X) = (0−1)²(.50) + (2−1)²(.50) = 1."
                ),

                numeric(
                    "The variance of a distribution is 16 yards². Calculate its standard deviation.",
                    4,
                    "Standard deviation is the square root of variance. √16 = 4 yards."
                ),

                tf(
                    "When calculating variance directly from a known probability distribution, you must divide the weighted squared deviations by n−1.",
                    false,
                    "A probability distribution already uses probabilities as weights. The n−1 correction belongs to ordinary sample variance."
                )
            ],

            cheatSheet: {

                summary:
                    "Variance and standard deviation describe variability around a distribution's expected value.",

                keyPoints: [
                    "Variance uses squared deviations.",
                    "Probability weights sum to one.",
                    "Variance has squared measurement units.",
                    "SD has the original units.",
                    "Do not apply the sample n−1 correction to a probability distribution."
                ],

                formulas: [

                    formula(
                        "Variance of a Discrete Random Variable",

                        "Var(X) = σ² = Σ(x − μ)²P(X = x)",

                        "Calculate variability in a known discrete probability distribution.",

                        [
                            ["σ²", "Distribution variance"],
                            ["x", "Possible outcome"],
                            ["μ", "Expected value"],
                            ["P(X = x)", "Probability of the outcome"],
                            ["Σ", "Sum over outcomes"]
                        ],

                        "The runs distribution has values 0, 1, 2 with probabilities .30, .50 and .20.",

                        [
                            "μ = .90",
                            "(0−.90)²(.30) = .243",
                            "(1−.90)²(.50) = .005",
                            "(2−.90)²(.20) = .242",
                            "Var(X) = .243 + .005 + .242",
                            "= .490 runs²"
                        ],

                        "The variance is 0.490 squared runs."
                    ),

                    formula(
                        "Shortcut Variance Formula",

                        "Var(X) = E(X²) − [E(X)]²",

                        "Calculate variance using the expected squared value.",

                        [
                            ["E(X²)", "Probability-weighted average of squared outcomes"],
                            ["E(X)", "Expected value"],
                            ["Var(X)", "Variance"]
                        ],

                        "Use the same baseball distribution.",

                        [
                            "E(X) = .90",
                            "E(X²) = 0²(.30) + 1²(.50) + 2²(.20)",
                            "E(X²) = 1.30",
                            "Var(X) = 1.30 − (.90)²",
                            "= .49"
                        ],

                        "Both variance formulas give the same result."
                    ),

                    formula(
                        "Distribution Standard Deviation",

                        "σ = √Var(X)",

                        "Convert variance back into the original measurement units.",

                        [
                            ["σ", "Standard deviation"],
                            ["Var(X)", "Variance"]
                        ],

                        "The baseball runs distribution has variance .49.",

                        [
                            "Var(X) = .49",
                            "σ = √.49",
                            "σ = .70 runs"
                        ],

                        "The standard deviation is 0.70 runs."
                    )
                ],

                commonMistake:
                    "Variance and standard deviation are different measurements and have different units."
            }
        },


        /* ==========================================
           4.5 — LINEAR TRANSFORMATIONS
        ========================================== */

        {
            id: "u04-transformations",

            number: "4.5",

            title: "Linear Transformations",

            icon: "aX+b",

            theme: "Event Budgets & Unit Conversions",

            explanation: `
A linear transformation creates a new random variable:

Y = aX + b

Here, a multiplies the original value and b adds a constant.

Expected value transforms as:

E(Y) = aE(X) + b

Variance transforms as:

Var(Y) = a²Var(X)

Standard deviation transforms as:

SD(Y) = |a|SD(X)

Adding or subtracting a constant moves the distribution without changing its spread.

Multiplying by a constant changes the spread.

Variance uses the square of the multiplier.

Standard deviation uses its absolute value because standard deviation cannot be negative.
            `.trim(),

            example: `
A hypothetical fraternity event costs an average of $20 per member, with standard deviation $4.

Suppose the new cost is:

Y = 1.5X + 10

Expected cost:

E(Y) = 1.5(20) + 10

= $40.

Original variance:

Var(X) = 4² = 16.

New variance:

Var(Y) = 1.5²(16)

= 36 dollars².

New standard deviation:

SD(Y) = 1.5(4)

= $6.

The additional $10 changes the average but does not change the variability.
            `.trim(),

            remember:
                "The added constant affects the mean only. The multiplier affects both center and spread.",

            activity: transformationActivity,

            questions: [

                numeric(
                    "X has mean 20. Define Y = 2X + 5. Find E(Y).",
                    45,
                    "E(Y) = 2(20) + 5 = 45."
                ),

                numeric(
                    "X has variance 9. Define Y = 3X + 10. Calculate Var(Y).",
                    81,
                    "Variance is multiplied by the square of the multiplier. Var(Y) = 3²(9) = 81."
                ),

                tf(
                    "Adding 10 to every value increases the standard deviation by 10.",
                    false,
                    "Adding a constant shifts every value equally, leaving the distances from the mean unchanged."
                )
            ],

            cheatSheet: {

                summary:
                    "Linear transformations change the center and spread of a distribution according to specific rules.",

                keyPoints: [
                    "Y = aX + b.",
                    "Adding b changes the mean, not the variance.",
                    "Multiplying by a changes the mean and spread.",
                    "Variance scales by a².",
                    "SD scales by |a|."
                ],

                formulas: [

                    formula(
                        "Transformed Expected Value",

                        "E(Y) = aE(X) + b",

                        "Find the mean after transforming a random variable.",

                        [
                            ["Y", "Transformed random variable"],
                            ["X", "Original random variable"],
                            ["a", "Multiplying constant"],
                            ["b", "Added constant"],
                            ["E(X)", "Original mean"]
                        ],

                        "The original mean event cost is $20, and Y = 1.5X + 10.",

                        [
                            "a = 1.5",
                            "b = 10",
                            "E(X) = 20",
                            "E(Y) = 1.5(20) + 10",
                            "= 40"
                        ],

                        "The transformed mean cost is $40."
                    ),

                    formula(
                        "Transformed Variance",

                        "Var(Y) = a²Var(X)",

                        "Find variance after a linear transformation.",

                        [
                            ["a", "Multiplying constant"],
                            ["Var(X)", "Original variance"],
                            ["Var(Y)", "Transformed variance"]
                        ],

                        "Original SD is $4, and the multiplier is 1.5.",

                        [
                            "Var(X) = 4² = 16",
                            "a = 1.5",
                            "Var(Y) = 1.5²(16)",
                            "= 36 dollars²"
                        ],

                        "The transformed variance is 36 squared dollars."
                    ),

                    formula(
                        "Transformed Standard Deviation",

                        "SD(Y) = |a|SD(X)",

                        "Find standard deviation after scaling observations.",

                        [
                            ["|a|", "Absolute value of multiplier"],
                            ["SD(X)", "Original standard deviation"],
                            ["SD(Y)", "Transformed standard deviation"]
                        ],

                        "Original SD is $4 and a = 1.5.",

                        [
                            "SD(X) = 4",
                            "|a| = 1.5",
                            "SD(Y) = 1.5(4)",
                            "= 6 dollars"
                        ],

                        "The new standard deviation is $6."
                    )
                ],

                commonMistake:
                    "Do not add b to variance or standard deviation."
            }
        },


        /* ==========================================
           4.6 — BERNOULLI DISTRIBUTION
        ========================================== */

        {
            id: "u04-bernoulli",

            number: "4.6",

            title: "Bernoulli Distribution",

            icon: "0/1",

            theme: "Football & Basketball",

            explanation: `
A Bernoulli random variable describes one trial with two possible outcomes.

Success is coded as 1.

Failure is coded as 0.

The probability of success is p.

The probability of failure is 1−p.

The term success is simply a statistical label for the outcome of interest.

It does not necessarily represent something desirable.

The expected value is p.

The variance is p(1−p).

The standard deviation is √[p(1−p)].

A Bernoulli random variable forms the foundation of the binomial distribution and later inference for proportions.

Binary response variables in logistic regression also commonly use zero-one coding.
            `.trim(),

            example: `
A quarterback completes a pass with probability .70.

Define:

X = 1 for a completed pass.

X = 0 otherwise.

P(X=1) = .70

P(X=0) = .30

Expected value:

E(X) = .70

Variance:

Var(X) = .70(.30)

= .21

Standard deviation:

SD(X) = √.21

≈ .458.
            `.trim(),

            remember:
                "Bernoulli models one binary trial. Binomial models the number of successes across multiple suitable trials.",

            activity: bernoulliActivity,

            questions: [

                numeric(
                    "A Bernoulli random variable has success probability p=.80. What is its expected value?",
                    0.8,
                    "A Bernoulli random variable has E(X)=p=.80."
                ),

                numeric(
                    "A Bernoulli random variable has p=.40. Calculate its variance.",
                    0.24,
                    "Var(X)=p(1−p)=.40(.60)=.24."
                ),

                mc(
                    "Which success probability produces the greatest Bernoulli variance?",
                    [
                        ".10",
                        ".50",
                        ".90"
                    ],
                    1,
                    "The product p(1−p) is maximized at p=.50, producing variance .25."
                )
            ],

            cheatSheet: {

                summary:
                    "A Bernoulli distribution models a single binary outcome.",

                keyPoints: [
                    "X = 1 for success.",
                    "X = 0 for failure.",
                    "P(X=1)=p.",
                    "P(X=0)=1−p.",
                    "The largest variance occurs at p=.5."
                ],

                formulas: [

                    formula(
                        "Bernoulli Expected Value",

                        "E(X) = p",

                        "Find the expected value of one binary trial.",

                        [
                            ["X", "Binary random variable"],
                            ["p", "Success probability"]
                        ],

                        "A pass is completed with probability .70.",

                        [
                            "p = .70",
                            "E(X) = 1(.70) + 0(.30)",
                            "= .70"
                        ],

                        "The average of many zero-one outcomes tends toward .70."
                    ),

                    formula(
                        "Bernoulli Variance",

                        "Var(X) = p(1 − p)",

                        "Find variability for one binary trial.",

                        [
                            ["p", "Success probability"],
                            ["1−p", "Failure probability"]
                        ],

                        "A quarterback completes a pass with probability .70.",

                        [
                            "p = .70",
                            "1−p = .30",
                            "Var(X) = .70(.30)",
                            "= .21"
                        ],

                        "The Bernoulli variance is .21."
                    ),

                    formula(
                        "Bernoulli Standard Deviation",

                        "SD(X) = √[p(1 − p)]",

                        "Find the standard deviation of a binary random variable.",

                        [
                            ["p", "Success probability"],
                            ["1−p", "Failure probability"]
                        ],

                        "The completion probability is .70.",

                        [
                            "SD(X) = √[.70(.30)]",
                            "= √.21",
                            "≈ .4583"
                        ],

                        "The standard deviation of the binary outcomes is approximately .4583."
                    )
                ],

                commonMistake:
                    "Success and failure are statistical labels, not necessarily positive and negative real-world outcomes."
            }
        },


        /* ==========================================
           4.7 — BINOMIAL DISTRIBUTION
        ========================================== */

        {
            id: "u04-binomial",

            number: "4.7",

            title: "Binomial Distribution",

            icon: "B(n,p)",

            theme: "Basketball & MTG",

            explanation: `
A binomial random variable counts the number of successes in a fixed number of independent binary trials.

Four conditions must hold.

B — Binary outcomes.

I — Independent trials.

N — Number of trials is fixed.

S — Same success probability for each trial.

The notation is:

X ~ Bin(n,p)

n is the number of trials.

p is the probability of success on each trial.

k is the requested number of successes.

The probability of exactly k successes is:

P(X=k) = C(n,k)p^k(1−p)^(n−k)

C(n,k) counts the possible arrangements of k successes among n trials.

Expected value:

μ = np

Variance:

σ² = np(1−p)

Standard deviation:

σ = √[np(1−p)]

For cumulative probabilities, add the probabilities of all relevant values.

The phrase at least means greater than or equal to.

The phrase at most means less than or equal to.
            `.trim(),

            example: `
A basketball player attempts five independent free throws.

Each shot has success probability .80.

Find the probability of exactly four makes.

n = 5

p = .80

k = 4

Number of arrangements:

C(5,4) = 5

Substitute:

P(X=4) = 5(.80)^4(.20)^1

= 5(.4096)(.20)

= .4096

The probability is 40.96%.

Expected value:

μ = 5(.80) = 4 makes.

Variance:

σ² = 5(.80)(.20) = .80.

Standard deviation:

σ = √.80 ≈ .8944 makes.

For at least four makes:

P(X≥4) = P(X=4) + P(X=5)

= .4096 + .32768

= .73728.
            `.trim(),

            remember:
                "Check the BINS conditions before using a binomial model. Exactly, at least and at most require different calculations.",

            activity: binomialActivity,

            questions: [

                numeric(
                    "Five independent free throws each have success probability .80. Find P(X=4).",
                    0.4096,
                    "P(X=4)=C(5,4)(.80)^4(.20)=5(.4096)(.20)=.4096.",
                    0.001
                ),

                mc(
                    "Which situation satisfies the binomial assumptions?",
                    [
                        "Draw seven cards without replacement from a small deck",
                        "Count independent successful free throws out of ten attempts with constant p",
                        "Continue rolling dice until the first six"
                    ],
                    1,
                    "A fixed number of independent binary trials with constant success probability satisfies BINS."
                ),

                numeric(
                    "A binomial random variable has n=20 and p=.30. Calculate its expected value.",
                    6,
                    "The binomial mean is np=20(.30)=6."
                )
            ],

            cheatSheet: {

                summary:
                    "The binomial distribution counts successes across independent, fixed-count binary trials.",

                keyPoints: [
                    "BINS: Binary, Independent, fixed Number, Same probability.",
                    "n = number of trials.",
                    "p = success probability.",
                    "k = requested successes.",
                    "Exactly k: one probability.",
                    "At least k: sum from k through n.",
                    "At most k: sum from zero through k."
                ],

                formulas: [

                    formula(
                        "Combinations",

                        "C(n,k) = n! / [k!(n−k)!]",

                        "Count arrangements of k successes among n trials.",

                        [
                            ["n", "Total trials"],
                            ["k", "Number of successes"],
                            ["!", "Factorial; multiply positive integers down to one"],
                            ["C(n,k)", "Number of combinations"]
                        ],

                        "Arrange four successful shots among five attempts.",

                        [
                            "n = 5",
                            "k = 4",
                            "C(5,4) = 5! / (4!1!)",
                            "= 120 / 24",
                            "= 5"
                        ],

                        "There are five possible positions for the single missed shot."
                    ),

                    formula(
                        "Binomial Probability",

                        "P(X=k) = C(n,k)p^k(1−p)^(n−k)",

                        "Find the probability of exactly k successes when BINS holds.",

                        [
                            ["X", "Number of successes"],
                            ["n", "Number of trials"],
                            ["k", "Target successes"],
                            ["p", "Success probability"],
                            ["1−p", "Failure probability"],
                            ["C(n,k)", "Number of arrangements"]
                        ],

                        "Exactly four makes in five independent free throws with p=.80.",

                        [
                            "n = 5; k = 4; p = .80",
                            "1−p = .20",
                            "C(5,4) = 5",
                            "P(X=4) = 5(.80)^4(.20)^1",
                            "= .4096"
                        ],

                        "The probability of exactly four successful shots is 40.96%."
                    ),

                    formula(
                        "Binomial Expected Value",

                        "μ = np",

                        "Find the expected number of successes.",

                        [
                            ["μ", "Expected successes"],
                            ["n", "Trial count"],
                            ["p", "Success probability"]
                        ],

                        "A player attempts five free throws with p=.80.",

                        [
                            "n = 5",
                            "p = .80",
                            "μ = 5(.80)",
                            "= 4"
                        ],

                        "The expected number of made shots is four."
                    ),

                    formula(
                        "Binomial Variance",

                        "σ² = np(1−p)",

                        "Calculate variance in the number of successes.",

                        [
                            ["σ²", "Binomial variance"],
                            ["n", "Trial count"],
                            ["p", "Success probability"],
                            ["1−p", "Failure probability"]
                        ],

                        "Five free throws with p=.80.",

                        [
                            "n = 5",
                            "p = .80",
                            "1−p = .20",
                            "σ² = 5(.80)(.20)",
                            "= .80"
                        ],

                        "The binomial variance is .80 squared successes."
                    ),

                    formula(
                        "Binomial Standard Deviation",

                        "σ = √[np(1−p)]",

                        "Calculate spread in the number of successes.",

                        [
                            ["σ", "Binomial standard deviation"],
                            ["n", "Trial count"],
                            ["p", "Success probability"]
                        ],

                        "Five independent shots have p=.80.",

                        [
                            "σ = √[5(.80)(.20)]",
                            "= √.80",
                            "≈ .8944"
                        ],

                        "The standard deviation is approximately .8944 successful shots."
                    ),

                    formula(
                        "At Least k Successes",

                        "P(X≥k) = 1 − P(X≤k−1)",

                        "Find an upper-tail binomial probability using a complement.",

                        [
                            ["X", "Number of successes"],
                            ["k", "Minimum requested successes"],
                            ["P(X≤k−1)", "Probability below the target"]
                        ],

                        "Find the probability of at least four makes in five shots with p=.80.",

                        [
                            "k = 4",
                            "P(X≥4) = P(X=4) + P(X=5)",
                            "P(X=4) = .4096",
                            "P(X=5) = .80^5 = .32768",
                            "P(X≥4) = .4096 + .32768",
                            "= .73728"
                        ],

                        "The chance of making at least four shots is 73.728%."
                    )
                ],

                commonMistake:
                    "At least four includes four. More than four excludes four. Check the requested inequality."
            }
        },


        /* ==========================================
           4.8 — NORMAL DISTRIBUTION
        ========================================== */

        {
            id: "u04-normal",

            number: "4.8",

            title: "Normal Distribution",

            icon: "N",

            theme: "Baseball Pitch Velocity",

            explanation: `
The normal distribution is a continuous probability distribution with a symmetric bell-shaped density curve.

It is characterized by its mean μ and standard deviation σ.

The mean determines the center.

The standard deviation determines the spread.

The mean, median and mode of a normal distribution are equal.

The total area under the density curve is one.

Half of the probability lies below the mean and half above it.

Increasing the mean shifts the distribution horizontally.

Increasing the standard deviation makes the curve wider and lowers its peak.

The normal distribution extends indefinitely in both directions.

Real-world variables may only approximately follow a normal distribution.

In this course, we use the notation:

X ~ N(μ,σ²)

The second parameter in this notation is variance, not standard deviation.

Some software uses standard deviation as its numerical input instead.
            `.trim(),

            example: `
Suppose hypothetical pitch velocities follow a normal distribution.

Mean:

μ = 90 mph

Standard deviation:

σ = 3 mph

Variance:

σ² = 9 mph²

We write:

X ~ N(90,9)

The center of the distribution is 90 mph.

Half the probability lies below 90 mph.

A larger standard deviation would make the distribution more spread out.

A larger mean would move the curve toward higher pitch velocities.
            `.trim(),

            remember:
                "Normal probabilities are areas under the curve. The mean controls location and the SD controls spread.",

            activity: normalActivity,

            questions: [

                mc(
                    "Suppose X ~ N(90,9), using the mean-variance convention. What is its standard deviation?",
                    [
                        "3",
                        "9",
                        "81"
                    ],
                    0,
                    "The second parameter is variance. Standard deviation equals √9=3."
                ),

                tf(
                    "Increasing the standard deviation of a normal distribution while holding the mean fixed makes its density curve wider.",
                    true,
                    "A larger standard deviation spreads the probability over a wider range."
                ),

                numeric(
                    "For a normal distribution with mean 90 mph, what is P(X<90)?",
                    0.5,
                    "The normal distribution is symmetric around its mean, so half the probability lies below 90."
                )
            ],

            cheatSheet: {

                summary:
                    "The normal distribution is a symmetric continuous distribution determined by mean and standard deviation.",

                keyPoints: [
                    "Symmetric bell-shaped curve.",
                    "Mean = median = mode.",
                    "Total probability area = 1.",
                    "Half the probability lies on each side of μ.",
                    "Larger σ produces greater spread.",
                    "N(μ,σ²) uses the mean-variance convention."
                ],

                formulas: [

                    formula(
                        "Normal Distribution Parameters",

                        "X ~ N(μ,σ²)",

                        "Specify a normal probability model.",

                        [
                            ["X", "Normally distributed random variable"],
                            ["μ", "Population mean"],
                            ["σ²", "Population variance"],
                            ["σ", "Population standard deviation"]
                        ],

                        "Pitch velocities have μ=90 mph and σ=3 mph.",

                        [
                            "μ = 90",
                            "σ = 3",
                            "σ² = 3² = 9",
                            "X ~ N(90,9)"
                        ],

                        "The model has mean 90 mph and standard deviation 3 mph."
                    )
                ],

                commonMistake:
                    "Check whether the notation or software requires variance or standard deviation as its second parameter."
            }
        },


        /* ==========================================
           4.9 — Z-SCORES
        ========================================== */

        {
            id: "u04-z-scores",

            number: "4.9",

            title: "Z-Scores",

            icon: "z",

            theme: "Comparing Athletic Performance",

            explanation: `
A z-score describes an observation's distance from a population mean in standard deviation units.

The formula is:

z = (x−μ)/σ

A positive z-score indicates that the observation is above the mean.

A negative z-score indicates that the observation is below the mean.

A z-score of zero indicates that the observation equals the mean.

Z-scores have no measurement units.

They allow comparison of observations measured on different scales.

Standardizing a normally distributed random variable creates a standard normal variable with mean zero and standard deviation one.

A z-score can also be calculated for nonnormal data, but normal probability calculations require an appropriate normal model.
            `.trim(),

            example: `
A hypothetical pitching distribution has:

μ = 90 mph

σ = 3 mph

Pitch A:

x = 84 mph

z = (84−90)/3

= −2

Pitch B:

x = 90 mph

z = (90−90)/3

= 0

Pitch C:

x = 96 mph

z = (96−90)/3

= 2

Pitch A is two standard deviations below the mean.

Pitch C is two standard deviations above the mean.

Both are equally distant from the mean in standardized units.
            `.trim(),

            remember:
                "The sign tells you the direction. The absolute value tells you the number of standard deviations from the mean.",

            activity: zScoreActivity,

            questions: [

                numeric(
                    "Pitch velocity has μ=90 mph and σ=3 mph. Calculate the z-score of a 96 mph pitch.",
                    2,
                    "z=(96−90)/3=6/3=2."
                ),

                numeric(
                    "A Steel Ball Run-inspired race has mean completion time 120 minutes and SD 15 minutes. A racer completes it in 90 minutes. Find the z-score.",
                    -2,
                    "z=(90−120)/15=−30/15=−2. The time is two standard deviations below the mean."
                ),

                tf(
                    "A z-score calculated from pitch velocities has measurement units of mph.",
                    false,
                    "Both the numerator and denominator have the same units, which cancel."
                )
            ],

            cheatSheet: {

                summary:
                    "Z-scores standardize observations relative to their mean and standard deviation.",

                keyPoints: [
                    "Positive z: Above mean.",
                    "Negative z: Below mean.",
                    "Zero z: At mean.",
                    "Z-scores are unitless.",
                    "Normal probabilities require an appropriate normal model."
                ],

                formulas: [

                    formula(
                        "Population Z-Score",

                        "z = (x−μ)/σ",

                        "Measure the standardized distance of an observation from the population mean.",

                        [
                            ["z", "Standardized score"],
                            ["x", "Observed value"],
                            ["μ", "Population mean"],
                            ["σ", "Population standard deviation"]
                        ],

                        "A pitch is 96 mph. The population mean is 90 mph and the SD is 3 mph.",

                        [
                            "x = 96",
                            "μ = 90",
                            "σ = 3",
                            "z = (96−90)/3",
                            "= 6/3",
                            "= 2"
                        ],

                        "The pitch is two standard deviations above the mean."
                    ),

                    formula(
                        "Convert a Z-Score Back to Original Units",

                        "x = μ + zσ",

                        "Find an observation when its z-score is known.",

                        [
                            ["x", "Original-scale value"],
                            ["μ", "Population mean"],
                            ["z", "Standardized score"],
                            ["σ", "Population standard deviation"]
                        ],

                        "Find a pitch velocity with z=−2 when μ=90 and σ=3.",

                        [
                            "μ = 90",
                            "z = −2",
                            "σ = 3",
                            "x = 90 + (−2)(3)",
                            "= 84 mph"
                        ],

                        "A velocity two standard deviations below the mean is 84 mph."
                    )
                ],

                commonMistake:
                    "Subtract the mean first, then divide by the standard deviation. Do not reverse the subtraction."
            }
        },


        /* ==========================================
           4.10 — NORMAL PROBABILITIES
        ========================================== */

        {
            id: "u04-normal-probabilities",

            number: "4.10",

            title: "Normal Probabilities & Percentiles",

            icon: "Φ",

            theme: "Baseball Scouting",

            explanation: `
A normal distribution allows probabilities to be calculated using standardized values.

First calculate the z-score.

Then use the standard normal cumulative distribution function, written Φ(z).

Φ(z) gives the probability to the left of z.

Left-tail probability:

P(X≤x) = Φ(z)

Right-tail probability:

P(X>x) = 1−Φ(z)

Between-value probability:

P(a≤X≤b) = Φ(z_b)−Φ(z_a)

A percentile reverses this process.

Start with the desired cumulative probability.

Find the corresponding z-score.

Convert that z-score to the original measurement units:

x = μ+zσ

In R:

pnorm(x, mean, sd) gives a normal cumulative probability.

qnorm(p, mean, sd) gives the value corresponding to a cumulative probability.

Do not confuse a percentile value with a percentile probability.
            `.trim(),

            example: `
Pitch velocities follow N(90,9).

Therefore μ=90 and σ=3.

Question 1:

What proportion of pitches are slower than 96 mph?

z = (96−90)/3 = 2

P(X<96) = Φ(2)

≈ .9772

Question 2:

What proportion exceed 96 mph?

P(X>96) = 1−.9772

≈ .0228

Question 3:

What proportion fall between 87 and 96 mph?

Lower z = (87−90)/3 = −1

Upper z = (96−90)/3 = 2

P(87<X<96)

= Φ(2)−Φ(−1)

≈ .9772−.1587

≈ .8186 using unrounded probabilities.

Question 4:

What pitch velocity corresponds to the 95th percentile?

z ≈ 1.645

x = 90+1.645(3)

≈ 94.94 mph.
            `.trim(),

            remember:
                "Left tail uses the CDF directly. Right tail subtracts from one. Between two values subtracts cumulative probabilities.",

            activity: normalProbabilityActivity,

            questions: [

                numeric(
                    "For a normal model, Φ(2)≈.9772. What is P(Z>2)?",
                    0.0228,
                    "Right-tail probability equals 1−Φ(2)=1−.9772=.0228.",
                    0.001
                ),

                numeric(
                    "A standard normal distribution has Φ(1)≈.8413 and Φ(−1)≈.1587. Calculate P(−1<Z<1).",
                    0.6826,
                    "Subtract the lower cumulative probability from the upper: .8413−.1587=.6826.",
                    0.001
                ),

                numeric(
                    "Pitch velocities have μ=90 and σ=3. The 95th percentile corresponds to z≈1.645. Find the velocity to two decimal places.",
                    94.94,
                    "x=μ+zσ=90+1.645(3)=94.935, approximately 94.94 mph.",
                    0.02
                )
            ],

            cheatSheet: {

                summary:
                    "Normal probabilities are cumulative areas. Percentile calculations reverse the cumulative probability process.",

                keyPoints: [
                    "Φ(z) = standard normal left-tail probability.",
                    "Right tail = 1 minus left tail.",
                    "Between = upper CDF minus lower CDF.",
                    "Percentiles use inverse normal calculations.",
                    "pnorm() calculates probabilities in R.",
                    "qnorm() calculates percentile values in R."
                ],

                formulas: [

                    formula(
                        "Normal Left-Tail Probability",

                        "P(X≤x) = Φ((x−μ)/σ)",

                        "Find the proportion below or at a selected value.",

                        [
                            ["x", "Selected observation"],
                            ["μ", "Population mean"],
                            ["σ", "Population SD"],
                            ["Φ", "Standard normal CDF"]
                        ],

                        "Find the probability of a pitch below 96 mph with μ=90 and σ=3.",

                        [
                            "x = 96; μ = 90; σ = 3",
                            "z = (96−90)/3 = 2",
                            "Φ(2) ≈ .9772"
                        ],

                        "Approximately 97.72% of pitches fall below 96 mph."
                    ),

                    formula(
                        "Normal Right-Tail Probability",

                        "P(X>x) = 1−Φ((x−μ)/σ)",

                        "Find the proportion exceeding a specified value.",

                        [
                            ["x", "Threshold"],
                            ["μ", "Population mean"],
                            ["σ", "Population SD"],
                            ["Φ", "Standard normal CDF"]
                        ],

                        "Find the probability that a pitch exceeds 96 mph.",

                        [
                            "z = (96−90)/3 = 2",
                            "Φ(2) ≈ .9772",
                            "P(X>96) ≈ 1−.9772",
                            "≈ .0228"
                        ],

                        "Approximately 2.28% of pitches exceed 96 mph."
                    ),

                    formula(
                        "Normal Interval Probability",

                        "P(a≤X≤b) = Φ(z_b)−Φ(z_a)",

                        "Find the proportion between two values.",

                        [
                            ["a", "Lower boundary"],
                            ["b", "Upper boundary"],
                            ["z_a", "Standardized lower boundary"],
                            ["z_b", "Standardized upper boundary"],
                            ["Φ", "Standard normal CDF"]
                        ],

                        "Find the probability of a pitch between 87 and 93 mph.",

                        [
                            "μ = 90; σ = 3",
                            "z_a = (87−90)/3 = −1",
                            "z_b = (93−90)/3 = 1",
                            "Φ(1) ≈ .8413",
                            "Φ(−1) ≈ .1587",
                            "Probability ≈ .8413−.1587",
                            "≈ .6826"
                        ],

                        "Approximately 68.26% of pitches fall within this range."
                    ),

                    formula(
                        "Normal Percentile Value",

                        "x = μ + σΦ⁻¹(p)",

                        "Find the value associated with a specified cumulative probability.",

                        [
                            ["x", "Required percentile value"],
                            ["μ", "Population mean"],
                            ["σ", "Population SD"],
                            ["p", "Desired cumulative probability"],
                            ["Φ⁻¹(p)", "Corresponding standard normal quantile"]
                        ],

                        "Find the 95th percentile of pitch velocity with μ=90 and σ=3.",

                        [
                            "p = .95",
                            "Φ⁻¹(.95) ≈ 1.64485",
                            "x = 90 + 3(1.64485)",
                            "x ≈ 94.93 mph"
                        ],

                        "Approximately 95% of pitches are at or below 94.93 mph."
                    )
                ],

                example:
                    "R examples:\n\n" +

                    "pnorm(96, mean=90, sd=3)\n" +
                    "Left-tail probability.\n\n" +

                    "pnorm(96, 90, 3, lower.tail=FALSE)\n" +
                    "Right-tail probability.\n\n" +

                    "pnorm(93,90,3) - pnorm(87,90,3)\n" +
                    "Between-value probability.\n\n" +

                    "qnorm(.95, mean=90, sd=3)\n" +
                    "95th percentile value.",

                commonMistake:
                    "Do not treat a right-tail question as a left-tail question. Draw and shade the requested region first."
            }
        },


        /* ==========================================
           4.11 — EMPIRICAL RULE
        ========================================== */

        {
            id: "u04-empirical-rule",

            number: "4.11",

            title: "Empirical Rule",

            icon: "68%",

            theme: "Football Passing Yards",

            explanation: `
The empirical rule describes approximate probabilities in a normal distribution.

Approximately 68% of observations lie within one standard deviation of the mean.

Approximately 95% lie within two standard deviations.

Approximately 99.7% lie within three standard deviations.

The corresponding intervals are:

μ ± σ

μ ± 2σ

μ ± 3σ

Because the normal distribution is symmetric, the remaining probability is divided equally between the two tails.

For example, approximately 5% lies outside two standard deviations, with about 2.5% in each tail.

The empirical rule is an approximation for normal or approximately normal distributions.

It should not automatically be applied to strongly skewed or otherwise nonnormal distributions.
            `.trim(),

            example: `
A hypothetical quarterback's passing yards per game have an approximately normal distribution.

Mean:

μ = 250 yards

Standard deviation:

σ = 40 yards

Within one SD:

250 ± 40

210 to 290 yards

Approximately 68%.

Within two SD:

250 ± 80

170 to 330 yards

Approximately 95%.

Within three SD:

250 ± 120

130 to 370 yards

Approximately 99.7%.

About 2.5% of performances exceed 330 yards using the empirical rule.
            `.trim(),

            remember:
                "The 68–95–99.7 percentages describe central intervals in approximately normal distributions.",

            activity: empiricalActivity,

            questions: [

                numeric(
                    "A normal distribution has μ=100 and σ=10. What is the upper boundary of its approximate central 95% interval?",
                    120,
                    "The central 95% interval is approximately μ±2σ. The upper boundary is 100+2(10)=120."
                ),

                numeric(
                    "Using the empirical rule, what percentage of observations lies above μ+2σ? Enter the percentage without the percent sign.",
                    2.5,
                    "Approximately 5% lies outside the central 95% interval. Symmetry places about 2.5% in each tail."
                ),

                tf(
                    "The empirical rule applies automatically to every strongly right-skewed distribution.",
                    false,
                    "The empirical rule is intended for normal or approximately normal distributions."
                )
            ],

            cheatSheet: {

                summary:
                    "The empirical rule provides approximate central probabilities for normal distributions.",

                keyPoints: [
                    "Within 1 SD: Approximately 68%.",
                    "Within 2 SDs: Approximately 95%.",
                    "Within 3 SDs: Approximately 99.7%.",
                    "Outside 2 SDs: Approximately 5%.",
                    "Each tail beyond 2 SDs: Approximately 2.5%.",
                    "Use only for an approximately normal distribution."
                ],

                formulas: [

                    formula(
                        "Empirical Rule Interval",

                        "Lower = μ−kσ; Upper = μ+kσ",

                        "Find the central interval containing approximately 68%, 95%, or 99.7% of normal observations.",

                        [
                            ["μ", "Population mean"],
                            ["σ", "Population standard deviation"],
                            ["k", "Number of standard deviations: 1, 2 or 3"]
                        ],

                        "A quarterback averages 250 passing yards with SD 40 yards. Find the central 95% interval.",

                        [
                            "μ = 250",
                            "σ = 40",
                            "k = 2",
                            "Lower = 250−2(40) = 170",
                            "Upper = 250+2(40) = 330"
                        ],

                        "Approximately 95% of games fall between 170 and 330 passing yards."
                    ),

                    formula(
                        "Probability in One Outside Tail",

                        "Tail probability ≈ (1−central probability)/2",

                        "Find one tail beyond a symmetric central interval.",

                        [
                            ["Central probability", "Probability within the chosen interval"],
                            ["Tail probability", "Probability in one outside tail"]
                        ],

                        "Find the approximate probability of passing for more than 330 yards.",

                        [
                            "Central probability ≈ .95",
                            "Outside probability ≈ 1−.95 = .05",
                            "One tail ≈ .05/2",
                            "= .025"
                        ],

                        "Approximately 2.5% of games exceed 330 passing yards."
                    )
                ],

                commonMistake:
                    "The 95% empirical-rule interval is approximately ±2 SD. A precise central normal 95% interval uses about ±1.96 SD."
            }
        }
    ]
};

export default unit04;
