
/* ==================================================
   M.H. STAT
   UNIT 07 — INFERENCE FOR MEANS & ANOVA

   14 lessons
   42 mastery questions
   14 interactive activities
   Progressive formula cheat sheet

   Textbook Chapters 19–23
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

function numeric(question, answer, explanation, tolerance = .01) {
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

function mean(values) {
    return values.reduce(
        (sum, value) => sum + value,
        0
    ) / values.length;
}

function variance(values) {
    const m = mean(values);

    return values.reduce(
        (sum, value) => sum + (value - m) ** 2,
        0
    ) / (values.length - 1);
}

function sd(values) {
    return Math.sqrt(variance(values));
}

function summarize(values) {
    return {
        n: values.length,
        m: mean(values),
        s: sd(values)
    };
}


/* ==================================================
   2. DISTRIBUTION CALCULATIONS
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


/* --------------------------------------------------
   Regularized incomplete beta function

   Used for t and F distribution probabilities.
-------------------------------------------------- */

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

    let result;

    if (x < (a + 1) / (a + b + 2)) {

        result =
            front * betaFraction(a, b, x) / a;

    } else {

        result =
            1 - front
            * betaFraction(b, a, 1 - x) / b;
    }

    return Math.max(0, Math.min(1, result));
}


/* --------------------------------------------------
   Student t distribution
-------------------------------------------------- */

function tPDF(x, df) {

    return Math.exp(
        logGamma((df + 1) / 2)
        - logGamma(df / 2)
        - .5 * Math.log(df * Math.PI)
        - (df + 1) / 2
            * Math.log1p(x * x / df)
    );
}

function tTail(t, df) {

    return .5 * regularizedBeta(
        df / (df + t * t),
        df / 2,
        .5
    );
}

function tCDF(t, df) {

    if (t === 0) return .5;

    const tail = tTail(t, df);

    return t > 0
        ? 1 - tail
        : tail;
}

function tPValue(t, df, alternative = "two") {

    if (!Number.isFinite(t)) return NaN;

    const tail = tTail(t, df);

    if (alternative === "left") {
        return t <= 0 ? tail : 1 - tail;
    }

    if (alternative === "right") {
        return t >= 0 ? tail : 1 - tail;
    }

    return Math.min(1, 2 * tail);
}

function inverseT(p, df) {

    if (p <= 0) return -Infinity;
    if (p >= 1) return Infinity;
    if (p === .5) return 0;

    if (p < .5) {
        return -inverseT(1 - p, df);
    }

    let low = 0;
    let high = 1;

    while (tCDF(high, df) < p && high < 1e8) {
        high *= 2;
    }

    for (let i = 0; i < 70; i++) {

        const mid = (low + high) / 2;

        if (tCDF(mid, df) < p) {
            low = mid;
        } else {
            high = mid;
        }
    }

    return (low + high) / 2;
}


/* --------------------------------------------------
   F distribution
-------------------------------------------------- */

function fPDF(x, df1, df2) {

    if (x <= 0) return 0;

    const a = df1 / 2;
    const b = df2 / 2;

    return Math.exp(
        a * Math.log(df1 / df2)
        + (a - 1) * Math.log(x)
        - (a + b) * Math.log1p(df1 * x / df2)
        - logGamma(a)
        - logGamma(b)
        + logGamma(a + b)
    );
}

function fPValue(f, df1, df2) {

    if (f < 0) return NaN;

    return regularizedBeta(
        df2 / (df2 + df1 * f),
        df2 / 2,
        df1 / 2
    );
}


/* ==================================================
   3. INFERENCE CALCULATIONS
================================================== */

function oneSampleCI(m, s, n, confidence = .95) {

    const df = n - 1;
    const se = s / Math.sqrt(n);

    const critical = inverseT(
        (1 + confidence) / 2,
        df
    );

    const margin = critical * se;

    return {
        estimate: m,
        df,
        se,
        critical,
        margin,
        lower: m - margin,
        upper: m + margin
    };
}

function oneSampleTest(
    m,
    s,
    n,
    mu0 = 0,
    alternative = "two"
) {

    const df = n - 1;
    const se = s / Math.sqrt(n);
    const t = se > 0 ? (m - mu0) / se : NaN;

    return {
        df,
        se,
        t,
        pValue: tPValue(t, df, alternative)
    };
}


/* --------------------------------------------------
   Welch and pooled two-sample procedures
-------------------------------------------------- */

function independentParameters(
    m1, s1, n1,
    m2, s2, n2,
    method = "welch"
) {

    const a = s1 * s1 / n1;
    const b = s2 * s2 / n2;

    const pooledVariance = (
        (n1 - 1) * s1 * s1
        + (n2 - 1) * s2 * s2
    ) / (n1 + n2 - 2);

    let se;
    let df;

    if (method === "pooled") {

        se = Math.sqrt(
            pooledVariance
            * (1 / n1 + 1 / n2)
        );

        df = n1 + n2 - 2;

    } else {

        se = Math.sqrt(a + b);

        df = (a + b) ** 2 / (
            a * a / (n1 - 1)
            + b * b / (n2 - 1)
        );
    }

    return {
        difference: m1 - m2,
        pooledVariance,
        se,
        df
    };
}

function independentCI(
    m1, s1, n1,
    m2, s2, n2,
    confidence = .95,
    method = "welch"
) {

    const result = independentParameters(
        m1, s1, n1,
        m2, s2, n2,
        method
    );

    const critical = inverseT(
        (1 + confidence) / 2,
        result.df
    );

    const margin = critical * result.se;

    return {
        ...result,
        critical,
        margin,
        lower: result.difference - margin,
        upper: result.difference + margin
    };
}

function independentTest(
    m1, s1, n1,
    m2, s2, n2,
    nullDifference = 0,
    alternative = "two",
    method = "welch"
) {

    const result = independentParameters(
        m1, s1, n1,
        m2, s2, n2,
        method
    );

    const t = result.se > 0
        ? (result.difference - nullDifference)
            / result.se
        : NaN;

    return {
        ...result,
        t,
        pValue: tPValue(
            t,
            result.df,
            alternative
        )
    };
}


/* --------------------------------------------------
   Paired measurements
-------------------------------------------------- */

function pairedDifferences(before, after) {

    return before.map(
        (value, i) => after[i] - value
    );
}


/* --------------------------------------------------
   One-way ANOVA
-------------------------------------------------- */

function anova(groups) {

    const combined = groups.flat();

    const grandMean = mean(combined);

    const k = groups.length;
    const N = combined.length;

    const summaries = groups.map(summarize);

    const ssBetween = summaries.reduce(
        (sum, group) =>
            sum
            + group.n * (group.m - grandMean) ** 2,
        0
    );

    const ssWithin = groups.reduce(
        (sum, group, i) =>
            sum + group.reduce(
                (total, value) =>
                    total
                    + (value - summaries[i].m) ** 2,
                0
            ),
        0
    );

    const ssTotal = combined.reduce(
        (sum, value) =>
            sum + (value - grandMean) ** 2,
        0
    );

    const dfBetween = k - 1;
    const dfWithin = N - k;
    const dfTotal = N - 1;

    const msBetween = ssBetween / dfBetween;
    const msWithin = ssWithin / dfWithin;

    const F = msWithin > 0
        ? msBetween / msWithin
        : NaN;

    return {
        k,
        N,
        grandMean,
        summaries,
        ssBetween,
        ssWithin,
        ssTotal,
        dfBetween,
        dfWithin,
        dfTotal,
        msBetween,
        msWithin,
        F,
        pValue: fPValue(F, dfBetween, dfWithin)
    };
}

function bonferroniPairs(groups) {

    const result = anova(groups);

    const comparisons =
        groups.length * (groups.length - 1) / 2;

    const pairs = [];

    for (let i = 0; i < groups.length; i++) {

        for (let j = i + 1; j < groups.length; j++) {

            const a = result.summaries[i];
            const b = result.summaries[j];

            const difference = a.m - b.m;

            const se = Math.sqrt(
                result.msWithin
                * (1 / a.n + 1 / b.n)
            );

            const t = difference / se;

            const p = tPValue(
                t,
                result.dfWithin
            );

            pairs.push({
                i,
                j,
                difference,
                se,
                t,
                p,
                adjusted: Math.min(
                    1,
                    comparisons * p
                )
            });
        }
    }

    return pairs;
}


/* ==================================================
   4. VISUALIZATION HELPERS
================================================== */

const SVG_NS = "http://www.w3.org/2000/svg";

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

const groupColors = [
    colors.purple,
    colors.blue,
    colors.green,
    colors.amber
];

