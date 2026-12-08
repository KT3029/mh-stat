
/* ==================================================
   M.H. STAT
   UNIT 10 — LOGISTIC REGRESSION

   14 lessons
   42 mastery questions
   14 interactive activities
   Progressive formula cheat sheet

   Sports datasets and models are illustrative.
================================================== */


/* ==================================================
   1. SHARED HELPERS
================================================== */

const colors = {
    purple: "#a18bd1",
    blue: "#829fc9",
    green: "#68a987",
    amber: "#d4ad68",
    red: "#cf7272",
    muted: "#91919f",
    grid: "#383840",
    surface: "#25252d",
    text: "#e5e5e9"
};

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

function fmt(value, digits = 4) {
    if (!Number.isFinite(value)) {
        return String(value);
    }

    return Number(value.toFixed(digits));
}

function percent(value, digits = 2) {
    return `${(value * 100).toFixed(digits)}%`;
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
    tolerance = .01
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

function sheet(
    summary,
    keyPoints,
    formulas,
    commonMistake,
    example = ""
) {
    return {
        summary,
        keyPoints,
        formulas,
        commonMistake,
        example
    };
}

function slider(
    key,
    label,
    min,
    max,
    value,
    step = 1
) {
    return {
        key,
        label,
        min,
        max,
        value,
        step
    };
}

function dropdown(key, label, value, options) {
    return {
        key,
        label,
        value,
        options
    };
}

function displayP(p) {
    return p < .0001
        ? p.toExponential(3)
        : p.toFixed(4);
}


/* ==================================================
   2. LOGISTIC REGRESSION CALCULATIONS
================================================== */


/* Probability → odds */

function probabilityToOdds(p) {
    return p / (1 - p);
}


/* Odds → probability */

function oddsToProbability(odds) {
    if (odds === Infinity) return 1;

    return odds / (1 + odds);
}


/* Probability → log odds */

function logit(p) {
    return Math.log(p) - Math.log1p(-p);
}


/*
   Numerically stable inverse logit.

   This avoids unnecessary overflow when
   the linear predictor is very negative.
*/

function sigmoid(eta) {

    if (eta >= 0) {
        return 1 / (1 + Math.exp(-eta));
    }

    const expEta = Math.exp(eta);

    return expEta / (1 + expEta);
}


/* General linear predictor */

function linearPredictor(
    intercept,
    coefficients,
    inputs
) {

    return intercept + coefficients.reduce(
        (total, coefficient, i) =>
            total + coefficient * inputs[i],
        0
    );
}


/* General logistic regression prediction */

function logisticPrediction(
    intercept,
    coefficients,
    inputs
) {

    const eta = linearPredictor(
        intercept,
        coefficients,
        inputs
    );

    return {
        eta,
        odds: Math.exp(eta),
        probability: sigmoid(eta)
    };
}


/* Odds ratio */

function oddsRatio(beta, change = 1) {

    return Math.exp(beta * change);
}


/* Percentage change in odds */

function oddsPercentChange(beta, change = 1) {

    return 100 * (
        oddsRatio(beta, change) - 1
    );
}


/* Convert a baseline probability using an OR */

function applyOddsRatio(p, OR) {

    return sigmoid(
        logit(p) + Math.log(OR)
    );
}


/*
   Stable softplus calculation.

   softplus(x) = log(1 + exp(x))
*/

function softplus(x) {

    return Math.max(x, 0)
        + Math.log1p(
            Math.exp(-Math.abs(x))
        );
}


/*
   Bernoulli log-likelihood for a logistic model.

   data = [
       { x: [predictor values], y: 0 or 1 }
   ]

   coefficients = [intercept, slope1, slope2, ...]
*/

function logisticLogLikelihood(
    data,
    coefficients
) {

    return data.reduce((total, observation) => {

        const eta = linearPredictor(
            coefficients[0],
            coefficients.slice(1),
            observation.x
        );

        const contribution = observation.y === 1

            ? -softplus(-eta)

            : -softplus(eta);

        return total + contribution;

    }, 0);
}


/* Intercept-only Bernoulli log-likelihood */

function binomialLogLikelihood(
    p,
    successes,
    failures
) {

    const successTerm = successes === 0

        ? 0

        : successes * Math.log(p);

    const failureTerm = failures === 0

        ? 0

        : failures * Math.log1p(-p);

    return successTerm + failureTerm;
}


/* Akaike Information Criterion */

function AIC(logLikelihood, parameters) {

    return -2 * logLikelihood
        + 2 * parameters;
}


/* ==================================================
   3. NORMAL DISTRIBUTION & WALD INFERENCE
================================================== */

function normalPDF(z) {

    return Math.exp(-0.5 * z * z)
        / Math.sqrt(2 * Math.PI);
}


/*
   Approximation to the standard normal upper tail.

   Uses a polynomial approximation for
   moderate and large absolute z-values.
*/

function normalUpperTail(z) {

    if (z < 0) {
        return 1 - normalUpperTail(-z);
    }

    if (z === 0) return .5;

    const t = 1 / (1 + .2316419 * z);

    const polynomial =
        .319381530 * t
        - .356563782 * t * t
        + 1.781477937 * t ** 3
        - 1.821255978 * t ** 4
        + 1.330274429 * t ** 5;

    return Math.max(
        0,
        normalPDF(z) * polynomial
    );
}

function normalCDF(z) {

    return z < 0

        ? normalUpperTail(-z)

        : 1 - normalUpperTail(z);
}

function inverseNormal(p) {

    if (p <= 0) return -Infinity;
    if (p >= 1) return Infinity;
    if (p === .5) return 0;

    if (p < .5) {
        return -inverseNormal(1 - p);
    }

    let low = 0;
    let high = 10;

    for (let i = 0; i < 65; i++) {

        const mid = (low + high) / 2;

        if (normalCDF(mid) < p) {
            low = mid;
        } else {
            high = mid;
        }
    }

    return (low + high) / 2;
}

function normalPValue(z, alternative = "two") {

    if (alternative === "left") {

        return normalCDF(z);
    }

    if (alternative === "right") {

        return normalUpperTail(z);
    }

    return Math.min(
        1,
        2 * normalUpperTail(Math.abs(z))
    );
}


/* Logistic regression coefficient inference */

function waldInference(
    estimate,
    se,
    confidence = .95,
    nullValue = 0
) {

    const z = (estimate - nullValue) / se;

    const pValue = normalPValue(z);

    const critical = inverseNormal(
        (1 + confidence) / 2
    );

    const margin = critical * se;

    const lower = estimate - margin;
    const upper = estimate + margin;

    return {
        z,
        pValue,
        critical,
        margin,

        lower,
        upper,

        OR: Math.exp(estimate),

        ORLower: Math.exp(lower),
        ORUpper: Math.exp(upper)
    };
}


/* ==================================================
   4. CLASSIFICATION EVALUATION
================================================== */

/*
   Hypothetical predicted probabilities and
   observed binary outcomes for 12 observations.
*/

const classificationData = [
    { p: .95, y: 1 },
    { p: .88, y: 1 },
    { p: .82, y: 1 },
    { p: .75, y: 0 },
    { p: .68, y: 1 },
    { p: .60, y: 1 },
    { p: .52, y: 0 },
    { p: .45, y: 1 },
    { p: .35, y: 0 },
    { p: .25, y: 0 },
    { p: .15, y: 0 },
    { p: .05, y: 0 }
];

function confusionMatrix(data, threshold = .5) {

    let TP = 0;
    let TN = 0;
    let FP = 0;
    let FN = 0;

    data.forEach(observation => {

        const prediction =
            observation.p >= threshold ? 1 : 0;

        if (prediction === 1 && observation.y === 1) {
            TP++;
        }

        if (prediction === 0 && observation.y === 0) {
            TN++;
        }

        if (prediction === 1 && observation.y === 0) {
            FP++;
        }

        if (prediction === 0 && observation.y === 1) {
            FN++;
        }
    });

    const n = TP + TN + FP + FN;

    function divide(a, b) {
        return b === 0 ? NaN : a / b;
    }

    return {
        TP,
        TN,
        FP,
        FN,

        accuracy: divide(TP + TN, n),

        sensitivity: divide(TP, TP + FN),

        specificity: divide(TN, TN + FP),

        precision: divide(TP, TP + FP),

        falsePositiveRate: divide(FP, FP + TN)
    };
}

function metric(value) {

    return Number.isFinite(value)

        ? percent(value)

        : "Undefined";
}


/* ==================================================
   5. SVG VISUALIZATION HELPERS
================================================== */

const SVG_NS = "http://www.w3.org/2000/svg";

function svgEl(tag, attrs = {}, value = "") {

    const node = document.createElementNS(
        SVG_NS,
        tag
    );

    Object.entries(attrs).forEach(
        ([key, value]) =>
            node.setAttribute(key, value)
    );

    if (value !== "") {
        node.textContent = value;
    }

    return node;
}

function chart(height, label) {

    const svg = svgEl("svg", {
        viewBox: `0 0 540 ${height}`,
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

    svg.append(svgEl("text", {
        x,
        y,
        fill: color,
        "font-size": size,
        "text-anchor": anchor
    }, String(value)));
}

function line(
    svg,
    x1, y1,
    x2, y2,
    color = colors.grid,
    width = 1,
    dashed = false
) {

    const attrs = {
        x1, y1, x2, y2,
        stroke: color,
        "stroke-width": width
    };

    if (dashed) {
        attrs["stroke-dasharray"] = "5 4";
    }

    svg.append(svgEl("line", attrs));
}

function dot(
    svg,
    x,
    y,
    color,
    radius = 5
) {

    svg.append(svgEl("circle", {
        cx: x,
        cy: y,
        r: radius,
        fill: color
    }));
}

function rect(
    svg,
    x,
    y,
    width,
    height,
    fill
) {

    svg.append(svgEl("rect", {
        x,
        y,
        width,
        height,
        fill,
        rx: 3
    }));
}


/* Generic Cartesian chart */

function axes(
    svg,
    xmin,
    xmax,
    ymin,
    ymax,
    xLabel,
    yLabel,
    height = 310
) {

    const left = 65;
    const right = 505;
    const top = 35;
    const bottom = height - 55;

    const sx = x =>
        left + (x - xmin)
        / (xmax - xmin)
        * (right - left);

    const sy = y =>
        bottom - (y - ymin)
        / (ymax - ymin)
        * (bottom - top);

    for (let i = 0; i <= 5; i++) {

        const x =
            xmin + (xmax - xmin) * i / 5;

        line(
            svg,
            sx(x), top,
            sx(x), bottom
        );

        text(
            svg,
            sx(x), bottom + 18,
            fmt(x, 2),
            colors.muted, 10
        );
    }

    for (let i = 0; i <= 4; i++) {

        const y =
            ymin + (ymax - ymin) * i / 4;

        line(
            svg,
            left, sy(y),
            right, sy(y)
        );

        text(
            svg,
            left - 9,
            sy(y) + 4,
            fmt(y, 2),
            colors.muted,
            10,
            "end"
        );
    }

    line(
        svg,
        left, bottom,
        right, bottom,
        colors.muted
    );

    line(
        svg,
        left, top,
        left, bottom,
        colors.muted
    );

    text(
        svg,
        285,
        height - 8,
        xLabel,
        colors.muted
    );

    text(
        svg,
        left, 17,
        yLabel,
        colors.muted,
        11,
        "start"
    );

    return {
        sx,
        sy,
        left,
        right,
        top,
        bottom
    };
}


/* --------------------------------------------------
   Sigmoid curves
-------------------------------------------------- */

function logisticChart({
    series,
    xmin = 0,
    xmax = 30,
    selectedX = null,
    xLabel = "Predictor",
    scale = "probability",
    observations = []
}) {

    const height = 340;

    const svg = chart(
        height,
        "Logistic regression prediction chart"
    );

    function transform(eta) {

        if (scale === "logodds") {
            return eta;
        }

        if (scale === "odds") {
            return Math.exp(eta);
        }

        return sigmoid(eta);
    }

    const endpointValues = series.flatMap(
        s => [
            transform(s.eta(xmin)),
            transform(s.eta(xmax))
        ]
    );

    let ymin;
    let ymax;
    let yLabel;

    if (scale === "logodds") {

        ymin = Math.min(
            0,
            ...endpointValues
        ) - 1;

        ymax = Math.max(
            0,
            ...endpointValues
        ) + 1;

        yLabel = "Predicted log odds";

    } else if (scale === "odds") {

        ymin = 0;
        ymax = Math.max(1, ...endpointValues) * 1.1;

        yLabel = "Predicted odds";

    } else {

        ymin = 0;
        ymax = 1;

        yLabel = "Predicted probability";
    }

    const { sx, sy } = axes(
        svg,
        xmin, xmax,
        ymin, ymax,
        xLabel, yLabel,
        height
    );

    if (scale === "probability") {

        line(
            svg,
            sx(xmin), sy(.5),
            sx(xmax), sy(.5),
            colors.muted,
            1,
            true
        );

        observations.forEach(([x, y]) => {

            dot(
                svg,
                sx(x),
                sy(y),
                y === 1
                    ? colors.green
                    : colors.red,
                4
            );
        });
    }

    series.forEach((s, index) => {

        const points = Array.from(
            { length: 241 },
            (_, i) => {

                const x =
                    xmin + (xmax - xmin) * i / 240;

                return [
                    sx(x),
                    sy(transform(s.eta(x)))
                ];
            }
        );

        const path = points.map(
            ([x, y], i) =>
                `${i === 0 ? "M" : "L"}${x} ${y}`
        ).join(" ");

        svg.append(svgEl("path", {
            d: path,
            fill: "none",
            stroke: s.color,
            "stroke-width": 3
        }));

        if (selectedX !== null) {

            const y = transform(
                s.eta(selectedX)
            );

            line(
                svg,
                sx(selectedX), sy(y),
                sx(selectedX), sy(ymin),
                s.color, 1.5, true
            );

            dot(
                svg,
                sx(selectedX),
                sy(y),
                s.color,
                6
            );
        }

        const legendX =
            85 + index * (400 / series.length);

        line(
            svg,
            legendX, 322,
            legendX + 17, 322,
            s.color,
            3
        );

        text(
            svg,
            legendX + 22, 326,
            s.label,
            s.color,
            10,
            "start"
        );
    });

    /*
       Move the x-axis title above the legend
       to keep labels readable.
    */

    const axisTitle = Array.from(
        svg.querySelectorAll("text")
    ).find(node =>
        node.textContent === xLabel
    );

    if (axisTitle) {
        axisTitle.setAttribute("y", 310);
    }

    return svg;
}


/* --------------------------------------------------
   Probability grid
-------------------------------------------------- */

function probabilityGrid(p) {

    const svg = chart(
        185,
        "Expected successes and failures out of 100"
    );

    const successes = Math.round(p * 100);

    for (let i = 0; i < 100; i++) {

        const column = i % 20;
        const row = Math.floor(i / 20);

        rect(
            svg,
            20 + column * 25,
            15 + row * 25,
            20,
            20,
            i < successes
                ? colors.green
                : colors.red
        );
    }

    text(
        svg,
        20, 155,
        `${successes} expected successes`,
        colors.green,
        12,
        "start"
    );

    text(
        svg,
        520, 155,
        `${100 - successes} expected failures`,
        colors.red,
        12,
        "end"
    );

    text(
        svg,
        270, 178,
        "Illustrative expected counts out of 100",
        colors.muted,
        11
    );

    return svg;
}


/* --------------------------------------------------
   Probability comparison
-------------------------------------------------- */

function probabilityBars(items) {

    const svg = chart(
        items.length * 70 + 20,
        "Probability comparison"
    );

    items.forEach((item, i) => {

        const y = i * 70 + 15;

        text(
            svg,
            25, y + 12,
            item.label,
            colors.text,
            12,
            "start"
        );

        text(
            svg,
            510, y + 12,
            percent(item.p),
            item.color,
            13,
            "end"
        );

        rect(
            svg,
            25, y + 23,
            485, 20,
            colors.grid
        );

        rect(
            svg,
            25, y + 23,
            485 * item.p, 20,
            item.color
        );
    });

    return svg;
}


/* --------------------------------------------------
   Likelihood curve
-------------------------------------------------- */

function likelihoodChart(
    successes,
    failures,
    selectedP
) {

    const svg = chart(
        310,
        "Bernoulli log-likelihood curve"
    );

    const n = successes + failures;

    const bestP = successes / n;

    const bestLL = binomialLogLikelihood(
        bestP,
        successes,
        failures
    );

    const selectedLL = binomialLogLikelihood(
        selectedP,
        successes,
        failures
    );

    const points = Array.from(
        { length: 197 },
        (_, i) => {

            const p = .01 + i * .005;

            return [
                p,

                binomialLogLikelihood(
                    p,
                    successes,
                    failures
                )
            ];
        }
    );

    const ymin = Math.min(
        ...points.map(p => p[1]),
        selectedLL
    ) - 2;

    const ymax = 0;

    const { sx, sy } = axes(
        svg,
        0, 1,
        ymin, ymax,
        "Proposed probability",
        "Log-likelihood"
    );

    const path = points.map(
        ([p, ll], i) =>
            `${i === 0 ? "M" : "L"}${sx(p)} ${sy(ll)}`
    ).join(" ");

    svg.append(svgEl("path", {
        d: path,
        fill: "none",
        stroke: colors.purple,
        "stroke-width": 3
    }));

    line(
        svg,
        sx(bestP), sy(ymin),
        sx(bestP), sy(bestLL),
        colors.green,
        2,
        true
    );

    dot(
        svg,
        sx(bestP),
        sy(bestLL),
        colors.green,
        6
    );

    dot(
        svg,
        sx(selectedP),
        sy(selectedLL),
        colors.amber,
        6
    );

    return svg;
}


/* --------------------------------------------------
   Normal distribution with two-sided p-value
-------------------------------------------------- */

function normalTestChart(z) {

    const svg = chart(
        270,
        "Two-sided Wald z-test"
    );

    const bound = Math.max(
        4,
        Math.abs(z) + 1
    );

    const baseline = 210;

    const sx = x =>
        45 + (x + bound)
        / (2 * bound) * 460;

    const sy = x =>
        baseline
        - normalPDF(x)
        / normalPDF(0) * 165;

    function shade(a, b) {

        if (b <= a) return;

        let d = `M${sx(a)} ${baseline} `;

        for (let i = 0; i <= 160; i++) {

            const x =
                a + (b - a) * i / 160;

            d += `L${sx(x)} ${sy(x)} `;
        }

        d += `L${sx(b)} ${baseline} Z`;

        svg.append(svgEl("path", {
            d,
            fill: colors.red,
            "fill-opacity": .5
        }));
    }

    shade(-bound, -Math.abs(z));

    shade(Math.abs(z), bound);

    const points = Array.from(
        { length: 401 },
        (_, i) =>
            -bound + 2 * bound * i / 400
    );

    const path = points.map(
        (x, i) =>
            `${i === 0 ? "M" : "L"}${sx(x)} ${sy(x)}`
    ).join(" ");

    svg.append(svgEl("path", {
        d: path,
        stroke: colors.purple,
        "stroke-width": 3,
        fill: "none"
    }));

    line(
        svg,
        45, baseline,
        505, baseline,
        colors.muted
    );

    for (let i = 0; i <= 8; i++) {

        const x =
            -bound + 2 * bound * i / 8;

        text(
            svg,
            sx(x),
            baseline + 18,
            fmt(x, 1),
            colors.muted,
            10
        );
    }

    line(
        svg,
        sx(z), 28,
        sx(z), baseline,
        colors.amber,
        2,
        true
    );

    text(
        svg,
        sx(z), 20,
        `z=${fmt(z, 3)}`,
        colors.amber
    );

    text(
        svg,
        270, 258,
        "Standard normal reference distribution",
        colors.muted
    );

    return svg;
}


/* --------------------------------------------------
   Classification threshold chart
-------------------------------------------------- */

function classificationChart(data, threshold) {

    const height = 300;

    const svg = chart(
        height,
        "Classification threshold visualization"
    );

    const { sx, sy } = axes(
        svg,
        0, 1,
        -.4, 1.4,
        "Predicted probability",
        "Observed outcome",
        height
    );

    const left = sx(0);
    const right = sx(1);

    svg.append(svgEl("rect", {
        x: left,
        y: sy(1.4),
        width: sx(threshold) - left,
        height: sy(-.4) - sy(1.4),
        fill: colors.red,
        "fill-opacity": .06
    }));

    svg.append(svgEl("rect", {
        x: sx(threshold),
        y: sy(1.4),
        width: right - sx(threshold),
        height: sy(-.4) - sy(1.4),
        fill: colors.green,
        "fill-opacity": .06
    }));

    line(
        svg,
        sx(threshold), sy(1.4),
        sx(threshold), sy(-.4),
        colors.amber,
        2,
        true
    );

    data.forEach(observation => {

        const prediction =
            observation.p >= threshold ? 1 : 0;

        dot(
            svg,
            sx(observation.p),
            sy(observation.y),

            prediction === observation.y

                ? colors.green

                : colors.red,

            6
        );
    });

    text(
        svg,
        sx(threshold),
        25,
        `Threshold=${threshold.toFixed(2)}`,
        colors.amber,
        11
    );

    text(
        svg,
        270, 278,
        "Green = correct classification; Red = incorrect",
        colors.muted,
        10
    );

    return svg;
}


/* --------------------------------------------------
   Reusable data table
-------------------------------------------------- */

function dataTable(headers, rows) {

    const wrapper = el("div");

    wrapper.style.overflowX = "auto";

    const table = el(
        "table",
        undefined,
        "formula-table"
    );

    table.style.width = "100%";

    const thead = el("thead");
    const head = el("tr");

    headers.forEach(value => {

        const cell = el("th", String(value));

        cell.style.padding = "8px";

        head.append(cell);
    });

    thead.append(head);
    table.append(thead);

    const tbody = el("tbody");

    rows.forEach(row => {

        const tr = el("tr");

        row.forEach((value, i) => {

            const cell = el(
                i === 0 ? "th" : "td",

                typeof value === "number"

                    ? String(fmt(value))

                    : String(value)
            );

            cell.style.padding = "8px";

            cell.style.textAlign =
                i === 0 ? "left" : "center";

            tr.append(cell);
        });

        tbody.append(tr);
    });

    table.append(tbody);
    wrapper.append(table);

    return wrapper;
}


/* ==================================================
   6. INTERACTIVE ACTIVITY BUILDERS
================================================== */

function activityOutput() {

    const output = el(
        "div",
        undefined,
        "activity-output"
    );

    output.style.whiteSpace = "pre-line";

    output.setAttribute(
        "aria-live",
        "polite"
    );

    return output;
}

function activityButton(label, action) {

    const button = el(
        "button",
        label,
        "activity-button"
    );

    button.type = "button";

    button.addEventListener(
        "click",
        action
    );

    return button;
}

function choiceActivity(
    title,
    description,
    choices
) {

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
        const output = activityOutput();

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

            const button = activityButton(
                choice.label,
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

function calculatorActivity(
    title,
    description,
    configurations,
    render
) {

    return function(container) {

        container.append(
            el("h3", title),
            el("p", description)
        );

        const controls = el("div");

        const visual = el("div");

        const output = activityOutput();

        const entries = {};

        function redraw() {

            const values = {};

            configurations.forEach(config => {

                const entry = entries[config.key];

                values[config.key] =
                    config.options

                        ? entry.input.value

                        : Number(entry.input.value);

                entry.label.textContent =
                    config.options

                        ? config.label

                        : `${config.label}: ${entry.input.value}`;
            });

            visual.replaceChildren();
            output.replaceChildren();

            render(values, visual, output);
        }

        configurations.forEach(config => {

            const wrapper = el("div");

            wrapper.style.margin = "12px 0";

            const label = el("label");

            label.style.display = "block";

            let input;

            if (config.options) {

                input = document.createElement(
                    "select"
                );

                config.options.forEach(
                    ([value, name]) => {

                        const option = el(
                            "option",
                            name
                        );

                        option.value = value;

                        input.append(option);
                    }
                );

            } else {

                input = document.createElement(
                    "input"
                );

                input.type = "range";
                input.min = config.min;
                input.max = config.max;
                input.step = config.step || 1;
            }

            input.value = config.value;

            input.style.width = "100%";

            input.setAttribute(
                "aria-label",
                config.label
            );

            entries[config.key] = {
                input,
                label
            };

            input.addEventListener(
                config.options ? "change" : "input",
                redraw
            );

            wrapper.append(label, input);

            controls.append(wrapper);
        });

        const reset = activityButton(
            "Reset experiment",
            () => {

                configurations.forEach(config => {

                    entries[config.key].input.value =
                        config.value;
                });

                redraw();
            }
        );

        container.append(
            controls,
            visual,
            output,
            reset
        );

        redraw();
    };
}


/* ==================================================
   7. INTERACTIVE ACTIVITIES
================================================== */


/* --------------------------------------------------
   10.1 — Binary response variables
-------------------------------------------------- */

const binaryActivity = calculatorActivity(

    "Linear versus Logistic Predictions",

    "Compare an illustrative linear probability model with a logistic regression model for basketball shots.",

    [
        slider(
            "distance",
            "Shot distance (feet)",
            0, 40, 15
        )
    ],

    ({ distance }, visual, output) => {

        const linear = .95 - .03 * distance;

        const logistic =
            sigmoid(3 - .2 * distance);

        const svg = chart(
            330,
            "Linear and logistic probability predictions"
        );

        const { sx, sy } = axes(
            svg,
            0, 40,
            -.4, 1.2,
            "Shot distance (feet)",
            "Predicted probability",
            330
        );

        [0, 1].forEach(value => {

            line(
                svg,
                sx(0), sy(value),
                sx(40), sy(value),
                colors.muted, 1.5, true
            );
        });

        line(
            svg,
            sx(0), sy(.95),
            sx(40), sy(.95 - .03 * 40),
            colors.blue,
            3
        );

        const path = Array.from(
            { length: 201 },
            (_, i) => {

                const x = i / 5;

                return `${i === 0 ? "M" : "L"}` +
                    `${sx(x)} ${sy(sigmoid(3 - .2 * x))}`;
            }
        ).join(" ");

        svg.append(svgEl("path", {
            d: path,
            fill: "none",
            stroke: colors.purple,
            "stroke-width": 3
        }));

        dot(
            svg,
            sx(distance),
            sy(linear),
            colors.blue,
            6
        );

        dot(
            svg,
            sx(distance),
            sy(logistic),
            colors.purple,
            6
        );

        visual.append(
            svg,

            dataTable(
                ["Model", "Prediction"],

                [
                    [
                        "Linear probability model",
                        fmt(linear)
                    ],

                    [
                        "Logistic regression",
                        fmt(logistic)
                    ]
                ]
            )
        );

        output.textContent =
            "Binary response:\n" +

            "Y=1: Made shot.\n" +

            "Y=0: Missed shot.\n\n" +

            `At ${distance} feet:\n\n` +

            `Linear model=${fmt(linear)}\n` +

            `Logistic model=${percent(logistic)}\n\n` +

            (
                linear < 0 || linear > 1

                    ? "The linear prediction is outside the valid probability range."

                    : "The linear prediction is currently within the valid probability range."
            ) +

            "\n\nBlue line: Linear probability model.\n" +

            "Purple curve: Logistic regression.\n\n" +

            "The logistic model keeps probabilities within zero and one.";
    }
);


/* --------------------------------------------------
   10.2 — Probability and odds
-------------------------------------------------- */

const probabilityOddsActivity = calculatorActivity(

    "Probability-to-Odds Laboratory",

    "Imagine a basketball player's probability of making a free throw. Convert between probabilities and odds.",

    [
        slider(
            "probability",
            "Success probability (%)",
            1, 99, 80
        )
    ],

    ({ probability }, visual, output) => {

        const p = probability / 100;

        const odds = probabilityToOdds(p);

        visual.append(
            probabilityGrid(p)
        );

        output.textContent =
            `Probability of success=${fmt(p)}\n` +

            `Probability of failure=${fmt(1 - p)}\n\n` +

            "Odds=p/(1−p)\n\n" +

            `Odds=${fmt(p)}/${fmt(1 - p)}\n` +

            `=${fmt(odds)}\n\n` +

            `Odds of success=${fmt(odds)} to 1\n\n` +

            "Convert back into probability:\n\n" +

            `p=${fmt(odds)}/(1+${fmt(odds)})\n` +

            `=${fmt(oddsToProbability(odds))}\n\n` +

            "Probability compares successes with all outcomes. Odds compare successes with failures.";
    }
);


/* --------------------------------------------------
   10.3 — Log odds and logit
-------------------------------------------------- */

const logOddsActivity = calculatorActivity(

    "Probability → Odds → Log Odds",

    "Explore the natural logarithm transformation using a hypothetical chance of drawing a useful Magic: The Gathering card.",

    [
        slider(
            "probability",
            "Success probability (%)",
            1, 99, 50
        )
    ],

    ({ probability }, visual, output) => {

        const p = probability / 100;

        const odds = probabilityToOdds(p);

        const eta = logit(p);

        const svg = chart(
            155,
            "Log odds number line"
        );

        const sx = value =>
            270 + value * 44;

        line(
            svg,
            sx(-5), 75,
            sx(5), 75,
            colors.muted
        );

        for (let i = -5; i <= 5; i++) {

            line(
                svg,
                sx(i), 69,
                sx(i), 81,
                colors.muted
            );

            text(
                svg,
                sx(i), 99,
                i,
                colors.muted,
                10
            );
        }

        dot(
            svg,
            sx(eta), 75,
            colors.purple,
            7
        );

        text(
            svg,
            sx(eta), 48,
            fmt(eta),
            colors.purple,
            13
        );

        text(
            svg,
            270, 138,
            "Log odds",
            colors.muted
        );

        visual.append(
            probabilityGrid(p),
            svg
        );

        output.textContent =
            `Probability=${fmt(p)}\n\n` +

            `Odds=${fmt(odds)}\n\n` +

            "logit(p)=ln[p/(1−p)]\n\n" +

            `logit(${fmt(p)})=ln(${fmt(odds)})\n` +

            `=${fmt(eta)}\n\n` +

            (
                eta > 0

                    ? "Positive log odds: Success is more likely than failure."

                    : eta < 0

                        ? "Negative log odds: Failure is more likely than success."

                        : "Zero log odds: Success and failure are equally likely."
            ) +

            "\n\nThe logit transformation maps probabilities between zero and one onto the entire real number line.";
    }
);


/* --------------------------------------------------
   10.4 — The sigmoid function
-------------------------------------------------- */

const sigmoidActivity = calculatorActivity(

    "Explore the Inverse Logit",

    "Move the linear predictor and observe its transformation into a probability.",

    [
        slider(
            "eta",
            "Linear predictor (log odds)",
            -8, 8, 0, .1
        )
    ],

    ({ eta }, visual, output) => {

        const odds = Math.exp(eta);

        const p = sigmoid(eta);

        visual.append(

            logisticChart({
                xmin: -8,
                xmax: 8,

                selectedX: eta,

                xLabel: "Log odds (η)",

                series: [
                    {
                        label: "Inverse logit",
                        color: colors.purple,
                        eta: x => x
                    }
                ]
            }),

            probabilityBars([
                {
                    label: "Predicted probability",
                    p,
                    color: colors.green
                }
            ])
        );

        output.textContent =
            `Log odds η=${eta}\n\n` +

            `Odds=e^(${eta})\n` +

            `=${fmt(odds, 6)}\n\n` +

            "Inverse logit:\n\n" +

            `p=1/[1+e^(−(${eta}))]\n\n` +

            `p=${fmt(p, 6)}\n\n` +

            `Predicted probability=${percent(p)}\n\n` +

            "The sigmoid function converts any finite real-valued linear predictor into a probability strictly between zero and one.";
    }
);


/* --------------------------------------------------
   10.5 — Simple logistic regression
-------------------------------------------------- */

const simpleLogisticActivity = calculatorActivity(

    "Penguin Body Mass Regression",

    "Explore the lecture-style logistic regression equation using body mass in grams. The original response coding has not been confirmed, so the outcome is labeled Y=1.",

    [
        slider(
            "mass",
            "Body mass (grams)",
            3000, 6000, 4500, 50
        ),

        slider(
            "intercept",
            "Intercept",
            -35, -20, -28.418, .001
        ),

        slider(
            "slope",
            "Body mass coefficient",
            .003, .009, .00637, .00001
        ),

        dropdown(
            "scale",
            "Display scale",
            "probability",

            [
                ["probability", "Probability"],
                ["logodds", "Log odds"],
                ["odds", "Odds"]
            ]
        )
    ],

    ({ mass, intercept, slope, scale }, visual, output) => {

        const result = logisticPrediction(
            intercept,
            [slope],
            [mass]
        );

        visual.append(

            logisticChart({
                xmin: 3000,
                xmax: 6000,

                selectedX: mass,

                xLabel: "Body mass (grams)",

                scale,

                series: [
                    {
                        label: "Penguin model",
                        color: colors.purple,

                        eta: x =>
                            intercept + slope * x
                    }
                ]
            })
        );

        output.textContent =
            `logit(p)=${intercept}+${slope}x\n\n` +

            `At x=${mass} grams:\n\n` +

            `η=${intercept}+${slope}(${mass})\n` +

            `=${fmt(result.eta, 6)}\n\n` +

            `Odds=${fmt(result.odds, 6)}\n\n` +

            `Probability of Y=1=${percent(result.probability)}\n\n` +

            `Odds ratio per gram=${fmt(Math.exp(slope), 6)}\n\n` +

            `Odds ratio per 100 grams=${fmt(Math.exp(slope * 100), 4)}\n\n` +

            "The fitted relationship is linear on the log-odds scale, not on the probability scale.";
    }
);


/* --------------------------------------------------
   10.6 — Predicted probabilities
-------------------------------------------------- */

const predictionActivity = calculatorActivity(

    "Basketball Shot Prediction",

    "Calculate a predicted probability from a logistic regression equation, one transformation at a time.",

    [
        slider(
            "distance",
            "Shot distance (feet)",
            0, 30, 15
        ),

        slider(
            "intercept",
            "Intercept",
            -4, 6, 3, .1
        ),

        slider(
            "slope",
            "Distance coefficient",
            -.5, .5, -.2, .01
        )
    ],

    ({ distance, intercept, slope }, visual, output) => {

        const result = logisticPrediction(
            intercept,
            [slope],
            [distance]
        );

        visual.append(

            logisticChart({
                xmin: 0,
                xmax: 30,
                selectedX: distance,
                xLabel: "Shot distance (feet)",

                series: [
                    {
                        label: "Shot probability",
                        color: colors.purple,

                        eta: x =>
                            intercept + slope * x
                    }
                ]
            }),

            probabilityBars([
                {
                    label: "Probability of making shot",
                    p: result.probability,
                    color: colors.green
                }
            ])
        );

        output.textContent =
            "Step 1 — Linear predictor\n\n" +

            `η=${intercept}+(${slope})(${distance})\n` +

            `=${fmt(result.eta)}\n\n` +

            "Step 2 — Convert to odds\n\n" +

            `Odds=e^(${fmt(result.eta)})\n` +

            `=${fmt(result.odds, 6)}\n\n` +

            "Step 3 — Convert to probability\n\n" +

            `p=1/[1+e^(−(${fmt(result.eta)}))]\n\n` +

            `p=${fmt(result.probability, 6)}\n\n` +

            `Predicted success probability=${percent(result.probability)}.`;
    }
);


/* --------------------------------------------------
   10.7 — Odds ratio interpretation
-------------------------------------------------- */

const oddsRatioActivity = calculatorActivity(

    "The Odds Ratio Laboratory",

    "Compare a multiplicative change in odds with the resulting change in probability.",

    [
        slider(
            "beta",
            "Logistic regression coefficient",
            -2, 2, .5, .05
        ),

        slider(
            "baseline",
            "Baseline probability (%)",
            1, 99, 20
        ),

        slider(
            "change",
            "Increase in predictor units",
            1, 5, 1
        )
    ],

    ({ beta, baseline, change }, visual, output) => {

        const p0 = baseline / 100;

        const oldOdds =
            probabilityToOdds(p0);

        const OR =
            oddsRatio(beta, change);

        const newOdds =
            oldOdds * OR;

        const p1 =
            applyOddsRatio(p0, OR);

        visual.append(

            probabilityBars([
                {
                    label: "Original probability",
                    p: p0,
                    color: colors.blue
                },
                {
                    label: "New probability",
                    p: p1,
                    color: colors.green
                }
            ]),

            dataTable(
                ["Quantity", "Value"],

                [
                    ["Original odds", oldOdds],
                    ["Odds ratio", OR],
                    ["New odds", newOdds],

                    [
                        "Percentage change in odds",
                        `${fmt((OR - 1) * 100, 2)}%`
                    ],

                    [
                        "Probability change",
                        `${fmt((p1 - p0) * 100, 2)} percentage points`
                    ]
                ]
            )
        );

        output.textContent =
            "OR=e^(βΔx)\n\n" +

            `OR=e^((${beta})(${change}))\n` +

            `=${fmt(OR, 6)}\n\n` +

            `New odds=${fmt(oldOdds)}×${fmt(OR)}\n` +

            `=${fmt(newOdds)}\n\n` +

            `New probability=${percent(p1)}\n\n` +

            (
                OR > 1

                    ? `The odds increase by ${fmt((OR - 1) * 100, 2)}%.`

                    : OR < 1

                        ? `The odds decrease by ${fmt((1 - OR) * 100, 2)}%.`

                        : "The odds do not change."
            ) +

            "\n\nChange only the baseline probability. Notice that the odds ratio stays the same, while the probability change can differ.";
    }
);


/* --------------------------------------------------
   10.8 — Categorical predictors
-------------------------------------------------- */

const categoricalActivity = calculatorActivity(

    "Baseball Batting Odds",

    "Reuse the hypothetical batting table from previous units: 30 hits in 100 left-handed at-bats and 20 hits in 100 right-handed at-bats.",

    [
        dropdown(
            "reference",
            "Reference group",
            "right",

            [
                ["right", "Right-handed batters"],
                ["left", "Left-handed batters"]
            ]
        ),

        dropdown(
            "group",
            "Group to predict",
            "left",

            [
                ["right", "Right-handed batters"],
                ["left", "Left-handed batters"]
            ]
        )
    ],

    ({ reference, group }, visual, output) => {

        const probabilities = {
            left: .30,
            right: .20
        };

        const other = reference === "right"

            ? "left"

            : "right";

        const intercept =
            logit(probabilities[reference]);

        const coefficient =
            logit(probabilities[other])
            - intercept;

        const indicator =
            Number(group === other);

        const result = logisticPrediction(
            intercept,
            [coefficient],
            [indicator]
        );

        visual.append(

            dataTable(
                [
                    "Batting group",
                    "Hit",
                    "No hit",
                    "Total"
                ],

                [
                    ["Left-handed", 30, 70, 100],
                    ["Right-handed", 20, 80, 100],
                    ["Total", 50, 150, 200]
                ]
            ),

            probabilityBars([
                {
                    label: "Left-handed hit probability",
                    p: .30,
                    color: colors.purple
                },
                {
                    label: "Right-handed hit probability",
                    p: .20,
                    color: colors.blue
                }
            ])
        );

        output.textContent =
            `Reference group=${reference}-handed\n\n` +

            `Intercept=${fmt(intercept, 6)}\n` +

            `Indicator coefficient=${fmt(coefficient, 6)}\n\n` +

            `logit(p)=${fmt(intercept)}+(${fmt(coefficient)})I\n\n` +

            `Selected group=${group}-handed\n` +

            `Indicator I=${indicator}\n\n` +

            `Predicted probability=${percent(result.probability)}\n\n` +

            `Odds ratio, ${other} versus ${reference}=${fmt(Math.exp(coefficient), 6)}\n\n` +

            "Changing the reference group reverses the comparison and takes the reciprocal of the odds ratio. The fitted probabilities remain unchanged.";
    }
);


/* --------------------------------------------------
   10.9 — Multiple logistic regression
-------------------------------------------------- */

const multipleActivity = calculatorActivity(

    "Multiple-Predictor Basketball Model",

    "Predict the probability of making a shot using distance, practice hours and whether the shot is contested.",

    [
        slider(
            "distance",
            "Shot distance (feet)",
            0, 30, 15
        ),

        slider(
            "practice",
            "Practice hours",
            0, 15, 5
        ),

        dropdown(
            "contested",
            "Defensive pressure",
            "0",

            [
                ["0", "Uncontested shot"],
                ["1", "Contested shot"]
            ]
        )
    ],

    ({ distance, practice, contested }, visual, output) => {

        const C = Number(contested);

        const result = logisticPrediction(
            2.5,
            [-.2, .1, -.8],
            [distance, practice, C]
        );

        visual.append(

            logisticChart({
                xmin: 0,
                xmax: 30,

                selectedX: distance,

                xLabel: "Shot distance (feet)",

                series: [

                    {
                        label: "Uncontested",
                        color: colors.purple,

                        eta: x =>
                            2.5 - .2 * x
                            + .1 * practice
                    },

                    {
                        label: "Contested",
                        color: colors.green,

                        eta: x =>
                            2.5 - .2 * x
                            + .1 * practice
                            - .8
                    }
                ]
            }),

            dataTable(
                ["Term", "Contribution to log odds"],

                [
                    ["Intercept", 2.5],
                    ["Distance", -.2 * distance],
                    ["Practice", .1 * practice],
                    ["Defensive pressure", -.8 * C],
                    ["Total log odds", result.eta]
                ]
            )
        );

        output.textContent =
            "Model:\n\n" +

            "logit(p)=2.5−.2D+.1P−.8C\n\n" +

            `η=2.5−.2(${distance})+.1(${practice})−.8(${C})\n\n` +

            `η=${fmt(result.eta)}\n\n` +

            `Predicted probability=${percent(result.probability)}\n\n` +

            `Distance OR=${fmt(Math.exp(-.2))}\n` +

            `Practice OR=${fmt(Math.exp(.1))}\n` +

            `Contested versus uncontested OR=${fmt(Math.exp(-.8))}\n\n` +

            "Each coefficient describes a conditional association holding the other predictors constant.";
    }
);


/* --------------------------------------------------
   10.10 — Logistic regression interactions
-------------------------------------------------- */

const interactionActivity = calculatorActivity(

    "Group-Specific Logistic Models",

    "Explore how a numerical-by-categorical interaction changes log-odds slopes and odds ratios.",

    [
        slider(
            "x",
            "Numerical predictor",
            0, 50, 25
        ),

        slider(
            "interaction",
            "Interaction coefficient",
            -.1, .1, .03, .01
        ),

        dropdown(
            "scale",
            "Display scale",
            "probability",

            [
                ["probability", "Probability"],
                ["logodds", "Log odds"]
            ]
        )
    ],

    ({ x, interaction, scale }, visual, output) => {

        const etaA = -2 + .06 * x;

        const etaB =
            -1.5 + (.06 + interaction) * x;

        const pA = sigmoid(etaA);
        const pB = sigmoid(etaB);

        const ORA = Math.exp(.06);

        const ORB =
            Math.exp(.06 + interaction);

        const groupOR =
            Math.exp(.5 + interaction * x);

        visual.append(

            logisticChart({
                xmin: 0,
                xmax: 50,

                selectedX: x,

                scale,

                series: [
                    {
                        label: "Group A",
                        color: colors.purple,
                        eta: x => -2 + .06 * x
                    },
                    {
                        label: "Group B",
                        color: colors.green,

                        eta: x =>
                            -1.5
                            + (.06 + interaction) * x
                    }
                ]
            }),

            dataTable(
                [
                    "Group",
                    "Log-odds slope",
                    "OR per unit",
                    "Probability"
                ],

                [
                    ["A", .06, ORA, percent(pA)],

                    [
                        "B",
                        .06 + interaction,
                        ORB,
                        percent(pB)
                    ]
                ]
            )
        );

        output.textContent =
            `logit(p)=−2+.06x+.5L+(${interaction})xL\n\n` +

            "Group A (L=0):\n" +

            "logit(p)=−2+.06x\n\n" +

            "Group B (L=1):\n" +

            `logit(p)=−1.5+(${fmt(.06 + interaction)})x\n\n` +

            `Group A probability=${percent(pA)}\n` +

            `Group B probability=${percent(pB)}\n\n` +

            "Group B versus Group A odds ratio:\n\n" +

            `OR=e^(.5+(${interaction})(${x}))\n` +

            `=${fmt(groupOR)}\n\n` +

            (
                interaction === 0

                    ? "There is no interaction on the log-odds scale. Probability curves can still have different slopes."

                    : "The interaction changes the predictor's log-odds slope across groups."
            );
    }
);


/* --------------------------------------------------
   10.11 — Maximum likelihood
-------------------------------------------------- */

const likelihoodActivity = calculatorActivity(

    "Find the Maximum Likelihood Estimate",

    "A hypothetical basketball player attempts 10 free throws. Select a proposed success probability and compare its likelihood with the maximum.",

    [
        slider(
            "successes",
            "Observed successful shots",
            1, 9, 8
        ),

        slider(
            "probability",
            "Proposed success probability (%)",
            1, 99, 50
        )
    ],

    ({ successes, probability }, visual, output) => {

        const failures = 10 - successes;

        const p = probability / 100;

        const bestP = successes / 10;

        const ll = binomialLogLikelihood(
            p,
            successes,
            failures
        );

        const bestLL = binomialLogLikelihood(
            bestP,
            successes,
            failures
        );

        visual.append(

            likelihoodChart(
                successes,
                failures,
                p
            ),

            dataTable(
                ["Quantity", "Value"],

                [
                    ["Successes", successes],
                    ["Failures", failures],
                    ["Proposed probability", p],
                    ["Current log-likelihood", ll],
                    ["Maximum log-likelihood", bestLL]
                ]
            )
        );

        output.textContent =
            `L(p)=p^${successes}(1−p)^${failures}\n\n` +

            `ℓ(p)=${successes}ln(p)+${failures}ln(1−p)\n\n` +

            `ℓ(${p})=${fmt(ll)}\n\n` +

            `Maximum possible log-likelihood=${fmt(bestLL)}\n\n` +

            (
                Math.abs(p - bestP) < .000001

                    ? `You found the MLE: p̂=${bestP}.`

                    : "Adjust the proposed probability to reach the green point."
            ) +

            "\n\nFor an intercept-only Bernoulli model, the MLE is the observed sample proportion. General logistic regression estimates coefficients using numerical optimization.";
    }
);


/* --------------------------------------------------
   10.12 — Logistic regression inference
-------------------------------------------------- */

const inferenceActivity = calculatorActivity(

    "Wald Tests and Odds-Ratio Intervals",

    "Calculate an approximate coefficient hypothesis test and confidence intervals on both the log-odds and odds-ratio scales.",

    [
        slider(
            "estimate",
            "Estimated coefficient",
            -1.5, 1.5, .5, .05
        ),

        slider(
            "se",
            "Coefficient standard error",
            .05, 1, .2, .05
        ),

        dropdown(
            "confidence",
            "Confidence level",
            ".95",

            [
                [".90", "90%"],
                [".95", "95%"],
                [".99", "99%"]
            ]
        )
    ],

    ({ estimate, se, confidence }, visual, output) => {

        const level = Number(confidence);

        const alpha = 1 - level;

        const result = waldInference(
            estimate,
            se,
            level
        );

        visual.append(

            normalTestChart(result.z),

            dataTable(
                ["Statistic", "Value"],

                [
                    ["Wald z statistic", result.z],

                    [
                        "Two-sided p-value",
                        displayP(result.pValue)
                    ],

                    ["Estimated odds ratio", result.OR],

                    [
                        "Coefficient CI",
                        `(${fmt(result.lower)}, ${fmt(result.upper)})`
                    ],

                    [
                        "Odds ratio CI",
                        `(${fmt(result.ORLower)}, ${fmt(result.ORUpper)})`
                    ]
                ]
            )
        );

        output.textContent =
            "H₀: β=0\n" +

            "Hₐ: β≠0\n\n" +

            `z=(${estimate}−0)/${se}\n` +

            `=${fmt(result.z)}\n\n` +

            `Two-sided p-value=${displayP(result.pValue)}\n\n` +

            `At α=${fmt(alpha)}:\n\n` +

            (
                result.pValue <= alpha

                    ? "Reject H₀."

                    : "Fail to reject H₀."
            ) +

            `\n\n${level * 100}% Wald coefficient interval:\n` +

            `(${fmt(result.lower)}, ${fmt(result.upper)})\n\n` +

            "Exponentiate both endpoints:\n\n" +

            `Odds ratio interval=(${fmt(result.ORLower)}, ${fmt(result.ORUpper)})\n\n` +

            "Compare the coefficient interval with zero and the odds ratio interval with one.";
    }
);


/* --------------------------------------------------
   10.13 — Model evaluation
-------------------------------------------------- */

function evaluationActivity(container) {

    container.append(

        el("h3", "Classification Threshold Laboratory"),

        el(
            "p",
            "Change the threshold used to classify 12 hypothetical observations. The underlying predicted probabilities remain unchanged."
        )
    );

    const label = el("label");

    const input = document.createElement("input");

    input.type = "range";
    input.min = .05;
    input.max = .95;
    input.step = .05;
    input.value = .5;

    input.style.width = "100%";

    input.setAttribute(
        "aria-label",
        "Classification threshold"
    );

    const visual = el("div");

    const output = activityOutput();

    function redraw() {

        const threshold =
            Number(input.value);

        const result = confusionMatrix(
            classificationData,
            threshold
        );

        label.textContent =
            `Classification threshold: ${threshold.toFixed(2)}`;

        visual.replaceChildren(

            classificationChart(
                classificationData,
                threshold
            ),

            dataTable(
                [
                    "Observed / Predicted",
                    "Success (1)",
                    "Failure (0)"
                ],

                [
                    [
                        "Actual success (1)",
                        `TP=${result.TP}`,
                        `FN=${result.FN}`
                    ],

                    [
                        "Actual failure (0)",
                        `FP=${result.FP}`,
                        `TN=${result.TN}`
                    ]
                ]
            ),

            dataTable(
                ["Performance metric", "Value"],

                [
                    [
                        "Accuracy",
                        metric(result.accuracy)
                    ],

                    [
                        "Sensitivity",
                        metric(result.sensitivity)
                    ],

                    [
                        "Specificity",
                        metric(result.specificity)
                    ],

                    [
                        "Precision",
                        metric(result.precision)
                    ]
                ]
            )
        );

        output.textContent =
            `Classify as success when p̂≥${threshold.toFixed(2)}.\n\n` +

            "Lowering the threshold generally increases sensitivity or leaves it unchanged, but decreases specificity or leaves it unchanged.\n\n" +

            "Raising the threshold generally does the opposite.\n\n" +

            "The classification threshold changes predicted classes, not the fitted probabilities or the model's likelihood-based AIC.";
    }

    input.addEventListener(
        "input",
        redraw
    );

    container.append(
        label,
        input,
        visual,
        output,

        activityButton(
            "Reset threshold",
            () => {
                input.value = .5;
                redraw();
            }
        )
    );

    redraw();

    /*
       Separate likelihood-based model comparison.
    */

    const comparison = el("div");

    comparison.style.marginTop = "24px";

    container.append(comparison);

    calculatorActivity(

        "Compare Logistic Regression Models",

        "These illustrative nested models use the same response observations.",

        [
            slider(
                "fullLL",
                "Full model log-likelihood",
                -60, -30, -48, 1
            ),

            slider(
                "parameters",
                "Full model parameter count",
                3, 12, 5
            )
        ],

        ({ fullLL, parameters }, visual, output) => {

            const reducedAIC = AIC(-60, 2);

            const fullAIC = AIC(
                fullLL,
                parameters
            );

            visual.append(

                dataTable(
                    [
                        "Statistic",
                        "Reduced model",
                        "Full model"
                    ],

                    [
                        ["Log-likelihood", -60, fullLL],

                        ["Parameters", 2, parameters],

                        ["AIC", reducedAIC, fullAIC]
                    ]
                )
            );

            output.textContent =
                `Reduced AIC=${reducedAIC}\n\n` +

                `Full AIC=${fullAIC}\n\n` +

                (
                    fullAIC < reducedAIC

                        ? "The full model is preferred by AIC."

                        : fullAIC > reducedAIC

                            ? "The reduced model is preferred by AIC."

                            : "The models have equal AIC."
                ) +

                "\n\nA higher maximized likelihood does not guarantee a lower AIC because additional parameters increase the complexity penalty.";
        }

    )(comparison);
}


/* --------------------------------------------------
   10.14 — Interpreting R output
-------------------------------------------------- */

function regressionOutputActivity(container) {

    container.append(

        el("h3", "Read Logistic Regression Output"),

        el(
            "p",
            "Explore an illustrative coefficient table for a basketball shot-distance model."
        )
    );

    const terms = [
        {
            name: "(Intercept)",
            estimate: 3,
            se: .6
        },
        {
            name: "Distance",
            estimate: -.2,
            se: .05
        }
    ];

    const code = el(
        "pre",

        "model <- glm(\n" +

        "  MadeShot ~ Distance,\n" +

        "  family = binomial(link='logit'),\n" +

        "  data = basketball\n" +

        ")\n\n" +

        "summary(model)"
    );

    code.style.whiteSpace = "pre-wrap";

    container.append(

        code,

        dataTable(

            [
                "Term",
                "Estimate",
                "Std. Error",
                "z value",
                "Pr(>|z|)"
            ],

            terms.map(term => {

                const result = waldInference(
                    term.estimate,
                    term.se
                );

                return [
                    term.name,
                    term.estimate,
                    term.se,
                    result.z,
                    displayP(result.pValue)
                ];
            })
        )
    );

    const controls = el(
        "div",
        undefined,
        "activity-controls"
    );

    const output = activityOutput();

    const explanations = [

        [
            "Intercept",

            "Estimate=3.\n\n" +

            "The predicted log odds of making a shot at zero feet equal three.\n\n" +

            `Corresponding probability=${percent(sigmoid(3))}.`
        ],

        [
            "Distance coefficient",

            "Estimate=−.2.\n\n" +

            "Each additional foot is associated with a decrease of .2 in the predicted log odds of making the shot."
        ],

        [
            "Odds ratio",

            `OR=e^(−.2)=${fmt(Math.exp(-.2), 6)}\n\n` +

            "Each additional foot multiplies the odds of making the shot by approximately .8187.\n\n" +

            "The odds decrease by about 18.13%, not necessarily the probability."
        ],

        [
            "Standard error",

            "SE=.05.\n\n" +

            "This estimates sampling uncertainty in the distance coefficient on the log-odds scale."
        ],

        [
            "Wald z and p-value",

            "z=−.2/.05=−4.\n\n" +

            `Two-sided p=${displayP(normalPValue(-4))}.\n\n` +

            "There is evidence of a nonzero population distance coefficient under the model assumptions."
        ],

        [
            "Prediction at 15 feet",

            "η=3−.2(15)=0.\n\n" +

            "Odds=e^0=1.\n\n" +

            "p=1/(1+1)=.50.\n\n" +

            "The predicted probability equals 50%."
        ],

        [
            "Confidence intervals",

            "Approximate coefficient CI:\n\n" +

            "−.2±1.96(.05)\n\n" +

            "=(−.298,−.102).\n\n" +

            "Exponentiate the endpoints for an odds-ratio interval:\n\n" +

            `(${fmt(Math.exp(-.298))}, ${fmt(Math.exp(-.102))}).`
        ],

        [
            "R commands",

            "coef(model)\n" +

            "Estimated log-odds coefficients.\n\n" +

            "exp(coef(model))\n" +

            "Estimated odds ratios.\n\n" +

            "predict(model,type='link')\n" +

            "Predicted log odds.\n\n" +

            "predict(model,type='response')\n" +

            "Predicted probabilities.\n\n" +

            "confint.default(model)\n" +

            "Approximate Wald coefficient intervals.\n\n" +

            "AIC(model)\n" +

            "Likelihood-based model comparison."
        ]
    ];

    explanations.forEach(([label, explanation]) => {

        controls.append(

            activityButton(
                label,

                () => {
                    output.textContent = explanation;
                }
            )
        );
    });

    container.append(
        controls,
        output
    );

    output.textContent =
        explanations[0][1];
}


/* ==================================================
   8. UNIT CONTENT
================================================== */

const unit10 = {

    id: "logistic-regression",

    number: "10",

    title: "Logistic Regression",

    description:
        "Model binary outcomes, transform probabilities and odds, " +

        "interpret logistic regression coefficients, calculate predictions " +

        "and perform statistical inference.",

    
    video: {
        title: "Unit 10 — Logistic Regression",
        duration: "",
        platform: "NotebookLM",
        url: "https://notebook.google.com/notebook/b938f82f-7c47-4e5f-9a30-5cddfa851461/artifact/c1f5d82c-1886-4043-a228-c00fcaf22a44"
    },


    topics: [


        /* ==========================================
           10.1 — BINARY RESPONSE VARIABLES
        ========================================== */

        {
            id: "u10-binary-responses",

            number: "10.1",

            title: "Binary Response Variables",

            icon: "0/1",

            theme: "Baseball & Basketball",

            explanation: `
Logistic regression is commonly used to model binary response variables.

A binary response has two possible outcomes.

Examples include:

Hit or no hit.

Made shot or missed shot.

Win or loss.

The outcomes are commonly encoded:

Y=1 for the event of interest.

Y=0 for the other outcome.

The model estimates:

p=P(Y=1|X).

Because Y is coded zero or one:

E(Y|X)=P(Y=1|X).

A standard ordinary linear regression equation can produce predictions below zero or above one.

Such predictions are not valid probabilities.

Ordinary linear probability models also have nonconstant conditional error variance in general.

Logistic regression addresses these problems by modeling log odds as a linear function of the explanatory variables.

Its fitted probabilities remain between zero and one.

The explanatory variables can be numerical or categorical.

The response coding determines which event's probability and odds are being modeled.
            `.trim(),

            example: `
Suppose we predict whether a basketball player makes a shot.

Response:

Y=1 if the shot is made.

Y=0 if the shot is missed.

Predictor:

X=distance from the basket.

A hypothetical linear model is:

p̂=.95−.03x.

At 40 feet:

p̂=.95−.03(40)

=−.25.

This is an invalid probability.

Instead, a logistic regression can use:

η=3−.2x.

At 40 feet:

η=3−8=−5.

p̂=1/(1+e^5)

≈.0067.

The predicted probability is approximately .67%, which is within the valid probability range.
            `.trim(),

            remember:
                "Logistic regression predicts the probability of the outcome coded Y=1.",

            activity: binaryActivity,

            questions: [

                mc(
                    "Which response variable is appropriate for ordinary binary logistic regression?",
                    [
                        "Number of RBIs in a season",
                        "Whether a player makes a shot",
                        "Body mass measured in grams"
                    ],
                    1,
                    "Made versus missed is a binary outcome."
                ),

                tf(
                    "Ordinary linear regression always produces valid probability predictions.",
                    false,
                    "Linear predictions are not bounded between zero and one."
                ),

                mc(
                    "If Y=1 represents a baseball hit, what does p̂ represent?",
                    [
                        "The probability of a hit",
                        "The number of at-bats",
                        "The probability of a miss"
                    ],
                    0,
                    "Logistic regression models the probability of the event coded one."
                )
            ],

            cheatSheet: sheet(

                "Binary logistic regression models the conditional probability of a binary outcome.",

                [
                    "Y=1: Event of interest.",
                    "Y=0: Other outcome.",
                    "Predictors can be numerical or categorical.",
                    "Predictions are probabilities.",
                    "The response coding matters.",
                    "Normal errors are not a binary logistic regression assumption."
                ],

                [

                    formula(
                        "Binary Response Mean",

                        "E(Y|X)=P(Y=1|X)=p",

                        "Interpret the expected value of a zero-or-one response.",

                        [
                            ["Y", "Binary response"],
                            ["X", "Explanatory variable or variables"],
                            ["p", "Conditional event probability"]
                        ],

                        "A player has a .70 probability of making a shot.",

                        [
                            "P(Y=1|X)=.70",
                            "P(Y=0|X)=.30",
                            "E(Y|X)=1(.70)+0(.30)",
                            "=.70"
                        ],

                        "The expected binary response equals the success probability."
                    )
                ],

                "Do not assume that the modeled event is always the category you personally consider a success."
            )
        },


        /* ==========================================
           10.2 — PROBABILITY AND ODDS
        ========================================== */

        {
            id: "u10-probability-odds",

            number: "10.2",

            title: "Probability & Odds",

            icon: "p",

            theme: "Basketball Free Throws",

            explanation: `
Probability and odds describe the likelihood of an event in different ways.

Probability compares the event with all possible outcomes.

Odds compare the event with its complement.

For event probability p:

Odds=p/(1−p).

To convert odds back into probability:

p=Odds/(1+Odds).

A probability of .80 corresponds to:

Odds=.80/.20=4.

This means the odds are four to one in favor of the event.

It does not mean the probability is four.

Probabilities range from zero to one.

Odds range from zero to positive infinity, with infinite odds at probability one.

When p=.50:

Odds=1.

When p>.50:

Odds>1.

When p<.50:

Odds<1.
            `.trim(),

            example: `
A basketball player makes 80% of free throws.

Success probability=.80.

Failure probability=.20.

Odds of success:

.80/.20=4.

Interpretation:

Four expected successes for every expected failure.

Convert back:

p=4/(1+4)

=4/5

=.80.

The probability is 80%.
            `.trim(),

            remember:
                "Probability compares success with all outcomes. Odds compare success with failure.",

            activity: probabilityOddsActivity,

            questions: [

                numeric(
                    "Calculate the odds of success when p=.80.",
                    4,
                    "Odds=.80/(1−.80)=.80/.20=4."
                ),

                numeric(
                    "Convert odds of 3 into a probability.",
                    .75,
                    "p=3/(1+3)=.75."
                ),

                tf(
                    "Odds equal to one correspond to a probability of 100%.",
                    false,
                    "Odds of one mean equally likely success and failure, so p=.50."
                )
            ],

            cheatSheet: sheet(

                "Probability and odds are related but are not interchangeable.",

                [
                    "Probability: Event divided by all outcomes.",
                    "Odds: Event probability divided by complement probability.",
                    "p=.50 corresponds to odds=1.",
                    "Odds may exceed one.",
                    "Probability cannot exceed one."
                ],

                [

                    formula(
                        "Probability to Odds",

                        "O=p/(1−p)",

                        "Convert an event probability into odds in favor of that event.",

                        [
                            ["O", "Odds of the event"],
                            ["p", "Event probability"],
                            ["1−p", "Complement probability"]
                        ],

                        "A player makes free throws with probability .80.",

                        [
                            "p=.80",
                            "1−p=.20",
                            "O=.80/.20",
                            "=4"
                        ],

                        "The odds of making a free throw are four to one."
                    ),

                    formula(
                        "Odds to Probability",

                        "p=O/(1+O)",

                        "Convert event odds into an event probability.",

                        [
                            ["O", "Event odds"],
                            ["p", "Event probability"]
                        ],

                        "The odds of success are three to one.",

                        [
                            "O=3",
                            "p=3/(1+3)",
                            "=3/4",
                            "=.75"
                        ],

                        "The probability of success is 75%."
                    )
                ],

                "Do not report odds of four as a probability of 400%."
            )
        },


        /* ==========================================
           10.3 — LOG ODDS
        ========================================== */

        {
            id: "u10-log-odds",

            number: "10.3",

            title: "Log Odds & the Logit Transformation",

            icon: "ln",

            theme: "Probability Transformations",

            explanation: `
The logit transformation converts a probability into log odds.

logit(p)=ln[p/(1−p)].

First calculate odds.

Then take the natural logarithm.

The natural logarithm uses Euler's number e, approximately 2.71828, as its base.

For probabilities strictly between zero and one, log odds can take any real value.

When p=.50:

Odds=1.

Log odds=ln(1)=0.

When p>.50:

Odds>1.

Log odds are positive.

When p<.50:

Odds<1.

Log odds are negative.

As p approaches zero, log odds approach negative infinity.

As p approaches one, log odds approach positive infinity.

The logit is not defined as a finite real number at exactly zero or one.

Logistic regression models this transformed quantity because a linear predictor is not bounded between zero and one.
            `.trim(),

            example: `
Suppose the probability of drawing a useful Magic: The Gathering card is .80.

Odds:

.80/.20=4.

Log odds:

ln(4)≈1.3863.

If the probability is instead .20:

Odds=.20/.80=.25.

Log odds:

ln(.25)≈−1.3863.

These probabilities produce log odds with equal magnitudes and opposite signs.
            `.trim(),

            remember:
                "50% probability = odds of one = log odds of zero.",

            activity: logOddsActivity,

            questions: [

                numeric(
                    "Calculate the log odds when p=.50.",
                    0,
                    "ln(.50/.50)=ln(1)=0."
                ),

                numeric(
                    "Calculate the log odds when p=.80.",
                    1.386294,
                    "ln(.80/.20)=ln(4)≈1.3863."
                ),

                mc(
                    "What does a negative log odds value indicate?",
                    [
                        "The probability is negative",
                        "Success is less likely than failure",
                        "The odds must equal zero"
                    ],
                    1,
                    "Negative log odds correspond to odds below one and probabilities below .50."
                )
            ],

            cheatSheet: sheet(

                "The logit maps probabilities between zero and one onto the real number line.",

                [
                    "Logit is the natural logarithm of odds.",
                    "p=.50 gives logit=0.",
                    "p>.50 gives positive log odds.",
                    "p<.50 gives negative log odds.",
                    "Finite log odds are unbounded."
                ],

                [

                    formula(
                        "Logit Transformation",

                        "η=logit(p)=ln[p/(1−p)]",

                        "Convert a probability into log odds.",

                        [
                            ["η", "Log odds or linear predictor"],
                            ["p", "Success probability"],
                            ["ln", "Natural logarithm"]
                        ],

                        "The success probability is .80.",

                        [
                            "Odds=.80/.20=4",
                            "η=ln(4)",
                            "≈1.3863"
                        ],

                        "The positive log odds indicate that success is more likely than failure."
                    ),

                    formula(
                        "Log Odds to Odds",

                        "O=e^η",

                        "Reverse the natural logarithm transformation.",

                        [
                            ["O", "Odds"],
                            ["e", "Euler's number"],
                            ["η", "Log odds"]
                        ],

                        "The log odds equal approximately 1.3863.",

                        [
                            "O=e^1.3863",
                            "≈4"
                        ],

                        "The event odds are approximately four to one."
                    )
                ],

                "Do not confuse ln(p) with ln[p/(1−p)]."
            )
        },


        /* ==========================================
           10.4 — SIGMOID FUNCTION
        ========================================== */

        {
            id: "u10-sigmoid-function",

            number: "10.4",

            title: "The Sigmoid & Inverse Logit",

            icon: "S",

            theme: "Logistic Probability Curves",

            explanation: `
The inverse logit converts log odds back into a probability.

It is also called the logistic or sigmoid function.

p=1/(1+e^(−η)).

An equivalent expression is:

p=e^η/(1+e^η).

The function has an S-shaped curve.

It maps real numbers onto probabilities strictly between zero and one.

At η=0:

p=.50.

As η becomes increasingly negative:

p approaches zero.

As η becomes increasingly positive:

p approaches one.

The transformation is monotonic.

Larger log odds correspond to larger probabilities.

The inverse logit does not change probabilities by a constant amount for each unit increase in log odds.

The probability curve is steepest around p=.50 and flatter near zero and one.

The logit and inverse logit reverse one another.
            `.trim(),

            example: `
Suppose the predicted log odds equal two.

Calculate:

p=1/(1+e^(−2)).

Since e^(−2)≈.1353:

p=1/(1+.1353)

≈.8808.

The predicted success probability is approximately 88.08%.

If η=−2:

p≈.1192.

Positive and negative log odds of equal magnitude produce complementary probabilities.
            `.trim(),

            remember:
                "Logit converts probability to log odds. Inverse logit converts log odds to probability.",

            activity: sigmoidActivity,

            questions: [

                numeric(
                    "Calculate the inverse logit of zero.",
                    .5,
                    "p=1/(1+e^0)=.50."
                ),

                numeric(
                    "Calculate the predicted probability when η=2.",
                    .880797,
                    "p=1/(1+e^(−2))≈.8808.",
                    .001
                ),

                tf(
                    "The inverse logit can produce a probability greater than one.",
                    false,
                    "The inverse logit maps every finite real input to a value strictly between zero and one."
                )
            ],

            cheatSheet: sheet(

                "The sigmoid is the inverse of the logit transformation.",

                [
                    "Input: Log odds.",
                    "Output: Probability.",
                    "η=0 gives p=.50.",
                    "Increasing η increases p.",
                    "Finite η gives 0<p<1.",
                    "The probability-scale response is nonlinear."
                ],

                [

                    formula(
                        "Inverse Logit",

                        "p=1/(1+e^(−η))",

                        "Convert a linear predictor or log odds into a probability.",

                        [
                            ["p", "Predicted probability"],
                            ["η", "Linear predictor or log odds"],
                            ["e", "Euler's number"]
                        ],

                        "The predicted log odds are two.",

                        [
                            "η=2",
                            "p=1/(1+e^(−2))",
                            "≈1/(1+.1353)",
                            "≈.8808"
                        ],

                        "The predicted probability equals approximately 88.08%."
                    ),

                    formula(
                        "Equivalent Inverse Logit",

                        "p=e^η/(1+e^η)",

                        "Convert log odds into probability using exponentiated odds.",

                        [
                            ["η", "Log odds"],
                            ["e^η", "Odds"],
                            ["p", "Probability"]
                        ],

                        "η=ln(4), so the odds equal four.",

                        [
                            "e^η=4",
                            "p=4/(1+4)",
                            "=.80"
                        ],

                        "The predicted probability is 80%."
                    )
                ],

                "Do not interchange the definitions of the logit and inverse logit."
            )
        },


        /* ==========================================
           10.5 — SIMPLE LOGISTIC REGRESSION
        ========================================== */

        {
            id: "u10-simple-logistic-regression",

            number: "10.5",

            title: "Simple Logistic Regression",

            icon: "β",

            theme: "Penguin Body Mass",

            explanation: `
Simple logistic regression models a binary response using one explanatory variable.

The population model is:

logit(p)=β₀+β₁x.

The fitted model is:

logit(p̂)=b₀+b₁x.

The linear predictor is:

η=b₀+b₁x.

The predicted probability is:

p̂=1/(1+e^(−η)).

The intercept is the predicted log odds when x=0.

The slope is the predicted change in log odds associated with a one-unit increase in x.

A positive slope corresponds to increasing probabilities.

A negative slope corresponds to decreasing probabilities.

A zero slope corresponds to a constant probability.

The fitted model is linear on the log-odds scale.

The probability curve is generally nonlinear.

The intercept may not be practically meaningful if x=0 is outside the observed or relevant predictor range.

Unlike ordinary linear regression, the binary logistic regression equation does not include an additive normal error term.
            `.trim(),

            example: `
Consider the lecture-style penguin model:

logit(p̂)=−28.418+.00637x.

x=body mass in grams.

At x=4500:

η=−28.418+.00637(4500)

=−28.418+28.665

=.247.

Odds=e^.247

≈1.2802.

Probability:

p̂=1/(1+e^(−.247))

≈.5614.

The modeled event has an estimated probability of approximately 56.14%.

The response category is labeled Y=1 because its original coding has not been confirmed.
            `.trim(),

            remember:
                "The logistic regression equation is linear in log odds, not probabilities.",

            activity: simpleLogisticActivity,

            questions: [

                numeric(
                    "For logit(p̂)=−28.418+.00637x, calculate η at x=4500.",
                    .247,
                    "η=−28.418+.00637(4500)=.247.",
                    .001
                ),

                mc(
                    "What does the coefficient .00637 represent?",
                    [
                        "A .00637 increase in probability per gram",
                        "A .00637 increase in predicted log odds per gram",
                        "A decrease of .00637 grams per success"
                    ],
                    1,
                    "The unexponentiated logistic coefficient describes a log-odds change."
                ),

                tf(
                    "A positive logistic regression slope always implies a constant probability increase per predictor unit.",
                    false,
                    "The probability change depends on the starting probability and predictor value."
                )
            ],

            cheatSheet: sheet(

                "Simple logistic regression models log odds using one explanatory variable.",

                [
                    "Population parameters are β₀ and β₁.",
                    "Fitted coefficients are b₀ and b₁.",
                    "Intercept is log odds at x=0.",
                    "Slope is log-odds change per predictor unit.",
                    "Apply the sigmoid for probability predictions.",
                    "Check the outcome coding."
                ],

                [

                    formula(
                        "Simple Logistic Regression",

                        "η=logit(p̂)=b₀+b₁x",

                        "Calculate the fitted log odds from one numerical predictor.",

                        [
                            ["η", "Fitted log odds"],
                            ["b₀", "Estimated intercept"],
                            ["b₁", "Estimated log-odds slope"],
                            ["x", "Predictor value"]
                        ],

                        "Penguin model: b₀=−28.418, b₁=.00637 and x=4500 grams.",

                        [
                            "η=−28.418+.00637(4500)",
                            "=−28.418+28.665",
                            "=.247"
                        ],

                        "The predicted log odds of the modeled event equal .247."
                    ),

                    formula(
                        "Logistic Regression Probability",

                        "p̂=1/[1+e^(−(b₀+b₁x))]",

                        "Convert the fitted simple logistic regression equation into a probability.",

                        [
                            ["p̂", "Estimated event probability"],
                            ["b₀", "Estimated intercept"],
                            ["b₁", "Estimated slope"],
                            ["x", "Predictor input"]
                        ],

                        "The fitted log odds at 4500 grams equal .247.",

                        [
                            "p̂=1/(1+e^(−.247))",
                            "≈.5614"
                        ],

                        "The predicted probability is approximately 56.14%."
                    )
                ],

                "Do not interpret the logistic intercept or slope directly on the probability scale."
            )
        },


        /* ==========================================
           10.6 — PREDICTED PROBABILITIES
        ========================================== */

        {
            id: "u10-predicted-probabilities",

            number: "10.6",

            title: "Calculating Predicted Probabilities",

            icon: "p̂",

            theme: "Basketball Shooting",

            explanation: `
Logistic regression prediction requires a transformation after evaluating the linear predictor.

Step 1:

Calculate η=b₀+b₁x.

Step 2:

Calculate odds=e^η.

Step 3:

Calculate probability:

p̂=Odds/(1+Odds).

Alternatively, combine Steps 2 and 3:

p̂=1/(1+e^(−η)).

Both methods produce the same result.

Keep enough decimal places throughout the calculations.

The linear predictor itself is not a probability.

The exponentiated linear predictor is odds, not a probability.

The final inverse-logit transformation produces the predicted probability.

A predicted probability does not guarantee an individual outcome.
            `.trim(),

            example: `
Consider the basketball model:

logit(p̂)=3−.2x.

At x=10 feet:

η=3−.2(10)

=1.

Odds=e^1

≈2.7183.

Probability:

p̂=2.7183/(1+2.7183)

≈.7311.

The estimated probability is 73.11%.

At x=15 feet:

η=3−.2(15)

=0.

p̂=.50.

At x=20 feet:

η=3−.2(20)

=−1.

p̂≈.2689.
            `.trim(),

            remember:
                "Calculate the linear predictor first, then transform it into probability.",

            activity: predictionActivity,

            questions: [

                numeric(
                    "For logit(p̂)=3−.2x, calculate the linear predictor when x=10.",
                    1,
                    "η=3−.2(10)=1."
                ),

                numeric(
                    "Using the same model, calculate the probability at x=15.",
                    .5,
                    "η=0, so p̂=1/(1+1)=.50."
                ),

                numeric(
                    "Using the same model, calculate the probability at x=20.",
                    .268941,
                    "η=−1 and p̂=1/(1+e^1)≈.2689.",
                    .001
                )
            ],

            cheatSheet: sheet(

                "Logistic regression prediction involves evaluating the linear predictor and applying the inverse logit.",

                [
                    "Step 1: Calculate η.",
                    "Step 2: Exponentiate η for odds.",
                    "Step 3: Convert odds into probability.",
                    "Do not confuse odds with probabilities.",
                    "Avoid premature rounding."
                ],

                [

                    formula(
                        "Three-Step Logistic Prediction",

                        "η=b₀+b₁x; O=e^η; p̂=O/(1+O)",

                        "Calculate a predicted probability using the intermediate log-odds and odds values.",

                        [
                            ["η", "Fitted log odds"],
                            ["O", "Fitted event odds"],
                            ["p̂", "Predicted probability"],
                            ["b₀", "Intercept"],
                            ["b₁", "Slope"],
                            ["x", "Predictor input"]
                        ],

                        "Basketball model: b₀=3, b₁=−.2 and x=10 feet.",

                        [
                            "η=3−.2(10)=1",
                            "O=e^1≈2.7183",
                            "p̂=2.7183/(1+2.7183)",
                            "≈.7311"
                        ],

                        "The estimated probability of making a ten-foot shot is approximately 73.11%."
                    )
                ],

                "Do not stop after exponentiating the linear predictor. That calculation gives odds rather than probability."
            )
        },


        /* ==========================================
           10.7 — ODDS RATIOS
        ========================================== */

        {
            id: "u10-odds-ratios",

            number: "10.7",

            title: "Interpreting Coefficients & Odds Ratios",

            icon: "OR",

            theme: "Sports Analytics",

            explanation: `
A logistic regression coefficient describes a change in log odds.

Exponentiating the coefficient gives an odds ratio.

For a one-unit predictor increase in an additive logistic model:

OR=e^b.

For an increase of Δx units:

OR=e^(bΔx).

An odds ratio is a multiplicative comparison of two odds.

When OR>1:

The event odds increase.

When OR<1:

The event odds decrease.

When OR=1:

The event odds remain unchanged.

Percentage change in odds:

100(OR−1)%.

For OR below one, the percentage decrease can be reported as:

100(1−OR)%.

Odds ratios are not probability ratios.

An odds ratio of two does not generally mean the probability doubles.

The same odds ratio can produce different changes in probability depending on the original probability.

When interactions are present, the relevant conditional coefficient must be used.
            `.trim(),

            example: `
Basketball model:

logit(p̂)=3−.2x.

Distance coefficient:

b=−.2.

Odds ratio:

OR=e^(−.2)

≈.8187.

Percentage decrease in odds:

100(1−.8187)

≈18.13%.

Interpretation:

Each additional foot is associated with an approximately 18.13% decrease in the odds of making the shot.

For a five-foot increase:

OR=e^(−.2×5)

=e^(−1)

≈.3679.

The odds decrease by approximately 63.21%.
            `.trim(),

            remember:
                "Exponentiate the coefficient to obtain an odds multiplier, not a probability multiplier.",

            activity: oddsRatioActivity,

            questions: [

                numeric(
                    "Calculate the odds ratio for a coefficient of .5.",
                    1.648721,
                    "OR=e^.5≈1.6487.",
                    .001
                ),

                numeric(
                    "A coefficient is −.2. Calculate the percentage decrease in odds for a one-unit increase. Enter the percentage as a positive number.",
                    18.1269,
                    "100(1−e^(−.2))≈18.13%.",
                    .05
                ),

                tf(
                    "An odds ratio of two means the predicted probability always doubles.",
                    false,
                    "Odds multiply by two. The resulting probability change depends on the original probability."
                )
            ],

            cheatSheet: sheet(

                "Exponentiated logistic regression coefficients describe multiplicative changes in odds.",

                [
                    "OR=e^b for one unit.",
                    "OR=e^(bΔx) for multiple units.",
                    "OR>1: Increasing odds.",
                    "OR<1: Decreasing odds.",
                    "OR=1: No odds change.",
                    "Odds changes are not probability changes."
                ],

                [

                    formula(
                        "One-Unit Odds Ratio",

                        "OR=e^b",

                        "Interpret a one-unit increase in a predictor without an interaction involving that predictor.",

                        [
                            ["OR", "Odds ratio"],
                            ["b", "Relevant logistic coefficient"]
                        ],

                        "The coefficient equals .5.",

                        [
                            "OR=e^.5",
                            "≈1.6487"
                        ],

                        "The odds increase by a factor of approximately 1.6487."
                    ),

                    formula(
                        "Multi-Unit Odds Ratio",

                        "OR=e^(bΔx)",

                        "Calculate the odds multiplier for a specified numerical predictor change.",

                        [
                            ["b", "Log-odds slope"],
                            ["Δx", "Predictor change"],
                            ["OR", "Odds multiplier"]
                        ],

                        "Distance coefficient=−.2; distance increases by five feet.",

                        [
                            "bΔx=−.2(5)=−1",
                            "OR=e^(−1)",
                            "≈.3679"
                        ],

                        "The new odds are approximately 36.79% of the original odds."
                    ),

                    formula(
                        "Percentage Change in Odds",

                        "% change=100(OR−1)",

                        "Convert an odds ratio into a relative percentage change.",

                        [
                            ["OR", "Odds ratio"],
                            ["% change", "Signed percentage change in odds"]
                        ],

                        "OR=.8187.",

                        [
                            "% change=100(.8187−1)",
                            "=100(−.1813)",
                            "=−18.13%"
                        ],

                        "The odds decrease by approximately 18.13%."
                    ),

                    formula(
                        "Probability After an Odds Change",

                        "p₁=OR×p₀/[1−p₀+OR×p₀]",

                        "Calculate a new probability from a baseline probability and odds ratio.",

                        [
                            ["p₀", "Baseline probability"],
                            ["p₁", "Updated probability"],
                            ["OR", "Odds multiplier"]
                        ],

                        "Baseline probability=.20 and OR=2.",

                        [
                            "p₁=2(.20)/[.80+2(.20)]",
                            "=.40/1.20",
                            "≈.3333"
                        ],

                        "Doubling the odds increases probability from 20% to approximately 33.33%, not 40%."
                    )
                ],

                "Do not confuse a percentage change in odds with a percentage-point change in probability."
            )
        },


        /* ==========================================
           10.8 — CATEGORICAL PREDICTORS
        ========================================== */

        {
            id: "u10-categorical-predictors",

            number: "10.8",

            title: "Categorical Predictors & Reference Groups",

            icon: "REF",

            theme: "Baseball Batting",

            explanation: `
Logistic regression can include categorical explanatory variables.

A binary predictor is often encoded with one indicator variable.

Consider:

logit(p)=b₀+b₁L.

The reference category has L=0.

The indicated category has L=1.

For the reference category:

Log odds=b₀.

For the indicated category:

Log odds=b₀+b₁.

The difference in log odds equals b₁.

The odds ratio comparing the indicated category with the reference category is:

OR=e^b₁.

Changing the reference group reverses the comparison.

The corresponding odds ratio becomes its reciprocal.

The fitted probabilities remain unchanged for an equivalent model.

For a categorical predictor with k levels and an intercept, ordinary reference coding uses k−1 indicator variables.

When other predictors are included, comparisons are conditional on those predictors.
            `.trim(),

            example: `
Reuse our hypothetical baseball batting table.

Left-handed:

30 hits and 70 misses.

Right-handed:

20 hits and 80 misses.

Left-handed hit probability:

30/100=.30.

Right-handed hit probability:

20/100=.20.

Left-handed odds:

30/70≈.4286.

Right-handed odds:

20/80=.25.

Odds ratio, left versus right:

.4286/.25

≈1.7143.

Log odds ratio:

ln(1.7143)

≈.5390.

With right-handed batters as the reference:

Intercept=ln(.25)≈−1.3863.

Coefficient=.5390.

Model:

logit(p̂)=−1.3863+.5390L.

Left-handed batters have approximately 71.43% higher estimated odds of a hit in this hypothetical sample.
            `.trim(),

            remember:
                "Categorical logistic coefficients compare log odds against a reference category.",

            activity: categoricalActivity,

            questions: [

                numeric(
                    "Left-handed batters record 30 hits and 70 misses. Calculate their hit odds.",
                    .428571,
                    "Odds=30/70≈.4286.",
                    .001
                ),

                numeric(
                    "Left-handed hit odds are 30/70 and right-handed odds are 20/80. Calculate the left-versus-right odds ratio.",
                    1.714286,
                    "OR=(30/70)/(20/80)≈1.7143.",
                    .001
                ),

                tf(
                    "Changing the reference category in an equivalent logistic regression changes the fitted group probabilities.",
                    false,
                    "Changing reference coding changes the coefficients and comparison direction, not the fitted probabilities."
                )
            ],

            cheatSheet: sheet(

                "Indicator coefficients represent log-odds comparisons against a reference group.",

                [
                    "Reference category has indicator zero.",
                    "Indicated category has indicator one.",
                    "Exponentiated indicator coefficient gives the group odds ratio.",
                    "Reverse comparison gives reciprocal OR.",
                    "Equivalent reference coding preserves fitted probabilities."
                ],

                [

                    formula(
                        "Odds Ratio from a Two-Way Table",

                        "OR=(a/b)/(c/d)=ad/(bc)",

                        "Compare event odds between two groups when the relevant counts are positive.",

                        [
                            ["a", "Event count in Group 1"],
                            ["b", "Nonevent count in Group 1"],
                            ["c", "Event count in Group 0"],
                            ["d", "Nonevent count in Group 0"]
                        ],

                        "Group 1: 30 hits and 70 misses. Group 0: 20 hits and 80 misses.",

                        [
                            "OR=(30/70)/(20/80)",
                            "=2400/1400",
                            "≈1.7143"
                        ],

                        "Group 1 has approximately 1.7143 times the event odds of Group 0."
                    ),

                    formula(
                        "Binary Indicator Coefficient",

                        "b₁=logit(p₁)−logit(p₀)=ln(OR)",

                        "Calculate the indicator coefficient in an unadjusted two-group logistic regression.",

                        [
                            ["p₁", "Indicated-group probability"],
                            ["p₀", "Reference-group probability"],
                            ["OR", "Indicated versus reference odds ratio"]
                        ],

                        "p₁=.30 and p₀=.20.",

                        [
                            "OR=(.30/.70)/(.20/.80)",
                            "≈1.7143",
                            "b₁=ln(1.7143)",
                            "≈.5390"
                        ],

                        "The indicated group has approximately .539 greater fitted log odds."
                    ),

                    formula(
                        "Reverse an Odds Ratio",

                        "ORreverse=1/OR",

                        "Reverse the direction of a comparison between two groups.",

                        [
                            ["OR", "Original comparison"],
                            ["ORreverse", "Reversed comparison"]
                        ],

                        "Left versus right OR≈1.7143.",

                        [
                            "ORreverse=1/1.7143",
                            "≈.5833"
                        ],

                        "Right-handed batters have approximately .5833 times the hit odds of left-handed batters in this illustrative sample."
                    )
                ],

                "Do not substitute the ratio of probabilities for the odds ratio."
            )
        },


        /* ==========================================
           10.9 — MULTIPLE LOGISTIC REGRESSION
        ========================================== */

        {
            id: "u10-multiple-logistic-regression",

            number: "10.9",

            title: "Multiple Logistic Regression",

            icon: "Σ",

            theme: "Basketball Analytics",

            explanation: `
Multiple logistic regression models a binary response using multiple predictor terms.

The population model is:

logit(p)=β₀+β₁x₁+...+βpxp.

The fitted linear predictor is:

η=b₀+b₁x₁+...+bpxp.

Predicted probability:

p̂=1/(1+e^(−η)).

In an additive model, each coefficient describes a change in log odds associated with its predictor, holding other predictors constant.

Exponentiating a coefficient gives a conditional odds ratio.

Multiple logistic regression can include numerical variables, categorical indicators and interaction terms.

A coefficient from simple logistic regression can differ from the corresponding coefficient in a multiple logistic regression.

The intercept describes log odds when every predictor equals zero.

Do not interpret the intercept without considering whether that combination is meaningful.
            `.trim(),

            example: `
Consider a hypothetical basketball model:

logit(p̂)=2.5−.2D+.1P−.8C.

D=distance in feet.

P=practice hours.

C=1 if contested, 0 otherwise.

At D=15, P=5 and C=0:

η=2.5−.2(15)+.1(5)

=2.5−3+.5

=0.

p̂=.50.

For the same distance and practice hours, but C=1:

η=−.8.

p̂=1/(1+e^.8)

≈.3100.

The contested-shot odds ratio is:

e^(−.8)≈.4493.

Holding distance and practice constant, contested shots have approximately 55.07% lower modeled odds of success.
            `.trim(),

            remember:
                "Interpret additive logistic regression coefficients while holding other predictors constant.",

            activity: multipleActivity,

            questions: [

                numeric(
                    "For η=2.5−.2D+.1P−.8C, calculate η at D=15, P=5 and C=0.",
                    0,
                    "η=2.5−3+.5=0."
                ),

                numeric(
                    "Using the same inputs, but with C=1, calculate the predicted probability.",
                    .310026,
                    "η=−.8, so p̂=1/(1+e^.8)≈.3100.",
                    .001
                ),

                mc(
                    "How should the coefficient −.2 for distance be interpreted?",
                    [
                        "A .2 decrease in log odds per foot, holding other predictors constant",
                        "A 20 percentage-point probability decrease per foot",
                        "A .2 decrease in every other predictor"
                    ],
                    0,
                    "The coefficient describes a conditional log-odds change."
                )
            ],

            cheatSheet: sheet(

                "Multiple logistic regression estimates event probabilities using several explanatory variables.",

                [
                    "Compute every predictor contribution.",
                    "Add contributions on the log-odds scale.",
                    "Apply the sigmoid after summing.",
                    "Interpret coefficients conditionally.",
                    "Exponentiate coefficients for conditional odds ratios.",
                    "Interactions require conditional slope calculations."
                ],

                [

                    formula(
                        "Multiple Logistic Linear Predictor",

                        "η=b₀+Σbⱼxⱼ",

                        "Calculate the fitted log odds using multiple explanatory variables.",

                        [
                            ["η", "Fitted log odds"],
                            ["b₀", "Intercept"],
                            ["bⱼ", "Coefficient j"],
                            ["xⱼ", "Predictor input j"]
                        ],

                        "Model: η=2.5−.2D+.1P−.8C. D=15, P=5, C=1.",

                        [
                            "Distance contribution=−3",
                            "Practice contribution=.5",
                            "Contested contribution=−.8",
                            "η=2.5−3+.5−.8",
                            "=−.8"
                        ],

                        "The predicted log odds of making the shot equal −.8."
                    ),

                    formula(
                        "Conditional Odds Ratio",

                        "ORⱼ=e^bⱼ",

                        "Interpret a one-unit predictor increase in an additive multiple logistic regression.",

                        [
                            ["bⱼ", "Relevant coefficient"],
                            ["ORⱼ", "Conditional odds ratio"]
                        ],

                        "Contested-shot coefficient=−.8.",

                        [
                            "OR=e^(−.8)",
                            "≈.4493",
                            "Percentage decrease=100(1−.4493)",
                            "≈55.07%"
                        ],

                        "Contested shots have approximately 55.07% lower modeled odds of success, holding other predictors constant."
                    )
                ],

                "Do not omit the phrase holding other predictors constant when interpreting additive multiple regression coefficients."
            )
        },


        /* ==========================================
           10.10 — INTERACTIONS
        ========================================== */

        {
            id: "u10-logistic-interactions",

            number: "10.10",

            title: "Logistic Regression Interactions",

            icon: "×",

            theme: "Baseball Group Comparisons",

            explanation: `
Interactions in logistic regression work on the log-odds scale.

Consider:

η=b₀+b₁x+b₂L+b₃xL.

L is a binary group indicator.

For L=0:

η=b₀+b₁x.

For L=1:

η=(b₀+b₂)+(b₁+b₃)x.

The reference-group log-odds slope is b₁.

The indicated-group log-odds slope is b₁+b₃.

The reference-group odds ratio per numerical unit is e^b₁.

The indicated-group odds ratio per numerical unit is e^(b₁+b₃).

The odds ratio comparing the indicated group with the reference group at a specified x is:

e^(b₂+b₃x).

For two numerical interacting predictors, the conditional log-odds slope of x₁ is b₁+b₃x₂.

For two binary interacting predictors, b₃ is a difference of differences on the log-odds scale.

Exponentiating b₃ gives a ratio of odds ratios.

Even without an interaction term, logistic regression probability curves can have different slopes.

Do not diagnose a logistic interaction solely from nonparallel probability curves.
            `.trim(),

            example: `
Consider:

logit(p̂)=−2+.06x+.5L+.03xL.

Group A, L=0:

η=−2+.06x.

Group A slope=.06.

Group A OR=e^.06≈1.0618.

Group B, L=1:

η=−1.5+.09x.

Group B slope=.09.

Group B OR=e^.09≈1.0942.

At x=25:

Group A:

η=−2+.06(25)=−.5.

p̂≈.3775.

Group B:

η=−1.5+.09(25)=.75.

p̂≈.6792.

Group B versus Group A odds ratio:

e^(.5+.03(25))

=e^1.25

≈3.4903.
            `.trim(),

            remember:
                "Logistic regression interactions change conditional log-odds slopes and odds ratios.",

            activity: interactionActivity,

            questions: [

                numeric(
                    "For η=−2+.06x+.5L+.03xL, calculate the Group B log-odds slope when L=1.",
                    .09,
                    "Group B slope=.06+.03=.09.",
                    .001
                ),

                numeric(
                    "Calculate the Group B odds ratio per unit increase in x.",
                    1.094174,
                    "OR=e^.09≈1.0942.",
                    .001
                ),

                tf(
                    "Different slopes on the probability scale necessarily prove that a logistic regression includes an interaction.",
                    false,
                    "The nonlinear inverse-logit transformation can produce different probability slopes even in an additive log-odds model."
                )
            ],

            cheatSheet: sheet(

                "Logistic regression interactions allow conditional log-odds relationships to vary.",

                [
                    "Reference slope=b₁.",
                    "Indicated slope=b₁+b₃.",
                    "Conditional OR=exponentiated conditional slope.",
                    "Group OR depends on x when the interaction is nonzero.",
                    "Binary-by-binary interactions compare log-odds differences.",
                    "Probability curves need not be parallel without interaction."
                ],

                [

                    formula(
                        "Group-Specific Log-Odds Slopes",

                        "Slope₀=b₁; Slope₁=b₁+b₃",

                        "Derive numerical predictor slopes across binary groups.",

                        [
                            ["b₁", "Reference-group slope"],
                            ["b₃", "Interaction coefficient"],
                            ["Slope₀", "Slope when L=0"],
                            ["Slope₁", "Slope when L=1"]
                        ],

                        "b₁=.06 and b₃=.03.",

                        [
                            "Slope₀=.06",
                            "Slope₁=.06+.03",
                            "=.09"
                        ],

                        "Group B has a larger fitted log-odds slope."
                    ),

                    formula(
                        "Group-Specific Odds Ratios",

                        "OR₀=e^b₁; OR₁=e^(b₁+b₃)",

                        "Interpret a one-unit numerical predictor increase within each group.",

                        [
                            ["b₁", "Reference log-odds slope"],
                            ["b₃", "Interaction coefficient"]
                        ],

                        "Group A slope=.06 and Group B slope=.09.",

                        [
                            "OR₀=e^.06≈1.0618",
                            "OR₁=e^.09≈1.0942"
                        ],

                        "The odds increase by approximately 6.18% per unit in Group A and 9.42% in Group B."
                    ),

                    formula(
                        "Conditional Group Odds Ratio",

                        "ORgroup=e^(b₂+b₃x)",

                        "Compare the odds of two groups at a specified numerical predictor value.",

                        [
                            ["b₂", "Group log-odds difference at x=0"],
                            ["b₃", "Interaction coefficient"],
                            ["x", "Selected numerical predictor"]
                        ],

                        "b₂=.5, b₃=.03 and x=25.",

                        [
                            "Log odds ratio=.5+.03(25)",
                            "=1.25",
                            "OR=e^1.25",
                            "≈3.4903"
                        ],

                        "At x=25, Group B has approximately 3.49 times Group A's modeled event odds."
                    ),

                    formula(
                        "Numerical Interaction Slope",

                        "Slope₁=b₁+b₃x₂",

                        "Find the log-odds slope of x₁ while holding an interacting numerical predictor fixed.",

                        [
                            ["b₁", "Main coefficient of x₁"],
                            ["b₃", "Interaction coefficient"],
                            ["x₂", "Fixed interacting predictor"]
                        ],

                        "b₁=.2, b₃=.05 and x₂=4.",

                        [
                            "Slope₁=.2+.05(4)",
                            "=.40",
                            "Conditional OR=e^.40≈1.4918"
                        ],

                        "At x₂=4, a one-unit increase in x₁ multiplies the modeled odds by approximately 1.4918."
                    ),

                    formula(
                        "Ratio of Odds Ratios",

                        "ROR=e^b₃",

                        "Interpret a binary-by-binary interaction as a ratio of conditional odds ratios.",

                        [
                            ["ROR", "Ratio of odds ratios"],
                            ["b₃", "Binary interaction coefficient"]
                        ],

                        "The interaction coefficient is .4.",

                        [
                            "ROR=e^.4",
                            "≈1.4918"
                        ],

                        "One conditional odds ratio is approximately 1.4918 times the other."
                    )
                ],

                "Do not treat interactions as additive changes in probability."
            )
        },


        /* ==========================================
           10.11 — MAXIMUM LIKELIHOOD
        ========================================== */

        {
            id: "u10-maximum-likelihood",

            number: "10.11",

            title: "Maximum Likelihood Estimation",

            icon: "MLE",

            theme: "Free-Throw Modeling",

            explanation: `
Ordinary linear regression commonly estimates coefficients by minimizing squared residuals.

Standard logistic regression estimates coefficients by maximizing likelihood.

For a binary observation:

Y=1 contributes probability p.

Y=0 contributes probability 1−p.

Both cases can be represented as:

p^y(1−p)^(1−y).

For independent observations, multiply the contributions to obtain the likelihood:

L=Πpᵢ^yᵢ(1−pᵢ)^(1−yᵢ).

The likelihood is considered as a function of the unknown model parameters, with the observed data fixed.

Taking the natural logarithm converts products into sums.

The log-likelihood is:

ℓ=Σ[yᵢln(pᵢ)+(1−yᵢ)ln(1−pᵢ)].

Maximizing the likelihood and log-likelihood gives the same parameter estimates.

The log form is often more convenient for numerical computation.

For an intercept-only Bernoulli model with both observed outcomes, the estimated probability equals the sample proportion.

General logistic regression coefficients are usually estimated using iterative numerical optimization.

Complete separation may prevent finite ordinary maximum likelihood estimates.
            `.trim(),

            example: `
A hypothetical player makes eight of ten free throws.

Successes=8.

Failures=2.

Assume independent trials with a common probability p.

Likelihood:

L(p)=p^8(1−p)^2.

Log-likelihood:

ℓ(p)=8ln(p)+2ln(1−p).

At p=.50:

ℓ≈−6.9315.

At p=.80:

ℓ≈−5.0040.

The value −5.0040 is higher.

The maximum occurs at:

p̂=8/10=.80.

The intercept-only logistic coefficient is:

b₀=logit(.80)

=ln(4)

≈1.3863.
            `.trim(),

            remember:
                "Logistic regression maximizes likelihood instead of minimizing ordinary squared error.",

            activity: likelihoodActivity,

            questions: [

                mc(
                    "What estimation method is commonly used for standard logistic regression?",
                    [
                        "Ordinary least squares",
                        "Maximum likelihood",
                        "Median absolute deviation"
                    ],
                    1,
                    "Standard logistic regression typically estimates coefficients by maximizing likelihood."
                ),

                numeric(
                    "An intercept-only Bernoulli model uses 8 successes and 2 failures. Calculate the maximum likelihood estimate of p.",
                    .8,
                    "p̂=8/10=.80."
                ),

                tf(
                    "Maximizing the log-likelihood produces different parameter estimates from maximizing the likelihood itself.",
                    false,
                    "The logarithm is strictly increasing, so their maximizing parameter values coincide."
                )
            ],

            cheatSheet: sheet(

                "Maximum likelihood estimates logistic regression coefficients from the observed binary outcomes.",

                [
                    "Success contributes p.",
                    "Failure contributes 1−p.",
                    "Independent likelihood contributions multiply.",
                    "Log-likelihood contributions add.",
                    "Maximize likelihood or log-likelihood.",
                    "General logistic regression uses numerical optimization.",
                    "Complete separation can prevent finite estimates."
                ],

                [

                    formula(
                        "Bernoulli Likelihood Contribution",

                        "Lᵢ=pᵢ^yᵢ(1−pᵢ)^(1−yᵢ)",

                        "Calculate one binary observation's contribution to the likelihood.",

                        [
                            ["Lᵢ", "Likelihood contribution"],
                            ["pᵢ", "Modeled event probability"],
                            ["yᵢ", "Observed binary outcome"]
                        ],

                        "The model predicts p=.80 and the observed outcome is y=1.",

                        [
                            "Lᵢ=.80^1(.20)^0",
                            "=.80"
                        ],

                        "The success observation contributes a likelihood factor of .80."
                    ),

                    formula(
                        "Independent Bernoulli Likelihood",

                        "L=Πpᵢ^yᵢ(1−pᵢ)^(1−yᵢ)",

                        "Combine independent binary observation contributions.",

                        [
                            ["Π", "Product over observations"],
                            ["pᵢ", "Modeled probability"],
                            ["yᵢ", "Observed outcome"]
                        ],

                        "Two independent observations share p=.80. One succeeds and one fails.",

                        [
                            "Success contribution=.80",
                            "Failure contribution=.20",
                            "L=.80(.20)",
                            "=.16"
                        ],

                        "The observed ordered pair has likelihood .16 at the supplied parameter value."
                    ),

                    formula(
                        "Bernoulli Log-Likelihood",

                        "ℓ=Σ[yᵢln(pᵢ)+(1−yᵢ)ln(1−pᵢ)]",

                        "Evaluate the log-likelihood of independent binary observations.",

                        [
                            ["ℓ", "Log-likelihood"],
                            ["Σ", "Sum over observations"],
                            ["yᵢ", "Observed binary outcome"],
                            ["pᵢ", "Modeled event probability"]
                        ],

                        "Eight successes and two failures with common p=.80.",

                        [
                            "ℓ=8ln(.80)+2ln(.20)",
                            "≈8(−.22314)+2(−1.60944)",
                            "≈−5.0040"
                        ],

                        "Compare this log-likelihood with values from other proposed parameters. Higher is better."
                    ),

                    formula(
                        "Intercept-Only Probability MLE",

                        "p̂=k/n",

                        "Estimate a common Bernoulli probability in an intercept-only model.",

                        [
                            ["k", "Observed successes"],
                            ["n", "Total observations"],
                            ["p̂", "Maximum likelihood estimate"]
                        ],

                        "Eight successful shots out of ten.",

                        [
                            "k=8",
                            "n=10",
                            "p̂=8/10",
                            "=.80"
                        ],

                        "The estimated success probability is 80%."
                    )
                ],

                "Do not interpret likelihood as the probability that a parameter value is true."
            )
        },


        /* ==========================================
           10.12 — LOGISTIC REGRESSION INFERENCE
        ========================================== */

        {
            id: "u10-logistic-inference",

            number: "10.12",

            title: "Logistic Regression Inference",

            icon: "z",

            theme: "Final Exam Preparation",

            explanation: `
Logistic regression inference evaluates hypotheses about population regression coefficients.

A common coefficient hypothesis test is:

H₀:βⱼ=0.

Hₐ:βⱼ≠0.

For ordinary logistic regression with an additive coefficient, the equivalent odds-ratio null is:

H₀:e^βⱼ=1.

The Wald z-statistic is:

z=(bⱼ−βⱼ,₀)/SE(bⱼ).

For a zero-coefficient null:

z=bⱼ/SE(bⱼ).

Standard logistic regression output commonly uses an approximate standard normal reference distribution.

This differs from the classical Student t inference used for ordinary linear regression.

A Wald coefficient confidence interval is:

bⱼ±z*SE(bⱼ).

For a 95% interval:

z*≈1.96.

Exponentiate both confidence limits to obtain an odds-ratio interval.

A coefficient interval containing zero corresponds to an odds-ratio interval containing one.

Wald procedures are approximate and rely on adequate data and regular model conditions.

Check independent observations, appropriate conditional model specification, absence of exact collinearity, and potential separation or sparse data.

Normality of binary response errors is not required.
            `.trim(),

            example: `
Estimated coefficient=.50.

Standard error=.20.

Test:

H₀:β=0.

Hₐ:β≠0.

Wald statistic:

z=.50/.20=2.5.

Two-sided p-value≈.0124.

At α=.05:

Reject H₀.

Approximate 95% coefficient interval:

.50±1.96(.20)

=.50±.392

=(.108,.892).

Exponentiate the endpoints:

OR interval=(e^.108,e^.892)

≈(1.114,2.440).

The coefficient interval excludes zero.

The odds-ratio interval excludes one.
            `.trim(),

            remember:
                "Coefficient null value is zero. Odds-ratio null value is one.",

            activity: inferenceActivity,

            questions: [

                numeric(
                    "A logistic coefficient is .50 with SE=.20. Calculate the Wald z-statistic.",
                    2.5,
                    "z=.50/.20=2.5."
                ),

                numeric(
                    "What is the odds-ratio null value corresponding to β=0?",
                    1,
                    "e^0=1."
                ),

                mc(
                    "An approximate 95% odds-ratio interval is (.8,1.7). What is the correct interpretation?",
                    [
                        "The interval excludes the null value",
                        "An odds ratio of one is compatible with the interval",
                        "The population coefficient must equal one"
                    ],
                    1,
                    "The odds-ratio interval contains one, corresponding to a coefficient interval containing zero."
                )
            ],

            cheatSheet: sheet(

                "Standard logistic regression coefficient inference commonly uses approximate Wald z-tests and intervals.",

                [
                    "Coefficient null: β=0.",
                    "Equivalent OR null: OR=1.",
                    "Wald z=(estimate−null)/SE.",
                    "Use an approximate normal reference distribution.",
                    "95% Wald critical value≈1.96.",
                    "Exponentiate both coefficient interval endpoints.",
                    "Check large-sample and model conditions."
                ],

                [

                    formula(
                        "Wald Test Statistic",

                        "z=(bⱼ−βⱼ,₀)/SE(bⱼ)",

                        "Test a hypothesized logistic regression coefficient using approximate Wald inference.",

                        [
                            ["bⱼ", "Estimated coefficient"],
                            ["βⱼ,₀", "Hypothesized population coefficient"],
                            ["SE(bⱼ)", "Estimated coefficient standard error"]
                        ],

                        "bⱼ=.50, βⱼ,₀=0 and SE=.20.",

                        [
                            "z=(.50−0)/.20",
                            "=2.5"
                        ],

                        "The coefficient is 2.5 estimated standard errors above zero."
                    ),

                    formula(
                        "Two-Sided Wald P-Value",

                        "p=2P(Z≥|z|)",

                        "Calculate the two-sided approximate normal-reference p-value.",

                        [
                            ["Z", "Standard normal reference variable"],
                            ["z", "Observed Wald statistic"]
                        ],

                        "Observed z=2.5.",

                        [
                            "|z|=2.5",
                            "P(Z≥2.5)≈.00621",
                            "p≈2(.00621)",
                            "≈.0124"
                        ],

                        "Reject a zero-coefficient null at significance level .05."
                    ),

                    formula(
                        "Wald Coefficient Interval",

                        "CI=bⱼ±z*SE(bⱼ)",

                        "Estimate a population logistic coefficient on the log-odds scale.",

                        [
                            ["bⱼ", "Estimated coefficient"],
                            ["z*", "Standard normal critical value"],
                            ["SE(bⱼ)", "Estimated standard error"]
                        ],

                        "bⱼ=.50, SE=.20 and confidence=95%.",

                        [
                            "z*≈1.96",
                            "Margin=1.96(.20)=.392",
                            "CI=.50±.392",
                            "=(.108,.892)"
                        ],

                        "The approximate 95% coefficient interval excludes zero."
                    ),

                    formula(
                        "Odds-Ratio Confidence Interval",

                        "CIOR=(e^L,e^U)",

                        "Transform a coefficient confidence interval into an odds-ratio interval.",

                        [
                            ["L", "Lower coefficient confidence limit"],
                            ["U", "Upper coefficient confidence limit"]
                        ],

                        "Coefficient interval=(.108,.892).",

                        [
                            "Lower=e^.108≈1.114",
                            "Upper=e^.892≈2.440",
                            "CIOR≈(1.114,2.440)"
                        ],

                        "The approximate odds-ratio interval excludes one."
                    )
                ],

                "Do not compare odds-ratio intervals with zero. The no-association odds ratio is one.",

                "R:\n" +

                "2*pnorm(-abs(2.5))\n" +

                "confint.default(model)\n" +

                "exp(confint.default(model))"
            )
        },


        /* ==========================================
           10.13 — MODEL EVALUATION
        ========================================== */

        {
            id: "u10-model-evaluation",

            number: "10.13",

            title: "Classification & Model Evaluation",

            icon: "AIC",

            theme: "Predictive Analytics",

            explanation: `
Logistic regression produces predicted probabilities.

A classification threshold converts probabilities into predicted categories.

A common threshold is .50, but other thresholds may be more appropriate depending on the objective.

If p̂ is at least the threshold, classify the observation as Y=1.

Otherwise classify it as Y=0.

A confusion matrix compares predicted categories with actual categories.

True positive (TP):

Predicted one and actual one.

True negative (TN):

Predicted zero and actual zero.

False positive (FP):

Predicted one but actual zero.

False negative (FN):

Predicted zero but actual one.

Accuracy is the proportion correctly classified.

Sensitivity is the proportion of actual positive observations correctly identified.

Specificity is the proportion of actual negative observations correctly identified.

Precision is the proportion of predicted positive observations that are actually positive.

Classification accuracy depends on the threshold.

AIC instead compares maximized likelihood and parameter count:

AIC=−2ℓ+2K.

Lower AIC is preferred among appropriate comparable models.

Deviance compares a fitted model's log-likelihood with that of a saturated model.

For individual Bernoulli observations, residual deviance equals −2 times the fitted log-likelihood.

Ordinary linear regression R² does not directly transfer to logistic regression.

Different pseudo-R² measures exist.

Evaluate predictive performance using appropriate validation data rather than relying solely on training accuracy.
            `.trim(),

            example: `
Suppose a classification model produces:

TP=40.

TN=45.

FP=10.

FN=5.

Total=100.

Accuracy:

(40+45)/100=.85.

Sensitivity:

40/(40+5)

≈.8889.

Specificity:

45/(45+10)

≈.8182.

Precision:

40/(40+10)=.80.

Now consider two logistic regression models fitted to the same observations.

Model A:

Log-likelihood=−60.

K=2.

AIC=120+4=124.

Model B:

Log-likelihood=−48.

K=5.

AIC=96+10=106.

Model B has lower AIC.
            `.trim(),

            remember:
                "Thresholds determine classifications; AIC compares likelihood and model complexity.",

            activity: evaluationActivity,

            questions: [

                numeric(
                    "A model has TP=40, TN=45, FP=10 and FN=5. Calculate its accuracy as a proportion.",
                    .85,
                    "Accuracy=(40+45)/100=.85."
                ),

                numeric(
                    "Using TP=40 and FN=5, calculate sensitivity.",
                    .888889,
                    "Sensitivity=40/(40+5)≈.8889.",
                    .001
                ),

                mc(
                    "Two comparable logistic models have AIC values 124 and 106. Which is preferred by AIC?",
                    [
                        "AIC 124",
                        "AIC 106",
                        "The larger model must always be preferred"
                    ],
                    1,
                    "Lower AIC is preferred for appropriate comparable likelihood models."
                )
            ],

            cheatSheet: sheet(

                "Classification metrics evaluate predicted categories, while deviance and AIC assess likelihood-based fit.",

                [
                    "TP: Actual positive correctly classified.",
                    "TN: Actual negative correctly classified.",
                    "FP: Negative incorrectly classified positive.",
                    "FN: Positive incorrectly classified negative.",
                    "Accuracy depends on threshold and class balance.",
                    "AIC does not depend on classification threshold.",
                    "Lower AIC is preferred among comparable models."
                ],

                [

                    formula(
                        "Accuracy",

                        "Accuracy=(TP+TN)/(TP+TN+FP+FN)",

                        "Calculate the proportion of correctly classified observations.",

                        [
                            ["TP", "True positives"],
                            ["TN", "True negatives"],
                            ["FP", "False positives"],
                            ["FN", "False negatives"]
                        ],

                        "TP=40, TN=45, FP=10, FN=5.",

                        [
                            "Correct=40+45=85",
                            "Total=100",
                            "Accuracy=85/100",
                            "=.85"
                        ],

                        "85% of observations are classified correctly."
                    ),

                    formula(
                        "Sensitivity",

                        "Sensitivity=TP/(TP+FN)",

                        "Calculate the proportion of actual positive observations correctly identified.",

                        [
                            ["TP", "True positives"],
                            ["FN", "False negatives"]
                        ],

                        "TP=40 and FN=5.",

                        [
                            "Sensitivity=40/(40+5)",
                            "=40/45",
                            "≈.8889"
                        ],

                        "Approximately 88.89% of actual positives are correctly classified."
                    ),

                    formula(
                        "Specificity",

                        "Specificity=TN/(TN+FP)",

                        "Calculate the proportion of actual negative observations correctly identified.",

                        [
                            ["TN", "True negatives"],
                            ["FP", "False positives"]
                        ],

                        "TN=45 and FP=10.",

                        [
                            "Specificity=45/(45+10)",
                            "=45/55",
                            "≈.8182"
                        ],

                        "Approximately 81.82% of actual negatives are correctly classified."
                    ),

                    formula(
                        "Precision",

                        "Precision=TP/(TP+FP)",

                        "Calculate the proportion of predicted positives that are actually positive.",

                        [
                            ["TP", "True positives"],
                            ["FP", "False positives"]
                        ],

                        "TP=40 and FP=10.",

                        [
                            "Precision=40/(40+10)",
                            "=.80"
                        ],

                        "80% of predicted positive observations are actual positives."
                    ),

                    formula(
                        "Residual Deviance",

                        "D=2(ℓsaturated−ℓmodel)",

                        "Compare fitted model likelihood with saturated model likelihood.",

                        [
                            ["D", "Residual deviance"],
                            ["ℓsaturated", "Saturated model log-likelihood"],
                            ["ℓmodel", "Fitted model log-likelihood"]
                        ],

                        "For individual Bernoulli data, ℓsaturated=0 and ℓmodel=−48.",

                        [
                            "D=2[0−(−48)]",
                            "=96"
                        ],

                        "The fitted model has residual deviance 96."
                    ),

                    formula(
                        "Logistic Regression AIC",

                        "AIC=−2ℓ+2K",

                        "Compare likelihood-based models accounting for parameter count.",

                        [
                            ["ℓ", "Maximized log-likelihood"],
                            ["K", "Number of estimated parameters"]
                        ],

                        "Log-likelihood=−48 and K=5.",

                        [
                            "AIC=−2(−48)+2(5)",
                            "=96+10",
                            "=106"
                        ],

                        "Compare 106 with other appropriately comparable models. Lower AIC is preferred."
                    )
                ],

                "Do not assume a threshold of .50 is universally optimal or confuse accuracy with explained variation."
            )
        },


        /* ==========================================
           10.14 — INTERPRETING R OUTPUT
        ========================================== */

        {
            id: "u10-logistic-regression-output",

            number: "10.14",

            title: "Interpreting Logistic Regression Output",

            icon: ">_",

            theme: "R & Final Exam Mastery",

            explanation: `
R fits ordinary binary logistic regression using glm with the binomial family and logit link.

Example:

glm(Y ~ X, family=binomial(link="logit"), data=mydata).

The coefficient table includes:

Estimate:

Estimated log-odds coefficient.

Std. Error:

Estimated standard error of the coefficient.

z value:

Estimated coefficient divided by its standard error for a zero-coefficient null.

Pr(>|z|):

Approximate two-sided Wald p-value.

The coefficients in the ordinary summary output are on the log-odds scale.

Use exp(coef(model)) to obtain exponentiated coefficients.

Use predict(model,type="link") to obtain fitted log odds.

Use predict(model,type="response") to obtain predicted probabilities.

Use confint.default(model) for ordinary approximate Wald intervals.

Profile-likelihood intervals can differ from Wald intervals.

Exponentiate coefficient interval endpoints for odds-ratio intervals.

Null deviance describes the intercept-only model.

Residual deviance describes the fitted model.

AIC supports comparison with appropriate models fitted to the same response observations.

Always identify the modeled outcome, predictor units, reference categories and interaction structure before interpreting coefficients.
            `.trim(),

            example: `
Consider illustrative logistic regression output:

Term           Estimate     SE       z

Intercept       3.000      .600     5.00

Distance       −.200      .050    −4.00

Fitted equation:

logit(p̂)=3−.2Distance.

Distance coefficient:

−.2 log-odds units per additional foot.

Odds ratio:

e^(−.2)≈.8187.

Interpretation:

Each additional foot is associated with an approximately 18.13% reduction in the odds of making the shot.

Wald statistic:

−.2/.05=−4.

Two-sided p-value≈.0000633.

There is statistically significant evidence of a nonzero distance coefficient under the model assumptions.

At 15 feet:

η=3−.2(15)=0.

Predicted probability=.50.
            `.trim(),

            remember:
                "R logistic estimates are log-odds coefficients. Exponentiate them for odds ratios.",

            activity: regressionOutputActivity,

            questions: [

                mc(
                    "Which R command fits ordinary binary logistic regression?",
                    [
                        "lm(Y ~ X, data=mydata)",
                        "glm(Y ~ X, family=binomial, data=mydata)",
                        "cor(Y, X)"
                    ],
                    1,
                    "glm with the binomial family uses the logit link by default."
                ),

                mc(
                    "Which command returns predicted probabilities from a fitted logistic model?",
                    [
                        "predict(model,type='link')",
                        "exp(coef(model))",
                        "predict(model,type='response')"
                    ],
                    2,
                    "type='response' returns predictions on the probability scale for binary logistic regression."
                ),

                numeric(
                    "A logistic regression coefficient equals −.20 with SE=.05. Calculate the Wald z-statistic.",
                    -4,
                    "z=−.20/.05=−4."
                )
            ],

            cheatSheet: sheet(

                "Read logistic regression output by distinguishing coefficient estimates, odds ratios, probability predictions and uncertainty.",

                [
                    "Estimate: Log-odds coefficient.",
                    "Std. Error: Estimated coefficient uncertainty.",
                    "z value: Standardized coefficient estimate.",
                    "Pr(>|z|): Approximate two-sided Wald p-value.",
                    "exp(coef(model)): Exponentiated coefficients.",
                    "type='link': Log odds.",
                    "type='response': Probabilities.",
                    "Check reference groups and outcome coding."
                ],

                [

                    formula(
                        "Coefficient Table Odds Ratio",

                        "OR=e^Estimate",

                        "Interpret a slope coefficient from a logistic regression summary.",

                        [
                            ["Estimate", "Estimated log-odds coefficient"],
                            ["OR", "Odds multiplier"]
                        ],

                        "Distance estimate=−.2.",

                        [
                            "OR=e^(−.2)",
                            "≈.8187",
                            "Percentage decrease≈18.13%"
                        ],

                        "Each additional foot is associated with approximately 18.13% lower modeled odds of making a shot."
                    ),

                    formula(
                        "Prediction from R Coefficients",

                        "p̂=1/[1+e^(−(b₀+b₁x))]",

                        "Calculate a predicted probability from reported logistic coefficients.",

                        [
                            ["b₀", "Reported intercept"],
                            ["b₁", "Reported predictor coefficient"],
                            ["x", "Specified predictor value"]
                        ],

                        "Intercept=3, distance coefficient=−.2 and distance=15.",

                        [
                            "η=3−.2(15)",
                            "=0",
                            "p̂=1/(1+e^0)",
                            "=.50"
                        ],

                        "The predicted probability of making a 15-foot shot is 50%."
                    )
                ],

                "Do not interpret the Estimate column as a direct change in probability.",

                "R commands:\n\n" +

                "model <- glm(Y ~ X, family=binomial, data=mydata)\n\n" +

                "summary(model)\n" +

                "coef(model)\n" +

                "exp(coef(model))\n" +

                "predict(model,type='link')\n" +

                "predict(model,type='response')\n" +

                "confint.default(model)\n" +

                "exp(confint.default(model))\n" +

                "AIC(model)"
            )
        }
    ]
};

export default unit10;
