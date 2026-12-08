
/* ==================================================
   M.H. STAT
   UNIT 09 — MULTIPLE REGRESSION & INTERACTIONS

   15 lessons
   45 mastery questions
   15 interactive activities
   Progressive formula cheat sheet

   All datasets and regression models are hypothetical.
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
    return Number(value.toFixed(digits));
}

function money(value) {
    return (value * 1000).toLocaleString(
        "en-US",
        {
            style: "currency",
            currency: "USD",
            maximumFractionDigits: 0
        }
    );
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
        explanation,
        tolerance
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
    if (!Number.isFinite(p)) return "Undefined";

    return p < .0001
        ? p.toExponential(3)
        : p.toFixed(4);
}

function decision(p, alpha = .05) {
    return p <= alpha
        ? `Reject H₀ at α=${alpha}.`
        : `Fail to reject H₀ at α=${alpha}.`;
}


/* ==================================================
   2. REGRESSION CALCULATIONS
================================================== */


/* General multiple regression prediction */

function predict(intercept, coefficients, inputs) {

    return intercept + coefficients.reduce(
        (total, coefficient, i) =>
            total + coefficient * inputs[i],
        0
    );
}


/* Numerical × categorical interaction */

function numericalCategorical(x, group, interaction = .5) {

    return 25
        + 2 * x
        + 10 * group
        + interaction * x * group;
}


/* Binary × binary interaction */

function categoricalCategorical(
    neighborhood,
    hoa,
    interaction = 40
) {

    return 500
        + 75 * neighborhood
        + 30 * hoa
        + interaction * neighborhood * hoa;
}


/*
   Numerical × numerical interaction.

   A = square footage measured in hundreds of sq ft
   B = number of bedrooms
   Price is measured in thousands of dollars.
*/

function numericalNumerical(
    area,
    bedrooms,
    interaction = 2
) {

    return 100
        + 15 * area
        + 25 * bedrooms
        + interaction * area * bedrooms;
}


/* Adjusted R-squared */

function adjustedR2(r2, n, p) {

    return 1 -
        (1 - r2) * (n - 1) / (n - p - 1);
}


/*
   Gaussian regression AIC, including the
   normal likelihood constant.

   p = number of non-intercept coefficients
   K = p + 2, including intercept and variance
*/

function gaussianAIC(sse, n, p) {

    const K = p + 2;

    return n * (
        Math.log(2 * Math.PI)
        + 1
        + Math.log(sse / n)
    ) + 2 * K;
}


/* Variance inflation factor */

function vif(r2) {

    return 1 / (1 - r2);
}


/* Partial F-test for nested regression models */

function partialF(
    reducedSSE,
    fullSSE,
    n,
    reducedP,
    fullP
) {

    const df1 = fullP - reducedP;
    const df2 = n - fullP - 1;

    const F =
        ((reducedSSE - fullSSE) / df1)
        / (fullSSE / df2);

    return {
        F,
        df1,
        df2,
        pValue: fPValue(F, df1, df2)
    };
}


/* ==================================================
   3. STATISTICAL DISTRIBUTIONS
================================================== */

function logGamma(z) {

    const coefficients = [
        676.5203681218851,
        -1259.1392167224028,
        771.3234287776531,
        -176.6150291621406,
        12.507343278686905,
        -0.13857109526572012,
        9.984369578019572e-6,
        1.5056327351493116e-7
    ];

    if (z < .5) {

        return Math.log(Math.PI)
            - Math.log(Math.sin(Math.PI * z))
            - logGamma(1 - z);
    }

    z -= 1;

    let a = .9999999999998099;

    coefficients.forEach((value, i) => {
        a += value / (z + i + 1);
    });

    const t = z + coefficients.length - .5;

    return .5 * Math.log(2 * Math.PI)
        + (z + .5) * Math.log(t)
        - t
        + Math.log(a);
}

function betaFraction(a, b, x) {

    const EPS = 1e-12;
    const TINY = 1e-300;

    const qab = a + b;
    const qap = a + 1;
    const qam = a - 1;

    let c = 1;
    let d = 1 - qab * x / qap;

    if (Math.abs(d) < TINY) d = TINY;

    d = 1 / d;

    let h = d;

    for (let m = 1; m <= 300; m++) {

        const m2 = 2 * m;

        let aa =
            m * (b - m) * x
            / ((qam + m2) * (a + m2));

        d = 1 + aa * d;

        if (Math.abs(d) < TINY) d = TINY;

        c = 1 + aa / c;

        if (Math.abs(c) < TINY) c = TINY;

        d = 1 / d;

        h *= d * c;

        aa =
            -(a + m) * (qab + m) * x
            / ((a + m2) * (qap + m2));

        d = 1 + aa * d;

        if (Math.abs(d) < TINY) d = TINY;

        c = 1 + aa / c;

        if (Math.abs(c) < TINY) c = TINY;

        d = 1 / d;

        const delta = d * c;

        h *= delta;

        if (Math.abs(delta - 1) < EPS) {
            break;
        }
    }

    return h;
}

function regularizedBeta(x, a, b) {

    if (x <= 0) return 0;
    if (x >= 1) return 1;

    const front = Math.exp(
        logGamma(a + b)
        - logGamma(a)
        - logGamma(b)
        + a * Math.log(x)
        + b * Math.log1p(-x)
    );

    const result =
        x < (a + 1) / (a + b + 2)

            ? front * betaFraction(a, b, x) / a

            : 1 - front
                * betaFraction(b, a, 1 - x) / b;

    return Math.max(0, Math.min(1, result));
}

function tPDF(x, df) {

    return Math.exp(
        logGamma((df + 1) / 2)
        - logGamma(df / 2)
        - .5 * Math.log(df * Math.PI)
        - (df + 1) / 2
            * Math.log1p(x * x / df)
    );
}

function tPValue(t, df) {

    return regularizedBeta(
        df / (df + t * t),
        df / 2,
        .5
    );
}

function tCDF(t, df) {

    const tail = tPValue(t, df) / 2;

    return t >= 0
        ? 1 - tail
        : tail;
}

function inverseT(probability, df) {

    if (probability === .5) return 0;

    if (probability < .5) {

        return -inverseT(
            1 - probability,
            df
        );
    }

    let low = 0;
    let high = 1;

    while (
        tCDF(high, df) < probability
        && high < 1e8
    ) {
        high *= 2;
    }

    for (let i = 0; i < 65; i++) {

        const mid = (low + high) / 2;

        if (tCDF(mid, df) < probability) {
            low = mid;
        } else {
            high = mid;
        }
    }

    return (low + high) / 2;
}

function fPValue(F, df1, df2) {

    return regularizedBeta(
        df2 / (df2 + df1 * F),
        df2 / 2,
        df1 / 2
    );
}

function coefficientInference(
    estimate,
    se,
    n,
    p,
    confidence = .95,
    nullValue = 0
) {

    const df = n - p - 1;

    const t = (estimate - nullValue) / se;

    const pValue = tPValue(t, df);

    const critical = inverseT(
        (1 + confidence) / 2,
        df
    );

    return {
        df,
        t,
        pValue,
        critical,
        lower: estimate - critical * se,
        upper: estimate + critical * se
    };
}