function svgEl(tag, attrs = {}, value = "") {

    const node = document.createElementNS(
        SVG_NS,
        tag
    );

    Object.entries(attrs).forEach(
        ([key, value]) => node.setAttribute(key, value)
    );

    if (value !== "") node.textContent = value;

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
    svg, x, y, value,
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
    svg, x1, y1, x2, y2,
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


/* --------------------------------------------------
   Confidence interval diagram
-------------------------------------------------- */

function intervalChart(
    estimate,
    lower,
    upper,
    reference = null,
    title = "Confidence interval"
) {

    const svg = chart(175, title);

    const values = [lower, upper, estimate];

    if (reference !== null) values.push(reference);

    const padding = Math.max(
        .5,
        (Math.max(...values) - Math.min(...values)) * .2
    );

    const xmin = Math.min(...values) - padding;
    const xmax = Math.max(...values) + padding;

    const sx = x =>
        50 + (x - xmin) / (xmax - xmin) * 440;

    text(svg, 270, 18, title);

    if (reference !== null) {

        line(
            svg,
            sx(reference), 30,
            sx(reference), 120,
            colors.amber, 2, true
        );

        text(
            svg,
            sx(reference), 29,
            `Reference: ${reference}`,
            colors.amber, 11
        );
    }

    line(
        svg,
        sx(lower), 75,
        sx(upper), 75,
        colors.green, 4
    );

    [lower, upper].forEach(value => {

        line(
            svg,
            sx(value), 65,
            sx(value), 85,
            colors.green, 2
        );

        text(
            svg,
            sx(value), 105,
            format(value, 3),
            colors.green
        );
    });

    dot(svg, sx(estimate), 75, colors.purple, 6);

    text(
        svg,
        sx(estimate), 55,
        format(estimate, 3),
        colors.purple
    );

    line(svg, 50, 125, 490, 125, colors.muted);

    for (let i = 0; i <= 5; i++) {

        const value = xmin + (xmax - xmin) * i / 5;

        text(
            svg,
            sx(value), 145,
            format(value, 2),
            colors.muted, 10
        );
    }

    text(
        svg, 270, 166,
        "Parameter value",
        colors.muted
    );

    return svg;
}


/* --------------------------------------------------
   Generic density curve with shaded tails
-------------------------------------------------- */

function densityChart({
    title,
    pdf,
    xmin,
    xmax,
    regions = [],
    marker,
    axis
}) {

    const svg = chart(275, title);

    const left = 45;
    const right = 500;
    const top = 40;
    const bottom = 210;

    const points = Array.from(
        { length: 401 },
        (_, i) => xmin + (xmax - xmin) * i / 400
    );

    const maxDensity = Math.max(
        ...points.map(pdf),
        .00001
    ) * 1.15;

    const sx = x =>
        left + (x - xmin) / (xmax - xmin)
        * (right - left);

    const sy = x =>
        bottom - pdf(x) / maxDensity
        * (bottom - top);

    regions.forEach(([from, to]) => {

        const a = Math.max(from, xmin);
        const b = Math.min(to, xmax);

        if (b <= a) return;

        let d = `M ${sx(a)} ${bottom} `;

        for (let i = 0; i <= 180; i++) {

            const x = a + (b - a) * i / 180;

            d += `L ${sx(x)} ${sy(x)} `;
        }

        d += `L ${sx(b)} ${bottom} Z`;

        svg.append(svgEl("path", {
            d,
            fill: colors.red,
            "fill-opacity": .5
        }));
    });

    const d = points.map(
        (x, i) =>
            `${i === 0 ? "M" : "L"} ${sx(x)} ${sy(x)}`
    ).join(" ");

    svg.append(svgEl("path", {
        d,
        fill: "none",
        stroke: colors.purple,
        "stroke-width": 3
    }));

    text(svg, 270, 18, title);

    line(svg, left, bottom, right, bottom, colors.muted);

    for (let i = 0; i <= 8; i++) {

        const x = xmin + (xmax - xmin) * i / 8;

        text(
            svg,
            sx(x), bottom + 20,
            format(x, 1),
            colors.muted, 10
        );
    }

    if (Number.isFinite(marker)) {

        line(
            svg,
            sx(marker), top,
            sx(marker), bottom,
            colors.amber, 2, true
        );

        text(
            svg,
            sx(marker), top - 8,
            format(marker, 3),
            colors.amber, 11
        );
    }

    text(svg, 270, 261, axis, colors.muted);

    return svg;
}

function tChart(t, df, alternative = "two") {

    const bound = Math.max(4, Math.abs(t) + 1);

    let regions;

    if (alternative === "right") {
        regions = [[t, Infinity]];
    } else if (alternative === "left") {
        regions = [[-Infinity, t]];
    } else {
        regions = [
            [-Infinity, -Math.abs(t)],
            [Math.abs(t), Infinity]
        ];
    }

    return densityChart({
        title: `t-distribution, df = ${format(df, 2)}`,
        pdf: x => tPDF(x, df),
        xmin: -bound,
        xmax: bound,
        regions,
        marker: t,
        axis: "Observed t statistic"
    });
}

function fChart(F, df1, df2) {

    return densityChart({
        title: `F-distribution, df = (${df1}, ${df2})`,
        pdf: x => fPDF(x, df1, df2),
        xmin: 0,
        xmax: Math.max(8, F + 3),
        regions: [[F, Infinity]],
        marker: F,
        axis: "Observed F statistic"
    });
}


/* --------------------------------------------------
   Group distribution plot

   Actual observations are displayed as points.
   Dashed vertical lines indicate group means.
-------------------------------------------------- */

function groupChart(
    groups,
    labels = groups.map((_, i) => `Group ${i + 1}`),
    showGrandMean = false
) {

    const svg = chart(
        75 + groups.length * 65,
        "Group distributions"
    );

    const all = groups.flat();

    const xmin = Math.min(...all) - 2;
    const xmax = Math.max(...all) + 2;

    const sx = x =>
        100 + (x - xmin) / (xmax - xmin) * 400;

    const bottom = groups.length * 65 + 25;

    if (showGrandMean) {

        const grand = mean(all);

        line(
            svg,
            sx(grand), 25,
            sx(grand), bottom,
            colors.amber, 2, true
        );

        text(
            svg,
            sx(grand), 15,
            `Grand mean = ${format(grand, 2)}`,
            colors.amber, 11
        );
    }

    groups.forEach((group, i) => {

        const y = 55 + 65 * i;
        const color = groupColors[i % groupColors.length];

        text(
            svg, 10, y + 4,
            labels[i], color, 11, "start"
        );

        line(
            svg,
            100, y,
            500, y,
            colors.grid
        );

        group.forEach((value, j) => {

            dot(
                svg,
                sx(value),
                y + ((j % 3) - 1) * 9,
                color,
                5
            );
        });

        const m = mean(group);

        line(
            svg,
            sx(m), y - 25,
            sx(m), y + 25,
            color, 2, true
        );

        text(
            svg,
            sx(m), y - 29,
            `Mean: ${format(m, 2)}`,
            color, 10
        );
    });

    line(svg, 100, bottom, 500, bottom, colors.muted);

    for (let i = 0; i <= 5; i++) {

        const x = xmin + (xmax - xmin) * i / 5;

        text(
            svg,
            sx(x), bottom + 20,
            format(x, 1),
            colors.muted, 10
        );
    }

    return svg;
}


/* --------------------------------------------------
   Paired before-and-after measurements
-------------------------------------------------- */

function pairedChart(before, after) {

    const svg = chart(300, "Paired observations");

    const all = [...before, ...after];

    const minimum = Math.min(...all) - 1;
    const maximum = Math.max(...all) + 1;

    const sy = x =>
        230 - (x - minimum)
        / (maximum - minimum) * 190;

    const x1 = 150;
    const x2 = 390;

    for (let i = 0; i <= 5; i++) {

        const value =
            minimum + (maximum - minimum) * i / 5;

        line(
            svg,
            70, sy(value),
            470, sy(value),
            colors.grid
        );

        text(
            svg,
            60, sy(value) + 4,
            format(value, 1),
            colors.muted, 11, "end"
        );
    }

    before.forEach((value, i) => {

        const difference = after[i] - value;

        const color = difference > 0
            ? colors.green
            : difference < 0
                ? colors.red
                : colors.muted;

        line(
            svg,
            x1, sy(value),
            x2, sy(after[i]),
            color, 2
        );

        dot(svg, x1, sy(value), colors.purple);
        dot(svg, x2, sy(after[i]), colors.blue);
    });

    text(svg, x1, 255, "Before", colors.purple);
    text(svg, x2, 255, "After", colors.blue);

    text(
        svg, 270, 287,
        "Each line connects measurements from the same individual.",
        colors.muted, 11
    );

    return svg;
}


/* --------------------------------------------------
   Reusable table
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

    const body = el("tbody");

    rows.forEach(row => {

        const tr = el("tr");

        row.forEach((value, i) => {

            const cell = el(
                i === 0 ? "th" : "td",

                typeof value === "number"
                    ? String(format(value, 4))
                    : String(value)
            );

            cell.style.padding = "8px";

            cell.style.textAlign =
                i === 0 ? "left" : "center";

            tr.append(cell);
        });

        body.append(tr);
    });

    table.append(body);
    wrapper.append(table);

    return wrapper;
}

function anovaTable(result) {

    return dataTable(
        ["Source", "SS", "df", "MS", "F"],

        [
            [
                "Between groups",
                result.ssBetween,
                result.dfBetween,
                result.msBetween,
                result.F
            ],
            [
                "Within groups",
                result.ssWithin,
                result.dfWithin,
                result.msWithin,
                "—"
            ],
            [
                "Total",
                result.ssTotal,
                result.dfTotal,
                "—",
                "—"
            ]
        ]
    );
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

    output.setAttribute("aria-live", "polite");

    return output;
}

function activityButton(label, action) {

    const button = el(
        "button",
        label,
        "activity-button"
    );

    button.type = "button";

    button.addEventListener("click", action);

    return button;
}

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
                visual.append(choices[index].chart());
            }

            output.textContent = choices[index].explanation;
        }

        choices.forEach((choice, i) => {

            const button = activityButton(
                choice.label,
                () => select(i)
            );

            buttons.push(button);
            controls.append(button);
        });

        container.append(controls, visual, output);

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

        container.append(controls, visual, output);

        redraw();
    };
}

function slider(key, label, min, max, value, step = 1) {

    return {
        key,
        label,
        min,
        max,
        value,
        step
    };
}

const confidenceOptions = {
    key: "confidence",
    label: "Confidence level",
    value: ".95",
    options: [
        [".90", "90%"],
        [".95", "95%"],
        [".99", "99%"]
    ]
};

const alternativeOptions = {
    key: "alternative",
    label: "Alternative hypothesis",
    value: "two",
    options: [
        ["two", "Two-sided: not equal"],
        ["left", "Left-sided: less than"],
        ["right", "Right-sided: greater than"]
    ]
};

function alternativeSymbol(alternative) {

    return {
        two: "≠",
        left: "<",
        right: ">"
    }[alternative];
}

function decisionText(p, alpha = .05) {

    if (!Number.isFinite(p)) {
        return "The test statistic is undefined.";
    }

    return p <= alpha
        ? `Reject H₀ at α=${alpha}.`
        : `Fail to reject H₀ at α=${alpha}.`;
}

const independentControls = [

    slider("m1", "Group 1 mean", 85, 105, 94, .5),

    slider("s1", "Group 1 SD", 1, 12, 4, .5),

    slider("n1", "Group 1 sample size", 5, 100, 25),

    slider("m2", "Group 2 mean", 85, 105, 91, .5),

    slider("s2", "Group 2 SD", 1, 12, 6, .5),

    slider("n2", "Group 2 sample size", 5, 100, 20)
];


/* ==================================================
   6. INTERACTIVE ACTIVITIES
================================================== */


/* --------------------------------------------------
   7.1 — Numerical inference
-------------------------------------------------- */

const numericalActivity = choiceActivity(

    "Identify the Research Question",

    "Choose a research scenario and identify the parameter and appropriate inference procedure.",

    [
        {
            label: "One population",

            explanation:
                "Estimate the population mean fastball velocity.\n\n" +
                "Parameter: μ.\n\n" +
                "Use a one-sample t confidence interval when σ is unknown."
        },

        {
            label: "Two independent groups",

            explanation:
                "Compare average scoring performance between two independently sampled basketball teams.\n\n" +
                "Parameter: μ₁−μ₂.\n\n" +
                "Use an independent two-sample t procedure."
        },

        {
            label: "Before and after",

            explanation:
                "Measure pitch velocity before and after training for the same athletes.\n\n" +
                "Parameter: μd, the population mean difference.\n\n" +
                "Use a paired t procedure."
        },

        {
            label: "Three or more groups",

            explanation:
                "Compare population mean attendance across four hypothetical event types using independent observations.\n\n" +
                "Parameters: μ₁, μ₂, μ₃, μ₄.\n\n" +
                "Use one-way ANOVA when its assumptions hold."
        }
    ]
);


/* --------------------------------------------------
   7.2 — One-sample confidence interval
-------------------------------------------------- */

const oneCIActivity = calculatorActivity(

    "Estimate Population Pitch Velocity",

    "Adjust the observed mean, sample SD, sample size and confidence level. Assume the sampling conditions are appropriate.",

    [
        slider("m", "Sample mean (mph)", 85, 105, 95, .5),

        slider("s", "Sample SD (mph)", 1, 12, 4, .5),

        slider("n", "Sample size", 5, 100, 25),

        confidenceOptions
    ],

    ({ m, s, n, confidence }, visual, output) => {

        const level = Number(confidence);

        const result = oneSampleCI(m, s, n, level);

        visual.append(

            intervalChart(
                m,
                result.lower,
                result.upper,
                null,
                `${level * 100}% t confidence interval`
            )
        );

        output.textContent =
            `x̄ = ${m} mph\n` +
            `s = ${s} mph\n` +
            `n = ${n}\n\n` +

            `SE = ${s}/√${n} = ${format(result.se)}\n` +
            `df = ${n}−1 = ${result.df}\n` +
            `t* = ${format(result.critical)}\n\n` +

            `Margin of error = ${format(result.margin)}\n\n` +

            `CI = (${format(result.lower)}, ${format(result.upper)})\n\n` +

            `We are ${level * 100}% confident that the population mean pitch velocity lies within this interval, assuming the inference conditions hold.`;
    }
);


/* --------------------------------------------------
   7.3 — One-sample t-test
-------------------------------------------------- */

const oneTestActivity = calculatorActivity(

    "Test the 94 mph Benchmark",

    "The population SD is unknown. Use sample statistics to test a hypothesized population mean.",

    [
        slider("m", "Sample mean", 90, 100, 96, .5),

        slider("s", "Sample SD", 1, 10, 5, .5),

        slider("n", "Sample size", 5, 100, 25),

        slider("mu0", "Null population mean", 90, 100, 94, .5),

        alternativeOptions
    ],

    ({ m, s, n, mu0, alternative }, visual, output) => {

        const result = oneSampleTest(
            m, s, n, mu0, alternative
        );

        visual.append(
            tChart(result.t, result.df, alternative)
        );

        output.textContent =
            `H₀: μ = ${mu0}\n` +
            `Hₐ: μ ${alternativeSymbol(alternative)} ${mu0}\n\n` +

            `SE = ${s}/√${n} = ${format(result.se)}\n` +
            `df = ${result.df}\n\n` +

            `t = (${m}−${mu0})/${format(result.se, 5)}\n` +
            `t = ${format(result.t)}\n\n` +

            `P-value = ${format(result.pValue, 6)}\n\n` +

            decisionText(result.pValue) +

            "\n\nThe shaded region is the probability of a statistic at least as extreme as observed under the null model.";
    }
);


/* --------------------------------------------------
   7.4 — Comparing independent groups
-------------------------------------------------- */

const comparisonGroups = {

    similar: [
        [18, 20, 21, 22, 24],
        [17, 19, 21, 23, 25]
    ],

    different: [
        [18, 20, 22, 24, 26],
        [26, 28, 30, 32, 34]
    ],

    spread: [
        [18, 19, 20, 21, 22],
        [10, 15, 20, 25, 30]
    ]
};

const independentActivity = choiceActivity(

    "Compare Independent Basketball Groups",

    "Explore differences in group centers and spread before performing inference.",

    [
        {
            label: "Similar means",

            chart: () => groupChart(
                comparisonGroups.similar,
                ["Team A", "Team B"]
            ),

            explanation:
                "Both sample means are 21 points.\n\n" +
                "Equal observed means do not prove that the population means are identical."
        },

        {
            label: "Different means",

            chart: () => groupChart(
                comparisonGroups.different,
                ["Team A", "Team B"]
            ),

            explanation:
                "Team A mean = 22.\n" +
                "Team B mean = 30.\n\n" +
                "Observed difference A−B = −8 points.\n\n" +
                "Statistical inference determines whether the difference is large relative to sampling uncertainty."
        },

        {
            label: "Unequal variability",

            chart: () => groupChart(
                comparisonGroups.spread,
                ["Team A", "Team B"]
            ),

            explanation:
                "Both sample means equal 20 points.\n\n" +
                "Team B has considerably greater variability.\n\n" +
                "Welch's procedure does not require equal population variances."
        }
    ]
);


/* --------------------------------------------------
   7.5 — Two-sample confidence intervals
-------------------------------------------------- */

const twoCIActivity = calculatorActivity(

    "Welch Confidence Interval Laboratory",

    "Compare independent hypothetical pitching groups using separate sample variances.",

    [
        ...independentControls,
        confidenceOptions
    ],

    (v, visual, output) => {

        const result = independentCI(
            v.m1, v.s1, v.n1,
            v.m2, v.s2, v.n2,
            Number(v.confidence)
        );

        visual.append(

            intervalChart(
                result.difference,
                result.lower,
                result.upper,
                0,
                "Welch CI for μ₁−μ₂"
            )
        );

        output.textContent =
            `Observed difference = ${v.m1}−${v.m2}\n` +
            `= ${format(result.difference)} mph\n\n` +

            `SE = √[${v.s1}²/${v.n1} + ${v.s2}²/${v.n2}]\n` +
            `= ${format(result.se)}\n\n` +

            `Welch df = ${format(result.df, 3)}\n` +
            `Critical t = ${format(result.critical)}\n\n` +

            `CI = (${format(result.lower)}, ${format(result.upper)})\n\n` +

            (
                result.lower <= 0 && result.upper >= 0

                    ? "The interval contains zero."

                    : "The interval excludes zero."
            ) +

            "\n\nThe procedure estimates a population mean difference without assuming equal population variances.";
    }
);


/* --------------------------------------------------
   7.6 — Welch's t-test
-------------------------------------------------- */

const welchActivity = calculatorActivity(

    "Test Two Independent Means",

    "Test a hypothesized difference between two population means using Welch's t procedure.",

    [
        ...independentControls,

        slider("nullDifference", "Null mean difference", -5, 5, 0, .5),

        alternativeOptions
    ],

    (v, visual, output) => {

        const result = independentTest(
            v.m1, v.s1, v.n1,
            v.m2, v.s2, v.n2,
            v.nullDifference,
            v.alternative
        );

        visual.append(
            tChart(
                result.t,
                result.df,
                v.alternative
            )
        );

        output.textContent =
            `H₀: μ₁−μ₂ = ${v.nullDifference}\n` +

            `Hₐ: μ₁−μ₂ ${alternativeSymbol(v.alternative)} ${v.nullDifference}\n\n` +

            `Sample mean difference = ${format(result.difference)}\n\n` +

            `Welch SE = ${format(result.se)}\n` +

            `Welch df = ${format(result.df, 3)}\n\n` +

            `t = (${format(result.difference)}−${v.nullDifference})/${format(result.se, 5)}\n` +

            `t = ${format(result.t)}\n\n` +

            `P-value = ${format(result.pValue, 6)}\n\n` +

            decisionText(result.pValue);
    }
);


/* --------------------------------------------------
   7.7 — Pooled versus unpooled variance
-------------------------------------------------- */

const pooledActivity = calculatorActivity(

    "Welch versus Pooled t",

    "Compare procedures using identical sample statistics. Pooled inference adds the assumption of equal population variances.",

    independentControls,

    (v, visual, output) => {

        const args = [
            v.m1, v.s1, v.n1,
            v.m2, v.s2, v.n2
        ];

        const welch = independentTest(
            ...args, 0, "two", "welch"
        );

        const pooled = independentTest(
            ...args, 0, "two", "pooled"
        );

        visual.append(

            dataTable(
                ["Quantity", "Welch", "Pooled"],

                [
                    ["Standard error", welch.se, pooled.se],
                    ["Degrees of freedom", welch.df, pooled.df],
                    ["t statistic", welch.t, pooled.t],
                    ["Two-sided p", welch.pValue, pooled.pValue]
                ]
            )
        );

        output.textContent =
            `Group 1 variance = ${v.s1 ** 2}\n` +
            `Group 2 variance = ${v.s2 ** 2}\n\n` +

            `Pooled variance = ${format(pooled.pooledVariance)}\n\n` +

            "Welch: " + decisionText(welch.pValue) +

            "\nPooled: " + decisionText(pooled.pValue) +

            "\n\nDo not select a method simply because it produces a smaller p-value.\n\n" +

            "Welch does not require equal population variances. Pooled t inference requires a defensible equal-variance assumption.";
    }
);


/* --------------------------------------------------
   7.8 — Paired observations
-------------------------------------------------- */

const pairedBefore = [
    90, 92, 88, 94, 91, 89
];

const pairedAfter = [
    92, 95, 89, 98, 91, 91
];

const pairedActivity = choiceActivity(

    "Connect Measurements From the Same Athlete",

    "Six hypothetical baseball pitchers are measured before and after training.",

    [
        {
            label: "Paired measurements",

            chart: () => pairedChart(
                pairedBefore,
                pairedAfter
            ),

            explanation:
                "Each line connects the same athlete's two measurements.\n\n" +
                "Because the observations are matched, they should not be treated as two independent samples."
        },

        {
            label: "Individual differences",

            chart: () => dataTable(
                ["Athlete", "Before", "After", "After−Before"],

                pairedBefore.map(
                    (value, i) => [
                        i + 1,
                        value,
                        pairedAfter[i],
                        pairedAfter[i] - value
                    ]
                )
            ),

            explanation:
                "The differences are 2, 3, 1, 4, 0 and 2 mph.\n\n" +
                "Mean difference = 2 mph.\n\n" +
                "The six differences form a single numerical sample."
        },

        {
            label: "Independent alternative",

            chart: () => groupChart(
                [pairedBefore, pairedAfter],
                ["Group A", "Group B"]
            ),

            explanation:
                "If the measurements instead came from different independently sampled athletes, an independent two-sample procedure would be appropriate.\n\n" +
                "The study design, not the appearance of the numerical values, determines whether data are paired."
        }
    ]
);


/* --------------------------------------------------
   7.9 — Paired t inference
-------------------------------------------------- */

const pairedInferenceActivity = calculatorActivity(

    "Paired Training Experiment",

    "Adjust the after-training scores for six athletes. Calculate individual differences and apply a one-sample t procedure to those differences.",

    pairedAfter.map(
        (value, i) =>
            slider(
                `a${i}`,
                `Athlete ${i + 1} after-training velocity`,
                85,
                105,
                value
            )
    ),

    (values, visual, output) => {

        const after = pairedAfter.map(
            (_, i) => values[`a${i}`]
        );

        const differences = pairedDifferences(
            pairedBefore,
            after
        );

        const stats = summarize(differences);

        visual.append(

            pairedChart(pairedBefore, after),

            dataTable(
                ["Athlete", "Before", "After", "Difference"],

                differences.map(
                    (d, i) => [
                        i + 1,
                        pairedBefore[i],
                        after[i],
                        d
                    ]
                )
            )
        );

        if (stats.s === 0) {

            output.textContent =
                "Every difference is identical.\n\n" +
                "The ordinary paired t statistic is undefined because the estimated standard error is zero.";

            return;
        }

        const test = oneSampleTest(
            stats.m, stats.s, stats.n
        );

        const ci = oneSampleCI(
            stats.m, stats.s, stats.n
        );

        visual.append(
            tChart(test.t, test.df)
        );

        output.textContent =
            `Differences: ${differences.join(", ")}\n\n` +

            `Mean difference = ${format(stats.m)}\n` +
            `SD of differences = ${format(stats.s)}\n` +
            `Number of pairs = ${stats.n}\n\n` +

            `SE = ${format(test.se)}\n` +
            `df = ${test.df}\n` +
            `t = ${format(test.t)}\n` +

            `Two-sided p-value = ${format(test.pValue, 6)}\n\n` +

            `95% CI = (${format(ci.lower)}, ${format(ci.upper)})\n\n` +

            decisionText(test.pValue) +

            "\n\nWith only six pairs, the normality assumption for the differences is especially important.";
    }
);


/* --------------------------------------------------
   7.10 — ANOVA introduction
-------------------------------------------------- */

const anovaIntroActivity = calculatorActivity(

    "Why Not Perform Every Possible t-Test?",

    "Increase the number of groups and explore how the number of pairwise comparisons grows.",

    [
        slider("k", "Number of groups", 2, 12, 4)
    ],

    ({ k }, visual, output) => {

        const pairs = k * (k - 1) / 2;

        const illustrativeRisk = 1 - .95 ** pairs;

        const svg = chart(
            150,
            "Number of pairwise comparisons"
        );

        const width = 480 * pairs / 66;

        svg.append(svgEl("rect", {
            x: 30,
            y: 50,
            width: 480,
            height: 25,
            fill: colors.grid,
            rx: 4
        }));

        svg.append(svgEl("rect", {
            x: 30,
            y: 50,
            width,
            height: 25,
            fill: colors.purple,
            rx: 4
        }));

        text(
            svg, 270, 30,
            `${pairs} pairwise comparisons`
        );

        text(
            svg, 270, 120,
            `${k} groups`,
            colors.muted
        );

        visual.append(svg);

        output.textContent =
            `Number of groups = ${k}\n\n` +

            `Number of pairs = k(k−1)/2\n` +

            `= ${k}(${k}−1)/2\n` +

            `= ${pairs}\n\n` +

            `If all tests were independent and their nulls were true, the probability of at least one false rejection at α=.05 would be approximately ${format(illustrativeRisk * 100, 2)}%.\n\n` +

            "Actual pairwise tests often share observations and are dependent, so this calculation is illustrative rather than their exact familywise error probability.\n\n" +

            "ANOVA provides a single overall test of whether all population means are equal.";
    }
);


/* --------------------------------------------------
   7.11 — ANOVA calculation laboratory
-------------------------------------------------- */

const baseGroups = [

    [18, 20, 22, 20, 20],

    [23, 25, 27, 25, 25],

    [28, 30, 32, 30, 30]
];

function makeGroups(gap, spread) {

    const deviations = [-2, 0, 2, 0, 0];

    return [20, 20 + gap, 20 + 2 * gap].map(
        center => deviations.map(
            value => center + value * spread
        )
    );
}

const anovaActivity = calculatorActivity(

    "Between-Group versus Within-Group Variability",

    "Compare three hypothetical basketball training groups. Adjust the separation between means and the variability within each group.",

    [
        slider("gap", "Distance between adjacent group means", 0, 10, 5, .5),

        slider("spread", "Within-group spread multiplier", .5, 5, 1, .5)
    ],

    ({ gap, spread }, visual, output) => {

        const groups = makeGroups(gap, spread);

        const result = anova(groups);

        visual.append(

            groupChart(
                groups,
                ["Program A", "Program B", "Program C"],
                true
            ),

            anovaTable(result),

            fChart(
                result.F,
                result.dfBetween,
                result.dfWithin
            )
        );

        output.textContent =
            `Group means: ${result.summaries.map(g => format(g.m)).join(", ")}\n` +

            `Grand mean = ${format(result.grandMean)}\n\n` +

            `SS between = ${format(result.ssBetween)}\n` +
            `SS within = ${format(result.ssWithin)}\n` +
            `SS total = ${format(result.ssTotal)}\n\n` +

            `MS between = ${format(result.msBetween)}\n` +
            `MS within = ${format(result.msWithin)}\n\n` +

            `F = ${format(result.msBetween)}/${format(result.msWithin)}\n` +
            `= ${format(result.F)}\n\n` +

            `P-value = ${format(result.pValue, 6)}\n\n` +

            decisionText(result.pValue) +

            "\n\nGreater separation between means increases the F statistic. Greater within-group variability reduces it when other conditions stay fixed.";
    }
);


/* --------------------------------------------------
   7.12 — ANOVA assumptions
-------------------------------------------------- */

const diagnosticsActivity = choiceActivity(

    "Diagnose the Study Before Using ANOVA",

    "Explore hypothetical violations of one-way ANOVA assumptions.",

    [
        {
            label: "Comparable group spreads",

            chart: () => groupChart(
                [
                    [18, 19, 20, 21, 22],
                    [23, 24, 25, 26, 27],
                    [28, 29, 30, 31, 32]
                ],
                ["A", "B", "C"]
            ),

            explanation:
                "The observed group spreads are comparable.\n\n" +
                "This is consistent with equal population variances, but a small sample cannot verify the assumption.\n\n" +
                "Normality and independence must also be considered."
        },

        {
            label: "Unequal group spreads",

            chart: () => groupChart(
                [
                    [18, 19, 20, 21, 22],
                    [10, 20, 25, 30, 40],
                    [28, 29, 30, 31, 32]
                ],
                ["A", "B", "C"]
            ),

            explanation:
                "Group B has a much wider observed spread.\n\n" +
                "The equal-variance assumption may be questionable.\n\n" +
                "Consider Welch's ANOVA or another appropriate method."
        },

        {
            label: "Strong outlier",

            chart: () => groupChart(
                [
                    [18, 19, 20, 21, 55],
                    [23, 24, 25, 26, 27],
                    [28, 29, 30, 31, 32]
                ],
                ["A", "B", "C"]
            ),

            explanation:
                "Group A contains an unusually large observation.\n\n" +
                "Inspect group distributions and residual Q-Q plots.\n\n" +
                "Do not automatically remove the observation simply because it is unusual."
        },

        {
            label: "Repeated observations",

            explanation:
                "Suppose the same athletes participate in all three training programs.\n\n" +
                "The measurements are related rather than independent.\n\n" +
                "An ordinary independent-groups ANOVA may be inappropriate. A repeated-measures or other dependence-aware analysis may be needed."
        },

        {
            label: "Diagnostic plots",

            explanation:
                "Residual versus fitted plot:\n" +
                "Look for roughly constant vertical spread and no systematic pattern.\n\n" +

                "Normal Q-Q plot:\n" +
                "Look for points approximately following a straight reference line.\n\n" +

                "Group boxplots:\n" +
                "Compare group centers, spreads and possible outliers.\n\n" +

                "Independence must primarily be justified from the study design."
        }
    ]
);


/* --------------------------------------------------
   7.13 — Pairwise comparisons
-------------------------------------------------- */

const pairwiseActivity = calculatorActivity(

    "Which Training Groups Differ?",

    "Compare pairwise t-tests using the common ANOVA error variance. Observe how Bonferroni adjustment changes the p-values.",

    [
        slider("gap", "Distance between group means", 0, 10, 3, .5),

        slider("spread", "Within-group spread multiplier", .5, 5, 2, .5),

        slider("alpha", "Familywise significance level", .01, .10, .05, .01)
    ],

    ({ gap, spread, alpha }, visual, output) => {

        const groups = makeGroups(gap, spread);

        const result = anova(groups);
        const pairs = bonferroniPairs(groups);

        const labels = ["A", "B", "C"];

        visual.append(

            groupChart(groups, labels),

            dataTable(
                ["Pair", "Difference", "Raw p", "Adjusted p", "Decision"],

                pairs.map(pair => [

                    `${labels[pair.i]}−${labels[pair.j]}`,

                    pair.difference,

                    pair.p < .0001
                        ? pair.p.toExponential(3)
                        : pair.p.toFixed(4),

                    pair.adjusted < .0001
                        ? pair.adjusted.toExponential(3)
                        : pair.adjusted.toFixed(4),

                    pair.adjusted <= alpha
                        ? "Reject"
                        : "Do not reject"
                ])
            )
        );

        output.textContent =
            `Overall ANOVA p-value = ${format(result.pValue, 6)}\n\n` +

            `Number of pairwise comparisons = ${pairs.length}\n\n` +

            `Bonferroni threshold = ${alpha}/${pairs.length}\n` +

            `= ${format(alpha / pairs.length, 5)}\n\n` +

            "Adjusted p-value = min(1, number of comparisons × raw p-value).\n\n" +

            "Compare adjusted p-values with the familywise significance level.\n\n" +

            "Tukey's HSD is another standard method for simultaneous pairwise comparisons under the classical ANOVA model. This calculator specifically demonstrates Bonferroni adjustment.";
    }
);


/* --------------------------------------------------
   7.14 — Procedure selection
-------------------------------------------------- */

function procedureActivity(container) {

    container.append(

        el("h3", "Choose the Correct Statistical Procedure"),

        el(
            "p",
            "Identify the outcome type, number of groups, dependence structure and research objective."
        )
    );

    const options = [

        "One-sample t confidence interval",

        "One-sample t-test",

        "Independent two-sample t confidence interval",

        "Independent two-sample t-test",

        "Paired t-test",

        "One-way ANOVA"
    ];

    const scenarios = [

        {
            question:
                "Estimate average fastball velocity from one random sample with unknown population SD.",

            answer: 0,

            explanation:
                "One numerical population mean is being estimated."
        },

        {
            question:
                "Test whether the population mean pitch velocity differs from 94 mph when σ is unknown.",

            answer: 1,

            explanation:
                "One population mean is compared with a hypothesized value."
        },

        {
            question:
                "Estimate the mean scoring difference between two independently sampled teams.",

            answer: 2,

            explanation:
                "The target is an interval estimate for two independent population means."
        },

        {
            question:
                "Determine whether two independently sampled football teams differ in population mean passing yards.",

            answer: 3,

            explanation:
                "Use an independent two-sample t-test, commonly Welch's procedure."
        },

        {
            question:
                "Test whether the same pitchers improve their velocities after training.",

            answer: 4,

            explanation:
                "Measurements are paired by athlete. Analyze individual differences."
        },

        {
            question:
                "Determine whether mean event costs differ across four independent hypothetical event categories.",

            answer: 5,

            explanation:
                "Compare multiple population means using ANOVA when its assumptions hold."
        }
    ];

    let index = 0;

    const question = el("h4");

    const controls = el(
        "div", undefined, "activity-controls"
    );

    const output = activityOutput();

    function redraw() {

        const current = scenarios[index];

        question.textContent =
            `Scenario ${index + 1}/${scenarios.length}: ${current.question}`;

        controls.replaceChildren();

        output.textContent = "Choose a procedure.";

        options.forEach((option, i) => {

            controls.append(

                activityButton(option, () => {

                    output.textContent =
                        (
                            i === current.answer
                                ? "Correct.\n\n"
                                : "Not quite.\n\n"
                        )

                        + options[current.answer]
                        + "\n\n"
                        + current.explanation;
                })
            );
        });
    }

    const navigation = el(
        "div", undefined, "activity-controls"
    );

    navigation.append(

        activityButton("Previous", () => {

            index = (
                index - 1 + scenarios.length
            ) % scenarios.length;

            redraw();
        }),

        activityButton("Next scenario", () => {

            index = (index + 1) % scenarios.length;

            redraw();
        })
    );

    container.append(
        question,
        controls,
        output,
        navigation
    );

    redraw();
}


/* ==================================================
   7. UNIT CONTENT
================================================== */

const unit07 = {

    id: "means-anova",

    number: "07",

    title: "Inference for Means & ANOVA",

    description:
        "Estimate population means, compare independent and paired observations, " +
        "analyze multiple groups with ANOVA, and interpret statistical conclusions.",

    video: {

        itle: "Unit 07 — Inference for Means and ANOVA",
        duration: "",
        platform: "NotebookLM",
        url: "https://notebook.google.com/notebook/b938f82f-7c47-4e5f-9a30-5cddfa851461/artifact/4fce0e98-e18f-4ca6-b541-6de9c5ce6627"
    },

    topics: [

        /* ==========================================
           7.1 — NUMERICAL INFERENCE
        ========================================== */

        {
            id: "u07-numerical-inference",

            number: "7.1",

            title: "Inference for Numerical Data",

            icon: "μ",

            theme: "Sports Analytics",

            explanation: `
Numerical inference uses quantitative measurements to learn about population characteristics.

A population mean is represented by μ.

A sample mean is represented by x̄.

A population standard deviation is represented by σ.

A sample standard deviation is represented by s.

When the population SD is unknown, inference about means commonly uses the t-distribution.

The appropriate procedure depends on the number of groups and whether observations are independent or paired.

One numerical population:
Use a one-sample t procedure.

Two independent numerical groups:
Use an independent two-sample t procedure.

Two matched measurements:
Use a paired t procedure.

Three or more independent numerical groups:
Use one-way ANOVA when its conditions hold.

ANOVA can also compare two groups.

Always distinguish estimation from hypothesis testing.
            `.trim(),

            example: `
Research question A:

What is the mean fastball velocity of a population?

Target parameter: μ.

Use a one-sample t confidence interval.

Research question B:

Do two independently sampled basketball teams have different mean scoring performances?

Target parameter: μ₁−μ₂.

Use an independent two-sample t-test.

Research question C:

Did the same pitchers improve after training?

Target parameter: μd.

Use a paired t-test.

Research question D:

Do mean performances differ across three training programs?

Use one-way ANOVA.
            `.trim(),

            remember:
                "Identify the response type, number of groups, dependence structure and research objective.",

            activity: numericalActivity,

            questions: [

                mc(
                    "Which parameter describes the average pitch velocity in a population?",
                    ["p", "μ", "x̄"],
                    1,
                    "μ denotes the population mean. x̄ denotes a sample mean."
                ),

                mc(
                    "Which procedure compares before-and-after measurements from the same athletes?",
                    [
                        "Independent two-sample t-test",
                        "Chi-square goodness-of-fit",
                        "Paired t-test"
                    ],
                    2,
                    "Measurements from the same individuals are paired."
                ),

                tf(
                    "The appropriate inference procedure depends only on sample size.",
                    false,
                    "Variable type, research objective, dependence and statistical assumptions also determine the procedure."
                )
            ],

            cheatSheet: sheet(

                "Numerical inference concerns population means and differences between population means.",

                [
                    "μ: Population mean.",
                    "x̄: Sample mean.",
                    "σ: Population SD.",
                    "s: Sample SD.",
                    "One mean: One-sample t.",
                    "Independent means: Two-sample t.",
                    "Matched measurements: Paired t.",
                    "Multiple independent means: ANOVA."
                ],

                [],

                "Do not use a proportion procedure for a numerical response simply because the data come from two groups."
            )
        },


        /* ==========================================
           7.2 — ONE-SAMPLE CONFIDENCE INTERVAL
        ========================================== */

        {
            id: "u07-one-sample-ci",

            number: "7.2",

            title: "One-Sample t Confidence Intervals",

            icon: "t*",

            theme: "Baseball Pitch Velocity",

            explanation: `
A one-sample t confidence interval estimates an unknown population mean when population SD is unknown.

The formula is:

x̄ ± t* × s/√n.

The sample SD estimates population variability.

The standard error is s/√n.

The critical value comes from the t-distribution with n−1 degrees of freedom.

The t-distribution accounts for uncertainty from estimating σ.

Observations should be independent.

For small samples, an approximately normal population without severe outliers is especially important.

Larger samples can make the procedure more robust to moderate departures from normality.

The confidence level describes long-run coverage of the interval construction procedure.
            `.trim(),

            example: `
A random sample of 25 independent pitches gives:

x̄ = 95 mph.
s = 4 mph.
n = 25.

Calculate standard error:

SE = 4/√25
= .8 mph.

Degrees of freedom:

df = 25−1
= 24.

95% critical t:

t* ≈ 2.064.

Margin of error:

ME = 2.064(.8)
= 1.6512.

Confidence interval:

95 ± 1.6512

≈ (93.35,96.65).

We are 95% confident that the population mean pitch velocity is between approximately 93.35 and 96.65 mph, assuming the conditions hold.
            `.trim(),

            remember:
                "For an unknown population SD, use s/√n and the appropriate t critical value.",

            activity: oneCIActivity,

            questions: [

                numeric(
                    "A sample has s=4 and n=25. Calculate the estimated standard error.",
                    .8,
                    "SE=4/√25=4/5=.8."
                ),

                numeric(
                    "A one-sample t interval uses n=25. Calculate its degrees of freedom.",
                    24,
                    "df=n−1=24."
                ),

                numeric(
                    "Find the upper endpoint when x̄=95, SE=.8 and t*=2.064.",
                    96.6512,
                    "Upper endpoint=95+2.064(.8)=96.6512."
                )
            ],

            cheatSheet: sheet(

                "A one-sample t confidence interval estimates one population mean when population SD is unknown.",

                [
                    "Use the sample SD s.",
                    "SE=s/√n.",
                    "df=n−1.",
                    "Use a t critical value.",
                    "Check independence and distribution conditions."
                ],

                [

                    formula(
                        "Estimated Standard Error",
                        "SE = s/√n",
                        "Calculate uncertainty in the sample mean.",
                        [
                            ["s", "Sample standard deviation"],
                            ["n", "Sample size"],
                            ["SE", "Estimated standard error"]
                        ],
                        "A sample of 25 pitches has s=4 mph.",
                        [
                            "s=4",
                            "n=25",
                            "SE=4/√25",
                            "=.8 mph"
                        ],
                        "The estimated sampling SD of the mean is .8 mph."
                    ),

                    formula(
                        "Degrees of Freedom",
                        "df = n−1",
                        "Select the one-sample t reference distribution.",
                        [
                            ["n", "Sample size"],
                            ["df", "Degrees of freedom"]
                        ],
                        "There are 25 observed pitches.",
                        [
                            "n=25",
                            "df=25−1",
                            "=24"
                        ],
                        "Use the t-distribution with 24 degrees of freedom."
                    ),

                    formula(
                        "One-Sample t Interval",
                        "CI = x̄ ± t* × s/√n",
                        "Estimate μ when σ is unknown and conditions hold.",
                        [
                            ["x̄", "Sample mean"],
                            ["t*", "Critical t value"],
                            ["s", "Sample SD"],
                            ["n", "Sample size"]
                        ],
                        "x̄=95, s=4, n=25, confidence=95%.",
                        [
                            "df=24",
                            "t*≈2.064",
                            "SE=.8",
                            "ME=2.064(.8)=1.6512",
                            "CI=95±1.6512",
                            "≈(93.35,96.65)"
                        ],
                        "We are 95% confident that the population mean is within these endpoints."
                    )
                ],

                "Do not automatically use z*=1.96 when population SD is unknown.",

                "R: t.test(pitch_velocities, conf.level=.95)"
            )
        },


        /* ==========================================
           7.3 — ONE-SAMPLE t-TEST
        ========================================== */

        {
            id: "u07-one-sample-test",

            number: "7.3",

            title: "One-Sample t Hypothesis Tests",

            icon: "t",

            theme: "Baseball Scouting",

            explanation: `
A one-sample t-test compares an unknown population mean against a hypothesized value μ₀.

H₀: μ = μ₀.

The alternative may be less than, greater than, or not equal to μ₀.

The statistic is:

t = (x̄−μ₀)/(s/√n).

Under the independent normal sampling model, this statistic follows a t-distribution with n−1 degrees of freedom when H₀ is true.

For sufficiently large samples, the procedure can also be approximately valid under broader conditions.

Use the alternative hypothesis to determine the appropriate tail probability.

Compare the p-value with the predetermined significance level.

Rejecting H₀ indicates evidence against the null model.

Failing to reject H₀ does not establish that μ equals μ₀.
            `.trim(),

            example: `
Test whether mean pitch velocity differs from 94 mph.

H₀: μ=94.
Hₐ: μ≠94.

Sample statistics:

x̄=96.
s=5.
n=25.

SE=5/√25
=1.

t=(96−94)/1
=2.

df=24.

Two-sided p-value ≈ .0569.

At α=.05, fail to reject H₀.

There is insufficient statistical evidence that the population mean velocity differs from 94 mph.
            `.trim(),

            remember:
                "The t-statistic measures standardized distance from the null value using estimated standard error.",

            activity: oneTestActivity,

            questions: [

                numeric(
                    "Given x̄=96, μ₀=94, s=5 and n=25, calculate t.",
                    2,
                    "SE=5/√25=1. Therefore t=(96−94)/1=2."
                ),

                mc(
                    "A two-sided t-test produces p=.0569 at α=.05. What is the correct decision?",
                    [
                        "Reject H₀",
                        "Fail to reject H₀",
                        "Prove H₀"
                    ],
                    1,
                    "The p-value exceeds the significance level."
                ),

                tf(
                    "A one-sample t-test should use the population parameter μ in the hypothesis rather than the observed sample mean.",
                    true,
                    "Hypotheses describe population parameters."
                )
            ],

            cheatSheet: sheet(

                "A one-sample t-test evaluates a specified population mean using the sample mean and sample SD.",

                [
                    "H₀:μ=μ₀.",
                    "SE=s/√n.",
                    "df=n−1.",
                    "Use the alternative to choose the tail.",
                    "Report a contextual conclusion."
                ],

                [

                    formula(
                        "One-Sample t Statistic",
                        "t = (x̄−μ₀)/(s/√n)",
                        "Test one population mean when σ is unknown.",
                        [
                            ["x̄", "Observed sample mean"],
                            ["μ₀", "Hypothesized population mean"],
                            ["s", "Sample SD"],
                            ["n", "Sample size"],
                            ["t", "Observed test statistic"]
                        ],
                        "x̄=96, μ₀=94, s=5, n=25.",
                        [
                            "SE=5/√25=1",
                            "t=(96−94)/1",
                            "=2",
                            "df=24"
                        ],
                        "The observed mean is two estimated standard errors above the null value."
                    ),

                    formula(
                        "Two-Sided t P-Value",
                        "p = 2P(Tdf ≥ |t|)",
                        "Calculate a two-sided p-value from a symmetric t reference distribution.",
                        [
                            ["Tdf", "t random variable with specified df"],
                            ["t", "Observed statistic"],
                            ["p", "P-value"]
                        ],
                        "Observed t=2 and df=24.",
                        [
                            "|t|=2",
                            "One-tail probability≈.02847",
                            "p≈2(.02847)",
                            "≈.05694"
                        ],
                        "Fail to reject H₀ at α=.05."
                    )
                ],

                "Do not interpret failure to reject as proof of the null hypothesis.",

                "R: t.test(pitch_velocities, mu=94)"
            )
        },


        /* ==========================================
           7.4 — INDEPENDENT MEANS
        ========================================== */

        {
            id: "u07-independent-means",

            number: "7.4",

            title: "Comparing Independent Means",

            icon: "Δμ",

            theme: "Basketball Analytics",

            explanation: `
Independent two-sample inference compares numerical outcomes from separate populations or groups.

Define the target parameter:

μ₁−μ₂.

Estimate it using:

x̄₁−x̄₂.

The order of subtraction determines the sign.

Sampling variability in both groups contributes to uncertainty about the difference.

For independent sample means, their variances add.

Welch's procedure estimates these variances separately.

It does not assume equal population variances.

The samples must be independent of each other and the observations within each sample must be appropriately independent.

Different group sizes are allowed.

The procedure is not appropriate for matched measurements merely because two sets of numbers are available.
            `.trim(),

            example: `
Group A has sample mean velocity 94 mph.

Group B has sample mean velocity 91 mph.

The observed difference is:

94−91=3 mph.

Group A is faster by three mph in the observed samples.

This difference estimates the population difference μA−μB.

Whether the evidence is statistically significant depends on sample sizes and variability, not simply the observed difference.
            `.trim(),

            remember:
                "Independent groups are defined by the sampling design, not by whether the sample means differ.",

            activity: independentActivity,

            questions: [

                numeric(
                    "Group 1 mean is 94 and group 2 mean is 91. Find x̄₁−x̄₂.",
                    3,
                    "94−91=3."
                ),

                tf(
                    "Independent two-sample t procedures require equal sample sizes.",
                    false,
                    "Different sample sizes are permitted."
                ),

                mc(
                    "Which situation uses independent samples?",
                    [
                        "The same athletes measured twice",
                        "Two separately sampled teams with independent observations",
                        "Matched pairs of siblings"
                    ],
                    1,
                    "Separate unrelated sampling groups support independent-sample inference."
                )
            ],

            cheatSheet: sheet(

                "Independent mean inference compares numerical responses between separate populations or groups.",

                [
                    "Parameter: μ₁−μ₂.",
                    "Estimate: x̄₁−x̄₂.",
                    "Group order determines the sign.",
                    "Independent variances add.",
                    "Welch allows unequal population variances."
                ],

                [

                    formula(
                        "Observed Mean Difference",
                        "Estimate = x̄₁−x̄₂",
                        "Estimate the difference between population means.",
                        [
                            ["x̄₁", "Group 1 sample mean"],
                            ["x̄₂", "Group 2 sample mean"]
                        ],
                        "Group means are 94 and 91 mph.",
                        [
                            "x̄₁=94",
                            "x̄₂=91",
                            "Difference=94−91",
                            "=3 mph"
                        ],
                        "Group 1 has a sample mean three mph higher than group 2."
                    )
                ],

                "Do not infer statistical significance from the observed difference alone."
            )
        },


        /* ==========================================
           7.5 — TWO-SAMPLE CONFIDENCE INTERVAL
        ========================================== */

        {
            id: "u07-two-sample-ci",

            number: "7.5",

            title: "Two-Sample t Confidence Intervals",

            icon: "Δμ ±",

            theme: "Baseball Performance",

            explanation: `
Welch's confidence interval estimates the difference between two independent population means.

The unpooled standard error is:

SE = √(s₁²/n₁+s₂²/n₂).

Each sample variance estimates its own population variance.

Welch's degrees of freedom are calculated using the Welch-Satterthwaite approximation.

The result can be a noninteger number.

Software can use fractional degrees of freedom directly.

When using printed t tables, a course may require rounding degrees of freedom down.

The confidence interval is:

(x̄₁−x̄₂) ± t*SE.

If the interval contains zero, a zero population difference is compatible with the interval.

Welch's interval does not require equal population variances.
            `.trim(),

            example: `
Group 1:

x̄₁=94, s₁=4, n₁=25.

Group 2:

x̄₂=91, s₂=6, n₂=20.

Observed difference:

94−91=3.

Unpooled standard error:

SE=√(16/25+36/20)
=√(0.64+1.80)
=√2.44
≈1.562.

Welch degrees of freedom:

df≈31.675.

The 95% critical value is approximately 2.038.

Margin of error:

ME≈2.038(1.562)
≈3.18.

95% confidence interval:

3±3.18
≈(−.18,6.18) mph.

The interval includes zero.
            `.trim(),

            remember:
                "Welch uses separate sample variances and an approximate degrees-of-freedom calculation.",

            activity: twoCIActivity,

            questions: [

                numeric(
                    "Calculate Welch SE when s₁=4, n₁=25, s₂=6 and n₂=20.",
                    Math.sqrt(2.44),
                    "SE=√(16/25+36/20)=√2.44≈1.562."
                ),

                mc(
                    "A 95% interval for μ₁−μ₂ is (−.18,6.18). What does this imply about zero?",
                    [
                        "Zero is compatible with the interval",
                        "The means are proven equal",
                        "Group 1 is necessarily larger"
                    ],
                    0,
                    "The interval contains zero, but this does not prove equality."
                ),

                tf(
                    "Welch degrees of freedom can be noninteger.",
                    true,
                    "The Welch-Satterthwaite formula produces an approximate, potentially fractional df."
                )
            ],

            cheatSheet: sheet(

                "Welch confidence intervals estimate independent population mean differences without requiring equal variances.",

                [
                    "Use separate sample variances.",
                    "Add estimated sampling variances.",
                    "Use Welch degrees of freedom.",
                    "Check independence and group distribution conditions.",
                    "Interpret the sign and endpoints in context."
                ],

                [

                    formula(
                        "Welch Standard Error",
                        "SE = √(s₁²/n₁+s₂²/n₂)",
                        "Estimate the uncertainty of two independent sample means.",
                        [
                            ["s₁", "Group 1 sample SD"],
                            ["s₂", "Group 2 sample SD"],
                            ["n₁", "Group 1 sample size"],
                            ["n₂", "Group 2 sample size"]
                        ],
                        "s₁=4, n₁=25, s₂=6, n₂=20.",
                        [
                            "s₁²/n₁=16/25=.64",
                            "s₂²/n₂=36/20=1.8",
                            "SE=√(.64+1.8)",
                            "≈1.562"
                        ],
                        "The estimated standard error of the difference is about 1.562 mph."
                    ),

                    formula(
                        "Welch Degrees of Freedom",
                        "df = (a+b)²/[a²/(n₁−1)+b²/(n₂−1)]",
                        "Find the approximate reference distribution df for Welch inference.",
                        [
                            ["a", "s₁²/n₁"],
                            ["b", "s₂²/n₂"],
                            ["n₁, n₂", "Group sample sizes"]
                        ],
                        "a=.64, b=1.8, n₁=25, n₂=20.",
                        [
                            "Numerator=(.64+1.8)²=5.9536",
                            "Denominator=.64²/24+1.8²/19",
                            "df≈31.675"
                        ],
                        "Use approximately 31.675 degrees of freedom."
                    ),

                    formula(
                        "Welch Confidence Interval",
                        "CI = (x̄₁−x̄₂) ± t*SE",
                        "Construct an interval for independent population mean differences.",
                        [
                            ["x̄₁−x̄₂", "Observed mean difference"],
                            ["t*", "Welch critical t value"],
                            ["SE", "Welch standard error"]
                        ],
                        "The observed difference is 3 mph, SE≈1.562 and df≈31.675.",
                        [
                            "t*≈2.038 for 95%",
                            "ME≈2.038(1.562)",
                            "≈3.18",
                            "CI≈3±3.18",
                            "≈(−.18,6.18)"
                        ],
                        "The interval includes both negative and positive population differences."
                    )
                ],

                "Do not use n₁+n₂−2 as the default Welch degrees of freedom.",

                "R: t.test(group1, group2, var.equal=FALSE)"
            )
        },


        /* ==========================================
           7.6 — WELCH'S t-TEST
        ========================================== */

        {
            id: "u07-welch-test",

            number: "7.6",

            title: "Welch's Two-Sample t-Test",

            icon: "tΔ",

            theme: "Baseball Analytics",

            explanation: `
Welch's t-test evaluates a hypothesis about the difference between two independent population means.

The null hypothesis is often:

H₀: μ₁−μ₂=0.

A different hypothesized difference Δ₀ is also possible.

The statistic is:

t = [(x̄₁−x̄₂)−Δ₀]/SE.

The standard error is:

SE=√(s₁²/n₁+s₂²/n₂).

The degrees of freedom use the Welch-Satterthwaite approximation.

Unlike the pooled two-proportion equality test, Welch's mean test does not combine the two sample variances simply because H₀ asserts equal means.

Equality of population means does not imply equality of population variances.

Use the appropriate t tail probability and make a population-level conclusion.
            `.trim(),

            example: `
Group 1: x̄₁=94, s₁=4, n₁=25.

Group 2: x̄₂=91, s₂=6, n₂=20.

Test:

H₀: μ₁−μ₂=0.
Hₐ: μ₁−μ₂≠0.

Difference=3 mph.

SE=√2.44≈1.562.

t=(3−0)/1.562
≈1.921.

Welch df≈31.675.

Two-sided p-value≈.064.

At α=.05, fail to reject H₀.

There is insufficient evidence that the two population mean velocities differ.
            `.trim(),

            remember:
                "Equal means under H₀ do not imply equal variances.",

            activity: welchActivity,

            questions: [

                numeric(
                    "A mean difference is 6 with null difference 0 and SE=2. Calculate t.",
                    3,
                    "t=(6−0)/2=3."
                ),

                mc(
                    "Which assumption is not required by Welch's independent two-sample t-test?",
                    [
                        "Independent observations",
                        "Equal population variances",
                        "An appropriate sampling model"
                    ],
                    1,
                    "Welch estimates the two population variances separately."
                ),

                tf(
                    "A hypothesis about the population mean difference must always specify zero.",
                    false,
                    "A test can compare the population mean difference with a specified nonzero value."
                )
            ],

            cheatSheet: sheet(

                "Welch's t-test evaluates a population mean difference using an unpooled standard error.",

                [
                    "H₀:μ₁−μ₂=Δ₀.",
                    "Use separate sample variances.",
                    "Use Welch df.",
                    "Equal means do not imply equal variances.",
                    "Interpret evidence in context."
                ],

                [

                    formula(
                        "Welch t Statistic",
                        "t = [(x̄₁−x̄₂)−Δ₀]/SE",
                        "Test a hypothesized independent population mean difference.",
                        [
                            ["x̄₁, x̄₂", "Observed group means"],
                            ["Δ₀", "Hypothesized population mean difference"],
                            ["SE", "Unpooled standard error"]
                        ],
                        "The observed difference is 3, null difference is 0, and SE≈1.562.",
                        [
                            "Observed difference=3",
                            "Δ₀=0",
                            "SE≈1.562",
                            "t=(3−0)/1.562",
                            "≈1.921"
                        ],
                        "The sample difference is about 1.92 estimated standard errors above the null difference."
                    )
                ],

                "Do not automatically pool variances because the null hypothesis says the means are equal.",

                "R: t.test(group1, group2, mu=0, var.equal=FALSE)"
            )
        },


        /* ==========================================
           7.7 — POOLED VARIANCE
        ========================================== */

        {
            id: "u07-pooled-variance",

            number: "7.7",

            title: "Pooled versus Unpooled Variance",

            icon: "s²",

            theme: "Exam 2 Recovery",

            explanation: `
The classical pooled two-sample t procedure assumes that two populations have a common variance.

The pooled sample variance is:

sp²=[(n₁−1)s₁²+(n₂−1)s₂²]/(n₁+n₂−2).

It combines sample variances using their degrees of freedom as weights.

The pooled standard error is:

SE=sp√(1/n₁+1/n₂).

The degrees of freedom are:

df=n₁+n₂−2.

Welch's procedure instead uses:

SE=√(s₁²/n₁+s₂²/n₂).

Welch does not require equal population variances.

Pooling variances is different from pooling proportions.

For the conventional two-proportion equality test, pooling follows from a common success probability under H₀.

For pooled t inference, equality of variances is an additional model assumption.

The instructor's specified procedure should take precedence in course exercises.
            `.trim(),

            example: `
Compare:

n₁=25, s₁=4.
n₂=20, s₂=6.

Pooled variance:

sp²=[24(16)+19(36)]/43

=(384+684)/43

=1068/43

≈24.8372.

Pooled standard error:

SE=√[24.8372(1/25+1/20)]

≈1.4951.

Pooled df=43.

Welch standard error≈1.562.

Welch df≈31.675.

The procedures produce different uncertainties because they use different variance assumptions.
            `.trim(),

            remember:
                "Pooling variances requires a common-variance assumption. Welch does not.",

            activity: pooledActivity,

            questions: [

                numeric(
                    "Two samples have n₁=10 and n₂=15. Calculate pooled t degrees of freedom.",
                    23,
                    "df=10+15−2=23."
                ),

                mc(
                    "Which assumption justifies the traditional pooled two-sample t procedure?",
                    [
                        "Equal population variances",
                        "Identical observed means",
                        "Equal sample sizes only"
                    ],
                    0,
                    "Pooled t assumes the two populations share a common variance."
                ),

                tf(
                    "Equal population means necessarily imply equal population variances.",
                    false,
                    "Populations can have equal centers but different spreads."
                )
            ],

            cheatSheet: sheet(

                "Pooled and Welch t procedures use different variance assumptions.",

                [
                    "Welch: Separate population variances.",
                    "Pooled: Common population variance.",
                    "Pooled variances are weighted by degrees of freedom.",
                    "Pooled df=n₁+n₂−2.",
                    "Variance pooling differs from proportion pooling."
                ],

                [

                    formula(
                        "Pooled Sample Variance",
                        "sp² = [(n₁−1)s₁²+(n₂−1)s₂²]/(n₁+n₂−2)",
                        "Estimate a common population variance when the equal-variance assumption is appropriate.",
                        [
                            ["sp²", "Pooled sample variance"],
                            ["s₁², s₂²", "Sample variances"],
                            ["n₁, n₂", "Sample sizes"]
                        ],
                        "n₁=25, n₂=20, s₁=4, s₂=6.",
                        [
                            "s₁²=16",
                            "s₂²=36",
                            "Numerator=24(16)+19(36)",
                            "=1068",
                            "Denominator=43",
                            "sp²≈24.8372"
                        ],
                        "The estimated common population variance is 24.8372 mph²."
                    ),

                    formula(
                        "Pooled Standard Error",
                        "SE = sp√(1/n₁+1/n₂)",
                        "Calculate uncertainty under the common-variance model.",
                        [
                            ["sp", "Square root of pooled variance"],
                            ["n₁, n₂", "Group sample sizes"]
                        ],
                        "sp²≈24.8372, n₁=25, n₂=20.",
                        [
                            "SE=√[24.8372(.04+.05)]",
                            "≈1.4951"
                        ],
                        "The pooled standard error is about 1.495 mph."
                    ),

                    formula(
                        "Pooled Degrees of Freedom",
                        "df = n₁+n₂−2",
                        "Find the reference df for pooled t inference.",
                        [
                            ["n₁", "Group 1 sample size"],
                            ["n₂", "Group 2 sample size"]
                        ],
                        "Sample sizes are 25 and 20.",
                        [
                            "df=25+20−2",
                            "=43"
                        ],
                        "Use the t-distribution with 43 degrees of freedom."
                    )
                ],

                "Do not choose a variance assumption after comparing which method gives a significant result.",

                "R: t.test(group1, group2, var.equal=TRUE)"
            )
        },


        /* ==========================================
           7.8 — PAIRED OBSERVATIONS
        ========================================== */

        {
            id: "u07-paired-observations",

            number: "7.8",

            title: "Paired Observations",

            icon: "↔",

            theme: "Baseball Training",

            explanation: `
Paired observations occur when two measurements are linked.

Common examples include:

Before-and-after measurements from the same person.

Matched participants.

Two measurements from the same object.

Pairing creates dependence between observations within a pair.

Instead of treating the two measurements as independent samples, calculate a difference for each pair.

For example:

di = afteri−beforei.

The target parameter is the population mean difference μd.

The sample size is the number of complete pairs, not the total number of measurements.

Analyze the variability of individual differences.

The mean difference equals the difference of the two sample means for complete paired data, but its standard error depends on the paired differences.
            `.trim(),

            example: `
Six athletes have the following before-and-after velocities:

Before: 90,92,88,94,91,89.

After: 92,95,89,98,91,91.

Define difference as after−before.

Differences:

2,3,1,4,0,2.

Mean difference:

d̄=(2+3+1+4+0+2)/6

=12/6

=2 mph.

There are six pairs, not twelve independent observations.
            `.trim(),

            remember:
                "Reduce paired data to one numerical sample of differences.",

            activity: pairedActivity,

            questions: [

                numeric(
                    "An athlete's pitch velocity increases from 90 to 94 mph. Using after−before, calculate the difference.",
                    4,
                    "94−90=4 mph."
                ),

                numeric(
                    "Twenty athletes are each measured before and after training. How many paired differences are available?",
                    20,
                    "Each athlete contributes one paired difference."
                ),

                tf(
                    "Paired t inference calculates its standard error from the SD of the individual differences.",
                    true,
                    "The individual differences form the numerical sample used for inference."
                )
            ],

            cheatSheet: sheet(

                "Paired data contain linked measurements that should be analyzed through individual differences.",

                [
                    "Identify the matching unit.",
                    "Choose a subtraction direction.",
                    "Calculate one difference per pair.",
                    "Use the number of complete pairs as n.",
                    "Analyze the distribution of differences."
                ],

                [

                    formula(
                        "Paired Difference",
                        "di = afteri−beforei",
                        "Calculate the change for one matched individual.",
                        [
                            ["di", "Difference for individual i"],
                            ["afteri", "After measurement"],
                            ["beforei", "Before measurement"]
                        ],
                        "Before velocity=90 mph and after velocity=92 mph.",
                        [
                            "di=92−90",
                            "=2 mph"
                        ],
                        "The athlete's observed velocity increased by two mph."
                    ),

                    formula(
                        "Mean Paired Difference",
                        "d̄ = Σdi/n",
                        "Find the average change across complete pairs.",
                        [
                            ["d̄", "Sample mean difference"],
                            ["di", "Individual paired differences"],
                            ["n", "Number of complete pairs"]
                        ],
                        "Differences are 2,3,1,4,0,2.",
                        [
                            "Sum=12",
                            "n=6",
                            "d̄=12/6",
                            "=2 mph"
                        ],
                        "The average observed improvement is two mph."
                    )
                ],

                "Do not use the total number of before-and-after measurements as the paired sample size."
            )
        },


        /* ==========================================
           7.9 — PAIRED t INFERENCE
        ========================================== */

        {
            id: "u07-paired-inference",

            number: "7.9",

            title: "Paired t Confidence Intervals & Tests",

            icon: "d̄",

            theme: "Athletic Training",

            explanation: `
Paired t inference applies a one-sample t procedure to a sample of paired differences.

The parameter is μd.

For a no-change hypothesis:

H₀: μd=0.

The estimated standard error is:

SE=sd/√n.

Here sd means the sample standard deviation of the differences.

The paired test statistic is:

t=(d̄−μd0)/(sd/√n).

Degrees of freedom are n−1.

The confidence interval is:

d̄ ± t*sd/√n.

The paired differences should be independent across pairs.

For small samples, their distribution should be approximately normal without serious outliers.

The individual before and after distributions do not separately need to be normal for the paired t model.

The relevant distribution is the distribution of differences.
            `.trim(),

            example: `
Paired differences:

2,3,1,4,0,2.

n=6.

d̄=2 mph.

Sample variance of differences:

sd²=10/5=2.

SD of differences:

sd=√2≈1.4142.

SE=1.4142/√6
≈.57735.

Test H₀: μd=0.

t=2/.57735
≈3.4641.

df=5.

Two-sided p-value≈.018.

At α=.05, reject H₀.

95% critical t≈2.5706.

95% CI:

2±2.5706(.57735)

≈(.516,3.484).

There is evidence of a nonzero population mean change under the model assumptions.

With only six pairs, the distribution assumptions require particular attention.
            `.trim(),

            remember:
                "A paired t-test is a one-sample t-test performed on differences.",

            activity: pairedInferenceActivity,

            questions: [

                numeric(
                    "There are six paired differences. Calculate the degrees of freedom.",
                    5,
                    "df=n−1=6−1=5."
                ),

                numeric(
                    "The mean difference is 2, null difference is 0 and SE=.5. Find t.",
                    4,
                    "t=(2−0)/.5=4."
                ),

                mc(
                    "For a paired t procedure with a small sample, which distribution should be assessed for normality?",
                    [
                        "Only the before measurements",
                        "Only the after measurements",
                        "The individual paired differences"
                    ],
                    2,
                    "Paired t inference operates on the differences."
                )
            ],

            cheatSheet: sheet(

                "Paired t procedures estimate and test the population mean of matched differences.",

                [
                    "Parameter: μd.",
                    "Estimate: d̄.",
                    "SE=sd/√n.",
                    "df=n−1.",
                    "n counts complete pairs.",
                    "Assess the distribution of differences."
                ],

                [

                    formula(
                        "Paired Standard Error",
                        "SE = sd/√n",
                        "Calculate estimated sampling uncertainty in the mean paired difference.",
                        [
                            ["sd", "Sample SD of paired differences"],
                            ["n", "Number of complete pairs"]
                        ],
                        "Six paired differences have sd=√2.",
                        [
                            "sd≈1.4142",
                            "n=6",
                            "SE=1.4142/√6",
                            "≈.57735"
                        ],
                        "The estimated standard error is about .577 mph."
                    ),

                    formula(
                        "Paired t Statistic",
                        "t = (d̄−μd0)/(sd/√n)",
                        "Test a population mean paired difference.",
                        [
                            ["d̄", "Mean observed difference"],
                            ["μd0", "Null population mean difference"],
                            ["sd", "Sample SD of differences"],
                            ["n", "Number of pairs"]
                        ],
                        "d̄=2, μd0=0, sd=√2 and n=6.",
                        [
                            "SE≈.57735",
                            "t=(2−0)/.57735",
                            "≈3.4641",
                            "df=5"
                        ],
                        "The average change is about 3.46 estimated standard errors above zero."
                    ),

                    formula(
                        "Paired t Confidence Interval",
                        "CI = d̄ ± t*sd/√n",
                        "Estimate the population mean paired difference.",
                        [
                            ["d̄", "Mean sample difference"],
                            ["t*", "Critical t value"],
                            ["sd", "SD of differences"],
                            ["n", "Number of pairs"]
                        ],
                        "d̄=2, SE≈.57735 and df=5.",
                        [
                            "95% t*≈2.5706",
                            "ME≈2.5706(.57735)",
                            "≈1.484",
                            "CI≈(2−1.484,2+1.484)",
                            "≈(.516,3.484)"
                        ],
                        "We are 95% confident that the population mean change is between approximately .516 and 3.484 mph."
                    )
                ],

                "Do not use the independent two-sample standard error for paired observations.",

                "R: t.test(after, before, paired=TRUE)\n" +
                "Equivalent: t.test(after-before, mu=0)"
            )
        },


        /* ==========================================
           7.10 — INTRODUCTION TO ANOVA
        ========================================== */

        {
            id: "u07-anova-introduction",

            number: "7.10",

            title: "Introduction to ANOVA",

            icon: "F",

            theme: "UW Greek Life & Sports",

            explanation: `
ANOVA stands for analysis of variance.

One-way ANOVA compares population means across groups defined by one categorical explanatory variable.

The response variable is numerical.

The explanatory variable is categorical.

The null hypothesis states that all population means are equal.

H₀: μ₁=μ₂=...=μk.

The alternative states that not all population means are equal.

At least one population mean differs from another.

The alternative does not say that every mean differs from every other mean.

ANOVA compares between-group variability with within-group variability.

Repeated unadjusted pairwise tests can increase the probability of making at least one Type I error.

ANOVA provides a single overall test of equality.

A significant overall result does not identify the specific differences.
            `.trim(),

            example: `
Suppose a researcher compares mean event costs across three hypothetical event categories.

Group A: Exchanges.

Group B: Philanthropy events.

Group C: Game nights.

The numerical response is cost per independently sampled event.

H₀: μA=μB=μC.

Hₐ: Not all three population means are equal.

If ANOVA produces p=.01 at α=.05, reject H₀.

There is evidence that at least one population mean differs from another.

Additional comparisons are needed to determine which groups differ.
            `.trim(),

            remember:
                "ANOVA tests whether all population means are equal, not whether every pair differs.",

            activity: anovaIntroActivity,

            questions: [

                mc(
                    "What is the null hypothesis for a one-way ANOVA with three groups?",
                    [
                        "All sample means must be identical",
                        "μ₁=μ₂=μ₃",
                        "Every population mean is different"
                    ],
                    1,
                    "ANOVA tests equality of the population means."
                ),

                mc(
                    "What does a significant overall ANOVA result establish?",
                    [
                        "Every pair of means differs",
                        "At least one population mean differs from another, as supported by the evidence",
                        "The largest observed group mean causes the outcome"
                    ],
                    1,
                    "The overall test provides evidence against equality, not a complete description of specific differences."
                ),

                numeric(
                    "How many unique pairwise comparisons are possible among four groups?",
                    6,
                    "k(k−1)/2=4(3)/2=6."
                )
            ],

            cheatSheet: sheet(

                "One-way ANOVA compares population means using a ratio of variance estimates.",

                [
                    "Numerical response.",
                    "Categorical explanatory variable.",
                    "H₀: All population means equal.",
                    "Hₐ: Not all population means equal.",
                    "Overall significance does not identify specific pairs.",
                    "Repeated unadjusted testing can inflate familywise error."
                ],

                [

                    formula(
                        "Number of Pairwise Comparisons",
                        "m = k(k−1)/2",
                        "Count unique pairs among k groups.",
                        [
                            ["m", "Number of comparisons"],
                            ["k", "Number of groups"]
                        ],
                        "There are four event categories.",
                        [
                            "k=4",
                            "m=4(4−1)/2",
                            "=6"
                        ],
                        "There are six unique pairwise comparisons."
                    ),

                    formula(
                        "Illustrative Familywise Error",
                        "FWER = 1−(1−α)^m",
                        "Calculate familywise error for independent tests when all tested nulls are true.",
                        [
                            ["α", "Per-test Type I error probability"],
                            ["m", "Number of independent tests"],
                            ["FWER", "Probability of at least one Type I error"]
                        ],
                        "Six independent tests each use α=.05.",
                        [
                            "m=6",
                            "α=.05",
                            "FWER=1−.95^6",
                            "≈.2649"
                        ],
                        "The probability of at least one false rejection would be about 26.5% under these assumptions."
                    )
                ],

                "The independent-test familywise error calculation is not generally exact for pairwise tests that share groups."
            )
        },


        /* ==========================================
           7.11 — ANOVA CALCULATIONS
        ========================================== */

        {
            id: "u07-anova-calculations",

            number: "7.11",

            title: "ANOVA Calculations & F-Statistics",

            icon: "MS",

            theme: "Basketball Training Programs",

            explanation: `
ANOVA separates total observed variability into two components.

Between-group variability measures how far group means are from the grand mean.

Within-group variability measures how far individual observations are from their own group means.

The total sum of squares is:

SST=Σ(xij−grand mean)².

Between-group sum of squares:

SSB=Σnj(group mean−grand mean)².

Within-group sum of squares:

SSW=Σ(xij−group mean)².

The decomposition is:

SST=SSB+SSW.

Degrees of freedom:

Between groups: k−1.

Within groups: N−k.

Total: N−1.

Mean squares are sums of squares divided by their corresponding degrees of freedom.

The F statistic is:

F=MSB/MSW.

Under the classical independent normal equal-variance model and a true null hypothesis, F follows an F-distribution with k−1 numerator and N−k denominator degrees of freedom.

Large F statistics provide evidence against equality of population means.

The p-value comes from the right tail.
            `.trim(),

            example: `
Three basketball training groups have scores:

A: 18,20,22,20,20.
B: 23,25,27,25,25.
C: 28,30,32,30,30.

Group means:

20,25,30.

Grand mean:

25.

Between-group sum of squares:

SSB=5(20−25)²+5(25−25)²+5(30−25)²

=250.

Within-group sum of squares:

Each group contributes 8.

SSW=24.

SST=250+24=274.

Degrees of freedom:

Between=3−1=2.

Within=15−3=12.

Total=15−1=14.

Mean squares:

MSB=250/2=125.

MSW=24/12=2.

F=125/2=62.5.

The p-value is very small, approximately 0.00000046.

Reject H₀ at α=.05.

There is evidence that the population means are not all equal.
            `.trim(),

            remember:
                "F compares estimated between-group variability with estimated within-group variability.",

            activity: anovaActivity,

            questions: [

                numeric(
                    "An ANOVA has SSB=250 and between-group df=2. Calculate MSB.",
                    125,
                    "MSB=250/2=125."
                ),

                numeric(
                    "An ANOVA has MSB=125 and MSW=2. Calculate F.",
                    62.5,
                    "F=125/2=62.5."
                ),

                numeric(
                    "An ANOVA contains four groups and 40 total observations. Calculate within-group degrees of freedom.",
                    36,
                    "dfWithin=N−k=40−4=36."
                )
            ],

            cheatSheet: sheet(

                "ANOVA partitions total variability into between-group and within-group components.",

                [
                    "SSB: Variation among group means.",
                    "SSW: Variation around each group mean.",
                    "SST=SSB+SSW.",
                    "dfBetween=k−1.",
                    "dfWithin=N−k.",
                    "MS=SS/df.",
                    "F=MSB/MSW.",
                    "Use the right-tail F probability."
                ],

                [

                    formula(
                        "Grand Mean",
                        "x̄grand = Σnj x̄j/N",
                        "Calculate the mean across all observations.",
                        [
                            ["nj", "Sample size of group j"],
                            ["x̄j", "Mean of group j"],
                            ["N", "Total observations"]
                        ],
                        "Three groups each contain five observations with means 20,25,30.",
                        [
                            "N=15",
                            "Grand mean=[5(20)+5(25)+5(30)]/15",
                            "=375/15",
                            "=25"
                        ],
                        "The overall mean is 25 points."
                    ),

                    formula(
                        "Between-Group Sum of Squares",
                        "SSB = Σnj(x̄j−x̄grand)²",
                        "Measure group-mean variation around the grand mean.",
                        [
                            ["nj", "Group size"],
                            ["x̄j", "Group mean"],
                            ["x̄grand", "Grand mean"]
                        ],
                        "Group means=20,25,30; each n=5; grand mean=25.",
                        [
                            "SSB=5(20−25)²+5(25−25)²+5(30−25)²",
                            "=125+0+125",
                            "=250"
                        ],
                        "The between-group sum of squares is 250."
                    ),

                    formula(
                        "Within-Group Sum of Squares",
                        "SSW = ΣΣ(xij−x̄j)²",
                        "Measure individual variability around each group's mean.",
                        [
                            ["xij", "Observation i in group j"],
                            ["x̄j", "Mean of group j"]
                        ],
                        "Group A contains 18,20,22,20,20 with mean 20. B and C have the same within-group deviations.",
                        [
                            "Group A SS=4+0+4+0+0=8",
                            "Group B SS=8",
                            "Group C SS=8",
                            "SSW=8+8+8",
                            "=24"
                        ],
                        "The total within-group sum of squares is 24."
                    ),

                    formula(
                        "Total Sum of Squares",
                        "SST = SSB+SSW",
                        "Relate total variability to between- and within-group variability.",
                        [
                            ["SST", "Total sum of squares"],
                            ["SSB", "Between-group sum of squares"],
                            ["SSW", "Within-group sum of squares"]
                        ],
                        "SSB=250 and SSW=24.",
                        [
                            "SST=250+24",
                            "=274"
                        ],
                        "The total sum of squares is 274."
                    ),

                    formula(
                        "ANOVA Degrees of Freedom",
                        "dfB=k−1; dfW=N−k; dfT=N−1",
                        "Find the degrees of freedom for the ANOVA table.",
                        [
                            ["k", "Number of groups"],
                            ["N", "Total observations"],
                            ["dfB", "Between-group df"],
                            ["dfW", "Within-group df"],
                            ["dfT", "Total df"]
                        ],
                        "Three groups contain 15 total observations.",
                        [
                            "dfB=3−1=2",
                            "dfW=15−3=12",
                            "dfT=15−1=14"
                        ],
                        "The F reference distribution uses numerator df=2 and denominator df=12."
                    ),

                    formula(
                        "Mean Squares",
                        "MSB=SSB/dfB; MSW=SSW/dfW",
                        "Convert sums of squares into variance estimates.",
                        [
                            ["SSB, SSW", "Sums of squares"],
                            ["dfB, dfW", "Corresponding degrees of freedom"],
                            ["MSB, MSW", "Mean squares"]
                        ],
                        "SSB=250, SSW=24, dfB=2, dfW=12.",
                        [
                            "MSB=250/2=125",
                            "MSW=24/12=2"
                        ],
                        "The between-group mean square greatly exceeds the within-group mean square."
                    ),

                    formula(
                        "F Statistic",
                        "F = MSB/MSW",
                        "Calculate the overall classical ANOVA test statistic.",
                        [
                            ["MSB", "Between-group mean square"],
                            ["MSW", "Within-group mean square"],
                            ["F", "Observed test statistic"]
                        ],
                        "MSB=125 and MSW=2.",
                        [
                            "F=125/2",
                            "=62.5",
                            "Reference df=(2,12)"
                        ],
                        "The observed ratio is very large relative to the null reference distribution."
                    )
                ],

                "Do not divide SSB directly by SSW. Calculate the mean squares first.",

                "R:\n" +
                "model <- aov(score ~ group, data=mydata)\n" +
                "summary(model)\n\n" +
                "Right-tail probability:\n" +
                "pf(62.5, df1=2, df2=12, lower.tail=FALSE)"
            )
        },


        /* ==========================================
           7.12 — ANOVA ASSUMPTIONS
        ========================================== */

        {
            id: "u07-anova-assumptions",

            number: "7.12",

            title: "ANOVA Assumptions & Diagnostics",

            icon: "✓?",

            theme: "Statistical Diagnostics",

            explanation: `
Classical one-way ANOVA relies on several assumptions.

1. Independent observations.

Observations should not have unmodeled dependence.

Independence is primarily assessed through study design.

2. Approximately normal errors within groups.

The residuals describe deviations from fitted group means.

Use Q-Q plots to investigate normality.

3. Equal population variances.

The group error variances should be reasonably comparable.

Inspect group boxplots and residual-versus-fitted plots.

A residual-versus-fitted plot should not show a systematic change in vertical spread.

A funnel pattern may indicate unequal variances.

A normal Q-Q plot should approximately follow a straight reference line.

A very small sample provides limited diagnostic information.

ANOVA can be reasonably robust to some departures from normality, particularly with balanced groups and adequate sample sizes.

Severe outliers, dependence and strongly unequal variances can threaten validity.

Welch's ANOVA relaxes the equal-variance assumption.
            `.trim(),

            example: `
A researcher compares performance across three training programs.

First verify whether athletes were independently sampled or assigned.

Inspect group distributions for severe outliers.

Compare group spreads.

Calculate residuals:

Residual=observed score−fitted group mean.

If an athlete scores 28 and their group mean is 25:

Residual=28−25=3.

The observation lies three points above its fitted value.

Use the collection of residuals in diagnostic plots.

If group spreads differ dramatically, consider a variance-robust alternative.

Do not interpret an assumption check as absolute proof that the model is correct.
            `.trim(),

            remember:
                "Independence comes from design; normality and equal variance can be investigated through diagnostic plots.",

            activity: diagnosticsActivity,

            questions: [

                mc(
                    "Which plot is commonly used to assess normality of ANOVA residuals?",
                    [
                        "Pie chart",
                        "Normal Q-Q plot",
                        "Time series of category labels"
                    ],
                    1,
                    "A normal Q-Q plot compares residual quantiles with theoretical normal quantiles."
                ),

                mc(
                    "A residual-versus-fitted plot shows a strong funnel pattern. Which assumption may be violated?",
                    [
                        "Equal population variances",
                        "The number of observations is an integer",
                        "All sample means are zero"
                    ],
                    0,
                    "A funnel indicates changing residual spread across fitted values."
                ),

                tf(
                    "A small ANOVA p-value automatically establishes that the independence assumption was satisfied.",
                    false,
                    "Model validity must be assessed separately from the test result."
                )
            ],

            cheatSheet: sheet(

                "Classical ANOVA requires independent observations, approximately normal errors and equal population variances.",

                [
                    "Independence: Assess study design.",
                    "Normality: Inspect residual Q-Q plots.",
                    "Equal variance: Compare group spreads.",
                    "Residual-versus-fitted plots can reveal nonconstant variance.",
                    "Check unusual observations.",
                    "Welch ANOVA relaxes equal variance."
                ],

                [

                    formula(
                        "ANOVA Residual",
                        "eij = xij−x̄j",
                        "Find the deviation of an observation from its fitted group mean.",
                        [
                            ["eij", "Residual for observation i in group j"],
                            ["xij", "Observed response"],
                            ["x̄j", "Fitted group mean"]
                        ],
                        "An athlete scores 28 points in a group with mean 25.",
                        [
                            "Observed=28",
                            "Fitted=25",
                            "Residual=28−25",
                            "=3"
                        ],
                        "The observation lies three points above its fitted group mean."
                    )
                ],

                "Do not assume a diagnostic plot can prove independence.",

                "R diagnostic examples:\n" +
                "model <- aov(score ~ group, data=mydata)\n" +
                "plot(model, which=1)\n" +
                "plot(model, which=2)\n" +
                "boxplot(score ~ group, data=mydata)"
            )
        },


        /* ==========================================
           7.13 — PAIRWISE COMPARISONS
        ========================================== */

        {
            id: "u07-pairwise-comparisons",

            number: "7.13",

            title: "Pairwise Comparisons & Multiple Testing",

            icon: "α/m",

            theme: "MTG Deck Performance",

            explanation: `
A significant overall ANOVA indicates evidence that not all population means are equal.

It does not identify the specific pairs of population means that differ.

Post-hoc comparisons investigate those differences.

Multiple comparisons require attention to familywise Type I error.

The Bonferroni method divides the familywise significance level by the number of comparisons.

Adjusted threshold:

αadjusted=α/m.

Alternatively, multiply each raw p-value by m and cap it at one.

Compare adjusted p-values with the original familywise α.

Bonferroni provides familywise error control without requiring independent tests, provided the individual tests are valid.

Tukey's honestly significant difference procedure is designed for simultaneous pairwise mean comparisons under the classical ANOVA model.

For equal group sizes, Tukey's HSD threshold is:

q*√(MSW/n).

For unequal group sizes, the Tukey-Kramer form uses the relevant sample sizes.

The Tukey critical value comes from the studentized range distribution, not the ordinary t-distribution.
            `.trim(),

            example: `
Suppose an ANOVA compares three MTG deck configurations using independent numerical performance measurements.

There are three pairwise comparisons:

A versus B.
A versus C.
B versus C.

Hypothetical raw p-values:

A−B: .030.
A−C: .004.
B−C: .200.

Familywise α=.05.

Bonferroni threshold:

.05/3≈.01667.

Only A−C has a raw p-value below this threshold.

Equivalently, adjusted p-values are:

A−B: .090.
A−C: .012.
B−C: .600.

Only A−C is significant after Bonferroni adjustment.

A significant overall ANOVA does not mean all three comparisons must be significant.
            `.trim(),

            remember:
                "Use adjusted comparisons to identify specific mean differences while controlling multiple-testing error.",

            activity: pairwiseActivity,

            questions: [

                numeric(
                    "Four comparisons use a familywise significance level of .05. Calculate the Bonferroni threshold.",
                    .0125,
                    "Adjusted threshold=.05/4=.0125.",
                    .0001
                ),

                numeric(
                    "A raw p-value is .02 and there are three comparisons. Calculate its Bonferroni-adjusted p-value.",
                    .06,
                    "Adjusted p=min(1,3×.02)=.06.",
                    .001
                ),

                tf(
                    "A significant ANOVA guarantees that every pairwise comparison will be statistically significant.",
                    false,
                    "ANOVA rejects overall equality. Specific pairs require appropriate comparisons."
                )
            ],

            cheatSheet: sheet(

                "Multiple comparisons identify particular population mean differences while controlling familywise error.",

                [
                    "ANOVA is an overall test.",
                    "Post-hoc comparisons identify specific pairs.",
                    "Bonferroni adjusts α or p-values.",
                    "Tukey uses the studentized range distribution.",
                    "Adjusted intervals and p-values account for multiple comparisons."
                ],

                [

                    formula(
                        "Bonferroni Significance Threshold",
                        "αadjusted = α/m",
                        "Control familywise error across m valid hypothesis tests.",
                        [
                            ["α", "Desired familywise significance level"],
                            ["m", "Number of comparisons"]
                        ],
                        "Three comparisons use familywise α=.05.",
                        [
                            "α=.05",
                            "m=3",
                            "Threshold=.05/3",
                            "≈.01667"
                        ],
                        "A raw p-value must be at or below approximately .01667 to reject using Bonferroni."
                    ),

                    formula(
                        "Bonferroni-Adjusted P-Value",
                        "padjusted = min(1, mpraw)",
                        "Adjust an individual p-value for a family of comparisons.",
                        [
                            ["praw", "Original p-value"],
                            ["m", "Number of comparisons"],
                            ["padjusted", "Adjusted p-value"]
                        ],
                        "Raw p=.004 and m=3.",
                        [
                            "Adjusted p=3(.004)",
                            "=.012",
                            ".012<.05"
                        ],
                        "The comparison remains significant after Bonferroni adjustment."
                    ),

                    formula(
                        "Pairwise Pooled ANOVA Standard Error",
                        "SEij = √[MSW(1/ni+1/nj)]",
                        "Compare two group means using the classical ANOVA common error variance.",
                        [
                            ["MSW", "Within-group mean square"],
                            ["ni, nj", "Sizes of the compared groups"]
                        ],
                        "MSW=2 and both groups have n=5.",
                        [
                            "SE=√[2(.2+.2)]",
                            "=√.8",
                            "≈.8944"
                        ],
                        "The estimated standard error of the pairwise mean difference is .8944."
                    ),

                    formula(
                        "Tukey HSD Threshold",
                        "HSD = q*√(MSW/n)",
                        "Compare all pairwise means for equal group sizes under the classical ANOVA assumptions.",
                        [
                            ["q*", "Studentized range critical value"],
                            ["MSW", "Within-group mean square"],
                            ["n", "Common group sample size"]
                        ],
                        "Three groups each have n=5, MSW=2, and supplied q*=3.773.",
                        [
                            "HSD=3.773√(2/5)",
                            "=3.773√.4",
                            "≈2.386"
                        ],
                        "A pairwise mean difference exceeding this threshold in absolute value is significant for the specified Tukey procedure."
                    ),

                    formula(
                        "Tukey-Kramer Threshold",
                        "Threshold = q*√[(MSW/2)(1/ni+1/nj)]",
                        "Extend the pairwise Tukey threshold to unequal group sizes.",
                        [
                            ["q*", "Studentized range critical value"],
                            ["MSW", "Within-group mean square"],
                            ["ni, nj", "Sizes of compared groups"]
                        ],
                        "MSW=2, ni=5, nj=10, supplied q*=3.8.",
                        [
                            "Threshold=3.8√[(2/2)(.2+.1)]",
                            "=3.8√.3",
                            "≈2.081"
                        ],
                        "Compare the absolute observed mean difference with approximately 2.081."
                    )
                ],

                "Do not compare Bonferroni-adjusted p-values with the already-divided significance level. That would apply the correction twice.",

                "R:\n" +
                "model <- aov(score ~ group, data=mydata)\n" +
                "TukeyHSD(model)\n\n" +
                "pairwise.t.test(mydata$score, mydata$group,\n" +
                "                p.adjust.method='bonferroni', pool.sd=TRUE)"
            )
        },


        /* ==========================================
           7.14 — PROCEDURE SELECTION
        ========================================== */

        {
            id: "u07-procedure-selection",

            number: "7.14",

            title: "Selecting the Correct Inference Procedure",

            icon: "⊞",

            theme: "Exam 2 Mastery",

            explanation: `
Start by identifying the response variable.

Categorical outcomes generally require proportion or chi-square procedures.

Numerical outcomes may require mean-based procedures.

Next determine the research objective.

Estimating a population parameter requires an appropriate confidence interval.

Testing a claim requires an appropriate hypothesis test.

For one numerical population:

Use a one-sample t procedure when σ is unknown.

For two independent numerical groups:

Use an independent two-sample t procedure, commonly Welch's.

For matched numerical measurements:

Use paired t inference.

For multiple independent numerical groups:

Use ANOVA when its assumptions hold.

After significant ANOVA, suitable multiple comparisons can identify specific group differences.

For every procedure:

Define parameters.

State hypotheses when testing.

Check assumptions.

Calculate the statistic or interval.

Interpret the result in context.

Study design determines whether causal conclusions are justified.
            `.trim(),

            example: `
A. Estimate one population proportion.

Use a one-proportion confidence interval.

B. Compare two independent population means.

Use Welch's t-test.

C. Compare the same athletes before and after training.

Use a paired t-test.

D. Compare four independent population means.

Use one-way ANOVA.

E. Test whether two categorical variables are associated.

Use chi-square independence.

F. Determine which group pairs differ after ANOVA.

Use appropriate multiple comparisons, such as Tukey or Bonferroni.
            `.trim(),

            remember:
                "Choose the procedure before choosing the equation.",

            activity: procedureActivity,

            questions: [

                mc(
                    "A researcher compares mean passing yards across four independently sampled football teams. Which procedure is appropriate when classical assumptions hold?",
                    [
                        "Chi-square goodness-of-fit",
                        "Paired t-test",
                        "One-way ANOVA",
                        "One-proportion z-test"
                    ],
                    2,
                    "The response is numerical and the explanatory variable identifies multiple independent groups."
                ),

                mc(
                    "A researcher estimates the mean change in pitch velocity for the same athletes before and after training. Which method should be used?",
                    [
                        "Independent two-sample confidence interval",
                        "Paired t confidence interval",
                        "Chi-square independence"
                    ],
                    1,
                    "The relevant numerical observations are the matched differences."
                ),

                mc(
                    "A researcher obtains p=.003 from an overall ANOVA and wants to determine which groups differ. What should be done next?",
                    [
                        "Conclude every group differs",
                        "Repeat all tests without adjustment",
                        "Perform appropriate multiple comparisons"
                    ],
                    2,
                    "An overall ANOVA does not identify specific differences. Suitable adjusted comparisons are needed."
                )
            ],

            cheatSheet: sheet(

                "Select inference methods from the response type, study design, target parameter and objective.",

                [
                    "One numerical sample: One-sample t.",
                    "Two independent numerical samples: Welch or justified pooled t.",
                    "Two matched numerical measurements: Paired t.",
                    "Multiple independent numerical groups: ANOVA.",
                    "Specific ANOVA differences: Multiple comparisons.",
                    "Categorical outcomes: Revisit Unit 6.",
                    "Always check assumptions and interpret in context."
                ],

                [],

                "Do not confuse independent samples with paired samples, or chi-square independence with ANOVA.",

                "Exam workflow:\n\n" +
                "1. Identify response and explanatory variables.\n" +
                "2. Define the population parameter.\n" +
                "3. Identify independent or paired data.\n" +
                "4. Select the procedure.\n" +
                "5. Check conditions.\n" +
                "6. Calculate and interpret."
            )
        }
    ]
};

export default unit07;