/* ==================================================
   4. SVG VISUALIZATION HELPERS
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

function dot(svg, x, y, color, radius = 5) {

    svg.append(svgEl("circle", {
        cx: x,
        cy: y,
        r: radius,
        fill: color
    }));
}

function rect(svg, x, y, width, height, fill) {

    svg.append(svgEl("rect", {
        x,
        y,
        width,
        height,
        fill,
        rx: 3
    }));
}


/* --------------------------------------------------
   General Cartesian coordinate system
-------------------------------------------------- */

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

        const y =
            ymin + (ymax - ymin) * i / 5;

        line(
            svg,
            sx(x), top,
            sx(x), bottom
        );

        line(
            svg,
            left, sy(y),
            right, sy(y)
        );

        text(
            svg,
            sx(x), bottom + 18,
            fmt(x, 1),
            colors.muted, 10
        );

        text(
            svg,
            left - 9, sy(y) + 4,
            fmt(y, 1),
            colors.muted, 10,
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
        285, height - 8,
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
   Group-specific regression lines
-------------------------------------------------- */

function lineChart({
    series,
    xmin = 0,
    xmax = 50,
    selectedX = null,
    xLabel = "Home runs",
    yLabel = "Predicted RBIs",
    yRange = null
}) {

    const height = 330;

    const svg = chart(
        height,
        "Conditional regression predictions"
    );

    const values = series.flatMap(
        s => [
            s.predict(xmin),
            s.predict(xmax)
        ]
    );

    const ymin = yRange
        ? yRange[0]
        : Math.min(0, ...values) - 5;

    const ymax = yRange
        ? yRange[1]
        : Math.max(...values) + 15;

    const { sx, sy } = axes(
        svg,
        xmin, xmax,
        ymin, ymax,
        xLabel,
        yLabel,
        height
    );

    series.forEach((s, i) => {

        line(
            svg,
            sx(xmin), sy(s.predict(xmin)),
            sx(xmax), sy(s.predict(xmax)),
            s.color,
            3
        );

        if (selectedX !== null) {

            dot(
                svg,
                sx(selectedX),
                sy(s.predict(selectedX)),
                s.color,
                6
            );
        }

        const legendX =
            80 + i * (420 / series.length);

        line(
            svg,
            legendX, 290,
            legendX + 18, 290,
            s.color,
            3
        );

        text(
            svg,
            legendX + 23, 294,
            s.label,
            s.color,
            10,
            "start"
        );
    });

    if (
        selectedX !== null
        && series.length === 2
    ) {

        line(
            svg,
            sx(selectedX),
            sy(series[0].predict(selectedX)),
            sx(selectedX),
            sy(series[1].predict(selectedX)),
            colors.amber,
            2,
            true
        );
    }

    return svg;
}


/* --------------------------------------------------
   Contribution bars
-------------------------------------------------- */

function contributionChart(items) {

    const svg = chart(
        55 + items.length * 54,
        "Regression coefficient contributions"
    );

    const max = Math.max(
        1,
        ...items.map(item => Math.abs(item.value))
    );

    items.forEach((item, i) => {

        const y = 15 + i * 54;

        text(
            svg,
            25, y + 10,
            item.label,
            colors.text,
            12,
            "start"
        );

        text(
            svg,
            510, y + 10,
            fmt(item.value, 2),
            item.color,
            12,
            "end"
        );

        rect(
            svg,
            25, y + 19,
            485, 19,
            colors.grid
        );

        rect(
            svg,
            25, y + 19,
            Math.abs(item.value) / max * 485,
            19,
            item.color
        );
    });

    return svg;
}


/* --------------------------------------------------
   Scatterplot
-------------------------------------------------- */

function scatterChart(
    data,
    xLabel,
    yLabel,
    fit = null
) {

    const svg = chart(310, "Scatterplot");

    const xs = data.map(p => p[0]);
    const ys = data.map(p => p[1]);

    const xPad = Math.max(
        1,
        (Math.max(...xs) - Math.min(...xs)) * .1
    );

    const yPad = Math.max(
        1,
        (Math.max(...ys) - Math.min(...ys)) * .1
    );

    const xmin = Math.min(...xs) - xPad;
    const xmax = Math.max(...xs) + xPad;

    const ymin = Math.min(...ys) - yPad;
    const ymax = Math.max(...ys) + yPad;

    const { sx, sy } = axes(
        svg,
        xmin, xmax,
        ymin, ymax,
        xLabel,
        yLabel
    );

    if (fit) {

        line(
            svg,
            sx(xmin), sy(fit(xmin)),
            sx(xmax), sy(fit(xmax)),
            colors.purple,
            3
        );
    }

    data.forEach(([x, y]) => {
        dot(svg, sx(x), sy(y), colors.purple);
    });

    return svg;
}


/* --------------------------------------------------
   Regression surface

   Orthographic wireframe visualization.
   The displayed surface comes from an actual equation.
-------------------------------------------------- */

function surfaceChart(interaction, selectedA, selectedB) {

    const svg = chart(
        355,
        "Housing regression response surface"
    );

    const predictPrice = (a, b) =>
        numericalNumerical(a, b, interaction);

    const allPrices = [];

    for (let a = 5; a <= 30; a++) {
        for (let b = 1; b <= 6; b++) {
            allPrices.push(predictPrice(a, b));
        }
    }

    const minZ = Math.min(...allPrices);
    const maxZ = Math.max(...allPrices);

    function project(a, b, z) {

        const u = (a - 5) / 25;
        const v = (b - 1) / 5;

        const w = (z - minZ)
            / Math.max(1, maxZ - minZ);

        return [
            105 + u * 320 - v * 75,

            260 - u * 45
                - v * 65
                - w * 130
        ];
    }

    function segment(a, b, color, width = 1) {

        line(
            svg,
            a[0], a[1],
            b[0], b[1],
            color,
            width
        );
    }

    /*
       Draw curves for fixed bedroom counts.
    */

    for (let b = 1; b <= 6; b++) {

        for (let a = 5; a < 30; a++) {

            segment(
                project(a, b, predictPrice(a, b)),
                project(a + 1, b, predictPrice(a + 1, b)),
                b === selectedB
                    ? colors.green
                    : colors.purple,
                b === selectedB ? 3 : 1.5
            );
        }
    }

    /*
       Draw curves for fixed square footage.
    */

    for (let a = 5; a <= 30; a += 5) {

        for (let b = 1; b < 6; b++) {

            segment(
                project(a, b, predictPrice(a, b)),
                project(a, b + 1, predictPrice(a, b + 1)),
                colors.blue
            );
        }
    }

    const base = project(5, 1, minZ);

    const xEnd = project(30, 1, minZ);
    const bEnd = project(5, 6, minZ);
    const zEnd = project(5, 1, maxZ);

    segment(base, xEnd, colors.muted, 2);
    segment(base, bEnd, colors.muted, 2);
    segment(base, zEnd, colors.muted, 2);

    const selectedPrice =
        predictPrice(selectedA, selectedB);

    const selected = project(
        selectedA,
        selectedB,
        selectedPrice
    );

    dot(
        svg,
        selected[0],
        selected[1],
        colors.amber,
        7
    );

    text(
        svg,
        selected[0],
        selected[1] - 13,
        money(selectedPrice),
        colors.amber,
        12
    );

    text(
        svg,
        290, 295,
        "Square footage: 500–3,000",
        colors.muted,
        11
    );

    text(
        svg,
        55, 282,
        "Bedrooms",
        colors.muted,
        11
    );

    text(
        svg,
        55, 45,
        "Price",
        colors.muted,
        11
    );

    text(
        svg,
        270, 330,
        "Green line: selected bedroom count",
        colors.green,
        11
    );

    return svg;
}


/* --------------------------------------------------
   Coefficient t-distribution chart
-------------------------------------------------- */

function tChart(t, df) {

    const svg = chart(
        260,
        "Two-sided coefficient hypothesis test"
    );

    const bound = Math.max(
        4,
        Math.abs(t) + 1
    );

    const baseline = 200;

    const sx = x =>
        45 + (x + bound)
        / (2 * bound) * 460;

    const sy = x =>
        baseline - tPDF(x, df)
        / tPDF(0, df) * 155;

    function shade(a, b) {

        let d = `M${sx(a)} ${baseline} `;

        for (let i = 0; i <= 160; i++) {

            const x = a + (b - a) * i / 160;

            d += `L${sx(x)} ${sy(x)} `;
        }

        d += `L${sx(b)} ${baseline} Z`;

        svg.append(svgEl("path", {
            d,
            fill: colors.red,
            "fill-opacity": .55
        }));
    }

    shade(-bound, -Math.abs(t));

    shade(Math.abs(t), bound);

    const points = Array.from(
        { length: 401 },
        (_, i) =>
            -bound + 2 * bound * i / 400
    );

    const path = points.map(
        (x, i) =>
            `${i === 0 ? "M" : "L"}` +
            `${sx(x)} ${sy(x)}`
    ).join(" ");

    svg.append(svgEl("path", {
        d: path,
        fill: "none",
        stroke: colors.purple,
        "stroke-width": 3
    }));

    line(
        svg,
        45, baseline,
        505, baseline,
        colors.muted
    );

    line(
        svg,
        sx(t), 25,
        sx(t), baseline,
        colors.amber,
        2,
        true
    );

    text(
        svg,
        sx(t), 18,
        `t=${fmt(t, 3)}`,
        colors.amber
    );

    text(
        svg,
        270, 245,
        `Null t-distribution, df=${df}`,
        colors.muted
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
   5. INTERACTIVE ACTIVITY BUILDERS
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

                input = document.createElement("select");

                config.options.forEach(([value, name]) => {

                    const option = el("option", name);

                    option.value = value;

                    input.append(option);
                });

            } else {

                input = document.createElement("input");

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
   6. INTERACTIVE ACTIVITIES
================================================== */


/* --------------------------------------------------
   9.1 — Multiple regression foundations
-------------------------------------------------- */

const foundationsActivity = choiceActivity(

    "Build a Multiple Regression Model",

    "Explore the difference between using one predictor and several predictors.",

    [
        {
            label: "One predictor",

            explanation:
                "ŷ = 25 + 2HR\n\n" +

                "Response: RBIs.\n" +
                "Predictor: Home runs.\n\n" +

                "This is simple linear regression."
        },

        {
            label: "Two numerical predictors",

            explanation:
                "ŷ = 10 + 2HR + .15AB\n\n" +

                "Response: RBIs.\n" +
                "Predictor 1: Home runs.\n" +
                "Predictor 2: At-bats.\n\n" +

                "This is multiple linear regression.\n\n" +

                "The HR coefficient describes the predicted difference associated with one additional home run, holding at-bats constant."
        },

        {
            label: "Numerical and categorical",

            explanation:
                "ŷ = 25 + 2HR + 10L\n\n" +

                "HR is a numerical predictor.\n" +

                "L is a binary indicator representing group membership.\n\n" +

                "The model can incorporate both numerical and categorical predictors."
        },

        {
            label: "Interaction model",

            explanation:
                "ŷ = 25 + 2HR + 10L + .5HR×L\n\n" +

                "The interaction term allows the HR slope to differ between groups.\n\n" +

                "The coefficient of HR alone is now the HR slope for the reference group L=0."
        }
    ]
);


/* --------------------------------------------------
   9.2 — Holding other predictors constant
-------------------------------------------------- */

const coefficientActivity = calculatorActivity(

    "Hold Other Predictors Constant",

    "Compare the predicted RBI totals of two hypothetical players. Change one predictor at a time.",

    [
        slider("hr", "Home runs", 0, 50, 30),

        slider("ab", "At-bats", 100, 600, 400, 10),

        slider("changeHR", "Additional home runs", 0, 10, 5),

        slider("changeAB", "Additional at-bats", 0, 100, 0, 10)
    ],

    ({ hr, ab, changeHR, changeAB }, visual, output) => {

        const initial =
            10 + 2 * hr + .15 * ab;

        const updated =
            10 + 2 * (hr + changeHR)
            + .15 * (ab + changeAB);

        visual.append(

            contributionChart([
                {
                    label: "Original prediction",
                    value: initial,
                    color: colors.purple
                },
                {
                    label: "Updated prediction",
                    value: updated,
                    color: colors.green
                }
            ])
        );

        output.textContent =
            "Model: ŷ=10+2HR+.15AB\n\n" +

            `Original prediction=${fmt(initial)} RBIs\n` +

            `Updated prediction=${fmt(updated)} RBIs\n\n` +

            `Change due to HR=2(${changeHR})=${2 * changeHR}\n` +

            `Change due to AB=.15(${changeAB})=${fmt(.15 * changeAB)}\n\n` +

            `Total predicted change=${fmt(updated - initial)} RBIs\n\n` +

            "The HR coefficient describes a change holding at-bats constant. The AB coefficient describes a change holding home runs constant.";
    }
);


/* --------------------------------------------------
   9.3 — Multiple regression predictions
-------------------------------------------------- */

const predictionActivity = calculatorActivity(

    "Seattle Housing Prediction Laboratory",

    "Use a hypothetical regression equation. All prices are in thousands of dollars.",

    [
        slider("sqft", "Square footage", 500, 3500, 1500, 100),

        slider("beds", "Bedrooms", 1, 6, 3),

        dropdown(
            "hoa",
            "HOA membership",
            "0",
            [
                ["0", "No HOA"],
                ["1", "HOA member"]
            ]
        )
    ],

    ({ sqft, beds, hoa }, visual, output) => {

        const h = Number(hoa);

        const price = predict(
            100,
            [.2, 25, 30],
            [sqft, beds, h]
        );

        visual.append(

            contributionChart([
                {
                    label: "Intercept",
                    value: 100,
                    color: colors.muted
                },
                {
                    label: "Square footage",
                    value: .2 * sqft,
                    color: colors.purple
                },
                {
                    label: "Bedrooms",
                    value: 25 * beds,
                    color: colors.blue
                },
                {
                    label: "HOA membership",
                    value: 30 * h,
                    color: colors.green
                }
            ])
        );

        output.textContent =
            "Model:\n" +

            "ŷ=100+.2X₁+25X₂+30X₃\n\n" +

            `X₁=${sqft} square feet\n` +

            `X₂=${beds} bedrooms\n` +

            `X₃=${h} (HOA indicator)\n\n` +

            `ŷ=100+.2(${sqft})+25(${beds})+30(${h})\n\n` +

            `ŷ=${fmt(price)} thousand dollars\n\n` +

            `Predicted price: ${money(price)}\n\n` +

            "These are illustrative model predictions, not real housing valuations.";
    }
);


/* --------------------------------------------------
   9.4 — Indicator variables
-------------------------------------------------- */

const indicatorActivity = calculatorActivity(

    "Encode Categorical Predictors",

    "Represent a hypothetical Greek life event using indicator variables.",

    [
        dropdown(
            "event",
            "Event category",
            "exchange",
            [
                ["exchange", "Exchange"],
                ["game", "Game night"],
                ["philanthropy", "Philanthropy event"]
            ]
        ),

        slider("members", "Number of attendees", 10, 100, 30, 5)
    ],

    ({ event, members }, visual, output) => {

        const game = Number(event === "game");

        const philanthropy =
            Number(event === "philanthropy");

        const cost =
            100 + 5 * members
            - 50 * game
            + 80 * philanthropy;

        visual.append(

            dataTable(
                [
                    "Event category",
                    "Game night indicator",
                    "Philanthropy indicator"
                ],

                [
                    ["Exchange", 0, 0],
                    ["Game night", 1, 0],
                    ["Philanthropy", 0, 1]
                ]
            )
        );

        output.textContent =
            "Reference category: Exchange\n\n" +

            `Game night indicator=${game}\n` +

            `Philanthropy indicator=${philanthropy}\n\n` +

            "Model:\n" +

            "ŷ=100+5A−50G+80P\n\n" +

            `ŷ=100+5(${members})−50(${game})+80(${philanthropy})\n\n` +

            `Predicted event cost=$${cost}\n\n` +

            "For a three-category predictor with an intercept, use two indicator variables. The reference group has both indicators equal to zero.";
    }
);


/* --------------------------------------------------
   9.5 — Reference groups
-------------------------------------------------- */

const neighborhoods = [
    "University District",
    "Ravenna",
    "Capitol Hill"
];

const neighborhoodPrices = {
    "University District": 500,
    "Ravenna": 575,
    "Capitol Hill": 600
};

const neighborhoodOptions = neighborhoods.map(
    name => [name, name]
);

const referenceActivity = calculatorActivity(

    "Change the Reference Neighborhood",

    "Changing the baseline changes coefficient interpretation but preserves predictions for the equivalent model.",

    [
        dropdown(
            "reference",
            "Reference neighborhood",
            "University District",
            neighborhoodOptions
        ),

        dropdown(
            "selected",
            "Neighborhood to predict",
            "Ravenna",
            neighborhoodOptions
        )
    ],

    ({ reference, selected }, visual, output) => {

        const others = neighborhoods.filter(
            name => name !== reference
        );

        const intercept =
            neighborhoodPrices[reference];

        const b1 =
            neighborhoodPrices[others[0]] - intercept;

        const b2 =
            neighborhoodPrices[others[1]] - intercept;

        const i1 = Number(selected === others[0]);

        const i2 = Number(selected === others[1]);

        const prediction =
            intercept + b1 * i1 + b2 * i2;

        visual.append(

            dataTable(
                ["Neighborhood", others[0], others[1]],

                neighborhoods.map(name => [
                    name,
                    Number(name === others[0]),
                    Number(name === others[1])
                ])
            ),

            contributionChart(
                neighborhoods.map(name => ({
                    label: name,
                    value: neighborhoodPrices[name],
                    color: name === reference
                        ? colors.green
                        : colors.purple
                }))
            )
        );

        output.textContent =
            `Reference group: ${reference}\n\n` +

            `Intercept=${intercept}\n` +

            `${others[0]} coefficient=${b1}\n` +

            `${others[1]} coefficient=${b2}\n\n` +

            `ŷ=${intercept}+(${b1})I₁+(${b2})I₂\n\n` +

            `Selected group: ${selected}\n` +

            `I₁=${i1}, I₂=${i2}\n\n` +

            `Prediction=${money(prediction)}\n\n` +

            "The predictions do not change when the reference group changes, provided the model is reparameterized correctly.";
    }
);


/* --------------------------------------------------
   9.6 — Additive models
-------------------------------------------------- */

const additiveActivity = calculatorActivity(

    "Parallel Regression Lines",

    "A categorical predictor changes the intercept but not the numerical predictor's slope when no interaction is included.",

    [
        slider("x", "Home runs", 0, 50, 30),

        slider("groupEffect", "Group B coefficient", -20, 30, 10)
    ],

    ({ x, groupEffect }, visual, output) => {

        const a = 25 + 2 * x;

        const b = 25 + 2 * x + groupEffect;

        visual.append(

            lineChart({
                selectedX: x,

                series: [
                    {
                        label: "Group A",
                        color: colors.purple,
                        predict: x => 25 + 2 * x
                    },
                    {
                        label: "Group B",
                        color: colors.green,
                        predict: x =>
                            25 + groupEffect + 2 * x
                    }
                ]
            })
        );

        output.textContent =
            `Model: ŷ=25+2x+(${groupEffect})L\n\n` +

            "Group A, L=0:\n" +

            "ŷ=25+2x\n\n" +

            "Group B, L=1:\n" +

            `ŷ=${25 + groupEffect}+2x\n\n` +

            `At ${x} home runs:\n` +

            `Group A=${a} RBIs\n` +

            `Group B=${b} RBIs\n\n` +

            `Group B−Group A=${groupEffect}\n\n` +

            "Both groups have slope 2. The predicted group difference is constant across home run values.";
    }
);


/* --------------------------------------------------
   9.7 — Introduction to interactions
-------------------------------------------------- */

const interactionIntroActivity = calculatorActivity(

    "Turn an Interaction On or Off",

    "Compare an additive model with a model in which the slope changes across groups.",

    [
        dropdown(
            "mode",
            "Model",
            "interaction",
            [
                ["additive", "Additive"],
                ["interaction", "With interaction"]
            ]
        ),

        slider("x", "Home runs", 0, 50, 30)
    ],

    ({ mode, x }, visual, output) => {

        const b3 =
            mode === "interaction" ? .5 : 0;

        const a =
            numericalCategorical(x, 0, b3);

        const b =
            numericalCategorical(x, 1, b3);

        visual.append(

            lineChart({
                selectedX: x,

                series: [
                    {
                        label: "Group A",
                        color: colors.purple,
                        predict: x =>
                            numericalCategorical(x, 0, b3)
                    },
                    {
                        label: "Group B",
                        color: colors.green,
                        predict: x =>
                            numericalCategorical(x, 1, b3)
                    }
                ]
            })
        );

        output.textContent =
            `Model: ŷ=25+2x+10L+${b3}xL\n\n` +

            `Group A slope=2\n` +

            `Group B slope=${2 + b3}\n\n` +

            `At x=${x}:\n` +

            `Group A=${fmt(a)}\n` +

            `Group B=${fmt(b)}\n\n` +

            `Group difference=10+${b3}(${x})\n` +

            `=${fmt(b - a)} RBIs\n\n` +

            (
                b3 === 0

                    ? "The group difference is constant. The lines are parallel."

                    : "The group difference depends on home runs. The lines are not parallel."
            );
    }
);


/* --------------------------------------------------
   9.8 — Numerical × categorical interaction
-------------------------------------------------- */

const numericalCategoricalActivity = calculatorActivity(

    "Group-Specific Slopes",

    "Adjust the interaction coefficient and calculate the fitted equation for each group.",

    [
        slider("x", "Home runs", 0, 50, 30),

        slider(
            "interaction",
            "Interaction coefficient",
            -1.5,
            1.5,
            .5,
            .1
        )
    ],

    ({ x, interaction }, visual, output) => {

        const a =
            numericalCategorical(x, 0, interaction);

        const b =
            numericalCategorical(x, 1, interaction);

        const slopeB = 2 + interaction;

        visual.append(

            lineChart({
                selectedX: x,

                series: [
                    {
                        label: "Group A",
                        color: colors.purple,
                        predict: x =>
                            numericalCategorical(
                                x, 0, interaction
                            )
                    },
                    {
                        label: "Group B",
                        color: colors.green,
                        predict: x =>
                            numericalCategorical(
                                x, 1, interaction
                            )
                    }
                ]
            }),

            dataTable(
                [
                    "Group",
                    "Intercept",
                    "Slope",
                    "Prediction"
                ],

                [
                    ["A: L=0", 25, 2, a],

                    ["B: L=1", 35, slopeB, b]
                ]
            )
        );

        output.textContent =
            `Full equation:\n` +

            `ŷ=25+2x+10L+(${interaction})xL\n\n` +

            "Group A, L=0:\n" +

            "ŷ=25+2x\n\n" +

            "Group B, L=1:\n" +

            `ŷ=35+${fmt(slopeB)}x\n\n` +

            `Slope difference=${fmt(interaction)}\n\n` +

            `Group difference at x=${x}:\n` +

            `10+(${interaction})(${x})\n` +

            `=${fmt(b - a)} RBIs\n\n` +

            "The interaction coefficient measures the difference between the two group slopes. The main group coefficient measures the group difference at x=0.";
    }
);


/* --------------------------------------------------
   9.9 — Categorical × categorical interaction
-------------------------------------------------- */

const categoricalCategoricalActivity = calculatorActivity(

    "Four Housing Group Combinations",

    "Examine how HOA membership and neighborhood interact in a hypothetical housing price model.",

    [
        slider(
            "interaction",
            "Interaction coefficient ($1,000s)",
            -60,
            100,
            40,
            5
        )
    ],

    ({ interaction }, visual, output) => {

        const y00 =
            categoricalCategorical(0, 0, interaction);

        const y01 =
            categoricalCategorical(0, 1, interaction);

        const y10 =
            categoricalCategorical(1, 0, interaction);

        const y11 =
            categoricalCategorical(1, 1, interaction);

        const hoaEffect0 = y01 - y00;

        const hoaEffect1 = y11 - y10;

        visual.append(

            lineChart({
                xmin: 0,
                xmax: 1,
                selectedX: null,

                xLabel: "HOA indicator (0=No, 1=Yes)",

                yLabel: "Price ($1,000s)",

                yRange: [450, 750],

                series: [
                    {
                        label: "U District",
                        color: colors.purple,

                        predict: h =>
                            categoricalCategorical(
                                0, h, interaction
                            )
                    },
                    {
                        label: "Ravenna",
                        color: colors.green,

                        predict: h =>
                            categoricalCategorical(
                                1, h, interaction
                            )
                    }
                ]
            }),

            dataTable(
                [
                    "Neighborhood",
                    "No HOA",
                    "HOA",
                    "HOA difference"
                ],

                [
                    [
                        "U District",
                        money(y00),
                        money(y01),
                        money(hoaEffect0)
                    ],
                    [
                        "Ravenna",
                        money(y10),
                        money(y11),
                        money(hoaEffect1)
                    ]
                ]
            )
        );

        output.textContent =
            `Model: ŷ=500+75R+30H+(${interaction})RH\n\n` +

            "R=1 for Ravenna; R=0 for University District.\n" +

            "H=1 for HOA membership; H=0 otherwise.\n\n" +

            `HOA difference in U District=${hoaEffect0}\n` +

            `HOA difference in Ravenna=${hoaEffect1}\n\n` +

            `Difference of differences:\n` +

            `${hoaEffect1}−(${hoaEffect0})=${interaction}\n\n` +

            `Interaction coefficient=${money(interaction)}\n\n` +

            "The interaction measures how the predicted association with HOA membership differs between neighborhoods.";
    }
);


/* --------------------------------------------------
   9.10 — Numerical × numerical interaction
-------------------------------------------------- */

const numericalNumericalActivity = calculatorActivity(

    "Conditional Slopes in Housing Models",

    "Area is measured in hundreds of square feet. House price is measured in thousands of dollars.",

    [
        slider("area", "Area (100 sq ft units)", 5, 30, 15),

        slider("beds", "Bedrooms", 1, 6, 3),

        slider("interaction", "Area × bedroom coefficient", -2, 4, 2, .5)
    ],

    ({ area, beds, interaction }, visual, output) => {

        const price =
            numericalNumerical(
                area,
                beds,
                interaction
            );

        const areaSlope =
            15 + interaction * beds;

        const bedroomSlope =
            25 + interaction * area;

        visual.append(

            lineChart({
                xmin: 5,
                xmax: 30,
                selectedX: area,

                xLabel: "Area (100 sq ft)",

                yLabel: "Price ($1,000s)",

                series: [
                    {
                        label: "1 bed",
                        color: colors.purple,
                        predict: a =>
                            numericalNumerical(
                                a, 1, interaction
                            )
                    },
                    {
                        label: "3 beds",
                        color: colors.blue,
                        predict: a =>
                            numericalNumerical(
                                a, 3, interaction
                            )
                    },
                    {
                        label: "6 beds",
                        color: colors.green,
                        predict: a =>
                            numericalNumerical(
                                a, 6, interaction
                            )
                    }
                ]
            })
        );

        output.textContent =
            `Model:\n` +

            `ŷ=100+15A+25B+(${interaction})AB\n\n` +

            `A=${area} (${area * 100} sq ft)\n` +

            `B=${beds} bedrooms\n\n` +

            `Prediction=${money(price)}\n\n` +

            "Conditional area slope:\n" +

            `15+(${interaction})(${beds})\n` +

            `=${fmt(areaSlope)} thousand dollars per 100 sq ft\n\n` +

            "Conditional bedroom slope:\n" +

            `25+(${interaction})(${area})\n` +

            `=${fmt(bedroomSlope)} thousand dollars per bedroom\n\n` +

            "Neither predictor has a single constant slope when the interaction coefficient is nonzero.";
    }
);


/* --------------------------------------------------
   9.11 — Visualizing multiple regression
-------------------------------------------------- */

const visualizationActivity = calculatorActivity(

    "Explore the Regression Surface",

    "Switch between a three-dimensional wireframe, conditional regression lines and a contour-style prediction table.",

    [
        dropdown(
            "view",
            "Visualization",
            "surface",
            [
                ["surface", "3D response surface"],
                ["lines", "Conditional regression lines"],
                ["contour", "Prediction heatmap"]
            ]
        ),

        slider("area", "Area (100 sq ft)", 5, 30, 15),

        slider("beds", "Bedrooms", 1, 6, 3),

        slider("interaction", "Interaction coefficient", -2, 4, 2, .5)
    ],

    ({ view, area, beds, interaction }, visual, output) => {

        if (view === "surface") {

            visual.append(
                surfaceChart(
                    interaction,
                    area,
                    beds
                )
            );

        } else if (view === "lines") {

            visual.append(

                lineChart({
                    xmin: 5,
                    xmax: 30,
                    selectedX: area,

                    xLabel: "Area (100 sq ft)",

                    yLabel: "Price ($1,000s)",

                    series: [1, 3, 6].map((b, i) => ({

                        label: `${b} beds`,

                        color: [
                            colors.purple,
                            colors.blue,
                            colors.green
                        ][i],

                        predict: a =>
                            numericalNumerical(
                                a,
                                b,
                                interaction
                            )
                    }))
                })
            );

        } else {

            const svg = chart(
                310,
                "Housing prediction heatmap"
            );

            const areas = [5, 10, 15, 20, 25, 30];

            const all = areas.flatMap(
                a => [1, 2, 3, 4, 5, 6].map(
                    b => numericalNumerical(
                        a, b, interaction
                    )
                )
            );

            const min = Math.min(...all);
            const max = Math.max(...all);

            for (let b = 1; b <= 6; b++) {

                text(
                    svg,
                    50,
                    47 + (b - 1) * 36,
                    b,
                    colors.muted
                );

                areas.forEach((a, i) => {

                    const y =
                        numericalNumerical(
                            a, b, interaction
                        );

                    const intensity =
                        (y - min)
                        / Math.max(1, max - min);

                    const x = 65 + i * 72;

                    const rowY =
                        28 + (b - 1) * 36;

                    svg.append(svgEl("rect", {
                        x,
                        y: rowY,
                        width: 69,
                        height: 33,

                        fill: colors.purple,

                        "fill-opacity":
                            .12 + intensity * .65,

                        stroke:
                            a === area && b === beds
                                ? colors.green
                                : colors.grid,

                        "stroke-width":
                            a === area && b === beds
                                ? 2 : 1,

                        rx: 3
                    }));

                    text(
                        svg,
                        x + 34,
                        rowY + 21,
                        fmt(y, 0),
                        colors.text,
                        11
                    );
                });
            }

            areas.forEach((a, i) => {

                text(
                    svg,
                    99 + i * 72,
                    265,
                    a * 100,
                    colors.muted,
                    10
                );
            });

            text(
                svg,
                280, 290,
                "Square footage",
                colors.muted
            );

            text(
                svg,
                55, 15,
                "Bedrooms",
                colors.muted,
                10
            );

            visual.append(svg);
        }

        output.textContent =
            `Model: ŷ=100+15A+25B+(${interaction})AB\n\n` +

            `Selected area=${area * 100} sq ft\n` +

            `Selected bedrooms=${beds}\n\n` +

            `Prediction=${money(
                numericalNumerical(
                    area, beds, interaction
                )
            )}\n\n` +

            (
                interaction === 0

                    ? "Without the interaction term, the fitted response surface is a plane."

                    : "With a numerical product interaction, the slope in one predictor direction changes with the other predictor. The surface is generally not a single plane."
            ) +

            "\n\nEvery visualization represents the same regression equation.";
    }
);


/* --------------------------------------------------
   9.12 — Multiple regression inference
-------------------------------------------------- */

const inferenceActivity = calculatorActivity(

    "Test a Multiple Regression Coefficient",

    "Use hypothetical coefficient estimates and standard errors to calculate a t-test and confidence interval.",

    [
        slider("estimate", "Coefficient estimate", -5, 5, 2, .1),

        slider("se", "Coefficient standard error", .1, 3, .5, .1),

        slider("n", "Number of observations", 20, 150, 50),

        slider("p", "Number of predictor coefficients", 1, 10, 3),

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

    ({ estimate, se, n, p, confidence }, visual, output) => {

        const result = coefficientInference(
            estimate,
            se,
            n,
            p,
            Number(confidence)
        );

        visual.append(

            tChart(result.t, result.df),

            dataTable(
                ["Statistic", "Value"],

                [
                    ["Estimate", estimate],
                    ["Standard error", se],
                    ["t statistic", result.t],
                    ["Residual df", result.df],
                    ["P-value", displayP(result.pValue)],
                    ["Lower CI", result.lower],
                    ["Upper CI", result.upper]
                ]
            )
        );

        output.textContent =
            "H₀: βⱼ=0\n" +

            "Hₐ: βⱼ≠0\n\n" +

            `df=n−p−1=${n}−${p}−1\n` +

            `=${result.df}\n\n` +

            `t=${estimate}/${se}\n` +

            `=${fmt(result.t)}\n\n` +

            `P-value=${displayP(result.pValue)}\n\n` +

            decision(result.pValue) +

            `\n\n${Number(confidence) * 100}% CI:\n` +

            `(${fmt(result.lower)}, ${fmt(result.upper)})\n\n` +

            "The test concerns one population coefficient conditional on the other terms in the model.";
    }
);


/* --------------------------------------------------
   9.13 — Multicollinearity
-------------------------------------------------- */

const collinearityActivity = calculatorActivity(

    "Explore Correlated Predictors",

    "Adjust the correlation between two numerical predictors. The plotted points are constructed to illustrate the selected sample correlation.",

    [
        slider(
            "correlation",
            "Predictor correlation",
            -.99,
            .99,
            .8,
            .01
        )
    ],

    ({ correlation }, visual, output) => {

        const rawX = Array.from(
            { length: 25 },
            (_, i) => i - 12
        );

        const rawZ = rawX.map(
            (_, i) => Math.sin(i * 2.7)
        );

        function center(values) {

            const mean =
                values.reduce((a, b) => a + b, 0)
                / values.length;

            return values.map(v => v - mean);
        }

        function normalize(values) {

            const norm = Math.sqrt(
                values.reduce(
                    (s, v) => s + v * v,
                    0
                )
            );

            return values.map(v => v / norm);
        }

        const X = normalize(center(rawX));

        const Z0 = center(rawZ);

        const projection = X.reduce(
            (sum, x, i) =>
                sum + x * Z0[i],
            0
        );

        const Z = normalize(
            Z0.map(
                (z, i) => z - projection * X[i]
            )
        );

        const Y = X.map(
            (x, i) => correlation * x
                + Math.sqrt(1 - correlation * correlation)
                * Z[i]
        );

        const points = X.map(
            (x, i) => [
                50 + 70 * x,
                50 + 70 * Y[i]
            ]
        );

        const Rj2 =
            correlation * correlation;

        const inflation = vif(Rj2);

        visual.append(

            scatterChart(
                points,
                "Predictor X₁",
                "Predictor X₂"
            )
        );

        output.textContent =
            `Predictor correlation=${correlation}\n\n` +

            `Auxiliary Rⱼ²=${fmt(Rj2)}\n\n` +

            `VIF=1/(1−${fmt(Rj2)})\n` +

            `=${fmt(inflation)}\n\n` +

            `Standard error inflation factor=√VIF\n` +

            `=${fmt(Math.sqrt(inflation))}\n\n` +

            (
                inflation >= 10

                    ? "Severe predictor redundancy may make individual coefficient estimates unstable."

                    : inflation >= 5

                        ? "Substantial multicollinearity may warrant investigation."

                        : "The variance inflation is comparatively modest."
            ) +

            "\n\nVIF thresholds are screening guidelines, not automatic variable-removal rules.";
    }
);


/* --------------------------------------------------
   9.14 — Model comparison
-------------------------------------------------- */

const comparisonActivity = calculatorActivity(

    "Compare Competing Regression Models",

    "All models use the same 100 hypothetical observations and response variable. The reduced model has one predictor; the full model adds more predictors.",

    [
        slider(
            "fullSSE",
            "Full model residual sum of squares",
            1000,
            4000,
            2800,
            100
        ),

        slider(
            "fullP",
            "Full model predictor coefficients",
            2,
            15,
            5
        )
    ],

    ({ fullSSE, fullP }, visual, output) => {

        const n = 100;
        const sst = 10000;

        const reducedSSE = 4000;
        const reducedP = 1;

        const r2Reduced =
            1 - reducedSSE / sst;

        const r2Full =
            1 - fullSSE / sst;

        const adjReduced =
            adjustedR2(r2Reduced, n, reducedP);

        const adjFull =
            adjustedR2(r2Full, n, fullP);

        const aicReduced =
            gaussianAIC(reducedSSE, n, reducedP);

        const aicFull =
            gaussianAIC(fullSSE, n, fullP);

        const test = partialF(
            reducedSSE,
            fullSSE,
            n,
            reducedP,
            fullP
        );

        visual.append(

            dataTable(
                [
                    "Statistic",
                    "Reduced model",
                    "Full model"
                ],

                [
                    ["Predictors", reducedP, fullP],
                    ["SSE", reducedSSE, fullSSE],
                    ["R²", r2Reduced, r2Full],
                    ["Adjusted R²", adjReduced, adjFull],
                    ["AIC", aicReduced, aicFull]
                ]
            )
        );

        const bestAdj =
            adjFull > adjReduced
                ? "Full model"
                : adjFull < adjReduced
                    ? "Reduced model"
                    : "Tie";

        const bestAIC =
            aicFull < aicReduced
                ? "Full model"
                : aicFull > aicReduced
                    ? "Reduced model"
                    : "Tie";

        output.textContent =
            `Higher adjusted R²: ${bestAdj}\n\n` +

            `Lower AIC: ${bestAIC}\n\n` +

            `AIC difference (full−reduced)=${fmt(
                aicFull - aicReduced
            )}\n\n` +

            "Nested-model F-test:\n\n" +

            "H₀: All additional coefficients equal zero.\n\n" +

            `F=${fmt(test.F)}\n` +

            `df₁=${test.df1}, df₂=${test.df2}\n` +

            `P-value=${displayP(test.pValue)}\n\n` +

            decision(test.pValue) +

            "\n\nOrdinary R² cannot decrease when predictors are added to a nested least squares model fitted to the same data. Adjusted R² and AIC account for model complexity.";
    }
);


/* --------------------------------------------------
   9.15 — Interpreting R output
-------------------------------------------------- */

function regressionOutputActivity(container) {

    container.append(

        el("h3", "Interpret an Interaction Model in R"),

        el(
            "p",
            "Use the following internally calculated illustrative coefficient table."
        )
    );

    const n = 60;
    const p = 3;
    const df = n - p - 1;

    const terms = [
        {
            name: "(Intercept)",
            estimate: 25,
            se: 4
        },
        {
            name: "HR",
            estimate: 2,
            se: .3
        },
        {
            name: "GroupB",
            estimate: 10,
            se: 5
        },
        {
            name: "HR:GroupB",
            estimate: .5,
            se: .2
        }
    ];

    container.append(

        el(
            "pre",

            "model <- lm(RBI ~ HR * Group, data=baseball)\n" +
            "summary(model)"
        ),

        dataTable(
            [
                "Term",
                "Estimate",
                "Std. Error",
                "t value",
                "Pr(>|t|)"
            ],

            terms.map(term => {

                const t =
                    term.estimate / term.se;

                return [
                    term.name,
                    term.estimate,
                    term.se,
                    t,
                    displayP(tPValue(t, df))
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

            "Estimate=25.\n\n" +

            "Predicted RBIs for reference Group A when HR=0."
        ],

        [
            "HR coefficient",

            "Estimate=2.\n\n" +

            "For Group A, each additional home run is associated with two additional predicted RBIs.\n\n" +

            "This is the reference-group slope, not necessarily the slope for every group."
        ],

        [
            "GroupB coefficient",

            "Estimate=10.\n\n" +

            "At zero home runs, Group B has ten more predicted RBIs than Group A."
        ],

        [
            "Interaction coefficient",

            "Estimate=.5.\n\n" +

            "Group B's HR slope is .5 RBIs per home run greater than Group A's slope.\n\n" +

            "Group A slope=2.\n" +

            "Group B slope=2+.5=2.5."
        ],

        [
            "Interaction p-value",

            `t=.5/.2=2.5\n` +

            `df=${df}\n` +

            `Two-sided p=${displayP(
                tPValue(2.5, df)
            )}\n\n` +

            "This tests whether the population slopes differ between the two groups."
        ],

        [
            "Prediction at 30 HR",

            "Group A:\n" +

            "25+2(30)=85 RBIs.\n\n" +

            "Group B:\n" +

            "25+2(30)+10+.5(30)=110 RBIs.\n\n" +

            "Predicted group difference=25 RBIs."
        ],

        [
            "R formula syntax",

            "RBI ~ HR + Group\n" +

            "Main effects only.\n\n" +

            "RBI ~ HR * Group\n" +

            "Main effects plus interaction.\n\n" +

            "RBI ~ HR:Group\n" +

            "Interaction term without automatically adding both main effects.\n\n" +

            "I(x^2) requests an arithmetic square in an R model formula."
        ],

        [
            "Model comparison",

            "reduced <- lm(RBI ~ HR + Group, data=baseball)\n\n" +

            "full <- lm(RBI ~ HR * Group, data=baseball)\n\n" +

            "anova(reduced, full)\n\n" +

            "AIC(reduced, full)\n\n" +

            "Compare models fitted to the same observations."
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

    container.append(controls, output);

    output.textContent = explanations[0][1];
}


/* ==================================================
   7. UNIT CONTENT
================================================== */

const unit09 = {

    id: "multiple-regression-interactions",

    number: "09",

    title: "Multiple Regression & Interactions",

    description:
        "Interpret multiple predictors, categorical indicators, " +

        "reference groups, interaction terms and model comparisons.",

        
    video: {
        title: "Unit 09 — Multiple Regression and Interactions",
        duration: "",
        platform: "NotebookLM",
        url: "https://notebook.google.com/notebook/b938f82f-7c47-4e5f-9a30-5cddfa851461/artifact/d88eeeb0-96be-4eeb-a0a8-929167889004"
    },


    topics: [


        /* ==========================================
           9.1 — MULTIPLE REGRESSION FOUNDATIONS
        ========================================== */

        {
            id: "u09-multiple-regression-foundations",

            number: "9.1",

            title: "Multiple Regression Foundations",

            icon: "β",

            theme: "Baseball Analytics",

            explanation: `
Multiple linear regression models a numerical response using several explanatory variables.

The population model is:

Y=β₀+β₁X₁+β₂X₂+...+βpXp+ε.

The fitted model is:

ŷ=b₀+b₁x₁+b₂x₂+...+bpxp.

Each explanatory variable contributes to the predicted response.

Predictors can be numerical, categorical, transformed variables or interaction terms.

Categorical predictors are represented using appropriate numerical encodings.

Multiple regression is linear in its coefficients.

This does not mean that every relationship must be a straight line in the original predictors.

For example, a squared predictor or interaction term can be included in a linear regression model.

Population coefficients are represented by β.

Estimated coefficients are represented by b.

Regression association does not automatically establish causation.
            `.trim(),

            example: `
Consider the hypothetical baseball model:

ŷ=10+2HR+.15AB.

Response:
RBIs.

Predictor 1:
Home runs.

Predictor 2:
At-bats.

For a player with 30 home runs and 400 at-bats:

ŷ=10+2(30)+.15(400)

=10+60+60

=130 RBIs.

The model uses information from both predictors.
            `.trim(),

            remember:
                "Multiple regression models one response using several explanatory variables.",

            activity: foundationsActivity,

            questions: [

                mc(
                    "A regression predicts RBIs using home runs and at-bats. How many explanatory variables are present?",
                    ["One", "Two", "Three"],
                    1,
                    "Home runs and at-bats are the two explanatory variables."
                ),

                numeric(
                    "For ŷ=10+2HR+.15AB, calculate the prediction when HR=20 and AB=300.",
                    95,
                    "ŷ=10+2(20)+.15(300)=10+40+45=95."
                ),

                tf(
                    "Multiple linear regression can include categorical explanatory variables.",
                    true,
                    "Categorical variables can be encoded using indicator variables."
                )
            ],

            cheatSheet: sheet(

                "Multiple regression models a numerical response using several predictors.",

                [
                    "One numerical response.",
                    "Multiple explanatory variables.",
                    "Predictors can be numerical or categorical.",
                    "Population coefficients are β.",
                    "Estimated coefficients are b.",
                    "Linear regression is linear in coefficients."
                ],

                [

                    formula(
                        "Population Multiple Regression Model",

                        "Y=β₀+β₁X₁+...+βpXp+ε",

                        "Describe a numerical response using multiple population regression coefficients.",

                        [
                            ["Y", "Response"],
                            ["β₀", "Population intercept"],
                            ["βⱼ", "Population coefficient j"],
                            ["Xⱼ", "Predictor term j"],
                            ["ε", "Random error"],
                            ["p", "Number of non-intercept coefficients"]
                        ],

                        "Suppose β₀=10, β₁=2, β₂=.15, X₁=30, X₂=400 and ε=5.",

                        [
                            "Conditional mean=10+2(30)+.15(400)",
                            "=130",
                            "Y=130+5",
                            "=135"
                        ],

                        "The individual response is five units above its population conditional mean."
                    ),

                    formula(
                        "Fitted Multiple Regression Equation",

                        "ŷ=b₀+Σbⱼxⱼ",

                        "Calculate a predicted response from several predictors.",

                        [
                            ["ŷ", "Predicted response"],
                            ["b₀", "Estimated intercept"],
                            ["bⱼ", "Estimated coefficient"],
                            ["xⱼ", "Predictor input"]
                        ],

                        "Model: ŷ=10+2HR+.15AB. HR=30, AB=400.",

                        [
                            "ŷ=10+2(30)+.15(400)",
                            "=10+60+60",
                            "=130"
                        ],

                        "The fitted model predicts 130 RBIs."
                    )
                ],

                "Do not count the response variable as an explanatory variable."
            )
        },


        /* ==========================================
           9.2 — COEFFICIENT INTERPRETATION
        ========================================== */

        {
            id: "u09-coefficient-interpretation",

            number: "9.2",

            title: "Interpreting Multiple Regression Coefficients",

            icon: "Δ",

            theme: "Baseball Performance",

            explanation: `
A coefficient in an additive multiple regression model describes the predicted response change associated with a one-unit increase in its predictor, holding other predictors constant.

For the model:

ŷ=b₀+b₁x₁+b₂x₂,

the coefficient b₁ describes the predicted change in Y for a one-unit increase in x₁ at a fixed x₂.

The coefficient b₂ describes the predicted change in Y for a one-unit increase in x₂ at a fixed x₁.

This is called a conditional association.

A coefficient from multiple regression can differ from the corresponding simple regression coefficient.

This occurs because multiple regression accounts for other included predictors.

Holding variables constant is a mathematical comparison. It does not mean the researcher physically controlled them in an experiment.

If a predictor participates in an interaction, its slope may depend on another predictor.

The main coefficient then represents the slope at the other interacting predictor's zero or reference value.
            `.trim(),

            example: `
Model:

ŷ=10+2HR+.15AB.

The HR coefficient is 2.

Each additional home run is associated with two additional predicted RBIs, holding at-bats constant.

The AB coefficient is .15.

Each additional at-bat is associated with .15 additional predicted RBIs, holding home runs constant.

If home runs increase by five and at-bats stay unchanged:

Predicted change=2(5)=10 RBIs.

If at-bats also increase by 20:

Additional predicted change=.15(20)=3 RBIs.

Total change=13 RBIs.
            `.trim(),

            remember:
                "Interpret additive coefficients while holding the other explanatory variables constant.",

            activity: coefficientActivity,

            questions: [

                mc(
                    "In ŷ=10+2HR+.15AB, which is the correct interpretation of 2?",
                    [
                        "Two more RBIs per additional HR, holding AB constant",
                        "Two more at-bats per RBI",
                        "Two more RBIs regardless of how every predictor changes"
                    ],
                    0,
                    "Multiple regression coefficients describe conditional associations."
                ),

                numeric(
                    "In the same model, HR increases by 5 and AB remains constant. Calculate the predicted change.",
                    10,
                    "Δŷ=2(5)=10."
                ),

                tf(
                    "A coefficient from simple regression must equal its coefficient in a multiple regression containing additional predictors.",
                    false,
                    "Adding predictors can change estimated conditional associations."
                )
            ],

            cheatSheet: sheet(

                "Additive multiple regression coefficients describe conditional predicted differences.",

                [
                    "Hold the other predictors constant.",
                    "Coefficient units are response units per predictor unit.",
                    "Conditional and marginal associations can differ.",
                    "Interactions require conditional slope interpretation.",
                    "Conditional association does not prove causation."
                ],

                [

                    formula(
                        "One-Predictor Change",

                        "Δŷ=bⱼΔxⱼ",

                        "Calculate a predicted change in an additive model when one predictor changes.",

                        [
                            ["bⱼ", "Relevant regression coefficient"],
                            ["Δxⱼ", "Change in predictor"],
                            ["Δŷ", "Predicted response difference"]
                        ],

                        "HR coefficient=2; HR increases by five while AB is unchanged.",

                        [
                            "ΔHR=5",
                            "bHR=2",
                            "Δŷ=2(5)",
                            "=10 RBIs"
                        ],

                        "The predicted response increases by ten RBIs, holding at-bats constant."
                    ),

                    formula(
                        "Multiple Predictor Changes",

                        "Δŷ=ΣbⱼΔxⱼ",

                        "Calculate a predicted difference in an additive regression model when several predictors change.",

                        [
                            ["bⱼ", "Coefficient j"],
                            ["Δxⱼ", "Change in predictor j"]
                        ],

                        "HR increases by 5 and AB increases by 20.",

                        [
                            "HR contribution=2(5)=10",
                            "AB contribution=.15(20)=3",
                            "Total=10+3",
                            "=13 RBIs"
                        ],

                        "The combined predicted increase is 13 RBIs."
                    )
                ],

                "Do not interpret a coefficient as a causal effect without an appropriate research design and assumptions."
            )
        },


        /* ==========================================
           9.3 — MULTIPLE PREDICTIONS
        ========================================== */

        {
            id: "u09-multiple-predictions",

            number: "9.3",

            title: "Predictions with Multiple Variables",

            icon: "ŷ",

            theme: "Seattle Housing",

            explanation: `
Predicting with multiple regression requires a value for every predictor term.

Start with the intercept.

Multiply each predictor value by its corresponding coefficient.

Add all contributions.

For categorical predictors, determine the appropriate indicator values.

For interaction terms, multiply the relevant predictor values before multiplying by the interaction coefficient.

Check the measurement units carefully.

A coefficient for a response measured in thousands of dollars must be interpreted in thousands of dollars.

A prediction estimates the conditional mean response.

An individual outcome may differ.

Avoid unsupported extrapolation, including unusual combinations of predictor values.
            `.trim(),

            example: `
Consider the hypothetical housing model:

ŷ=100+.2A+25B+30H.

Price is in thousands of dollars.

A=square footage.
B=bedrooms.
H=HOA membership, coded 0 or 1.

For 1,500 square feet, three bedrooms and no HOA:

ŷ=100+.2(1500)+25(3)+30(0)

=100+300+75

=475.

Predicted price=$475,000.

With HOA membership:

ŷ=475+30

=505.

Predicted price=$505,000.
            `.trim(),

            remember:
                "Substitute every predictor, including categorical indicators and interaction terms.",

            activity: predictionActivity,

            questions: [

                numeric(
                    "For ŷ=100+.2A+25B+30H, calculate the prediction in thousands of dollars when A=1500, B=3 and H=0.",
                    475,
                    "100+300+75=475."
                ),

                numeric(
                    "Using the same model, calculate the prediction when A=1500, B=3 and H=1.",
                    505,
                    "100+300+75+30=505."
                ),

                mc(
                    "If the response is measured in thousands of dollars, what does a predicted value of 505 represent?",
                    ["$505", "$50,500", "$505,000"],
                    2,
                    "Multiply the model response by 1,000 dollars."
                )
            ],

            cheatSheet: sheet(

                "Multiple regression predictions combine the intercept and all predictor contributions.",

                [
                    "Check every predictor input.",
                    "Encode categories correctly.",
                    "Include interaction contributions.",
                    "Preserve response and predictor units.",
                    "Avoid unsupported extrapolation."
                ],

                [

                    formula(
                        "Housing Prediction",

                        "ŷ=100+.2A+25B+30H",

                        "Calculate a prediction using numerical and binary explanatory variables.",

                        [
                            ["ŷ", "Price in thousands of dollars"],
                            ["A", "Square footage"],
                            ["B", "Bedrooms"],
                            ["H", "HOA indicator"]
                        ],

                        "A=1500, B=3, H=1.",

                        [
                            "Area contribution=.2(1500)=300",
                            "Bedroom contribution=25(3)=75",
                            "HOA contribution=30(1)=30",
                            "ŷ=100+300+75+30",
                            "=505 thousand dollars"
                        ],

                        "The hypothetical model predicts a price of $505,000."
                    )
                ],

                "Do not forget to convert thousands of dollars into dollars when reporting the predicted price."
            )
        },


        /* ==========================================
           9.4 — INDICATOR VARIABLES
        ========================================== */

        {
            id: "u09-indicator-variables",

            number: "9.4",

            title: "Categorical Predictors & Indicator Variables",

            icon: "0/1",

            theme: "UW Greek Life",

            explanation: `
Categorical predictors represent group membership rather than numerical measurements.

An indicator variable takes the value 1 when an observation belongs to a specified category and 0 otherwise.

For a binary categorical predictor, one indicator is sufficient when the model includes an intercept.

For a categorical variable with k mutually exclusive levels, ordinary reference coding uses k−1 indicators with an intercept.

The omitted category is the reference category.

For example, three event types can be encoded using two indicators.

Exchange: G=0, P=0.

Game night: G=1, P=0.

Philanthropy: G=0, P=1.

Including all k mutually exclusive category indicators together with an intercept creates exact linear dependence.

This is sometimes called the dummy variable trap.

Other valid coding systems exist, including models without an intercept.
            `.trim(),

            example: `
Model:

ŷ=100+5A−50G+80P.

A=attendance.
G=game night indicator.
P=philanthropy indicator.

Exchange is the reference category.

For 30 attendees at an exchange:

ŷ=100+5(30)=250.

For 30 attendees at a game night:

ŷ=100+150−50=200.

For 30 attendees at a philanthropy event:

ŷ=100+150+80=330.

The indicators determine which category contribution applies.
            `.trim(),

            remember:
                "With an intercept and k mutually exclusive categories, use k−1 reference-coded indicators.",

            activity: indicatorActivity,

            questions: [

                numeric(
                    "A categorical predictor has five levels. How many reference-coded indicators are normally required with an intercept?",
                    4,
                    "k−1=5−1=4."
                ),

                mc(
                    "Which indicator values represent the omitted reference category?",
                    [
                        "All indicators equal one",
                        "All indicators equal zero",
                        "All indicators equal minus one"
                    ],
                    1,
                    "The baseline category is represented by zero-valued indicators."
                ),

                tf(
                    "All categories must be assigned arbitrary numerical rankings such as 1, 2 and 3 before regression.",
                    false,
                    "Nominal categories should not be given artificial numerical ordering. Indicator coding represents membership."
                )
            ],

            cheatSheet: sheet(

                "Indicator variables encode categorical group membership in regression models.",

                [
                    "Indicator=1 when category is present.",
                    "Indicator=0 otherwise.",
                    "Binary predictor: One indicator with intercept.",
                    "k levels: k−1 reference-coded indicators.",
                    "Baseline has all category indicators equal to zero.",
                    "Avoid exact linear dependence."
                ],

                [

                    formula(
                        "Indicator Count",

                        "Number of indicators=k−1",

                        "Determine the number of reference-coded indicators for one categorical predictor in a model with an intercept.",

                        [
                            ["k", "Number of categorical levels"]
                        ],

                        "Neighborhood has three mutually exclusive levels.",

                        [
                            "k=3",
                            "Number of indicators=3−1",
                            "=2"
                        ],

                        "Two indicators represent the three neighborhoods when an intercept is included."
                    ),

                    formula(
                        "Categorical Indicator Model",

                        "ŷ=b₀+b₁x+b₂I",

                        "Model one numerical predictor and one binary categorical predictor without interaction.",

                        [
                            ["b₀", "Reference-group intercept"],
                            ["b₁", "Common numerical slope"],
                            ["b₂", "Group difference"],
                            ["I", "Binary indicator"]
                        ],

                        "ŷ=25+2x+10I, x=30 and I=1.",

                        [
                            "ŷ=25+2(30)+10(1)",
                            "=25+60+10",
                            "=95"
                        ],

                        "The predicted response is 95 for the indicated group."
                    )
                ],

                "Do not include a complete set of mutually exclusive category indicators and an intercept without addressing exact collinearity."
            )
        },


        /* ==========================================
           9.5 — REFERENCE GROUPS
        ========================================== */

        {
            id: "u09-reference-groups",

            number: "9.5",

            title: "Reference Groups & Baseline Categories",

            icon: "REF",

            theme: "Seattle Neighborhoods",

            explanation: `
The reference group is the category used as the baseline for interpreting indicator coefficients.

In a model containing only a categorical predictor, the intercept is the fitted mean of the reference group.

Each indicator coefficient describes the difference between its category and the reference group.

With additional additive predictors, comparisons are made holding those predictors constant.

When interactions are included, a main category coefficient represents the comparison at zero or reference values of the interacting predictors.

Changing the reference category changes the numerical coefficients and their interpretations.

However, equivalent reparameterizations produce the same fitted predictions and residuals.

The reference group is not omitted from the analysis.

It is represented by the intercept and zero-valued indicators.
            `.trim(),

            example: `
Hypothetical neighborhood model:

ŷ=500+75R+100C.

Price is measured in thousands of dollars.

University District is the reference.

R=1 for Ravenna.
C=1 for Capitol Hill.

Predictions:

University District: 500.
Ravenna: 575.
Capitol Hill: 600.

Change the reference to Ravenna.

The new equivalent model is:

ŷ=575−75U+25C.

U=1 for University District.

The fitted predictions remain 500, 575 and 600.
            `.trim(),

            remember:
                "Changing the reference group changes interpretation, not equivalent fitted predictions.",

            activity: referenceActivity,

            questions: [

                numeric(
                    "For ŷ=500+75R+100C, calculate the reference-group prediction.",
                    500,
                    "The reference group has R=0 and C=0."
                ),

                numeric(
                    "If Ravenna is the new reference, what is the University District coefficient when fitted means are 500 and 575?",
                    -75,
                    "500−575=−75."
                ),

                tf(
                    "Changing only the reference group in an equivalent regression model changes the fitted predictions.",
                    false,
                    "Equivalent reference coding changes the parameterization, not the fitted model."
                )
            ],

            cheatSheet: sheet(

                "Reference coding expresses category coefficients relative to a baseline.",

                [
                    "Baseline indicators equal zero.",
                    "Intercept represents the baseline at zero numerical inputs.",
                    "Category coefficients are differences from the baseline.",
                    "Changing the baseline preserves equivalent fitted values.",
                    "Interaction terms can make category differences conditional."
                ],

                [

                    formula(
                        "Category Coefficient",

                        "bⱼ=μ̂ⱼ−μ̂reference",

                        "Interpret a coefficient in a category-only reference-coded model.",

                        [
                            ["μ̂ⱼ", "Fitted mean of category j"],
                            ["μ̂reference", "Fitted reference-group mean"]
                        ],

                        "Ravenna fitted price=575; reference price=500.",

                        [
                            "bR=575−500",
                            "=75"
                        ],

                        "Ravenna has a fitted mean price $75,000 above the reference neighborhood."
                    ),

                    formula(
                        "Change of Reference",

                        "New bⱼ=old fitted meanⱼ−new baseline",

                        "Reparameterize an equivalent category-only model.",

                        [
                            ["New bⱼ", "Coefficient relative to new reference"],
                            ["New baseline", "Fitted mean of new reference group"]
                        ],

                        "Change the reference from University District to Ravenna.",

                        [
                            "New intercept=575",
                            "University District coefficient=500−575=−75",
                            "Capitol Hill coefficient=600−575=25"
                        ],

                        "All three fitted neighborhood prices remain unchanged."
                    )
                ],

                "Do not interpret a reference category as an excluded population.",

                "R:\n" +

                "housing$Neighborhood <- relevel(\n" +

                "  factor(housing$Neighborhood),\n" +

                "  ref='University District'\n" +

                ")"
            )
        },


        /* ==========================================
           9.6 — ADDITIVE MODELS
        ========================================== */

        {
            id: "u09-additive-models",

            number: "9.6",

            title: "Additive Regression Models",

            icon: "+",

            theme: "Baseball Groups",

            explanation: `
An additive regression model includes predictor terms without interaction terms.

Consider:

ŷ=b₀+b₁x+b₂L.

L is a binary group indicator.

For the reference group L=0:

ŷ=b₀+b₁x.

For the indicated group L=1:

ŷ=(b₀+b₂)+b₁x.

Both groups share the same numerical slope.

Their fitted intercepts differ by b₂.

The fitted regression lines are parallel.

The predicted group difference is constant at every x.

An additive model assumes that the modeled association with one predictor does not change with another predictor.
            `.trim(),

            example: `
Model:

ŷ=25+2x+10L.

Group A has L=0.

Group A equation:

ŷ=25+2x.

Group B has L=1.

Group B equation:

ŷ=35+2x.

At 30 home runs:

Group A=85 RBIs.

Group B=95 RBIs.

The predicted difference is ten RBIs.

At 40 home runs:

Group A=105.

Group B=115.

The difference remains ten.
            `.trim(),

            remember:
                "Numerical plus categorical predictors without interaction produce parallel fitted lines.",

            activity: additiveActivity,

            questions: [

                numeric(
                    "For ŷ=25+2x+10L, calculate the Group B intercept when L=1.",
                    35,
                    "25+10=35."
                ),

                numeric(
                    "Calculate the predicted Group B−Group A difference at x=40.",
                    10,
                    "The additive group coefficient is a constant difference of ten."
                ),

                mc(
                    "How do the slopes compare in this additive model?",
                    [
                        "Group A slope is larger",
                        "Both slopes equal two",
                        "Group B slope equals twelve"
                    ],
                    1,
                    "The model contains no interaction, so both groups have the same slope."
                )
            ],

            cheatSheet: sheet(

                "Additive models assume constant predictor associations across the other predictors.",

                [
                    "L=0 defines the baseline group.",
                    "L=1 adds the group coefficient.",
                    "Group intercepts may differ.",
                    "Numerical slopes remain equal.",
                    "The fitted group difference is constant."
                ],

                [

                    formula(
                        "Additive Group Equations",

                        "L=0: ŷ=b₀+b₁x; L=1: ŷ=(b₀+b₂)+b₁x",

                        "Derive group-specific lines from a numerical and categorical additive model.",

                        [
                            ["L", "Binary group indicator"],
                            ["b₀", "Reference intercept"],
                            ["b₁", "Common slope"],
                            ["b₂", "Constant group difference"]
                        ],

                        "ŷ=25+2x+10L.",

                        [
                            "Group A: L=0 gives ŷ=25+2x",
                            "Group B: L=1 gives ŷ=35+2x",
                            "Both slopes=2",
                            "Intercept difference=35−25=10"
                        ],

                        "Group B is predicted to have ten additional response units at every x."
                    )
                ],

                "Do not add the group indicator coefficient to the numerical slope."
            )
        },


        /* ==========================================
           9.7 — INTRODUCTION TO INTERACTIONS
        ========================================== */

        {
            id: "u09-interaction-foundations",

            number: "9.7",

            title: "Introduction to Interaction Effects",

            icon: "×",

            theme: "Baseball Analytics",

            explanation: `
An interaction occurs when the modeled relationship between one predictor and the response depends on another predictor.

A common interaction model is:

ŷ=b₀+b₁x₁+b₂x₂+b₃x₁x₂.

The product x₁x₂ is an interaction term.

The coefficient b₃ determines how the association with one predictor changes as the other predictor changes.

When an interaction is included, a main coefficient must be interpreted at the zero or reference value of its interacting predictor.

If b₃=0, the equation reduces to an additive model.

A nonzero fitted interaction coefficient does not by itself establish a statistically significant population interaction.

Use statistical inference to evaluate that hypothesis.

The hierarchy principle generally favors retaining the corresponding main effects when including an interaction term.
            `.trim(),

            example: `
Compare two models.

Additive:

ŷ=25+2x+10L.

Interaction:

ŷ=25+2x+10L+.5xL.

At x=30, L=0:

Both models predict 85.

At x=30, L=1:

Additive prediction=95.

Interaction prediction=110.

The interaction contributes:

.5(30)(1)=15 additional RBIs.

The predicted group difference now depends on x.
            `.trim(),

            remember:
                "An interaction means the association with one predictor depends on another predictor.",

            activity: interactionIntroActivity,

            questions: [

                mc(
                    "Which equation includes an interaction?",
                    [
                        "ŷ=25+2x+10L",
                        "ŷ=25+2x+10L+.5xL",
                        "ŷ=25+2x"
                    ],
                    1,
                    "The product term xL is the interaction."
                ),

                numeric(
                    "Calculate the interaction contribution .5xL when x=30 and L=1.",
                    15,
                    ".5(30)(1)=15."
                ),

                tf(
                    "A nonzero estimated interaction coefficient automatically proves that the population interaction is statistically significant.",
                    false,
                    "The estimate must be assessed relative to its uncertainty."
                )
            ],

            cheatSheet: sheet(

                "Interaction terms allow one predictor's association to depend on another predictor.",

                [
                    "Interaction terms are commonly predictor products.",
                    "Main effects become conditional.",
                    "Zero interaction coefficient reduces the model to additivity.",
                    "Retain main effects under ordinary model hierarchy.",
                    "Test interaction significance using coefficient inference."
                ],

                [

                    formula(
                        "Two-Predictor Interaction Model",

                        "ŷ=b₀+b₁x₁+b₂x₂+b₃x₁x₂",

                        "Allow the slope or group difference associated with one predictor to depend on another.",

                        [
                            ["b₀", "Intercept"],
                            ["b₁", "Coefficient of x₁ at x₂=0"],
                            ["b₂", "Coefficient of x₂ at x₁=0"],
                            ["b₃", "Interaction coefficient"],
                            ["x₁x₂", "Predictor product"]
                        ],

                        "b₀=25, b₁=2, b₂=10, b₃=.5, x₁=30 and x₂=1.",

                        [
                            "Main contributions=25+60+10",
                            "Interaction=.5(30)(1)=15",
                            "ŷ=25+60+10+15",
                            "=110"
                        ],

                        "The predicted response incorporates the additional interaction contribution."
                    )
                ],

                "Do not interpret main coefficients as universal constant slopes when their predictors participate in interactions."
            )
        },


        /* ==========================================
           9.8 — NUMERICAL × CATEGORICAL
        ========================================== */

        {
            id: "u09-numerical-categorical-interaction",

            number: "9.8",

            title: "Numerical × Categorical Interactions",

            icon: "X×C",

            theme: "Baseball Group Comparisons",

            explanation: `
A numerical-by-categorical interaction allows the numerical predictor's slope to differ between groups.

Consider:

ŷ=b₀+b₁x+b₂L+b₃xL.

For L=0:

ŷ=b₀+b₁x.

For L=1:

ŷ=(b₀+b₂)+(b₁+b₃)x.

The reference-group slope is b₁.

The indicated-group slope is b₁+b₃.

The difference between slopes is b₃.

The reference-group intercept is b₀.

The indicated-group intercept is b₀+b₂.

The predicted group difference at a specified x is:

b₂+b₃x.

The main categorical coefficient b₂ is the group difference at x=0.

It is not the group difference at every x when b₃ is nonzero.

The group-specific lines may diverge, converge or cross.
            `.trim(),

            example: `
Model:

ŷ=25+2x+10L+.5xL.

Group A:

L=0.

ŷ=25+2x.

Intercept=25.
Slope=2.

Group B:

L=1.

ŷ=25+2x+10+.5x

=35+2.5x.

Intercept=35.
Slope=2.5.

At 30 home runs:

Group A=25+2(30)=85.

Group B=35+2.5(30)=110.

Group difference=110−85=25.

Alternatively:

10+.5(30)=25.
            `.trim(),

            remember:
                "The interaction coefficient changes the slope. The group coefficient changes the intercept.",

            activity: numericalCategoricalActivity,

            questions: [

                numeric(
                    "For ŷ=25+2x+10L+.5xL, calculate the slope for L=1.",
                    2.5,
                    "The indicated-group slope is 2+.5=2.5."
                ),

                numeric(
                    "Calculate the predicted response when x=30 and L=1.",
                    110,
                    "25+60+10+15=110."
                ),

                numeric(
                    "Calculate the predicted group difference at x=40.",
                    30,
                    "Group difference=10+.5(40)=30."
                )
            ],

            cheatSheet: sheet(

                "Numerical-by-categorical interactions produce group-specific regression slopes.",

                [
                    "Reference slope=b₁.",
                    "Indicated-group slope=b₁+b₃.",
                    "Slope difference=b₃.",
                    "Reference intercept=b₀.",
                    "Indicated intercept=b₀+b₂.",
                    "Group difference at x=b₂+b₃x."
                ],

                [

                    formula(
                        "Reference-Group Equation",

                        "ŷ=b₀+b₁x",

                        "Derive the fitted equation for L=0.",

                        [
                            ["b₀", "Reference-group intercept"],
                            ["b₁", "Reference-group slope"]
                        ],

                        "ŷ=25+2x+10L+.5xL, with L=0.",

                        [
                            "ŷ=25+2x+10(0)+.5x(0)",
                            "ŷ=25+2x"
                        ],

                        "Group A has intercept 25 and slope 2."
                    ),

                    formula(
                        "Indicated-Group Equation",

                        "ŷ=(b₀+b₂)+(b₁+b₃)x",

                        "Derive the fitted equation for L=1.",

                        [
                            ["b₀+b₂", "Indicated-group intercept"],
                            ["b₁+b₃", "Indicated-group slope"]
                        ],

                        "ŷ=25+2x+10L+.5xL, with L=1.",

                        [
                            "ŷ=25+2x+10+.5x",
                            "Combine constants: 25+10=35",
                            "Combine slopes: 2+.5=2.5",
                            "ŷ=35+2.5x"
                        ],

                        "Group B has intercept 35 and slope 2.5."
                    ),

                    formula(
                        "Conditional Group Difference",

                        "Δŷ=b₂+b₃x",

                        "Calculate the predicted difference between indicated and reference groups at a specified numerical predictor value.",

                        [
                            ["b₂", "Group difference at x=0"],
                            ["b₃", "Slope difference"],
                            ["x", "Selected numerical predictor"]
                        ],

                        "b₂=10, b₃=.5 and x=30.",

                        [
                            "Δŷ=10+.5(30)",
                            "=10+15",
                            "=25"
                        ],

                        "At 30 home runs, Group B has 25 more predicted RBIs."
                    )
                ],

                "Do not interpret b₂ as the constant group difference when an interaction is present.",

                "R: lm(RBI ~ HR * Group, data=baseball)"
            )
        },


        /* ==========================================
           9.9 — CATEGORICAL × CATEGORICAL
        ========================================== */

        {
            id: "u09-categorical-categorical-interaction",

            number: "9.9",

            title: "Categorical × Categorical Interactions",

            icon: "C×C",

            theme: "Seattle Housing & HOA",

            explanation: `
A binary-by-binary interaction allows the association with one categorical predictor to differ across the categories of another predictor.

Consider:

ŷ=b₀+b₁A+b₂B+b₃AB.

A and B are binary indicators.

There are four possible group combinations.

A=0, B=0:

ŷ=b₀.

A=1, B=0:

ŷ=b₀+b₁.

A=0, B=1:

ŷ=b₀+b₂.

A=1, B=1:

ŷ=b₀+b₁+b₂+b₃.

The association with B when A=0 is b₂.

The association with B when A=1 is b₂+b₃.

The interaction coefficient is the difference between those differences.

Equivalently, it describes how the association with A changes between the two B categories.

For categorical variables with more than two levels, multiple indicator interaction terms may be necessary.
            `.trim(),

            example: `
Hypothetical housing model:

ŷ=500+75R+30H+40RH.

Price is in thousands of dollars.

R=0: University District.
R=1: Ravenna.

H=0: No HOA.
H=1: HOA.

University District, no HOA:

500.

University District, HOA:

500+30=530.

Ravenna, no HOA:

500+75=575.

Ravenna, HOA:

500+75+30+40=645.

HOA difference in University District:

530−500=30.

HOA difference in Ravenna:

645−575=70.

Difference of differences:

70−30=40.

The interaction coefficient is 40 thousand dollars.
            `.trim(),

            remember:
                "A binary-by-binary interaction is a difference of differences.",

            activity: categoricalCategoricalActivity,

            questions: [

                numeric(
                    "For ŷ=500+75R+30H+40RH, calculate the prediction when R=1 and H=1.",
                    645,
                    "500+75+30+40=645 thousand dollars."
                ),

                numeric(
                    "Calculate the HOA-associated price difference in Ravenna, where R=1.",
                    70,
                    "The conditional HOA difference is 30+40=70."
                ),

                mc(
                    "What does the interaction coefficient 40 represent?",
                    [
                        "The overall price of every HOA home",
                        "The difference between neighborhood-specific HOA-associated price differences",
                        "The reference-group price"
                    ],
                    1,
                    "The interaction coefficient is 70−30=40."
                )
            ],

            cheatSheet: sheet(

                "A categorical-by-categorical interaction allows group differences to vary across another categorical variable.",

                [
                    "Two binary indicators produce four combinations.",
                    "Both indicators zero gives the baseline.",
                    "The interaction activates when both indicators equal one.",
                    "Main effects are conditional.",
                    "Interaction equals a difference of differences."
                ],

                [

                    formula(
                        "Four-Group Interaction Model",

                        "ŷ=b₀+b₁A+b₂B+b₃AB",

                        "Predict an outcome using two binary indicators and their interaction.",

                        [
                            ["A", "First binary indicator"],
                            ["B", "Second binary indicator"],
                            ["b₀", "Baseline prediction"],
                            ["b₁", "A difference when B=0"],
                            ["b₂", "B difference when A=0"],
                            ["b₃", "Interaction coefficient"]
                        ],

                        "Housing model: ŷ=500+75R+30H+40RH.",

                        [
                            "R=0,H=0: 500",
                            "R=0,H=1: 530",
                            "R=1,H=0: 575",
                            "R=1,H=1: 645"
                        ],

                        "Each combination has its own fitted group prediction."
                    ),

                    formula(
                        "Difference of Differences",

                        "b₃=(ŷ₁₁−ŷ₁₀)−(ŷ₀₁−ŷ₀₀)",

                        "Calculate the interaction coefficient from four fitted group means.",

                        [
                            ["ŷ₁₁", "Prediction when A=1 and B=1"],
                            ["ŷ₁₀", "Prediction when A=1 and B=0"],
                            ["ŷ₀₁", "Prediction when A=0 and B=1"],
                            ["ŷ₀₀", "Prediction when A=0 and B=0"]
                        ],

                        "Group predictions are 645,575,530 and 500.",

                        [
                            "First conditional difference=645−575=70",
                            "Second conditional difference=530−500=30",
                            "Interaction=70−30",
                            "=40"
                        ],

                        "The HOA-associated difference is $40,000 larger in Ravenna than in the reference neighborhood."
                    )
                ],

                "Do not interpret the interaction coefficient as the complete predicted difference for the group with both indicators equal to one."
            )
        },


        /* ==========================================
           9.10 — NUMERICAL × NUMERICAL
        ========================================== */

        {
            id: "u09-numerical-numerical-interaction",

            number: "9.10",

            title: "Numerical × Numerical Interactions",

            icon: "X×X",

            theme: "Square Footage & Bedrooms",

            explanation: `
A numerical-by-numerical interaction allows the slope associated with one numerical predictor to change with another numerical predictor.

Consider:

ŷ=b₀+b₁x₁+b₂x₂+b₃x₁x₂.

Holding x₂ constant, the slope associated with x₁ is:

b₁+b₃x₂.

Holding x₁ constant, the slope associated with x₂ is:

b₂+b₃x₁.

The main coefficient b₁ is the x₁ slope when x₂=0.

The main coefficient b₂ is the x₂ slope when x₁=0.

The interaction coefficient determines how much either conditional slope changes when the other predictor increases by one unit.

When zero is not meaningful, centering numerical predictors can make main coefficients easier to interpret.

Centering changes coefficient interpretation but preserves fitted predictions when the model is reparameterized appropriately.
            `.trim(),

            example: `
Hypothetical housing model:

ŷ=100+15A+25B+2AB.

A=area in hundreds of square feet.

B=number of bedrooms.

Price is in thousands of dollars.

For A=15 and B=3:

ŷ=100+15(15)+25(3)+2(15)(3)

=100+225+75+90

=490.

Predicted price=$490,000.

Area slope when B=3:

15+2(3)=21.

An additional 100 square feet is associated with $21,000 more predicted price, holding bedrooms at three.

Bedroom slope when A=15:

25+2(15)=55.

An additional bedroom is associated with $55,000 more predicted price, holding area at 1,500 square feet.
            `.trim(),

            remember:
                "With a numerical interaction, the slope of X₁ is b₁+b₃X₂, not simply b₁.",

            activity: numericalNumericalActivity,

            questions: [

                numeric(
                    "For ŷ=100+15A+25B+2AB, calculate the conditional area slope when B=3.",
                    21,
                    "Area slope=15+2(3)=21."
                ),

                numeric(
                    "Calculate the conditional bedroom slope when A=15.",
                    55,
                    "Bedroom slope=25+2(15)=55."
                ),

                numeric(
                    "Calculate the prediction in thousands of dollars when A=15 and B=3.",
                    490,
                    "100+225+75+90=490."
                )
            ],

            cheatSheet: sheet(

                "Numerical-by-numerical interactions produce predictor-dependent slopes.",

                [
                    "Slope of x₁=b₁+b₃x₂.",
                    "Slope of x₂=b₂+b₃x₁.",
                    "Main coefficients are slopes at zero.",
                    "The product contribution is b₃x₁x₂.",
                    "Centering can improve interpretation.",
                    "Check units carefully."
                ],

                [

                    formula(
                        "Conditional Slope of X₁",

                        "Slope₁=b₁+b₃x₂",

                        "Find the association with one numerical predictor at a fixed value of the other.",

                        [
                            ["b₁", "X₁ slope when X₂=0"],
                            ["b₃", "Interaction coefficient"],
                            ["x₂", "Fixed value of second predictor"]
                        ],

                        "Area coefficient=15, interaction=2, bedrooms=3.",

                        [
                            "SlopeA=15+2(3)",
                            "=15+6",
                            "=21"
                        ],

                        "At three bedrooms, each additional 100 square feet is associated with $21,000 more predicted price."
                    ),

                    formula(
                        "Conditional Slope of X₂",

                        "Slope₂=b₂+b₃x₁",

                        "Find the second predictor's conditional slope.",

                        [
                            ["b₂", "X₂ slope when X₁=0"],
                            ["b₃", "Interaction coefficient"],
                            ["x₁", "Fixed value of first predictor"]
                        ],

                        "Bedroom coefficient=25, interaction=2, area=15.",

                        [
                            "SlopeB=25+2(15)",
                            "=25+30",
                            "=55"
                        ],

                        "At 1,500 square feet, an additional bedroom is associated with $55,000 more predicted price."
                    ),

                    formula(
                        "Centered Predictor",

                        "xcentered=x−c",

                        "Redefine zero to represent a meaningful numerical predictor value.",

                        [
                            ["x", "Original predictor"],
                            ["c", "Centering reference"],
                            ["xcentered", "Centered predictor"]
                        ],

                        "Center bedroom count at three bedrooms.",

                        [
                            "c=3",
                            "For five bedrooms: xcentered=5−3",
                            "=2",
                            "For three bedrooms: xcentered=0"
                        ],

                        "Zero in the centered predictor represents three bedrooms rather than zero bedrooms."
                    )
                ],

                "Do not report the main coefficient as the slope at every value of the other interacting predictor."
            )
        },


        /* ==========================================
           9.11 — VISUALIZING MULTIPLE REGRESSION
        ========================================== */

        {
            id: "u09-regression-visualization",

            number: "9.11",

            title: "Visualizing Multiple Regression Models",

            icon: "3D",

            theme: "Housing Analytics",

            explanation: `
A simple regression with one numerical predictor can be visualized using a two-dimensional scatterplot and regression line.

Multiple regression requires additional visualization techniques.

For two numerical predictors and one numerical response, a three-dimensional response surface can represent fitted predictions.

Without interactions or nonlinear terms, the response surface is a plane.

A numerical product interaction generally produces a nonplanar surface.

Conditional prediction plots show the relationship between one predictor and the response while holding other predictors at selected values.

Grouped regression lines are particularly useful for numerical-by-categorical interactions.

Parallel fitted lines indicate a common numerical slope.

Nonparallel fitted lines indicate different numerical slopes.

A heatmap or contour plot can represent predicted response values across combinations of two numerical predictors.

A contour plot connects locations having the same predicted response.

The most appropriate visualization depends on the research question and the predictor types.
            `.trim(),

            example: `
Housing model:

ŷ=100+15A+25B+2AB.

For B=1:

ŷ=125+17A.

For B=3:

ŷ=175+21A.

For B=6:

ŷ=250+27A.

Plotting these three lines shows how the area slope changes with bedroom count.

Alternatively, use a three-dimensional surface with:

Horizontal dimension 1: Area.
Horizontal dimension 2: Bedrooms.
Vertical dimension: Predicted price.
            `.trim(),

            remember:
                "Visualize multiple regression by holding predictors constant or plotting conditional response surfaces.",

            activity: visualizationActivity,

            questions: [

                mc(
                    "Which graph is most useful for showing different numerical slopes across two categorical groups?",
                    [
                        "A pie chart",
                        "Grouped fitted regression lines",
                        "A histogram of category labels"
                    ],
                    1,
                    "Grouped regression lines directly display group-specific slopes."
                ),

                tf(
                    "A two-predictor additive linear regression without nonlinear terms has a planar fitted response surface.",
                    true,
                    "The equation b₀+b₁x₁+b₂x₂ describes a plane."
                ),

                numeric(
                    "For ŷ=100+15A+25B+2AB, calculate the area slope when B=6.",
                    27,
                    "15+2(6)=27."
                )
            ],

            cheatSheet: sheet(

                "Multiple regression can be visualized with conditional lines, surfaces and prediction heatmaps.",

                [
                    "One numerical predictor: Scatterplot and fitted line.",
                    "Numerical and categorical: Grouped regression lines.",
                    "Two numerical predictors: Response surface.",
                    "Additive linear model: Plane.",
                    "Numerical product interaction: Nonplanar surface.",
                    "Conditional plots hold other predictors at selected values."
                ],

                [

                    formula(
                        "Conditional Regression Line",

                        "ŷ=(b₀+b₂c)+(b₁+b₃c)x₁",

                        "Visualize an interaction model while fixing x₂=c.",

                        [
                            ["c", "Selected fixed value of x₂"],
                            ["b₀+b₂c", "Conditional intercept"],
                            ["b₁+b₃c", "Conditional slope"]
                        ],

                        "Housing model: ŷ=100+15A+25B+2AB. Fix B=3.",

                        [
                            "Intercept=100+25(3)=175",
                            "Slope=15+2(3)=21",
                            "Conditional equation: ŷ=175+21A"
                        ],

                        "The plotted line describes predicted prices for houses with three bedrooms."
                    )
                ],

                "Do not interpret an unconditional scatterplot as if it automatically represented a multiple regression coefficient."
            )
        },


        /* ==========================================
           9.12 — MULTIPLE REGRESSION INFERENCE
        ========================================== */

        {
            id: "u09-multiple-regression-inference",

            number: "9.12",

            title: "Multiple Regression Inference",

            icon: "t",

            theme: "Final Exam Preparation",

            explanation: `
Regression coefficient inference evaluates hypotheses about unknown population coefficients.

The conventional coefficient test is:

H₀:βⱼ=0.

Hₐ:βⱼ≠0.

The test statistic is:

t=(bⱼ−βⱼ,₀)/SE(bⱼ).

For a full-rank multiple linear regression with an intercept and p non-intercept coefficients, residual degrees of freedom are:

df=n−p−1.

Indicator variables and interaction coefficients count toward p.

The coefficient confidence interval is:

bⱼ ± t*SE(bⱼ).

An individual coefficient test evaluates that coefficient conditional on the other included model terms.

An interaction coefficient test evaluates whether the corresponding population interaction equals zero.

The overall regression F-test evaluates whether all non-intercept coefficients equal zero.

The overall test and individual coefficient tests answer different questions.

A significant overall F-test does not mean that every coefficient is significant.

For a categorical predictor with several indicators, a joint test may be appropriate.
            `.trim(),

            example: `
Suppose a multiple regression has:

n=50 observations.

p=3 non-intercept coefficients.

Estimated coefficient=2.

Standard error=.5.

Residual degrees of freedom:

50−3−1=46.

Test statistic:

t=2/.5=4.

The two-sided p-value is less than .001.

At α=.05, reject H₀.

For a 95% interval, critical t≈2.013.

CI=2±2.013(.5)

≈(.9935,3.0065).

The interval excludes zero.
            `.trim(),

            remember:
                "Multiple regression residual df counts every estimated non-intercept coefficient, including indicators and interactions.",

            activity: inferenceActivity,

            questions: [

                numeric(
                    "A multiple regression has n=50 and p=3. Calculate residual degrees of freedom.",
                    46,
                    "df=50−3−1=46."
                ),

                numeric(
                    "An interaction coefficient is .5 with standard error .2. Calculate the t statistic for a zero-interaction null.",
                    2.5,
                    "t=.5/.2=2.5."
                ),

                tf(
                    "A significant overall regression F-test proves that every individual regression coefficient is significant.",
                    false,
                    "The overall F-test provides evidence that at least one non-intercept coefficient is nonzero."
                )
            ],

            cheatSheet: sheet(

                "Multiple regression inference tests conditional population coefficients and overall model relationships.",

                [
                    "Typical coefficient null: βⱼ=0.",
                    "t=estimate/SE for a zero null.",
                    "Residual df=n−p−1.",
                    "Count indicator and interaction coefficients.",
                    "Coefficient CI=estimate±t*SE.",
                    "Overall F-test evaluates all slopes jointly.",
                    "Individual and overall significance are different."
                ],

                [

                    formula(
                        "Residual Degrees of Freedom",

                        "df=n−p−1",

                        "Calculate residual df for a full-rank multiple regression with an intercept.",

                        [
                            ["n", "Number of observations"],
                            ["p", "Non-intercept coefficients"]
                        ],

                        "n=50 and p=3.",

                        [
                            "df=50−3−1",
                            "=46"
                        ],

                        "Use 46 residual degrees of freedom."
                    ),

                    formula(
                        "Coefficient t Statistic",

                        "t=(bⱼ−βⱼ,₀)/SE(bⱼ)",

                        "Test a hypothesized population regression coefficient.",

                        [
                            ["bⱼ", "Estimated coefficient"],
                            ["βⱼ,₀", "Null population coefficient"],
                            ["SE(bⱼ)", "Coefficient standard error"]
                        ],

                        "bⱼ=2, null=0, SE=.5.",

                        [
                            "t=(2−0)/.5",
                            "=4"
                        ],

                        "The coefficient is four estimated standard errors above zero."
                    ),

                    formula(
                        "Coefficient Confidence Interval",

                        "CI=bⱼ±t*SE(bⱼ)",

                        "Estimate a population regression coefficient.",

                        [
                            ["bⱼ", "Estimated coefficient"],
                            ["t*", "Critical t value"],
                            ["SE(bⱼ)", "Coefficient standard error"]
                        ],

                        "bⱼ=2, SE=.5, df=46.",

                        [
                            "95% critical t≈2.013",
                            "Margin≈2.013(.5)=1.0065",
                            "CI≈(2−1.0065,2+1.0065)",
                            "≈(.9935,3.0065)"
                        ],

                        "The 95% interval excludes zero under the classical model assumptions."
                    ),

                    formula(
                        "Overall Regression F-Test",

                        "F=(SSR/p)/(SSE/(n−p−1))",

                        "Test whether all non-intercept population coefficients equal zero.",

                        [
                            ["SSR", "Explained sum of squares"],
                            ["SSE", "Residual sum of squares"],
                            ["p", "Non-intercept coefficients"],
                            ["n", "Sample size"]
                        ],

                        "SSR=600, SSE=400, n=50 and p=3.",

                        [
                            "MSR=600/3=200",
                            "MSE=400/46≈8.6957",
                            "F=200/8.6957",
                            "=23"
                        ],

                        "Compare F=23 with the F-distribution having 3 and 46 degrees of freedom."
                    )
                ],

                "Do not use n−2 automatically for multiple regression."
            )
        },


        /* ==========================================
           9.13 — MULTICOLLINEARITY
        ========================================== */

        {
            id: "u09-multicollinearity",

            number: "9.13",

            title: "Model Assumptions & Multicollinearity",

            icon: "VIF",

            theme: "Sports Analytics",

            explanation: `
Multiple linear regression uses the same general classical inference conditions introduced in Unit 8.

The conditional mean model should be appropriately specified.

Errors should be independent.

Error variance should be constant for ordinary classical standard errors.

Normal errors support exact classical small-sample t and F inference.

Residual plots and Q-Q plots remain useful.

Multiple regression also requires that the fitted predictor columns do not have exact linear dependence.

Multicollinearity occurs when predictors are strongly linearly related.

It can make individual regression coefficients unstable and increase their standard errors.

A model can have a high overall R² while some individual coefficient tests are not significant.

The variance inflation factor for predictor j is:

VIFⱼ=1/(1−Rⱼ²).

Rⱼ² comes from regressing predictor j on the other predictors.

VIF measures the inflation of coefficient variance associated with predictor redundancy.

Multicollinearity alone does not necessarily bias ordinary least squares coefficients under the appropriate model assumptions.

Exact collinearity prevents unique estimation of all coefficients.
            `.trim(),

            example: `
Suppose an analyst predicts baseball RBIs using at-bats and plate appearances.

These predictors may be strongly related.

Suppose the auxiliary regression for one predictor has:

Rⱼ²=.90.

VIF=1/(1−.90)

=10.

The coefficient variance is inflated by a factor of ten relative to the corresponding orthogonal-predictor comparison, with other relevant quantities fixed.

The standard error inflation factor is:

√10≈3.162.

Individual coefficients may therefore be difficult to estimate precisely.
            `.trim(),

            remember:
                "Multicollinearity increases uncertainty in individual coefficients; it does not automatically imply biased estimates.",

            activity: collinearityActivity,

            questions: [

                numeric(
                    "Calculate VIF when the auxiliary predictor R²=.80.",
                    5,
                    "VIF=1/(1−.80)=5."
                ),

                mc(
                    "What is a common consequence of strong multicollinearity?",
                    [
                        "Individual coefficient standard errors can increase",
                        "All regression residuals become zero",
                        "The model must have a negative R²"
                    ],
                    0,
                    "Predictor redundancy can reduce the precision of individual coefficient estimates."
                ),

                tf(
                    "The explanatory variables in multiple regression must all be mutually statistically independent.",
                    false,
                    "Predictors can be correlated. Exact linear dependence and severe multicollinearity create estimation problems, but predictor independence is not a general requirement."
                )
            ],

            cheatSheet: sheet(

                "Multicollinearity describes predictor redundancy and can inflate coefficient uncertainty.",

                [
                    "Check the classical regression assumptions.",
                    "Predictor independence is not required.",
                    "Avoid exact linear dependence.",
                    "Strong collinearity increases coefficient uncertainty.",
                    "High model R² can coexist with insignificant individual coefficients.",
                    "VIF measures variance inflation."
                ],

                [

                    formula(
                        "Variance Inflation Factor",

                        "VIFⱼ=1/(1−Rⱼ²)",

                        "Measure variance inflation from linear relationships between a predictor and other predictor columns.",

                        [
                            ["VIFⱼ", "Variance inflation factor"],
                            ["Rⱼ²", "R² from regressing predictor j on the others"]
                        ],

                        "The auxiliary predictor regression has R²=.90.",

                        [
                            "VIF=1/(1−.90)",
                            "=1/.10",
                            "=10"
                        ],

                        "The corresponding coefficient variance is inflated by a factor of ten relative to the orthogonal comparison."
                    ),

                    formula(
                        "Standard Error Inflation",

                        "SE inflation=√VIF",

                        "Express variance inflation as standard error inflation.",

                        [
                            ["VIF", "Variance inflation factor"]
                        ],

                        "VIF=10.",

                        [
                            "SE inflation=√10",
                            "≈3.162"
                        ],

                        "The coefficient standard error is approximately 3.162 times the corresponding orthogonal-comparison standard error."
                    )
                ],

                "Do not substitute the response model's R² into the VIF formula. Use the auxiliary predictor regression R²."
            )
        },


        /* ==========================================
           9.14 — MODEL COMPARISON
        ========================================== */

        {
            id: "u09-model-comparison",

            number: "9.14",

            title: "Model Comparison, Adjusted R² & AIC",

            icon: "AIC",

            theme: "Statistical Model Selection",

            explanation: `
Adding predictors to a nested ordinary least squares regression cannot increase its training residual sum of squares when fitted to the same observations.

Therefore, ordinary in-sample R² cannot decrease.

However, more predictors do not necessarily produce a better model for new data.

Adjusted R² penalizes model complexity relative to sample size.

Adjusted R²=1−(1−R²)(n−1)/(n−p−1).

Higher adjusted R² indicates better fit according to that criterion.

AIC stands for Akaike Information Criterion.

AIC=−2 log(L̂)+2K.

L̂ is the maximized likelihood.

K is the number of estimated model parameters.

AIC balances likelihood-based fit against a complexity penalty.

Lower AIC is preferred when comparing appropriate models using the same response observations and comparable likelihoods.

AIC is a relative comparison measure, not a hypothesis-test p-value.

AIC itself can be negative.

For nested classical linear models, a partial F-test can evaluate whether additional coefficients improve model fit beyond the reduced model.

No single metric guarantees that a model is appropriate.

Consider assumptions, interpretability and out-of-sample performance.
            `.trim(),

            example: `
Compare two nested models fitted to the same 100 observations.

Reduced model:

p=1.
SSE=4000.
R²=.60.

Full model:

p=5.
SSE=2800.
R²=.72.

Adjusted R²:

Reduced≈.5959.

Full≈.7051.

The full model has higher adjusted R².

Gaussian AIC:

Reduced≈658.82.

Full≈631.16.

The full model also has lower AIC.

Nested F-test:

F=[(4000−2800)/(5−1)]/[2800/(100−5−1)]

=300/(2800/94)

≈10.0714.

This tests the four additional coefficients jointly.

Model comparisons should use the same response and observations.
            `.trim(),

            remember:
                "Higher adjusted R² and lower AIC are preferred according to their respective criteria. They answer different questions.",

            activity: comparisonActivity,

            questions: [

                mc(
                    "Two comparable models have AIC values 210 and 195. Which is preferred by AIC?",
                    [
                        "The model with AIC=210",
                        "The model with AIC=195",
                        "The models are necessarily equivalent"
                    ],
                    1,
                    "Lower AIC is preferred among comparable models."
                ),

                tf(
                    "Adding a predictor to a nested least squares model fitted to the same data can decrease ordinary training R².",
                    false,
                    "Adding predictors cannot worsen the optimized training SSE, so ordinary R² cannot decrease."
                ),

                numeric(
                    "A reduced model has p=2 and a full nested model has p=5. What is the numerator df of their partial F-test?",
                    3,
                    "df₁=5−2=3."
                )
            ],

            cheatSheet: sheet(

                "Model comparison balances fit, complexity and the intended statistical objective.",

                [
                    "Ordinary R² does not penalize extra predictors.",
                    "Adjusted R² includes a complexity adjustment.",
                    "Higher adjusted R² is preferred.",
                    "AIC balances likelihood and complexity.",
                    "Lower AIC is preferred.",
                    "Nested-model F-tests evaluate additional terms jointly.",
                    "Use the same observations for direct comparisons."
                ],

                [

                    formula(
                        "Adjusted R-Squared",

                        "Adjusted R²=1−(1−R²)(n−1)/(n−p−1)",

                        "Compare explained variation with an adjustment for the number of regression coefficients.",

                        [
                            ["R²", "Ordinary coefficient of determination"],
                            ["n", "Number of observations"],
                            ["p", "Non-intercept coefficients"]
                        ],

                        "R²=.72, n=100 and p=5.",

                        [
                            "1−R²=.28",
                            "n−1=99",
                            "n−p−1=94",
                            "Adjusted R²=1−.28(99/94)",
                            "≈.7051"
                        ],

                        "The complexity-adjusted fit measure is approximately .7051."
                    ),

                    formula(
                        "Akaike Information Criterion",

                        "AIC=−2 log(L̂)+2K",

                        "Compare likelihood-based models while accounting for estimated parameter count.",

                        [
                            ["L̂", "Maximized likelihood"],
                            ["log", "Natural logarithm"],
                            ["K", "Number of estimated parameters"]
                        ],

                        "A model has maximized log-likelihood −100 and K=5.",

                        [
                            "log(L̂)=−100",
                            "−2 log(L̂)=200",
                            "2K=10",
                            "AIC=200+10",
                            "=210"
                        ],

                        "Compare 210 against other comparable models. Lower AIC is preferred."
                    ),

                    formula(
                        "Gaussian Regression AIC",

                        "AIC=n[log(2π)+1+log(SSE/n)]+2(p+2)",

                        "Calculate ordinary Gaussian regression AIC with an intercept and estimated error variance.",

                        [
                            ["n", "Sample size"],
                            ["SSE", "Residual sum of squares"],
                            ["p", "Non-intercept regression coefficients"],
                            ["p+2", "Coefficients including intercept, plus error variance"]
                        ],

                        "n=100, SSE=2800 and p=5.",

                        [
                            "SSE/n=28",
                            "K=5+2=7",
                            "AIC=100[log(2π)+1+log(28)]+14",
                            "≈631.16"
                        ],

                        "Compare the AIC with other Gaussian regression models fitted to the same observations."
                    ),

                    formula(
                        "Partial F-Test",

                        "F=[(SSER−SSEF)/(pF−pR)]/[SSEF/(n−pF−1)]",

                        "Compare nested classical linear regression models.",

                        [
                            ["SSER", "Reduced-model residual sum of squares"],
                            ["SSEF", "Full-model residual sum of squares"],
                            ["pR", "Reduced-model predictor coefficients"],
                            ["pF", "Full-model predictor coefficients"],
                            ["n", "Common number of observations"]
                        ],

                        "SSER=4000, SSEF=2800, pR=1, pF=5 and n=100.",

                        [
                            "df₁=5−1=4",
                            "df₂=100−5−1=94",
                            "Numerator=(4000−2800)/4=300",
                            "Denominator=2800/94≈29.7872",
                            "F=300/29.7872",
                            "≈10.0714"
                        ],

                        "Use the right tail of the F-distribution with degrees of freedom 4 and 94."
                    )
                ],

                "Do not select a model solely because it has the largest ordinary training R².",

                "R:\n" +

                "summary(model)$adj.r.squared\n" +

                "AIC(reduced, full)\n" +

                "anova(reduced, full)"
            )
        },


        /* ==========================================
           9.15 — INTERPRETING R OUTPUT
        ========================================== */

        {
            id: "u09-multiple-regression-output",

            number: "9.15",

            title: "Interpreting Multiple Regression Output",

            icon: ">_",

            theme: "R & Final Exam Mastery",

            explanation: `
R regression output reports estimated coefficients, standard errors, t statistics and p-values.

For a numerical predictor without interaction, interpret its coefficient holding other predictors constant.

For a categorical indicator without interaction, interpret its coefficient relative to the reference category, holding other predictors constant.

When interactions are present, interpret main coefficients at the relevant zero or reference values.

R formula syntax:

Y ~ X1 + X2

Includes main effects.

Y ~ X1 * X2

Includes both main effects and their interaction.

Y ~ X1:X2

Requests the interaction term without automatically adding the separate main-effect terms.

With numerical predictors, I(X^2) requests an arithmetic squared predictor.

A coefficient labelled HR:GroupB represents an interaction between home runs and Group B membership.

The coefficient table's p-value tests the corresponding population coefficient against zero.

Read the coefficient estimate, its units, its conditioning values and its uncertainty together.
            `.trim(),

            example: `
Illustrative coefficient table:

Term              Estimate

Intercept           25
HR                   2
GroupB              10
HR:GroupB           .5

Reference group: Group A.

Model:

ŷ=25+2HR+10L+.5HR×L.

Group A slope=2.

Group B slope=2+.5=2.5.

Group difference at HR=0:

10 RBIs.

Group difference at HR=30:

10+.5(30)=25 RBIs.

If the interaction standard error is .2:

t=.5/.2=2.5.

With 60 observations and three non-intercept coefficients:

df=56.

The two-sided p-value is approximately .0154.

At α=.05, there is evidence that the population HR slopes differ between the groups, assuming the inference conditions hold.
            `.trim(),

            remember:
                "Read the model formula before interpreting coefficient tables. Interactions change what main coefficients mean.",

            activity: regressionOutputActivity,

            questions: [

                mc(
                    "Which R formula includes HR, Group and their interaction?",
                    [
                        "RBI ~ HR + Group",
                        "RBI ~ HR * Group",
                        "RBI ~ HR"
                    ],
                    1,
                    "The * operator expands into both main effects and the interaction."
                ),

                numeric(
                    "The HR coefficient is 2 and HR:GroupB is .5. Calculate the Group B slope.",
                    2.5,
                    "Group B slope=2+.5=2.5."
                ),

                mc(
                    "An interaction coefficient has p=.015 at α=.05. Which interpretation is appropriate?",
                    [
                        "Every regression coefficient is significant",
                        "The interaction proves a causal relationship",
                        "There is evidence of a nonzero population interaction under the model assumptions"
                    ],
                    2,
                    "Reject the zero-interaction null, without making unsupported causal claims."
                )
            ],

            cheatSheet: sheet(

                "Interpret regression output according to the full fitted model, including indicator and interaction terms.",

                [
                    "Estimate: Fitted coefficient.",
                    "Std. Error: Estimated coefficient uncertainty.",
                    "t value: Estimate divided by SE for a zero null.",
                    "Pr(>|t|): Two-sided coefficient p-value.",
                    "Factor coefficients compare categories with the baseline.",
                    "Interaction coefficients describe conditional slope or difference changes.",
                    "R * syntax includes main effects and interaction."
                ],

                [

                    formula(
                        "Interaction Coefficient Test",

                        "t=binteraction/SE(binteraction)",

                        "Test whether a population interaction coefficient equals zero.",

                        [
                            ["binteraction", "Estimated interaction coefficient"],
                            ["SE", "Interaction coefficient standard error"]
                        ],

                        "Interaction estimate=.5; SE=.2; residual df=56.",

                        [
                            "t=.5/.2=2.5",
                            "Two-sided p≈.0154",
                            "Compare with α=.05"
                        ],

                        "There is evidence of a nonzero population interaction."
                    ),

                    formula(
                        "Conditional Group Prediction",

                        "ŷ=b₀+b₁x+b₂L+b₃xL",

                        "Calculate a prediction directly from an interaction coefficient table.",

                        [
                            ["b₀", "Intercept"],
                            ["b₁", "Reference slope"],
                            ["b₂", "Group difference at x=0"],
                            ["b₃", "Interaction coefficient"],
                            ["L", "Group indicator"]
                        ],

                        "Coefficients are 25,2,10,.5. Predict Group B at x=30.",

                        [
                            "L=1",
                            "ŷ=25+2(30)+10(1)+.5(30)(1)",
                            "=25+60+10+15",
                            "=110"
                        ],

                        "The fitted model predicts 110 RBIs for Group B at 30 home runs."
                    )
                ],

                "Do not interpret the coefficient of HR as the slope for every group when HR interacts with Group.",

                "R commands:\n\n" +

                "model <- lm(RBI ~ HR * Group, data=baseball)\n" +

                "summary(model)\n" +

                "confint(model)\n" +

                "predict(model, newdata=data.frame(HR=30, Group='B'))\n" +

                "AIC(model)"
            )
        }
    ]
};

export default unit09;
