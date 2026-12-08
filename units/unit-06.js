
/* ==================================================
   M.H. STAT
   UNIT 06 — PROPORTIONS & CATEGORICAL INFERENCE

   13 lessons
   39 mastery questions
   13 interactive activities
   Progressive cheat sheet

   Textbook Chapters 16–18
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
    return `${format(value * 100, 2)}%`;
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
    tolerance = 0.001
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


/* ==================================================
   2. STATISTICAL CALCULATIONS
================================================== */


function normalPDF(z) {
    return Math.exp(-(z ** 2) / 2)
        / Math.sqrt(2 * Math.PI);
}


/*
    Standard normal CDF approximation.
*/

function normalCDF(z) {

    if (z === 0) return 0.5;
    if (z === Infinity) return 1;
    if (z === -Infinity) return 0;

    const x = Math.abs(z);

    const t = 1 / (1 + 0.2316419 * x);

    const polynomial =
        0.319381530 * t
        - 0.356563782 * t ** 2
        + 1.781477937 * t ** 3
        - 1.821255978 * t ** 4
        + 1.330274429 * t ** 5;

    const tail = normalPDF(x) * polynomial;

    return z >= 0
        ? 1 - tail
        : tail;
}

function normalPValue(z, alternative = "two") {

    if (alternative === "left") {
        return normalCDF(z);
    }

    if (alternative === "right") {
        return normalCDF(-z);
    }

    return 2 * normalCDF(-Math.abs(z));
}


/* --------------------------------------------------
   One-proportion inference
-------------------------------------------------- */

function oneProportionCI(x, n, critical = 1.96) {

    const pHat = x / n;

    const se = Math.sqrt(
        pHat * (1 - pHat) / n
    );

    const margin = critical * se;

    return {
        pHat,
        se,
        margin,
        lower: pHat - margin,
        upper: pHat + margin
    };
}

function oneProportionTest(
    x,
    n,
    p0,
    alternative = "two"
) {

    const pHat = x / n;

    const se = Math.sqrt(
        p0 * (1 - p0) / n
    );

    const z = (pHat - p0) / se;

    return {
        pHat,
        se,
        z,

        pValue: normalPValue(
            z,
            alternative
        )
    };
}


/* --------------------------------------------------
   Two-proportion inference
-------------------------------------------------- */

function twoProportionCI(
    x1,
    n1,
    x2,
    n2,
    critical = 1.96
) {

    const p1 = x1 / n1;
    const p2 = x2 / n2;

    const difference = p1 - p2;

    const se = Math.sqrt(
        p1 * (1 - p1) / n1
        + p2 * (1 - p2) / n2
    );

    const margin = critical * se;

    return {
        p1,
        p2,
        difference,
        se,
        margin,
        lower: difference - margin,
        upper: difference + margin
    };
}

function twoProportionTest(
    x1,
    n1,
    x2,
    n2,
    alternative = "two"
) {

    const p1 = x1 / n1;
    const p2 = x2 / n2;

    const pooled =
        (x1 + x2) / (n1 + n2);

    const se = Math.sqrt(
        pooled * (1 - pooled)
        * (1 / n1 + 1 / n2)
    );

    const difference = p1 - p2;

    const z = se > 0
        ? difference / se
        : NaN;

    return {
        p1,
        p2,
        pooled,
        difference,
        se,
        z,

        pValue: normalPValue(
            z,
            alternative
        )
    };
}


/* --------------------------------------------------
   Gamma function and chi-square probabilities

   Chi-square p-values are calculated numerically
   using the regularized upper incomplete gamma
   function.
-------------------------------------------------- */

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

    if (z < 0.5) {

        return Math.log(Math.PI)
            - Math.log(Math.sin(Math.PI * z))
            - logGamma(1 - z);
    }

    z -= 1;

    let a = 0.9999999999998099;

    coefficients.forEach((value, i) => {
        a += value / (z + i + 1);
    });

    const t = z + coefficients.length - 0.5;

    return 0.5 * Math.log(2 * Math.PI)
        + (z + 0.5) * Math.log(t)
        - t
        + Math.log(a);
}

function gammaQ(a, x) {

    if (a <= 0 || x < 0) {
        return NaN;
    }

    if (x === 0) return 1;
    if (x === Infinity) return 0;

    const EPS = 1e-12;
    const TINY = 1e-300;
    const MAX_ITER = 1000;

    const factor = Math.exp(
        -x + a * Math.log(x) - logGamma(a)
    );

    /*
        Series expansion for the lower
        regularized gamma probability.
    */

    if (x < a + 1) {

        let ap = a;
        let sum = 1 / a;
        let delta = sum;

        for (let i = 1; i <= MAX_ITER; i++) {

            ap++;

            delta *= x / ap;

            sum += delta;

            if (
                Math.abs(delta)
                < Math.abs(sum) * EPS
            ) {
                break;
            }
        }

        const lower = sum * factor;

        return Math.max(
            0,
            Math.min(1, 1 - lower)
        );
    }

    /*
        Continued fraction for the upper
        regularized gamma probability.
    */

    let b = x + 1 - a;

    let c = 1 / TINY;

    let d = 1 / Math.max(TINY, b);

    let h = d;

    for (let i = 1; i <= MAX_ITER; i++) {

        const an = -i * (i - a);

        b += 2;

        d = an * d + b;

        if (Math.abs(d) < TINY) {
            d = TINY;
        }

        c = b + an / c;

        if (Math.abs(c) < TINY) {
            c = TINY;
        }

        d = 1 / d;

        const delta = d * c;

        h *= delta;

        if (Math.abs(delta - 1) < EPS) {
            break;
        }
    }

    return Math.max(
        0,
        Math.min(1, factor * h)
    );
}

function chiSquarePDF(x, df) {

    if (x < 0 || df <= 0) {
        return 0;
    }

    if (x === 0) {

        if (df < 2) return Infinity;
        if (df === 2) return 0.5;

        return 0;
    }

    const a = df / 2;

    return Math.exp(
        (a - 1) * Math.log(x)
        - x / 2
        - a * Math.log(2)
        - logGamma(a)
    );
}

function chiSquarePValue(statistic, df) {

    return gammaQ(
        df / 2,
        statistic / 2
    );
}


/* --------------------------------------------------
   Chi-square goodness-of-fit
-------------------------------------------------- */

function goodnessOfFit(observed, probabilities) {

    const n = observed.reduce(
        (sum, value) => sum + value,
        0
    );

    const expected = probabilities.map(
        probability => n * probability
    );

    const contributions = observed.map(
        (value, i) =>
            (value - expected[i]) ** 2
            / expected[i]
    );

    const statistic = contributions.reduce(
        (sum, value) => sum + value,
        0
    );

    const df = observed.length - 1;

    return {
        n,
        expected,
        contributions,
        statistic,
        df,

        pValue: chiSquarePValue(
            statistic,
            df
        )
    };
}


/* --------------------------------------------------
   Chi-square independence test
-------------------------------------------------- */

function independenceTest(observed) {

    const rows = observed.length;
    const columns = observed[0].length;

    const rowTotals = observed.map(
        row => row.reduce(
            (sum, value) => sum + value,
            0
        )
    );

    const columnTotals = Array.from(
        { length: columns },

        (_, j) => observed.reduce(
            (sum, row) => sum + row[j],
            0
        )
    );

    const total = rowTotals.reduce(
        (sum, value) => sum + value,
        0
    );

    const expected = observed.map(
        (_, i) => columnTotals.map(
            columnTotal =>
                rowTotals[i] * columnTotal / total
        )
    );

    const contributions = observed.map(
        (row, i) => row.map(
            (value, j) =>
                (value - expected[i][j]) ** 2
                / expected[i][j]
        )
    );

    const statistic = contributions
        .flat()
        .reduce(
            (sum, value) => sum + value,
            0
        );

    const df = (rows - 1) * (columns - 1);

    return {
        rows,
        columns,
        rowTotals,
        columnTotals,
        total,
        expected,
        contributions,
        statistic,
        df,

        pValue: chiSquarePValue(
            statistic,
            df
        )
    };
}


/* ==================================================
   3. VISUALIZATION HELPERS
================================================== */

const SVG_NS = "http://www.w3.org/2000/svg";

const colors = {
    purple: "#a18bd1",
    green: "#68a987",
    blue: "#829fc9",
    amber: "#d4ad68",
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
        ([key, value]) =>
            node.setAttribute(key, value)
    );

    if (text !== "") {
        node.textContent = text;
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

    const attributes = {
        x1,
        y1,
        x2,
        y2,
        stroke: color,
        "stroke-width": width
    };

    if (dashed) {
        attributes["stroke-dasharray"] = "5 4";
    }

    svg.append(
        svgEl("line", attributes)
    );
}

function rect(
    svg,
    x,
    y,
    width,
    height,
    fill
) {

    svg.append(
        svgEl("rect", {
            x,
            y,
            width,
            height,
            fill,
            rx: 3
        })
    );
}


/* --------------------------------------------------
   Probability comparison bars
-------------------------------------------------- */

function proportionChart(items) {

    const svg = chart(
        items.length * 75 + 40,
        "Comparison of proportions"
    );

    items.forEach((item, i) => {

        const y = 15 + i * 75;

        text(
            svg,
            30,
            y + 10,
            item.label,
            colors.text,
            13,
            "start"
        );

        rect(
            svg,
            30,
            y + 20,
            480,
            24,
            colors.grid
        );

        rect(
            svg,
            30,
            y + 20,
            480 * item.value,
            24,
            item.color || colors.purple
        );

        text(
            svg,
            510,
            y + 10,
            percent(item.value),
            item.color || colors.purple,
            13,
            "end"
        );
    });

    return svg;
}


/* --------------------------------------------------
   Confidence interval plot
-------------------------------------------------- */

function intervalChart({
    estimate,
    lower,
    upper,
    reference = null,
    title = "Confidence interval",
    difference = false
}) {

    const svg = chart(185, title);

    const xmin = difference
        ? Math.min(-0.25, lower - 0.05)
        : Math.min(0, lower - 0.05);

    const xmax = difference
        ? Math.max(0.25, upper + 0.05)
        : Math.max(1, upper + 0.05);

    const sx = x =>
        45 + (x - xmin)
        / (xmax - xmin) * 450;

    text(svg, 270, 18, title);

    if (reference !== null) {

        line(
            svg,
            sx(reference),
            40,
            sx(reference),
            125,
            colors.amber,
            2,
            true
        );

        text(
            svg,
            sx(reference),
            33,
            `Reference = ${format(reference, 2)}`,
            colors.amber,
            11
        );
    }

    line(
        svg,
        sx(lower),
        80,
        sx(upper),
        80,
        colors.green,
        4
    );

    [lower, upper].forEach(value => {

        line(
            svg,
            sx(value),
            69,
            sx(value),
            91,
            colors.green,
            3
        );

        text(
            svg,
            sx(value),
            110,
            format(value, 3),
            colors.green
        );
    });

    svg.append(
        svgEl("circle", {
            cx: sx(estimate),
            cy: 80,
            r: 6,
            fill: colors.purple
        })
    );

    text(
        svg,
        sx(estimate),
        62,
        format(estimate, 3),
        colors.purple
    );

    line(svg, 45, 130, 495, 130, colors.muted);

    for (let i = 0; i <= 5; i++) {

        const value =
            xmin + (xmax - xmin) * i / 5;

        text(
            svg,
            sx(value),
            148,
            format(value, 2),
            colors.muted,
            11
        );
    }

    text(
        svg,
        270,
        175,
        difference
            ? "Difference in population proportions"
            : "Population proportion",
        colors.muted
    );

    return svg;
}


/* --------------------------------------------------
   Sampling distribution of a proportion

   This displays the normal approximation.
-------------------------------------------------- */

function samplingCurve(p, n) {

    const se = Math.sqrt(
        p * (1 - p) / n
    );

    const xmin = p - 4 * se;
    const xmax = p + 4 * se;

    const svg = chart(
        245,
        "Normal approximation to sampling distribution"
    );

    const sx = x =>
        40 + (x - xmin)
        / (xmax - xmin) * 460;

    
    const sy = z =>
        180 - 135 * Math.exp(-(z ** 2) / 2);


    let path = "";

    for (let i = 0; i <= 240; i++) {

        const x =
            xmin + (xmax - xmin) * i / 240;

        const z = (x - p) / se;

        path +=
            `${i === 0 ? "M" : "L"}` +
            `${sx(x)} ${sy(z)} `;
    }

    svg.append(
        svgEl("path", {
            d: path,
            fill: "none",
            stroke: colors.purple,
            "stroke-width": 3
        })
    );

    line(svg, 40, 180, 500, 180, colors.muted);

    for (let k = -3; k <= 3; k++) {

        const value = p + k * se;

        const x = sx(value);

        text(
            svg,
            x,
            201,
            format(value, 3),
            colors.muted,
            11
        );
    }

    line(
        svg,
        sx(p),
        36,
        sx(p),
        180,
        colors.green,
        2,
        true
    );

    text(
        svg,
        sx(p),
        25,
        `Center = ${p}`,
        colors.green
    );

    text(
        svg,
        270,
        230,
        "Sample proportion",
        colors.muted
    );

    return svg;
}


/* --------------------------------------------------
   Normal p-value visualization
-------------------------------------------------- */

function normalTestChart(z, alternative = "two") {

    const bound = Math.max(
        4,
        Math.abs(z) + 1
    );

    const svg = chart(
        265,
        "Standard normal null distribution"
    );

    const sx = x =>
        40 + (x + bound)
        / (2 * bound) * 460;

    
    const sy = x =>
        200 - 155 * Math.exp(-(x ** 2) / 2);


    function shade(a, b) {

        if (b <= a) return;

        let path = `M${sx(a)} 200 `;

        for (let i = 0; i <= 160; i++) {

            const x = a + (b - a) * i / 160;

            path += `L${sx(x)} ${sy(x)} `;
        }

        path += `L${sx(b)} 200 Z`;

        svg.append(
            svgEl("path", {
                d: path,
                fill: colors.red,
                "fill-opacity": 0.6
            })
        );
    }

    if (alternative === "two") {

        shade(-bound, -Math.abs(z));
        shade(Math.abs(z), bound);

    } else if (alternative === "right") {

        shade(z, bound);

    } else {

        shade(-bound, z);
    }

    let curve = "";

    for (let i = 0; i <= 300; i++) {

        const x =
            -bound + 2 * bound * i / 300;

        curve +=
            `${i === 0 ? "M" : "L"}` +
            `${sx(x)} ${sy(x)} `;
    }

    svg.append(
        svgEl("path", {
            d: curve,
            stroke: colors.purple,
            "stroke-width": 3,
            fill: "none"
        })
    );

    line(svg, 40, 200, 500, 200, colors.muted);

    line(
        svg,
        sx(z),
        30,
        sx(z),
        200,
        colors.amber,
        2,
        true
    );

    text(
        svg,
        sx(z),
        20,
        `z = ${format(z, 3)}`,
        colors.amber
    );

    [-bound, -2, 0, 2, bound]
        .filter(
            (value, i, arr) =>
                arr.indexOf(value) === i
        )
        .forEach(value => {

            text(
                svg,
                sx(value),
                222,
                format(value, 2),
                colors.muted
            );
        });

    text(
        svg,
        270,
        252,
        "Null distribution of z",
        colors.muted
    );

    return svg;
}


/* --------------------------------------------------
   Chi-square distribution visualization
-------------------------------------------------- */

function chiSquareChart(statistic, df) {

    const xmax = Math.max(
        12,
        df + 5 * Math.sqrt(2 * df),
        statistic + 3
    );

    const svg = chart(
        275,
        `Chi-square distribution with ${df} df`
    );

    const xmin = df === 1
        ? 0.025
        : 0;

    const points = Array.from(
        { length: 401 },

        (_, i) =>
            xmin + (xmax - xmin) * i / 400
    );

    const maximum = Math.max(
        ...points.map(x => chiSquarePDF(x, df))
    ) * 1.12;

    const sx = x =>
        45 + x / xmax * 455;

    const sy = x =>
        210 - chiSquarePDF(x, df)
        / maximum * 170;

    const shadeStart = Math.max(
        statistic,
        xmin
    );

    let shaded =
        `M${sx(shadeStart)} 210 `;

    for (let i = 0; i <= 240; i++) {

        const x =
            shadeStart
            + (xmax - shadeStart) * i / 240;

        shaded += `L${sx(x)} ${sy(x)} `;
    }

    shaded += `L${sx(xmax)} 210 Z`;

    svg.append(
        svgEl("path", {
            d: shaded,
            fill: colors.red,
            "fill-opacity": 0.55
        })
    );

    const curve = points.map(
        (x, i) =>
            `${i === 0 ? "M" : "L"}` +
            `${sx(x)} ${sy(x)}`
    ).join(" ");

    svg.append(
        svgEl("path", {
            d: curve,
            fill: "none",
            stroke: colors.purple,
            "stroke-width": 3
        })
    );

    line(svg, 45, 210, 500, 210, colors.muted);

    for (let i = 0; i <= 5; i++) {

        const value = xmax * i / 5;

        text(
            svg,
            sx(value),
            229,
            format(value, 1),
            colors.muted,
            11
        );
    }

    line(
        svg,
        sx(statistic),
        38,
        sx(statistic),
        210,
        colors.amber,
        2,
        true
    );

    text(
        svg,
        270,
        16,
        `χ² = ${format(statistic, 3)}, df = ${df}`,
        colors.text,
        13
    );

    text(
        svg,
        270,
        260,
        "Chi-square test statistic",
        colors.muted
    );

    return svg;
}


/* --------------------------------------------------
   Observed versus expected counts chart
-------------------------------------------------- */

function countsChart(labels, observed, expected) {

    const svg = chart(
        280,
        "Observed versus expected counts"
    );

    const left = 45;
    const right = 515;
    const bottom = 215;
    const top = 35;

    const maximum = Math.max(
        ...observed,
        ...expected,
        1
    ) * 1.15;

    const slot =
        (right - left) / labels.length;

    const sy = count =>
        bottom - count / maximum * (bottom - top);

    for (let i = 0; i <= 4; i++) {

        const count = maximum * i / 4;

        line(
            svg,
            left,
            sy(count),
            right,
            sy(count)
        );

        text(
            svg,
            38,
            sy(count) + 4,
            format(count, 1),
            colors.muted,
            10,
            "end"
        );
    }

    labels.forEach((label, i) => {

        const center =
            left + slot * (i + 0.5);

        const width = Math.min(
            35,
            slot * 0.35
        );

        rect(
            svg,
            center - width - 2,
            sy(observed[i]),
            width,
            bottom - sy(observed[i]),
            colors.purple
        );

        rect(
            svg,
            center + 2,
            sy(expected[i]),
            width,
            bottom - sy(expected[i]),
            colors.blue
        );

        text(
            svg,
            center - width / 2 - 2,
            sy(observed[i]) - 6,
            observed[i],
            colors.purple,
            11
        );

        text(
            svg,
            center + width / 2 + 2,
            sy(expected[i]) - 6,
            format(expected[i], 1),
            colors.blue,
            11
        );

        text(
            svg,
            center,
            bottom + 19,
            label,
            colors.text,
            11
        );
    });

    line(svg, left, bottom, right, bottom, colors.muted);

    rect(svg, 130, 252, 12, 12, colors.purple);

    text(
        svg,
        150,
        262,
        "Observed",
        colors.muted,
        11,
        "start"
    );

    rect(svg, 310, 252, 12, 12, colors.blue);

    text(
        svg,
        330,
        262,
        "Expected",
        colors.muted,
        11,
        "start"
    );

    return svg;
}


/* --------------------------------------------------
   Reusable statistical table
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

    const headerRow = document.createElement("tr");

    headers.forEach(value => {

        const cell = el("th", String(value));

        cell.style.padding = "8px";

        headerRow.append(cell);
    });

    const thead = document.createElement("thead");

    thead.append(headerRow);

    table.append(thead);

    const tbody = document.createElement("tbody");

    rows.forEach(row => {

        const tr = document.createElement("tr");

        row.forEach((value, j) => {

            const cell = el(
                j === 0 ? "th" : "td",

                typeof value === "number"
                    ? String(format(value, 3))
                    : String(value)
            );

            cell.style.padding = "8px";

            cell.style.textAlign =
                j === 0 ? "left" : "center";

            tr.append(cell);
        });

        tbody.append(tr);
    });

    table.append(tbody);
    wrapper.append(table);

    return wrapper;
}


/* ==================================================
   4. INTERACTIVE ACTIVITY BUILDERS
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


/*
    Form controls supporting sliders
    and dropdown selections.
*/

function calculatorActivity(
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

        container.append(
            controls,
            visual,
            output
        );

        redraw();
    };
}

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

const confidenceOptions = {
    key: "confidence",
    label: "Confidence level",
    value: "95",

    options: [
        ["90", "90%"],
        ["95", "95%"],
        ["99", "99%"]
    ]
};

function criticalValue(confidence) {

    return {
        "90": 1.644854,
        "95": 1.959964,
        "99": 2.575829
    }[confidence];
}

function decisionText(pValue, alpha = 0.05) {

    if (!Number.isFinite(pValue)) {
        return "The test statistic is undefined.";
    }

    return pValue <= alpha
        ? `Reject H₀ at α = ${alpha}.`
        : `Fail to reject H₀ at α = ${alpha}.`;
}

function alternativeSymbol(alternative) {

    return {
        two: "≠",
        left: "<",
        right: ">"
    }[alternative];
}


/* ==================================================
   5. INTERACTIVE ACTIVITIES
================================================== */


/* --------------------------------------------------
   6.1 — Choosing a categorical inference procedure
-------------------------------------------------- */

const categoricalActivity = choiceActivity(

    "Identify the Research Question",

    "Choose a hypothetical research objective. Identify the parameter and the appropriate categorical inference procedure.",

    [
        {
            label: "One proportion",

            explanation:
                "Research question:\n" +

                "Does the proportion of members attending exchanges exceed 60%?\n\n" +

                "Parameter: p, one population proportion.\n\n" +

                "Procedure: One-proportion z-test."
        },

        {
            label: "Two proportions",

            explanation:
                "Research question:\n" +

                "Do two independently sampled baseball player groups have different hit proportions?\n\n" +

                "Parameter: p₁−p₂.\n\n" +

                "Procedure: Two-proportion z-test."
        },

        {
            label: "Goodness-of-fit",

            explanation:
                "Research question:\n" +

                "Does a six-sided Warhammer die follow the expected uniform outcome distribution?\n\n" +

                "One categorical variable with six possible categories.\n\n" +

                "Procedure: Chi-square goodness-of-fit test."
        },

        {
            label: "Independence",

            explanation:
                "Research question:\n" +

                "Is preferred MTG deck archetype associated with tournament experience?\n\n" +

                "Two categorical variables measured on each case.\n\n" +

                "Procedure: Chi-square test of independence."
        }
    ]
);


/* --------------------------------------------------
   6.2 — Sampling distribution of a proportion
-------------------------------------------------- */

const proportionSamplingActivity = calculatorActivity(

    "The Sample Proportion Laboratory",

    "Change the true probability and sample size. Observe the center and standard error of the sampling distribution.",

    [
        {
            key: "probability",
            label: "True population proportion (%)",
            min: 5,
            max: 95,
            value: 60
        },

        {
            key: "n",
            label: "Sample size",
            min: 10,
            max: 500,
            step: 10,
            value: 100
        }
    ],

    ({ probability, n }, visual, output) => {

        const p = probability / 100;

        const se = Math.sqrt(
            p * (1 - p) / n
        );

        const successes = n * p;
        const failures = n * (1 - p);

        const valid =
            successes >= 10 - 1e-9
            && failures >= 10 - 1e-9;

        if (valid) {

            visual.append(
                samplingCurve(p, n)
            );

        } else {

            visual.append(
                el(
                    "p",
                    "The normal approximation is not displayed because the success-failure condition is not satisfied."
                )
            );
        }

        output.textContent =
            `Population proportion p = ${p}\n` +

            `Sample size n = ${n}\n\n` +

            `E(p̂) = p = ${p}\n\n` +

            `SE = √[${p}(${format(1 - p)})/${n}]\n` +

            `SE = ${format(se)}\n\n` +

            `Expected successes = np = ${format(successes)}\n` +

            `Expected failures = n(1−p) = ${format(failures)}\n\n` +

            (
                valid
                    ? "Success-failure condition satisfied."
                    : "Success-failure condition not satisfied."
            ) +

            "\n\nThe sample proportion is centered at p. Larger samples reduce the standard error.";
    }
);


/* --------------------------------------------------
   6.3 — One-proportion confidence interval
-------------------------------------------------- */

const oneCIActivity = calculatorActivity(

    "Estimate Exchange Attendance",

    "In a hypothetical random sample of 100 members, adjust the number who attended an exchange and the confidence level.",

    [
        {
            key: "x",
            label: "Members attending",
            min: 0,
            max: 100,
            value: 64
        },

        confidenceOptions
    ],

    ({ x, confidence }, visual, output) => {

        const n = 100;

        const critical =
            criticalValue(confidence);

        const result =
            oneProportionCI(x, n, critical);

        const valid =
            x >= 10 && n - x >= 10;

        if (valid) {

            visual.append(

                intervalChart({
                    estimate: result.pHat,
                    lower: result.lower,
                    upper: result.upper,
                    title: `${confidence}% confidence interval`
                })
            );
        }

        output.textContent =
            `Successes x = ${x}\n` +

            `Sample size n = ${n}\n\n` +

            `p̂ = ${x}/${n} = ${format(result.pHat)}\n\n` +

            `Observed successes = ${x}\n` +

            `Observed failures = ${n - x}\n\n` +

            (
                valid

                    ? `Estimated SE = ${format(result.se)}\n\n` +

                      `z* = ${format(critical)}\n\n` +

                      `Margin of error = ${format(result.margin)}\n\n` +

                      `CI = (${format(result.lower)}, ${format(result.upper)})\n\n` +

                      `We are ${confidence}% confident that the population attendance proportion is between ${percent(result.lower)} and ${percent(result.upper)}, assuming the sampling conditions hold.`

                    : "The ordinary normal-based confidence interval is not recommended because there are fewer than 10 observed successes or failures. Consider an alternative interval procedure."
            );
    }
);


/* --------------------------------------------------
   6.4 — One-proportion hypothesis test
-------------------------------------------------- */

const oneTestActivity = calculatorActivity(

    "Test a Population Proportion",

    "Suppose a hypothetical baseball player's historical hit probability is .25. Use 100 independent at-bats to test a proposed population proportion.",

    [
        {
            key: "x",
            label: "Observed hits",
            min: 0,
            max: 100,
            value: 35
        },

        {
            key: "nullPercent",
            label: "Hypothesized hit probability (%)",
            min: 5,
            max: 95,
            value: 25
        },

        alternativeOptions
    ],

    ({ x, nullPercent, alternative }, visual, output) => {

        const n = 100;
        const p0 = nullPercent / 100;

        const result = oneProportionTest(
            x,
            n,
            p0,
            alternative
        );

        const valid =
            n * p0 >= 10 - 1e-9
            && n * (1 - p0) >= 10 - 1e-9;

        if (valid) {

            visual.append(
                normalTestChart(
                    result.z,
                    alternative
                )
            );
        }

        output.textContent =
            `H₀: p = ${p0}\n` +

            `Hₐ: p ${alternativeSymbol(alternative)} ${p0}\n\n` +

            `p̂ = ${x}/${n} = ${result.pHat}\n\n` +

            `Expected successes under H₀ = ${format(n * p0)}\n` +

            `Expected failures under H₀ = ${format(n * (1 - p0))}\n\n` +

            (
                valid

                    ? `Null SE = √[${p0}(${format(1 - p0)})/${n}]\n` +

                      `= ${format(result.se)}\n\n` +

                      `z = (${result.pHat} − ${p0})/${format(result.se, 5)}\n` +

                      `= ${format(result.z)}\n\n` +

                      `P-value ≈ ${format(result.pValue, 6)}\n\n` +

                      decisionText(result.pValue) +

                      "\n\nNotice that the standard error uses p₀, not p̂."

                    : "The null expected success-failure counts are too small for this normal approximation."
            );
    }
);


/* --------------------------------------------------
   6.5 — Comparing two proportions
-------------------------------------------------- */

const comparisonActivity = calculatorActivity(

    "Compare Baseball Hit Proportions",

    "Reuse the hypothetical Unit 2 baseball dataset. Group 1 has 100 at-bats against left-handed pitchers. Group 2 has 100 against right-handed pitchers.",

    [
        {
            key: "x1",
            label: "Hits against left-handed pitchers",
            min: 0,
            max: 100,
            value: 30
        },

        {
            key: "x2",
            label: "Hits against right-handed pitchers",
            min: 0,
            max: 100,
            value: 20
        }
    ],

    ({ x1, x2 }, visual, output) => {

        const p1 = x1 / 100;
        const p2 = x2 / 100;

        visual.append(

            proportionChart([
                {
                    label: "Against left-handed pitchers",
                    value: p1,
                    color: colors.purple
                },

                {
                    label: "Against right-handed pitchers",
                    value: p2,
                    color: colors.blue
                }
            ]),

            dataTable(
                ["Pitcher", "Hit", "No hit", "Total"],

                [
                    ["Left-handed", x1, 100 - x1, 100],
                    ["Right-handed", x2, 100 - x2, 100],
                    ["Total", x1 + x2, 200 - x1 - x2, 200]
                ]
            )
        );

        const difference = p1 - p2;

        output.textContent =
            `p̂₁ = ${x1}/100 = ${p1}\n` +

            `p̂₂ = ${x2}/100 = ${p2}\n\n` +

            `Observed difference = p̂₁ − p̂₂\n` +

            `= ${p1} − ${p2}\n` +

            `= ${format(difference)}\n\n` +

            `Difference in percentage points = ${format(difference * 100, 2)}\n\n` +

            "The observed difference estimates a population difference. It does not by itself establish statistical significance.\n\n" +

            "For inference, assume the at-bats are independent and the sampling design supports the intended population comparison.";
    }
);


/* --------------------------------------------------
   6.6 — Two-proportion confidence intervals
-------------------------------------------------- */

const twoCIActivity = calculatorActivity(

    "Construct an Unpooled Confidence Interval",

    "Compare hit proportions using two hypothetical independent groups of 100 observations each.",

    [
        {
            key: "x1",
            label: "Group 1 successes",
            min: 0,
            max: 100,
            value: 30
        },

        {
            key: "x2",
            label: "Group 2 successes",
            min: 0,
            max: 100,
            value: 20
        },

        confidenceOptions
    ],

    ({ x1, x2, confidence }, visual, output) => {

        const n1 = 100;
        const n2 = 100;

        const critical = criticalValue(confidence);

        const result = twoProportionCI(
            x1,
            n1,
            x2,
            n2,
            critical
        );

        const valid =
            x1 >= 10
            && n1 - x1 >= 10
            && x2 >= 10
            && n2 - x2 >= 10;

        if (valid) {

            visual.append(

                intervalChart({

                    estimate: result.difference,
                    lower: result.lower,
                    upper: result.upper,
                    reference: 0,
                    difference: true,
                    title: `${confidence}% CI for p₁−p₂`
                })
            );
        }

        const includesZero =
            result.lower <= 0
            && result.upper >= 0;

        output.textContent =
            `p̂₁ = ${result.p1}\n` +

            `p̂₂ = ${result.p2}\n\n` +

            `Observed difference = ${format(result.difference)}\n\n` +

            (
                valid

                    ? "Unpooled SE:\n" +

                      `√[${result.p1}(${format(1 - result.p1)})/100 + ` +

                      `${result.p2}(${format(1 - result.p2)})/100]\n\n` +

                      `SE = ${format(result.se)}\n\n` +

                      `Margin of error = ${format(result.margin)}\n\n` +

                      `CI = (${format(result.lower)}, ${format(result.upper)})\n\n` +

                      (
                          includesZero

                              ? "The interval includes zero, so a zero population difference is compatible with this interval."

                              : "The interval excludes zero."
                      ) +

                      "\n\nThe two sample proportions are estimated separately. Do not pool them for this confidence interval."

                    : "At least one group has fewer than 10 observed successes or failures. The ordinary unpooled normal interval is not recommended."
            );
    }
);


/* --------------------------------------------------
   6.7 — Two-proportion equality test
-------------------------------------------------- */

const twoTestActivity = calculatorActivity(

    "The Pooled Proportion Laboratory",

    "Test whether two independent population proportions are equal. Each group contains 100 observations.",

    [
        {
            key: "x1",
            label: "Group 1 successes",
            min: 0,
            max: 100,
            value: 30
        },

        {
            key: "x2",
            label: "Group 2 successes",
            min: 0,
            max: 100,
            value: 20
        },

        alternativeOptions
    ],

    ({ x1, x2, alternative }, visual, output) => {

        const result = twoProportionTest(
            x1,
            100,
            x2,
            100,
            alternative
        );

        const expectedSuccesses =
            100 * result.pooled;

        const expectedFailures =
            100 * (1 - result.pooled);

        const valid =
            expectedSuccesses >= 10 - 1e-9
            && expectedFailures >= 10 - 1e-9
            && Number.isFinite(result.z);

        visual.append(

            proportionChart([
                {
                    label: "Group 1 observed proportion",
                    value: result.p1,
                    color: colors.purple
                },

                {
                    label: "Group 2 observed proportion",
                    value: result.p2,
                    color: colors.blue
                },

                {
                    label: "Pooled proportion under H₀",
                    value: result.pooled,
                    color: colors.green
                }
            ])
        );

        if (valid) {

            visual.append(

                normalTestChart(
                    result.z,
                    alternative
                )
            );
        }

        output.textContent =
            "H₀: p₁−p₂ = 0\n" +

            `Hₐ: p₁−p₂ ${alternativeSymbol(alternative)} 0\n\n` +

            `p̂₁ = ${result.p1}\n` +

            `p̂₂ = ${result.p2}\n\n` +

            "Pooled proportion:\n" +

            `p̂pool = (${x1}+${x2})/(100+100)\n` +

            `= ${format(result.pooled)}\n\n` +

            `Expected successes per group = ${format(expectedSuccesses)}\n` +

            `Expected failures per group = ${format(expectedFailures)}\n\n` +

            (
                valid

                    ? `Pooled SE = ${format(result.se)}\n\n` +

                      `z = (${result.p1}−${result.p2})/${format(result.se, 5)}\n` +

                      `= ${format(result.z)}\n\n` +

                      `P-value ≈ ${format(result.pValue, 6)}\n\n` +

                      decisionText(result.pValue) +

                      "\n\nPooling is justified by the null assumption that the two population proportions are equal."

                    : "The pooled expected success-failure condition is not satisfied. Do not rely on this z-test approximation."
            );
    }
);


/* --------------------------------------------------
   6.8 — Choosing the correct standard error
-------------------------------------------------- */

const standardErrorSelectionActivity = choiceActivity(

    "Which Standard Error Should You Use?",

    "The correct standard error depends on the inference procedure and the assumptions imposed by the null hypothesis.",

    [
        {
            label: "One-proportion CI",

            explanation:
                "USE THE SAMPLE PROPORTION p̂.\n\n" +

                "SE = √[p̂(1−p̂)/n]\n\n" +

                "Example:\n" +

                "p̂=.30, n=100.\n\n" +

                "SE = √[.30(.70)/100]\n" +

                "≈ .04583.\n\n" +

                "The population proportion is unknown, so estimate it using the sample."
        },

        {
            label: "One-proportion test",

            explanation:
                "USE THE NULL PROPORTION p₀.\n\n" +

                "SE₀ = √[p₀(1−p₀)/n]\n\n" +

                "Example:\n" +

                "H₀:p=.25, n=100.\n\n" +

                "SE₀ = √[.25(.75)/100]\n" +

                "≈ .04330.\n\n" +

                "The test statistic is evaluated under the null model."
        },

        {
            label: "Two-proportion CI",

            explanation:
                "USE TWO SEPARATE SAMPLE PROPORTIONS.\n\n" +

                "SE = √[p̂₁(1−p̂₁)/n₁ + p̂₂(1−p̂₂)/n₂]\n\n" +

                "Example:\n" +

                "p̂₁=.30, p̂₂=.20, n₁=n₂=100.\n\n" +

                "SE = √[.30(.70)/100 + .20(.80)/100]\n" +

                "≈ .06083.\n\n" +

                "The confidence interval does not impose equality."
        },

        {
            label: "Two-proportion equality test",

            explanation:
                "USE THE POOLED PROPORTION.\n\n" +

                "H₀:p₁=p₂.\n\n" +

                "p̂pool = (30+20)/(100+100)\n" +

                "= .25.\n\n" +

                "SE₀ = √[.25(.75)(1/100+1/100)]\n" +

                "≈ .06124.\n\n" +

                "The equality null assumes a common population success probability."
        }
    ]
);


/* --------------------------------------------------
   6.9 — Chi-square distribution
-------------------------------------------------- */

const chiSquareActivity = calculatorActivity(

    "Explore the Chi-Square Distribution",

    "Change the degrees of freedom and observed chi-square statistic. The shaded right tail represents the p-value.",

    [
        {
            key: "df",
            label: "Degrees of freedom",
            min: 1,
            max: 15,
            value: 5
        },

        {
            key: "statistic",
            label: "Observed chi-square statistic",
            min: 0,
            max: 30,
            step: 0.5,
            value: 10
        }
    ],

    ({ df, statistic }, visual, output) => {

        const pValue = chiSquarePValue(
            statistic,
            df
        );

        visual.append(

            chiSquareChart(
                statistic,
                df
            )
        );

        output.textContent =
            `Degrees of freedom = ${df}\n\n` +

            `Observed χ² = ${statistic}\n\n` +

            `Distribution mean = df = ${df}\n` +

            `Distribution variance = 2df = ${2 * df}\n\n` +

            `P-value = P(χ²df ≥ ${statistic})\n` +

            `≈ ${format(pValue, 6)}\n\n` +

            decisionText(pValue) +

            "\n\nChi-square statistics measure disagreement through squared differences, so large values provide evidence against the null hypothesis.";
    }
);


/* --------------------------------------------------
   6.10 — Goodness-of-fit
-------------------------------------------------- */

function goodnessOfFitActivity(container) {

    container.append(

        el("h3", "Is the Warhammer Die Fair?"),

        el(
            "p",
            "A six-sided die is rolled 120 times. Compare observed counts with the 20 occurrences expected per face under a fair-die model."
        )
    );

    const controls = el(
        "div",
        undefined,
        "activity-controls"
    );

    const visual = el("div");
    const output = activityOutput();

    function analyze(observed) {

        const result = goodnessOfFit(
            observed,
            Array(6).fill(1 / 6)
        );

        visual.replaceChildren(

            countsChart(
                ["1", "2", "3", "4", "5", "6"],
                observed,
                result.expected
            ),

            dataTable(

                [
                    "Die face",
                    "Observed",
                    "Expected",
                    "Contribution"
                ],

                observed.map(
                    (count, i) => [
                        i + 1,
                        count,
                        result.expected[i],
                        result.contributions[i]
                    ]
                )
            ),

            chiSquareChart(
                result.statistic,
                result.df
            )
        );

        output.textContent =
            "H₀: All six face probabilities equal 1/6.\n" +

            "Hₐ: At least one face probability differs.\n\n" +

            `Total rolls = ${result.n}\n\n` +

            "Expected count per face:\n" +

            `E = ${result.n}(1/6) = 20\n\n` +

            "χ² = Σ(O−E)²/E\n\n" +

            `χ² = ${format(result.statistic)}\n\n` +

            `df = 6−1 = ${result.df}\n\n` +

            `P-value ≈ ${format(result.pValue, 6)}\n\n` +

            decisionText(result.pValue) +

            "\n\nThe goodness-of-fit test determines whether the observed category distribution is inconsistent with the hypothesized distribution.";
    }

    controls.append(

        activityButton(
            "Balanced counts",
            () => analyze(
                [18, 22, 19, 21, 20, 20]
            )
        ),

        activityButton(
            "Moderate differences",
            () => analyze(
                [30, 24, 18, 16, 17, 15]
            )
        ),

        activityButton(
            "Large differences",
            () => analyze(
                [45, 25, 15, 15, 10, 10]
            )
        ),

        activityButton(
            "Simulate fair die",
            () => {

                const counts = Array(6).fill(0);

                for (let i = 0; i < 120; i++) {

                    counts[
                        Math.floor(Math.random() * 6)
                    ]++;
                }

                analyze(counts);
            }
        )
    );

    container.append(
        controls,
        visual,
        output
    );

    analyze([30, 24, 18, 16, 17, 15]);
}


/* --------------------------------------------------
   6.11 — Chi-square independence
-------------------------------------------------- */

function independenceActivity(container) {

    container.append(

        el("h3", "Pitcher Handedness and Hit Outcome"),

        el(
            "p",
            "Use the same hypothetical baseball dataset from Units 2 and 3. Compare observed and expected counts under the assumption of independence."
        )
    );

    const controls = el(
        "div",
        undefined,
        "activity-controls"
    );

    const visual = el("div");
    const output = activityOutput();

    let observed = [
        [30, 70],
        [20, 80]
    ];

    let mode = "observed";

    function redraw() {

        const result = independenceTest(observed);

        let display;

        if (mode === "expected") {

            display = result.expected;

        } else if (mode === "contributions") {

            display = result.contributions;

        } else {

            display = observed;
        }

        visual.replaceChildren(

            el(
                "h4",

                mode === "expected"
                    ? "Expected counts under independence"
                    : mode === "contributions"
                        ? "Cell contributions to χ²"
                        : "Observed counts"
            ),

            dataTable(

                ["Pitcher", "Hit", "No hit"],

                [
                    ["Left-handed", ...display[0]],
                    ["Right-handed", ...display[1]]
                ]
            ),

            countsChart(
                ["L / Hit", "L / No hit", "R / Hit", "R / No hit"],
                observed.flat(),
                result.expected.flat()
            ),

            chiSquareChart(
                result.statistic,
                result.df
            )
        );

        output.textContent =
            "H₀: Pitcher handedness and hit outcome are independent.\n" +

            "Hₐ: Pitcher handedness and hit outcome are associated.\n\n" +

            `Row totals = ${result.rowTotals.join(", ")}\n` +

            `Column totals = ${result.columnTotals.join(", ")}\n` +

            `Grand total = ${result.total}\n\n` +

            "Expected left-handed hit count:\n" +

            `E = (${result.rowTotals[0]} × ${result.columnTotals[0]})/${result.total}\n` +

            `= ${format(result.expected[0][0])}\n\n` +

            `χ² = ${format(result.statistic)}\n\n` +

            `df = (${result.rows}−1)(${result.columns}−1)\n` +

            `= ${result.df}\n\n` +

            `P-value ≈ ${format(result.pValue, 6)}\n\n` +

            decisionText(result.pValue) +

            "\n\nAn association does not establish causation. This example assumes independent observations and an appropriate sampling design.";
    }

    controls.append(

        activityButton(
            "Observed counts",
            () => {
                mode = "observed";
                redraw();
            }
        ),

        activityButton(
            "Expected counts",
            () => {
                mode = "expected";
                redraw();
            }
        ),

        activityButton(
            "Cell contributions",
            () => {
                mode = "contributions";
                redraw();
            }
        ),

        activityButton(
            "Original dataset",
            () => {

                observed = [
                    [30, 70],
                    [20, 80]
                ];

                redraw();
            }
        ),

        activityButton(
            "Stronger association",
            () => {

                observed = [
                    [40, 60],
                    [10, 90]
                ];

                redraw();
            }
        )
    );

    container.append(
        controls,
        visual,
        output
    );

    redraw();
}


/* --------------------------------------------------
   6.12 — Assumptions and conclusions
-------------------------------------------------- */

const assumptionsActivity = choiceActivity(

    "Check the Conditions Before Testing",

    "Review these fictional datasets and determine whether the proposed inference method is appropriate.",

    [
        {
            label: "One-proportion CI: 4/100",

            explanation:
                "Observed successes = 4.\n" +

                "Observed failures = 96.\n\n" +

                "The ordinary normal-based confidence interval does not satisfy the usual 10-success and 10-failure guideline.\n\n" +

                "Consider a Wilson interval or another suitable method."
        },

        {
            label: "One-proportion test: p₀=.50",

            explanation:
                "Suppose n=100.\n\n" +

                "Expected successes under H₀ = 100(.50)=50.\n" +

                "Expected failures under H₀ = 50.\n\n" +

                "The null success-failure count condition is satisfied.\n\n" +

                "Independence and the sampling design still need to be justified."
        },

        {
            label: "Chi-square expected counts",

            explanation:
                "Suppose expected cell counts are:\n" +

                "25, 75, 25, 75.\n\n" +

                "Every expected count is at least five.\n\n" +

                "The conservative expected-count guideline is satisfied.\n\n" +

                "Independence of observations must still hold."
        },

        {
            label: "Repeated observations",

            explanation:
                "Suppose the same 20 members each complete five surveys.\n\n" +

                "The 100 survey responses may not be independent because several responses come from the same person.\n\n" +

                "A large number of recorded observations does not automatically establish independence."
        },

        {
            label: "Association versus causation",

            explanation:
                "A statistically significant chi-square test indicates evidence of an association between the categorical variables.\n\n" +

                "It does not establish that one variable causes the other.\n\n" +

                "Causal conclusions require an appropriate research design and additional assumptions."
        }
    ]
);


/* --------------------------------------------------
   6.13 — Selecting the correct procedure
-------------------------------------------------- */

function procedureSelectionActivity(container) {

    container.append(

        el("h3", "Inference Procedure Challenge"),

        el(
            "p",
            "Read each research question and choose the appropriate inference procedure."
        )
    );

    const scenarios = [

        {
            question:
                "Estimate the proportion of UW students who attend football games.",

            answer: 0,

            explanation:
                "One population proportion is being estimated, so use a one-proportion confidence interval."
        },

        {
            question:
                "Determine whether the population proportion of successful free throws exceeds .75.",

            answer: 1,

            explanation:
                "One population proportion is compared with a specified null value, so use a one-proportion hypothesis test."
        },

        {
            question:
                "Estimate the difference in win proportions between two independently sampled MTG deck configurations.",

            answer: 2,

            explanation:
                "Estimate p₁−p₂ using a two-proportion confidence interval with an unpooled standard error."
        },

        {
            question:
                "Determine whether two independently sampled groups have equal population attendance proportions.",

            answer: 3,

            explanation:
                "Use a two-proportion equality test with a pooled standard error."
        },

        {
            question:
                "Determine whether observed Warhammer dice outcomes follow the expected uniform distribution.",

            answer: 4,

            explanation:
                "Compare observed counts of one categorical variable against specified probabilities using goodness-of-fit."
        },

        {
            question:
                "Determine whether MTG deck archetype is associated with tournament experience level.",

            answer: 5,

            explanation:
                "Two categorical variables are measured on each observation. Use a chi-square test of independence."
        }
    ];

    const options = [

        "One-proportion confidence interval",

        "One-proportion hypothesis test",

        "Two-proportion confidence interval",

        "Two-proportion equality test",

        "Chi-square goodness-of-fit",

        "Chi-square independence"
    ];

    let index = 0;

    const question = el("h4");

    const controls = el(
        "div",
        undefined,
        "activity-controls"
    );

    const output = activityOutput();

    const navigation = el(
        "div",
        undefined,
        "activity-controls"
    );

    function redraw() {

        question.textContent =
            `Scenario ${index + 1}/${scenarios.length}: ` +

            scenarios[index].question;

        controls.replaceChildren();

        output.textContent =
            "Choose the most appropriate procedure.";

        options.forEach((option, i) => {

            controls.append(

                activityButton(
                    option,
                    () => {

                        const scenario = scenarios[index];

                        output.textContent =
                            (
                                i === scenario.answer
                                    ? "Correct.\n\n"
                                    : "Not quite.\n\n"
                            ) +

                            scenario.explanation;
                    }
                )
            );
        });
    }

    navigation.append(

        activityButton(
            "Previous scenario",
            () => {

                index =
                    (index - 1 + scenarios.length)
                    % scenarios.length;

                redraw();
            }
        ),

        activityButton(
            "Next scenario",
            () => {

                index =
                    (index + 1) % scenarios.length;

                redraw();
            }
        )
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
   6. UNIT CONTENT
================================================== */

const unit06 = {

    id: "proportions-categorical-inference",

    number: "06",

    title: "Proportions & Categorical Inference",

    description:
        "Estimate population proportions, compare categorical groups, " +

        "perform chi-square tests, and choose the correct " +

        "statistical inference procedure.",

    
    video: {
        title: "Unit 06 — Proportions and Categorical Inference",
        duration: "",
        platform: "NotebookLM",
        url: "https://notebook.google.com/notebook/b938f82f-7c47-4e5f-9a30-5cddfa851461/artifact/5f451979-d6d6-4b75-818a-27098aef7768"
    },


    topics: [

        /* ==========================================
           6.1 — CATEGORICAL INFERENCE
        ========================================== */

        {
            id: "u06-categorical-inference",

            number: "6.1",

            title: "Inference for Categorical Data",

            icon: "p",

            theme: "Sports & Greek Life",

            explanation: `
Categorical inference uses observed counts and proportions to learn about population categories.

A binary categorical variable has two possible outcomes.

Examples include hit versus no hit, win versus loss, and attended versus did not attend.

A population proportion p describes the proportion of the population belonging to a category.

A sample proportion p̂ estimates that population proportion.

One-proportion inference focuses on one population probability.

Two-proportion inference compares probabilities across two populations or groups.

Chi-square goodness-of-fit compares the distribution of one categorical variable against specified category probabilities.

Chi-square independence tests whether two categorical variables are associated.

The correct method depends on the research question, data structure, sampling design and parameter of interest.
            `.trim(),

            example: `
Consider four hypothetical research questions.

Question 1:

What proportion of fraternity members attend exchanges?

Use one-proportion inference.

Question 2:

Do left-handed and right-handed pitcher groups have different hit probabilities?

Use two-proportion inference.

Question 3:

Does a six-sided die follow the expected uniform distribution?

Use chi-square goodness-of-fit.

Question 4:

Is MTG deck archetype associated with tournament experience?

Use chi-square independence.

All involve categorical data, but their research objectives differ.
            `.trim(),

            remember:
                "Identify the population parameter and research question before choosing a statistical test.",

            activity: categoricalActivity,

            questions: [

                mc(
                    "A researcher wants to estimate the proportion of UW students who attend football games. Which parameter is being estimated?",

                    [
                        "One population proportion p",
                        "One population mean μ",
                        "A regression slope"
                    ],

                    0,

                    "Attendance is binary, so the target parameter is a population proportion."
                ),

                mc(
                    "A researcher compares observed frequencies of six die outcomes against equal expected probabilities. Which procedure is appropriate?",

                    [
                        "Two-proportion z-test",
                        "Chi-square goodness-of-fit",
                        "One-sample t-test"
                    ],

                    1,

                    "Goodness-of-fit compares observed category frequencies against a specified categorical probability distribution."
                ),

                tf(
                    "All categorical inference questions require the same test statistic.",

                    false,

                    "The appropriate statistic depends on the procedure. Proportion tests commonly use z, while goodness-of-fit and independence tests use chi-square."
                )
            ],

            cheatSheet: sheet(

                "Categorical inference studies population probabilities and relationships between categorical variables.",

                [
                    "One proportion: Estimate or test p.",
                    "Two proportions: Estimate or test p₁−p₂.",
                    "Goodness-of-fit: One categorical variable versus specified probabilities.",
                    "Independence: Association between two categorical variables.",
                    "Identify the research objective first."
                ],

                [],

                "Do not select a test based only on the fact that the data are categorical.",

                "Hit versus no hit is binary. Pitcher handedness and hit outcome together form a two-way categorical table."
            )
        },


        /* ==========================================
           6.2 — SAMPLING DISTRIBUTION
        ========================================== */

        {
            id: "u06-proportion-sampling",

            number: "6.2",

            title: "Proportion Sampling Distribution",

            icon: "p̂",

            theme: "Basketball Free Throws",

            explanation: `
The sample proportion is the number of observed successes divided by the sample size.

p̂ = x/n.

For independent Bernoulli observations with success probability p:

E(p̂) = p.

The standard error is:

SE(p̂) = √[p(1−p)/n].

The sample proportion is unbiased for p under this model.

Its sampling distribution becomes more concentrated as sample size increases.

A common guideline for using the normal approximation is:

np ≥ 10.

n(1−p) ≥ 10.

The expected numbers of successes and failures must both be sufficiently large.

For a confidence interval, these conditions are commonly checked using observed successes and failures.

For a hypothesis test, check the expected counts under H₀.

Independence is a separate requirement.

When sampling without replacement, the familiar 10% condition is a common guideline for approximating observations as independent.
            `.trim(),

            example: `
A basketball player has true free-throw probability:

p = .80.

Suppose we observe 100 independent attempts.

Expected sample proportion:

E(p̂) = .80.

Standard error:

SE = √[.80(.20)/100]

= √.0016

= .04.

Expected successes:

100(.80) = 80.

Expected failures:

100(.20) = 20.

Both exceed 10, so the normal approximation is reasonable.
            `.trim(),

            remember:
                "The sampling distribution is centered at p, not necessarily at the proportion observed in one sample.",

            activity: proportionSamplingActivity,

            questions: [

                numeric(
                    "A player makes 84 of 120 shots. Calculate the sample proportion.",

                    .70,

                    "p̂=x/n=84/120=.70."
                ),

                numeric(
                    "For independent observations with p=.80 and n=100, calculate SE(p̂).",

                    .04,

                    "SE=√[.80(.20)/100]=√.0016=.04."
                ),

                mc(
                    "A population has p=.95 and n=100. Does the usual expected success-failure condition hold?",

                    [
                        "Yes, because n exceeds 30",
                        "No, because the expected failure count is only 5",
                        "No, because the success probability is above .50"
                    ],

                    1,

                    "The expected failure count is 100(.05)=5, which is below the usual guideline of 10."
                )
            ],

            cheatSheet: sheet(

                "The sampling distribution of p̂ describes how sample proportions vary across repeated samples.",

                [
                    "E(p̂)=p.",
                    "SE decreases as n increases.",
                    "Check expected successes and failures.",
                    "The normal approximation is not guaranteed by n≥30 alone.",
                    "Independence must also be justified."
                ],

                [

                    formula(
                        "Sample Proportion",

                        "p̂ = x/n",

                        "Calculate the observed proportion of successes.",

                        [
                            ["p̂", "Sample proportion"],
                            ["x", "Observed successes"],
                            ["n", "Sample size"]
                        ],

                        "A basketball player makes 84 of 120 shots.",

                        [
                            "x = 84",
                            "n = 120",
                            "p̂ = 84/120",
                            "= .70"
                        ],

                        "70% of observed attempts were successful."
                    ),

                    formula(
                        "Expected Sample Proportion",

                        "E(p̂) = p",

                        "Find the center of a sample-proportion distribution.",

                        [
                            ["p̂", "Random sample proportion"],
                            ["p", "Population success probability"]
                        ],

                        "The true success probability is .80.",

                        [
                            "p = .80",
                            "E(p̂) = p",
                            "= .80"
                        ],

                        "Across repeated samples, the average sample proportion is .80."
                    ),

                    formula(
                        "Standard Error of a Proportion",

                        "SE(p̂) = √[p(1−p)/n]",

                        "Calculate sampling variability under independent Bernoulli sampling.",

                        [
                            ["p", "Population success probability"],
                            ["1−p", "Failure probability"],
                            ["n", "Sample size"],
                            ["SE", "Standard error"]
                        ],

                        "A player has p=.80 and attempts 100 independent shots.",

                        [
                            "p = .80",
                            "1−p = .20",
                            "n = 100",
                            "SE = √[.80(.20)/100]",
                            "= √.0016",
                            "= .04"
                        ],

                        "The standard deviation of repeated sample proportions is four percentage points."
                    ),

                    formula(
                        "Success-Failure Condition",

                        "np ≥ 10 and n(1−p) ≥ 10",

                        "Assess whether the normal approximation is appropriate using a common introductory guideline.",

                        [
                            ["n", "Sample size"],
                            ["p", "Relevant success probability"],
                            ["np", "Expected successes"],
                            ["n(1−p)", "Expected failures"]
                        ],

                        "Suppose p=.80 and n=100.",

                        [
                            "np = 100(.80) = 80",
                            "n(1−p) = 100(.20) = 20",
                            "Both counts are at least 10."
                        ],

                        "The expected-count condition is satisfied."
                    )
                ],

                "Do not substitute sample size alone for the success-failure condition."
            )
        },


        /* ==========================================
           6.3 — ONE-PROPORTION CI
        ========================================== */

        {
            id: "u06-one-proportion-ci",

            number: "6.3",

            title: "One-Proportion Confidence Intervals",

            icon: "p̂ ±",

            theme: "UW Greek Life Surveys",

            explanation: `
A one-proportion confidence interval estimates an unknown population proportion.

The ordinary normal-based interval is often called the Wald interval.

Its formula is:

p̂ ± z*√[p̂(1−p̂)/n].

The sample proportion estimates the unknown population success probability.

The standard error therefore uses p̂ rather than a hypothesized value.

The margin of error is z* multiplied by the estimated standard error.

Common normal critical values are:

90%: 1.645.

95%: 1.960.

99%: 2.576.

Check independence and the observed success-failure condition.

The ordinary interval can perform poorly for small samples or probabilities near zero or one.

Alternative procedures, such as Wilson intervals, may be preferable in those situations.
            `.trim(),

            example: `
A hypothetical random sample of 100 members contains 64 who attended an exchange.

x = 64.

n = 100.

p̂ = 64/100 = .64.

Estimated standard error:

SE = √[.64(.36)/100]

= .048.

95% margin of error:

ME = 1.96(.048)

= .09408.

Confidence interval:

.64 ± .09408

= (.54592,.73408).

We are 95% confident that the population attendance proportion lies between approximately 54.6% and 73.4%, assuming the conditions hold.
            `.trim(),

            remember:
                "One-proportion confidence intervals use p̂ in the standard error.",

            activity: oneCIActivity,

            questions: [

                numeric(
                    "A random sample has 64 successes out of 100 observations. Calculate the estimated standard error for an ordinary one-proportion confidence interval.",

                    .048,

                    "SE=√[.64(.36)/100]=.048."
                ),

                numeric(
                    "A proportion estimate is .64 with SE=.048. Using z*=1.96, calculate the upper endpoint of a 95% confidence interval.",

                    .73408,

                    "The upper endpoint is .64+1.96(.048)=.73408."
                ),

                mc(
                    "Which probability belongs in the standard error for an ordinary one-proportion confidence interval?",

                    [
                        "The observed sample proportion p̂",
                        "An arbitrary null proportion p₀",
                        "Always .50"
                    ],

                    0,

                    "The interval estimates an unknown population proportion, so the ordinary estimated SE uses the observed sample proportion."
                )
            ],

            cheatSheet: sheet(

                "A one-proportion confidence interval estimates an unknown population success probability.",

                [
                    "Use p̂=x/n.",
                    "Use p̂ in the estimated standard error.",
                    "Check observed successes and failures.",
                    "Choose the appropriate normal critical value.",
                    "Interpret confidence as long-run procedure coverage."
                ],

                [

                    formula(
                        "One-Proportion Estimated SE",

                        "SE = √[p̂(1−p̂)/n]",

                        "Calculate the estimated standard error for an ordinary one-proportion confidence interval.",

                        [
                            ["p̂", "Observed sample proportion"],
                            ["n", "Sample size"],
                            ["SE", "Estimated standard error"]
                        ],

                        "64 of 100 members attended an exchange.",

                        [
                            "p̂ = 64/100 = .64",
                            "n = 100",
                            "SE = √[.64(.36)/100]",
                            "= .048"
                        ],

                        "The estimated sampling SD is 4.8 percentage points."
                    ),

                    formula(
                        "One-Proportion Confidence Interval",

                        "CI = p̂ ± z*√[p̂(1−p̂)/n]",

                        "Construct an ordinary normal-based interval for p when conditions are satisfied.",

                        [
                            ["p̂", "Sample proportion"],
                            ["z*", "Normal critical value"],
                            ["n", "Sample size"]
                        ],

                        "A sample contains 64 successes out of 100. Construct a 95% confidence interval.",

                        [
                            "p̂ = .64",
                            "z* = 1.96",
                            "SE = .048",
                            "ME = 1.96(.048) = .09408",
                            "CI = .64 ± .09408",
                            "= (.54592,.73408)"
                        ],

                        "We are 95% confident that the population proportion is approximately 54.6% to 73.4%."
                    )
                ],

                "Do not replace p̂ with p₀ when constructing the ordinary confidence interval."
            )
        },


        /* ==========================================
           6.4 — ONE-PROPORTION TEST
        ========================================== */

        {
            id: "u06-one-proportion-test",

            number: "6.4",

            title: "One-Proportion Hypothesis Tests",

            icon: "zₚ",

            theme: "Baseball Hit Probability",

            explanation: `
A one-proportion hypothesis test compares an unknown population proportion with a specified reference value p₀.

The null hypothesis is commonly:

H₀: p = p₀.

The alternative can be:

p ≠ p₀.

p > p₀.

p < p₀.

The null standard error is:

SE₀ = √[p₀(1−p₀)/n].

The test statistic is:

z = (p̂−p₀)/SE₀.

Because the test evaluates evidence under H₀, both the standard error and the expected success-failure counts use p₀.

Calculate the p-value using the standard normal null distribution.

Compare the p-value with the predetermined significance level.

The conclusion must describe evidence about the population proportion, not merely repeat the observed sample proportion.
            `.trim(),

            example: `
A player records 35 hits in 100 hypothetical independent at-bats.

Test whether the hit probability differs from .25.

H₀: p = .25.

Hₐ: p ≠ .25.

p̂ = 35/100 = .35.

Null expected successes = 25.

Null expected failures = 75.

Null standard error:

SE₀ = √[.25(.75)/100]

≈ .04330.

Test statistic:

z = (.35−.25)/.04330

≈ 2.3094.

Two-sided p-value:

p ≈ .0209.

At α=.05, reject H₀.

There is statistically significant evidence that the population hit probability differs from .25, assuming the model conditions hold.
            `.trim(),

            remember:
                "For a conventional one-proportion z-test, use p₀ in the standard error.",

            activity: oneTestActivity,

            questions: [

                mc(
                    "For H₀:p=.25, the observed sample proportion is .35. Which proportion belongs in the null standard error?",

                    [
                        ".35",
                        ".25",
                        "The average of .25 and .35"
                    ],

                    1,

                    "The test evaluates the sampling distribution assuming the null population proportion equals .25."
                ),

                numeric(
                    "Given p̂=.60, p₀=.50 and n=100, calculate the one-proportion z-statistic.",

                    2,

                    "SE₀=√[.50(.50)/100]=.05. Therefore z=(.60−.50)/.05=2."
                ),

                mc(
                    "A one-proportion test produces p-value=.12 at α=.05. What is the appropriate conclusion?",

                    [
                        "Accept H₀ as proven",
                        "Reject H₀",
                        "Fail to reject H₀"
                    ],

                    2,

                    "Because .12 exceeds .05, there is insufficient evidence to reject H₀."
                )
            ],

            cheatSheet: sheet(

                "A one-proportion z-test evaluates whether observed binary data provide evidence against a specified population proportion.",

                [
                    "H₀:p=p₀.",
                    "Choose the alternative before analyzing data.",
                    "Use p₀ in the null SE.",
                    "Check np₀ and n(1−p₀).",
                    "Calculate z and its appropriate tail probability.",
                    "Make a contextual statistical conclusion."
                ],

                [

                    formula(
                        "One-Proportion Null SE",

                        "SE₀ = √[p₀(1−p₀)/n]",

                        "Calculate the standard error under a one-proportion point null.",

                        [
                            ["p₀", "Hypothesized population proportion"],
                            ["n", "Sample size"],
                            ["SE₀", "Null standard error"]
                        ],

                        "Test p₀=.25 using 100 observations.",

                        [
                            "p₀ = .25",
                            "1−p₀ = .75",
                            "n = 100",
                            "SE₀ = √[.25(.75)/100]",
                            "≈ .04330"
                        ],

                        "The null sampling distribution has SD approximately .04330."
                    ),

                    formula(
                        "One-Proportion Z Statistic",

                        "z = (p̂−p₀)/√[p₀(1−p₀)/n]",

                        "Test a population proportion using the normal approximation.",

                        [
                            ["z", "Observed test statistic"],
                            ["p̂", "Observed sample proportion"],
                            ["p₀", "Hypothesized proportion"],
                            ["n", "Sample size"]
                        ],

                        "35 hits occur in 100 at-bats. Test H₀:p=.25.",

                        [
                            "p̂ = .35",
                            "p₀ = .25",
                            "SE₀ ≈ .04330",
                            "z = (.35−.25)/.04330",
                            "≈ 2.3094"
                        ],

                        "The observed proportion is approximately 2.31 null standard errors above the hypothesized value."
                    ),

                    formula(
                        "Two-Sided Z P-Value",

                        "p-value = 2Φ(−|z|)",

                        "Calculate the p-value for a two-sided standard normal test.",

                        [
                            ["Φ", "Standard normal CDF"],
                            ["z", "Observed test statistic"]
                        ],

                        "Observed z≈2.3094.",

                        [
                            "|z| = 2.3094",
                            "One-tail probability ≈ .01046",
                            "Two-sided p-value ≈ 2(.01046)",
                            "≈ .0209"
                        ],

                        "Reject H₀ at α=.05."
                    )
                ],

                "Do not confuse the population proportion p with the hypothesis-test p-value.",

                "R example:\n2 * pnorm(-abs(2.3094))"
            )
        },


        /* ==========================================
           6.5 — COMPARING TWO PROPORTIONS
        ========================================== */

        {
            id: "u06-comparing-proportions",

            number: "6.5",

            title: "Comparing Two Proportions",

            icon: "Δp",

            theme: "Baseball Analytics",

            explanation: `
Two-proportion inference compares binary outcome probabilities across two populations or groups.

Define:

p₁ = population proportion in group 1.

p₂ = population proportion in group 2.

The population parameter is:

p₁−p₂.

Estimate this difference using:

p̂₁−p̂₂.

A positive difference means group 1 has a larger observed proportion.

A negative difference means group 2 has a larger observed proportion.

A difference of .10 represents ten percentage points.

It does not necessarily mean a 10% relative increase.

Standard independent two-proportion inference requires observations to be independent within groups and the groups to be independent of each other.

Paired binary data require different procedures.
            `.trim(),

            example: `
Use the hypothetical baseball dataset from earlier units.

Pitcher             Hit     No hit     Total

Left-handed          30        70        100

Right-handed         20        80        100

Total                50       150        200

Group 1:

p̂₁ = 30/100 = .30.

Group 2:

p̂₂ = 20/100 = .20.

Observed difference:

p̂₁−p̂₂ = .30−.20

= .10.

The observed hit proportion against left-handed pitchers is ten percentage points higher.

The relative increase compared with .20 is 50%.

These are different ways to describe the same observed difference.
            `.trim(),

            remember:
                "Subtract proportions in the order specified by the population parameter.",

            activity: comparisonActivity,

            questions: [

                numeric(
                    "Group 1 has a sample proportion of .30 and group 2 has .20. Calculate p̂₁−p̂₂.",

                    .10,

                    "The difference is .30−.20=.10."
                ),

                mc(
                    "A proportion increases from 20% to 30%. What is the absolute difference?",

                    [
                        "10 percentage points",
                        "50 percentage points",
                        "30 percentage points"
                    ],

                    0,

                    "Subtract the percentages: 30%−20%=10 percentage points."
                ),

                tf(
                    "The ordinary independent two-proportion z procedure is automatically appropriate when the same individuals are measured before and after treatment.",

                    false,

                    "Before-and-after observations from the same individuals are paired rather than independent."
                )
            ],

            cheatSheet: sheet(

                "Two-proportion inference estimates or tests the difference between two population probabilities.",

                [
                    "Parameter: p₁−p₂.",
                    "Estimate: p̂₁−p̂₂.",
                    "Group order determines the sign.",
                    "Percentage-point difference is not relative percent change.",
                    "Independent-sample methods require independent groups."
                ],

                [

                    formula(
                        "Difference in Sample Proportions",

                        "p̂₁−p̂₂ = x₁/n₁ − x₂/n₂",

                        "Estimate the difference between two population proportions.",

                        [
                            ["x₁", "Group 1 successes"],
                            ["n₁", "Group 1 sample size"],
                            ["x₂", "Group 2 successes"],
                            ["n₂", "Group 2 sample size"]
                        ],

                        "Left-handed group: 30/100 hits. Right-handed group: 20/100 hits.",

                        [
                            "p̂₁ = .30",
                            "p̂₂ = .20",
                            "p̂₁−p̂₂ = .30−.20",
                            "= .10"
                        ],

                        "The observed hit proportion is ten percentage points higher in group 1."
                    ),

                    formula(
                        "Relative Proportion Change",

                        "Relative change = (p̂₁−p̂₂)/p̂₂",

                        "Express the difference relative to a nonzero comparison-group proportion.",

                        [
                            ["p̂₁", "Group 1 observed proportion"],
                            ["p̂₂", "Reference-group observed proportion"]
                        ],

                        "Compare .30 with reference proportion .20.",

                        [
                            "Difference = .30−.20 = .10",
                            "Relative change = .10/.20",
                            "= .50"
                        ],

                        "Group 1's observed proportion is 50% higher relative to group 2."
                    )
                ],

                "Do not interpret a difference of .10 as automatically meaning a 10% relative increase."
            )
        },


        /* ==========================================
           6.6 — TWO-PROPORTION CI
        ========================================== */

        {
            id: "u06-two-proportion-ci",

            number: "6.6",

            title: "Two-Proportion Confidence Intervals",

            icon: "Δp ±",

            theme: "Baseball Analytics",

            explanation: `
A two-proportion confidence interval estimates the population difference p₁−p₂.

The ordinary normal-based interval uses an unpooled standard error.

SE = √[p̂₁(1−p̂₁)/n₁ + p̂₂(1−p̂₂)/n₂].

The confidence interval is:

(p̂₁−p̂₂) ± z*SE.

Each sample proportion estimates its own population probability.

We do not assume the two population probabilities are equal when constructing this interval.

Check independent observations, independent groups and sufficient observed successes and failures in each group.

If the interval contains zero, a zero population difference is compatible with the interval.

If both endpoints are positive, the interval supports a positive population difference.

If both endpoints are negative, it supports a negative population difference.

The ordinary interval is an approximation and may perform poorly for small counts.
            `.trim(),

            example: `
Group 1:

30 hits in 100 at-bats.

p̂₁ = .30.

Group 2:

20 hits in 100 at-bats.

p̂₂ = .20.

Observed difference:

.30−.20 = .10.

Unpooled standard error:

SE = √[.30(.70)/100 + .20(.80)/100]

= √[.0021+.0016]

= √.0037

≈ .06083.

95% margin of error:

1.96(.06083)

≈ .11922.

Confidence interval:

.10 ± .11922

≈ (−.0192,.2192).

We are 95% confident that the population difference is between approximately −1.92 and 21.92 percentage points.

Zero lies inside the interval.
            `.trim(),

            remember:
                "The ordinary two-proportion confidence interval uses separate, unpooled sample proportions.",

            activity: twoCIActivity,

            questions: [

                numeric(
                    "For p̂₁=.30, p̂₂=.20 and n₁=n₂=100, calculate the unpooled standard error.",

                    Math.sqrt(.0037),

                    "SE=√[.30(.70)/100+.20(.80)/100]=√.0037≈.06083."
                ),

                mc(
                    "A 95% confidence interval for p₁−p₂ is (−.02,.22). What is the correct interpretation concerning zero?",

                    [
                        "The interval proves p₁=p₂",
                        "Zero is compatible with the interval",
                        "The interval establishes that p₁ is greater than p₂"
                    ],

                    1,

                    "The interval includes zero. It does not establish equality, but a zero difference is compatible with this interval."
                ),

                tf(
                    "The ordinary two-proportion confidence interval assumes that the two population proportions are equal and therefore pools the data.",

                    false,

                    "The confidence interval estimates a potentially nonzero population difference and uses separate sample proportions."
                )
            ],

            cheatSheet: sheet(

                "Estimate a difference between independent population proportions using an unpooled standard error.",

                [
                    "Estimate = p̂₁−p̂₂.",
                    "Use separate group proportions.",
                    "Check observed successes and failures in both groups.",
                    "Zero is the no-difference reference value.",
                    "Interpret differences in percentage points when appropriate."
                ],

                [

                    formula(
                        "Unpooled Standard Error",

                        "SE = √[p̂₁(1−p̂₁)/n₁ + p̂₂(1−p̂₂)/n₂]",

                        "Calculate the estimated standard error for an ordinary two-proportion confidence interval.",

                        [
                            ["p̂₁", "Group 1 sample proportion"],
                            ["p̂₂", "Group 2 sample proportion"],
                            ["n₁", "Group 1 sample size"],
                            ["n₂", "Group 2 sample size"]
                        ],

                        "Compare proportions .30 and .20, each based on 100 independent observations.",

                        [
                            "Group 1 term = .30(.70)/100 = .0021",
                            "Group 2 term = .20(.80)/100 = .0016",
                            "SE = √(.0021+.0016)",
                            "≈ .06083"
                        ],

                        "The estimated standard error of the difference is approximately .06083."
                    ),

                    formula(
                        "Two-Proportion Confidence Interval",

                        "CI = (p̂₁−p̂₂) ± z*SEunpooled",

                        "Estimate the population proportion difference when the normal approximation and independence conditions hold.",

                        [
                            ["p̂₁−p̂₂", "Observed proportion difference"],
                            ["z*", "Normal critical value"],
                            ["SEunpooled", "Unpooled standard error"]
                        ],

                        "Construct a 95% interval for the difference .30−.20.",

                        [
                            "Estimate = .10",
                            "z* = 1.96",
                            "SE ≈ .06083",
                            "ME ≈ 1.96(.06083) = .11922",
                            "CI = .10 ± .11922",
                            "≈ (−.0192,.2192)"
                        ],

                        "The plausible population differences include both negative and positive values, including zero."
                    )
                ],

                "Pooling the observations imposes equality and is not the standard error used for this ordinary confidence interval."
            )
        },


        /* ==========================================
           6.7 — TWO-PROPORTION TEST
        ========================================== */

        {
            id: "u06-two-proportion-test",

            number: "6.7",

            title: "Two-Proportion Hypothesis Tests",

            icon: "zΔ",

            theme: "Baseball Analytics",

            explanation: `
The conventional pooled two-proportion z-test evaluates the equality null:

H₀: p₁ = p₂.

Equivalently:

H₀: p₁−p₂ = 0.

Under this null hypothesis, both groups share one population success probability.

Estimate that common probability by pooling successes and observations:

p̂pool = (x₁+x₂)/(n₁+n₂).

The pooled null standard error is:

SE₀ = √[p̂pool(1−p̂pool)(1/n₁+1/n₂)].

The test statistic is:

z = (p̂₁−p̂₂)/SE₀.

Check the expected success and failure counts separately in each group using the pooled probability.

The standard pooled formula specifically applies to an equality null.

A hypothesized nonzero population difference may require another method.

Do not automatically use the equality-test pooled formula for every possible null difference.
            `.trim(),

            example: `
Group 1:

30 hits out of 100.

Group 2:

20 hits out of 100.

H₀: p₁−p₂ = 0.

Hₐ: p₁−p₂ ≠ 0.

Pooled proportion:

p̂pool = (30+20)/(100+100)

= 50/200

= .25.

Pooled standard error:

SE₀ = √[.25(.75)(1/100+1/100)]

= √.00375

≈ .06124.

Test statistic:

z = (.30−.20)/.06124

≈ 1.633.

Two-sided p-value:

≈ .1025.

At α=.05, fail to reject H₀.

There is insufficient evidence that the two population hit proportions differ.
            `.trim(),

            remember:
                "Pool for the conventional two-proportion equality test because H₀ assumes a common population probability.",

            activity: twoTestActivity,

            questions: [

                numeric(
                    "Group 1 has 30 successes out of 100. Group 2 has 20 successes out of 100. Calculate the pooled proportion.",

                    .25,

                    "p̂pool=(30+20)/(100+100)=50/200=.25."
                ),

                numeric(
                    "For p̂pool=.25 and n₁=n₂=100, calculate the pooled null standard error.",

                    Math.sqrt(.00375),

                    "SE₀=√[.25(.75)(.01+.01)]=√.00375≈.06124."
                ),

                mc(
                    "Why do we pool the sample proportions for the conventional equality test?",

                    [
                        "The sample proportions are always identical",
                        "H₀ assumes the two population proportions are equal",
                        "Pooling guarantees statistical significance"
                    ],

                    1,

                    "Under H₀:p₁=p₂, there is a common population success probability that can be estimated using both samples."
                )
            ],

            cheatSheet: sheet(

                "The pooled two-proportion z-test evaluates whether independent population proportions are equal.",

                [
                    "H₀:p₁−p₂=0.",
                    "Pool successes and total observations.",
                    "Check pooled expected counts in both groups.",
                    "Use the pooled null standard error.",
                    "Calculate the appropriate normal tail probability.",
                    "Nonzero null differences need separate consideration."
                ],

                [

                    formula(
                        "Pooled Proportion",

                        "p̂pool = (x₁+x₂)/(n₁+n₂)",

                        "Estimate the common population probability under an equality null.",

                        [
                            ["x₁", "Group 1 observed successes"],
                            ["x₂", "Group 2 observed successes"],
                            ["n₁", "Group 1 sample size"],
                            ["n₂", "Group 2 sample size"]
                        ],

                        "There are 30 hits in group 1 and 20 in group 2, each containing 100 observations.",

                        [
                            "Combined successes = 30+20 = 50",
                            "Combined observations = 100+100 = 200",
                            "p̂pool = 50/200",
                            "= .25"
                        ],

                        "The estimated common success probability under H₀ is 25%."
                    ),

                    formula(
                        "Pooled Null Standard Error",

                        "SE₀ = √[p̂pool(1−p̂pool)(1/n₁+1/n₂)]",

                        "Calculate the standard error for the conventional two-proportion equality test.",

                        [
                            ["p̂pool", "Pooled sample proportion"],
                            ["n₁", "Group 1 sample size"],
                            ["n₂", "Group 2 sample size"]
                        ],

                        "The pooled proportion is .25 and both samples have size 100.",

                        [
                            "p̂pool = .25",
                            "1−p̂pool = .75",
                            "1/n₁+1/n₂ = .01+.01",
                            "= .02",
                            "SE₀ = √[.25(.75)(.02)]",
                            "≈ .06124"
                        ],

                        "The null standard error is about .06124."
                    ),

                    formula(
                        "Two-Proportion Z Statistic",

                        "z = (p̂₁−p̂₂)/SE₀",

                        "Evaluate evidence against equality of two independent population proportions.",

                        [
                            ["p̂₁", "Group 1 observed proportion"],
                            ["p̂₂", "Group 2 observed proportion"],
                            ["SE₀", "Pooled null standard error"]
                        ],

                        "Compare .30 and .20 with pooled SE≈.06124.",

                        [
                            "Observed difference = .10",
                            "z = .10/.06124",
                            "≈ 1.633",
                            "Two-sided p-value ≈ .1025"
                        ],

                        "At α=.05, there is insufficient evidence to reject equality."
                    ),

                    formula(
                        "Pooled Expected Counts",

                        "E(successes) = nᵢp̂pool",

                        "Check expected successes under equality in each group.",

                        [
                            ["nᵢ", "Sample size of group i"],
                            ["p̂pool", "Pooled proportion"]
                        ],

                        "Both groups have n=100 and p̂pool=.25.",

                        [
                            "Expected successes = 100(.25) = 25",
                            "Expected failures = 100(.75) = 75",
                            "Check each group separately."
                        ],

                        "Both groups satisfy the usual expected success-failure guideline."
                    )
                ],

                "Do not compute the pooled proportion by simply averaging two sample proportions unless the two sample sizes are equal."
            )
        },


        /* ==========================================
           6.8 — STANDARD ERROR SELECTION
        ========================================== */

        {
            id: "u06-standard-error-selection",

            number: "6.8",

            title: "Choosing the Correct Standard Error",

            icon: "SE?",

            theme: "Exam 2 Recovery",

            explanation: `
The choice of standard error is determined by what the inference procedure assumes.

ONE-PROPORTION CONFIDENCE INTERVAL:

Use p̂.

ONE-PROPORTION HYPOTHESIS TEST:

Use p₀.

TWO-PROPORTION CONFIDENCE INTERVAL:

Use p̂₁ and p̂₂ separately.

TWO-PROPORTION EQUALITY HYPOTHESIS TEST:

Use p̂pool.

The mathematical reason is that confidence intervals estimate unknown probabilities, while hypothesis tests evaluate data relative to a null model.

For a one-proportion test, the null gives a specified probability.

For a two-proportion equality test, the null gives an unknown but common probability, estimated by pooling.

For a two-proportion confidence interval, the two population proportions are not assumed equal.

A nonzero null difference does not justify using the conventional equality-test pooled formula automatically.
            `.trim(),

            example: `
Use the following baseball data.

p̂₁ = .30.

p̂₂ = .20.

n₁ = n₂ = 100.

For a one-proportion interval using group 1:

SE ≈ .04583.

For a one-proportion test of p₀=.25:

SE₀ ≈ .04330.

For a two-proportion interval:

SEunpooled ≈ .06083.

For a two-proportion equality test:

SEpooled ≈ .06124.

The same observed data can lead to different standard errors because the procedures answer different questions.
            `.trim(),

            remember:
                "Intervals estimate. Tests impose the null model. Pool only when justified by the procedure.",

            activity: standardErrorSelectionActivity,

            questions: [

                mc(
                    "Which standard error is appropriate for an ordinary confidence interval for p₁−p₂?",

                    [
                        "A pooled standard error",
                        "An unpooled standard error using both sample proportions",
                        "A standard error using only p₀"
                    ],

                    1,

                    "The interval estimates separate population proportions and does not impose their equality."
                ),

                mc(
                    "A one-proportion hypothesis test uses H₀:p=.75. The observed proportion is .80. Which probability belongs in the conventional null standard error?",

                    [
                        ".80",
                        ".775",
                        ".75"
                    ],

                    2,

                    "Use the specified null probability p₀=.75."
                ),

                tf(
                    "The standard pooled two-proportion z-test formula can automatically be applied to any nonzero hypothesized difference p₁−p₂.",

                    false,

                    "The usual pooled formula is justified by the equality null p₁=p₂. A nonzero null difference may require a different method."
                )
            ],

            cheatSheet: sheet(

                "Choose the standard error according to the target parameter and null assumptions.",

                [
                    "One-proportion CI: p̂.",
                    "One-proportion test: p₀.",
                    "Two-proportion CI: Unpooled p̂₁ and p̂₂.",
                    "Two-proportion equality test: Pooled proportion.",
                    "The standard equality-test pooling rule does not automatically extend to nonzero null differences."
                ],

                [

                    formula(
                        "One-Proportion Interval SE",

                        "√[p̂(1−p̂)/n]",

                        "Estimate uncertainty for a population proportion.",

                        [
                            ["p̂", "Observed proportion"],
                            ["n", "Sample size"]
                        ],

                        "p̂=.30 and n=100.",

                        [
                            "SE = √[.30(.70)/100]",
                            "≈ .04583"
                        ],

                        "Use the observed proportion for the interval."
                    ),

                    formula(
                        "One-Proportion Test SE",

                        "√[p₀(1−p₀)/n]",

                        "Evaluate the sampling variability under a specified null proportion.",

                        [
                            ["p₀", "Null proportion"],
                            ["n", "Sample size"]
                        ],

                        "p₀=.25 and n=100.",

                        [
                            "SE₀ = √[.25(.75)/100]",
                            "≈ .04330"
                        ],

                        "Use the null probability for the test."
                    ),

                    formula(
                        "Two-Proportion Interval SE",

                        "√[p̂₁(1−p̂₁)/n₁+p̂₂(1−p̂₂)/n₂]",

                        "Estimate uncertainty without assuming equal population proportions.",

                        [
                            ["p̂₁", "First observed proportion"],
                            ["p̂₂", "Second observed proportion"],
                            ["n₁, n₂", "Group sample sizes"]
                        ],

                        "p̂₁=.30, p̂₂=.20 and n₁=n₂=100.",

                        [
                            "SE = √[.0021+.0016]",
                            "≈ .06083"
                        ],

                        "Use unpooled estimates."
                    ),

                    formula(
                        "Two-Proportion Equality Test SE",

                        "√[p̂pool(1−p̂pool)(1/n₁+1/n₂)]",

                        "Evaluate a two-proportion equality null.",

                        [
                            ["p̂pool", "Pooled proportion"],
                            ["n₁, n₂", "Group sample sizes"]
                        ],

                        "p̂pool=.25 and n₁=n₂=100.",

                        [
                            "SE₀ = √[.25(.75)(.02)]",
                            "≈ .06124"
                        ],

                        "Use the common estimated probability imposed by H₀."
                    )
                ],

                "Do not memorize pooling as a universal rule for all two-sample procedures."
            )
        },


        /* ==========================================
           6.9 — CHI-SQUARE DISTRIBUTION
        ========================================== */

        {
            id: "u06-chi-square-distribution",

            number: "6.9",

            title: "Chi-Square Distribution",

            icon: "χ²",

            theme: "Categorical Data Analysis",

            explanation: `
The chi-square distribution is a continuous reference distribution defined by its degrees of freedom.

It takes only nonnegative values.

For small degrees of freedom, it is strongly right-skewed.

As degrees of freedom increase, its shape becomes less skewed.

For a chi-square random variable with df degrees of freedom:

Mean = df.

Variance = 2df.

Pearson's chi-square statistic measures disagreement between observed and expected counts.

χ² = Σ(O−E)²/E.

Each contribution is nonnegative because the numerator is squared.

Large chi-square values indicate greater disagreement with the null model.

For the goodness-of-fit and independence tests in this unit, p-values are calculated from the right tail.

Even though the alternative may describe any departure from the expected counts, the test statistic measures the magnitude of disagreement without a sign.
            `.trim(),

            example: `
Suppose a chi-square test produces:

χ² = 10.

df = 5.

The p-value is:

P(χ²₅ ≥ 10)

≈ .0752.

At α=.05:

Fail to reject H₀.

The observed discrepancy is not sufficiently unusual under the specified null model.
            `.trim(),

            remember:
                "For Pearson goodness-of-fit and independence tests, large chi-square values provide evidence against H₀.",

            activity: chiSquareActivity,

            questions: [

                tf(
                    "A Pearson chi-square test statistic can be negative.",

                    false,

                    "The statistic sums squared differences divided by positive expected counts, so every contribution is nonnegative."
                ),

                mc(
                    "Which area represents the p-value for a Pearson chi-square goodness-of-fit test?",

                    [
                        "The left tail below the observed statistic",
                        "Both symmetric tails",
                        "The right tail above the observed statistic"
                    ],

                    2,

                    "Large chi-square values represent greater disagreement with H₀. Use the right-tail probability."
                ),

                numeric(
                    "A chi-square distribution has five degrees of freedom. What is its theoretical mean?",

                    5,

                    "The mean of a chi-square distribution equals its degrees of freedom."
                )
            ],

            cheatSheet: sheet(

                "Chi-square distributions provide nonnegative reference statistics for categorical count inference.",

                [
                    "Support: χ²≥0.",
                    "Right-skewed, especially at low df.",
                    "Mean=df.",
                    "Variance=2df.",
                    "Goodness-of-fit and independence use right-tail p-values."
                ],

                [

                    formula(
                        "Pearson Chi-Square Statistic",

                        "χ² = Σ(O−E)²/E",

                        "Measure disagreement between observed and expected category or cell counts.",

                        [
                            ["O", "Observed count"],
                            ["E", "Expected count under H₀"],
                            ["Σ", "Sum across all categories or cells"]
                        ],

                        "One cell has observed count 30 and expected count 25.",

                        [
                            "O = 30",
                            "E = 25",
                            "Contribution = (30−25)²/25",
                            "= 25/25",
                            "= 1"
                        ],

                        "This cell contributes one unit to the overall chi-square statistic."
                    ),

                    formula(
                        "Chi-Square P-Value",

                        "p-value = P(χ²df ≥ χ²observed)",

                        "Find the right-tail probability under the relevant chi-square reference distribution.",

                        [
                            ["df", "Degrees of freedom"],
                            ["χ²observed", "Calculated test statistic"]
                        ],

                        "Observed chi-square statistic is 10 with df=5.",

                        [
                            "χ²observed = 10",
                            "df = 5",
                            "Right-tail probability ≈ .0752"
                        ],

                        "The test fails to reject H₀ at α=.05."
                    )
                ],

                "Do not double the chi-square right-tail p-value as if it were a symmetric two-sided z-test.",

                "R example:\npchisq(10, df=5, lower.tail=FALSE)"
            )
        },


        /* ==========================================
           6.10 — GOODNESS-OF-FIT
        ========================================== */

        {
            id: "u06-goodness-of-fit",

            number: "6.10",

            title: "Chi-Square Goodness-of-Fit",

            icon: "GOF",

            theme: "Warhammer Dice",

            explanation: `
A chi-square goodness-of-fit test evaluates whether the distribution of one categorical variable matches a specified probability distribution.

The null hypothesis specifies category probabilities.

The alternative states that at least one population category probability differs from its null value.

Expected counts are calculated using:

Eᵢ = npᵢ.

The specified probabilities must sum to one.

The expected counts must sum to the total sample size.

The Pearson statistic is:

χ² = Σ(Oᵢ−Eᵢ)²/Eᵢ.

For k categories with fully specified null probabilities:

df = k−1.

When model parameters are estimated from the data, the degrees of freedom may need adjustment.

A common conservative introductory guideline is that every expected count should be at least five.

Observations should be independent.

A significant result indicates that the overall observed distribution differs from the hypothesized distribution.

It does not identify every specific category difference by itself.
            `.trim(),

            example: `
A Warhammer die is rolled 120 independent times.

H₀: Each face has probability 1/6.

Hₐ: At least one face probability differs.

Observed counts:

Face 1: 30

Face 2: 24

Face 3: 18

Face 4: 16

Face 5: 17

Face 6: 15

Expected count for every face:

E = 120(1/6)

= 20.

Chi-square contributions:

(30−20)²/20 = 5.

(24−20)²/20 = .8.

(18−20)²/20 = .2.

(16−20)²/20 = .8.

(17−20)²/20 = .45.

(15−20)²/20 = 1.25.

Sum:

χ² = 8.5.

Degrees of freedom:

df = 6−1 = 5.

P-value ≈ .1307.

At α=.05, fail to reject H₀.

There is insufficient evidence that the die's outcome distribution differs from the specified uniform distribution.
            `.trim(),

            remember:
                "Goodness-of-fit compares one categorical variable with a specified population distribution.",

            activity: goodnessOfFitActivity,

            questions: [

                numeric(
                    "A fair six-sided die is rolled 120 times. What is the expected count for each face under the null hypothesis?",

                    20,

                    "E=np=120(1/6)=20."
                ),

                numeric(
                    "A goodness-of-fit test compares seven categories against fully specified null probabilities. Calculate df.",

                    6,

                    "For k fully specified categories, df=k−1=7−1=6."
                ),

                mc(
                    "Which alternative hypothesis is appropriate for a test of whether a six-sided die is fair?",

                    [
                        "Every face must have a different probability",
                        "At least one face probability differs from 1/6",
                        "The six probabilities sum to more than one"
                    ],

                    1,

                    "The alternative requires at least one departure from the fully specified fair-die probability distribution."
                )
            ],

            cheatSheet: sheet(

                "Goodness-of-fit compares observed counts of one categorical variable against specified probabilities.",

                [
                    "H₀: The population follows the specified category probabilities.",
                    "Hₐ: At least one probability differs.",
                    "Expected count = n times specified probability.",
                    "Expected counts sum to n.",
                    "df=k−1 for fully specified probabilities.",
                    "Check independence and expected counts.",
                    "Use the right-tail chi-square probability."
                ],

                [

                    formula(
                        "Goodness-of-Fit Expected Count",

                        "Eᵢ = npᵢ",

                        "Calculate the expected number of observations in category i under H₀.",

                        [
                            ["Eᵢ", "Expected count for category i"],
                            ["n", "Total observations"],
                            ["pᵢ", "Specified null probability"]
                        ],

                        "A fair die is rolled 120 times.",

                        [
                            "n = 120",
                            "pᵢ = 1/6",
                            "Eᵢ = 120(1/6)",
                            "= 20"
                        ],

                        "Each face is expected to occur 20 times under the fair-die model."
                    ),

                    formula(
                        "Goodness-of-Fit Statistic",

                        "χ² = Σ(Oᵢ−Eᵢ)²/Eᵢ",

                        "Measure the total discrepancy between observed and specified expected category counts.",

                        [
                            ["Oᵢ", "Observed count for category i"],
                            ["Eᵢ", "Expected count for category i"]
                        ],

                        "Observed dice counts are 30,24,18,16,17,15. Every expected count equals 20.",

                        [
                            "Contributions = 5, .8, .2, .8, .45, 1.25",
                            "χ² = 5+.8+.2+.8+.45+1.25",
                            "= 8.5"
                        ],

                        "The observed total discrepancy is 8.5."
                    ),

                    formula(
                        "Goodness-of-Fit Degrees of Freedom",

                        "df = k−1",

                        "Calculate degrees of freedom when all null category probabilities are specified in advance.",

                        [
                            ["k", "Number of categories"],
                            ["df", "Degrees of freedom"]
                        ],

                        "A die has six outcome categories.",

                        [
                            "k = 6",
                            "df = 6−1",
                            "= 5"
                        ],

                        "Use the chi-square reference distribution with five degrees of freedom."
                    )
                ],

                "Expected counts are based on the null probabilities, not the observed sample proportions.",

                "R example:\n" +

                "chisq.test(c(30,24,18,16,17,15), p=rep(1/6,6))"
            )
        },


        /* ==========================================
           6.11 — CHI-SQUARE INDEPENDENCE
        ========================================== */

        {
            id: "u06-chi-square-independence",

            number: "6.11",

            title: "Chi-Square Test of Independence",

            icon: "χ²",

            theme: "Baseball Analytics",

            explanation: `
The chi-square test of independence evaluates whether two categorical variables are associated in a population.

The data are organized into a contingency table.

Each row represents a category of one variable.

Each column represents a category of the other variable.

The null hypothesis states that the variables are independent.

The alternative states that the variables are associated.

Under independence, expected cell counts are:

Eᵢⱼ = (row total × column total)/grand total.

The Pearson statistic is:

χ² = Σ(Oᵢⱼ−Eᵢⱼ)²/Eᵢⱼ.

For a table with r rows and c columns:

df = (r−1)(c−1).

A large statistic indicates disagreement with independence.

Use the right-tail chi-square reference probability.

The test is an overall test of association.

It does not establish causal direction or identify all specific category differences.

The same Pearson calculation is also used for the corresponding test of homogeneity, although the sampling design and hypotheses are framed differently.
            `.trim(),

            example: `
Use the earlier hypothetical baseball dataset.

Pitcher             Hit     No hit     Total

Left-handed          30        70        100

Right-handed         20        80        100

Total                50       150        200

H₀: Pitcher handedness and hit outcome are independent.

Hₐ: They are associated.

Expected left-handed hit count:

E = (100 × 50)/200

= 25.

Expected left-handed no-hit count:

E = (100 × 150)/200

= 75.

Both rows have expected counts 25 and 75.

Chi-square contributions:

(30−25)²/25 = 1.

(70−75)²/75 = .3333.

(20−25)²/25 = 1.

(80−75)²/75 = .3333.

χ² ≈ 2.6667.

Degrees of freedom:

df = (2−1)(2−1)

= 1.

P-value ≈ .1025.

At α=.05, fail to reject H₀.

There is insufficient evidence of an association under the assumed independent-observation model.

For this 2×2 table, the uncorrected Pearson statistic equals the squared pooled two-proportion z-statistic.
            `.trim(),

            remember:
                "For independence tests, expected counts use both marginal totals, not equal division among cells.",

            activity: independenceActivity,

            questions: [

                numeric(
                    "A contingency table cell has row total 100, column total 50 and grand total 200. Calculate its expected count under independence.",

                    25,

                    "E=(100×50)/200=25."
                ),

                numeric(
                    "A chi-square independence test uses a 3×4 table. Calculate the degrees of freedom.",

                    6,

                    "df=(3−1)(4−1)=2×3=6."
                ),

                mc(
                    "What is the null hypothesis for a chi-square test of independence?",

                    [
                        "The two categorical variables are independent",
                        "All observed cell counts are equal",
                        "One categorical variable causes the other"
                    ],

                    0,

                    "The null specifies independence, which determines expected counts using the marginal distributions."
                )
            ],

            cheatSheet: sheet(

                "Chi-square independence tests assess evidence of association between two categorical variables.",

                [
                    "H₀: Variables are independent.",
                    "Hₐ: Variables are associated.",
                    "Use a contingency table of counts.",
                    "Expected counts use row and column totals.",
                    "df=(r−1)(c−1).",
                    "Use a right-tail p-value.",
                    "Association does not establish causation."
                ],

                [

                    formula(
                        "Expected Cell Count",

                        "Eᵢⱼ = (row total × column total)/grand total",

                        "Calculate the expected count of a contingency-table cell under independence.",

                        [
                            ["Eᵢⱼ", "Expected count in row i, column j"],
                            ["Row total", "Total count in the relevant row"],
                            ["Column total", "Total count in the relevant column"],
                            ["Grand total", "Total number of observations"]
                        ],

                        "The left-handed pitcher row total is 100. The hit column total is 50. Grand total is 200.",

                        [
                            "Row total = 100",
                            "Column total = 50",
                            "Grand total = 200",
                            "E = (100×50)/200",
                            "= 25"
                        ],

                        "Under independence, 25 hits are expected in the left-handed pitcher group."
                    ),

                    formula(
                        "Chi-Square Independence Statistic",

                        "χ² = Σ(Oᵢⱼ−Eᵢⱼ)²/Eᵢⱼ",

                        "Measure disagreement between observed and expected contingency-table counts.",

                        [
                            ["Oᵢⱼ", "Observed cell count"],
                            ["Eᵢⱼ", "Expected cell count under independence"]
                        ],

                        "Observed counts are 30,70,20,80. Expected counts are 25,75,25,75.",

                        [
                            "Cell 1 = 25/25 = 1",
                            "Cell 2 = 25/75 ≈ .3333",
                            "Cell 3 = 25/25 = 1",
                            "Cell 4 = 25/75 ≈ .3333",
                            "χ² ≈ 2.6667"
                        ],

                        "The observed discrepancy from independence is approximately 2.6667."
                    ),

                    formula(
                        "Independence Degrees of Freedom",

                        "df = (r−1)(c−1)",

                        "Calculate the reference distribution degrees of freedom.",

                        [
                            ["r", "Number of non-total rows"],
                            ["c", "Number of non-total columns"]
                        ],

                        "A pitcher-handedness table has two rows and two columns.",

                        [
                            "r = 2",
                            "c = 2",
                            "df = (2−1)(2−1)",
                            "= 1"
                        ],

                        "Use a chi-square distribution with one degree of freedom."
                    ),

                    formula(
                        "Relationship to Two-Proportion Z",

                        "χ² = z²",

                        "Relate an uncorrected 2×2 Pearson test to the corresponding pooled two-sided equality z-test.",

                        [
                            ["χ²", "Uncorrected Pearson statistic"],
                            ["z", "Pooled two-proportion z-statistic"]
                        ],

                        "The pooled two-proportion test produces z≈1.633.",

                        [
                            "z ≈ 1.633",
                            "χ² = z²",
                            "≈ 2.6667"
                        ],

                        "The two corresponding tests produce the same approximate two-sided p-value."
                    )
                ],

                "Do not include the row and column totals as additional cells when calculating the statistic or degrees of freedom.",

                "R example:\n" +

                "tab <- matrix(c(30,70,20,80), nrow=2, byrow=TRUE)\n" +

                "chisq.test(tab, correct=FALSE)\n\n" +

                "The correct=FALSE argument disables the continuity correction to match the ordinary Pearson calculation used here."
            )
        },


        /* ==========================================
           6.12 — ASSUMPTIONS
        ========================================== */

        {
            id: "u06-assumptions",

            number: "6.12",

            title: "Assumptions & Statistical Conclusions",

            icon: "✓?",

            theme: "Exam 2 Recovery",

            explanation: `
Inference formulas are meaningful only when their assumptions and sampling conditions are appropriate.

For independent proportion inference, observations should be independent and the sampling design should support the population conclusion.

For a one-proportion normal confidence interval, check observed successes and failures.

For a one-proportion z-test, check expected successes and failures using p₀.

For a two-proportion confidence interval, check observed success-failure counts in each group.

For a conventional two-proportion equality test, check expected counts using the pooled proportion in each group.

For chi-square inference, check expected cell or category counts.

A common conservative introductory guideline requires all expected counts to be at least five.

Some courses and reference materials use a less restrictive guideline allowing a small fraction of expected counts below five, provided none is below one.

Use the guideline specified by your instructor.

Chi-square procedures require counts of independent observations in non-overlapping categories.

A small p-value does not repair violated assumptions.

Statistical association does not establish causation.
            `.trim(),

            example: `
Compare three situations.

Situation A:

One-proportion confidence interval.

Observed successes = 8.

Observed failures = 92.

The usual normal interval guideline is not satisfied because successes are below 10.

Situation B:

One-proportion test.

n=100 and H₀:p=.50.

Expected successes = 50.

Expected failures = 50.

The null success-failure count condition is satisfied.

Situation C:

Chi-square independence test.

Expected counts are 25,75,25,75.

All are at least five.

The conservative expected-count guideline is satisfied.

In all three situations, independence and appropriate sampling remain separate requirements.
            `.trim(),

            remember:
                "Check the conditions for the procedure being used, not a generic sample-size rule.",

            activity: assumptionsActivity,

            questions: [

                mc(
                    "When checking the usual success-failure condition for a one-proportion hypothesis test, which counts should be used?",

                    [
                        "Expected counts calculated using p₀",
                        "Only observed successes",
                        "Only the total sample size"
                    ],

                    0,

                    "The normal approximation for the hypothesis test is evaluated under the specified null probability."
                ),

                tf(
                    "For a Pearson chi-square test, the expected-count condition is checked using expected counts rather than observed counts.",

                    true,

                    "Expected counts determine the quality of the chi-square reference approximation."
                ),

                mc(
                    "A chi-square independence test produces p=.002 in an observational study. Which conclusion is justified, assuming all inference conditions hold?",

                    [
                        "One variable necessarily causes the other",
                        "There is statistical evidence of an association",
                        "The probability that H₀ is true equals .002"
                    ],

                    1,

                    "The test provides evidence against independence, but does not itself establish causation."
                )
            ],

            cheatSheet: sheet(

                "Valid categorical inference requires procedure-specific count conditions and a defensible sampling design.",

                [
                    "One-proportion CI: Check observed successes and failures.",
                    "One-proportion test: Check expected counts under p₀.",
                    "Two-proportion CI: Check observed counts in each group.",
                    "Two-proportion equality test: Check pooled expected counts.",
                    "Chi-square: Check expected cell or category counts.",
                    "Check independent observations separately.",
                    "Use the instructor's expected-count convention.",
                    "Interpret evidence without claiming proof or unsupported causation."
                ],

                [],

                "A large sample or a small p-value does not automatically make an inappropriate inference procedure valid.",

                "When approximation conditions fail, consider a suitable alternative such as an exact binomial test, Wilson interval, Fisher's exact test, or another appropriate method."
            )
        },


        /* ==========================================
           6.13 — PROCEDURE SELECTION
        ========================================== */

        {
            id: "u06-procedure-selection",

            number: "6.13",

            title: "Selecting the Correct Procedure",

            icon: "⊞",

            theme: "Exam 2 Mastery",

            explanation: `
Choosing the correct inference procedure requires identifying the target parameter and research objective.

First determine the response variable type.

If the response is categorical, identify whether there is one binary population, two independent binary populations, one multicategory variable, or a contingency table of two categorical variables.

Then determine the objective.

Estimate a parameter:

Use a confidence interval.

Evaluate a hypothesis:

Use a hypothesis test.

One binary population:

Use one-proportion inference.

Two independent binary populations:

Use two-proportion inference.

One categorical variable compared against specified category probabilities:

Use chi-square goodness-of-fit.

Two categorical variables tested for association:

Use chi-square independence.

A two-by-two categorical table can sometimes be analyzed using either the corresponding pooled two-proportion equality test or the uncorrected Pearson chi-square test.

The interpretation and choice of method depend on the question and sampling design.

Numeric response variables will require the mean-based and regression procedures in later units.
            `.trim(),

            example: `
QUESTION A

Estimate the proportion of members attending exchanges.

Answer: One-proportion confidence interval.

QUESTION B

Does the attendance proportion exceed .60?

Answer: One-proportion z-test.

QUESTION C

Estimate the attendance difference between two independent groups.

Answer: Two-proportion confidence interval.

QUESTION D

Do the two groups have equal attendance proportions?

Answer: Two-proportion equality test.

QUESTION E

Does a die follow a uniform six-category distribution?

Answer: Chi-square goodness-of-fit.

QUESTION F

Is deck archetype associated with tournament experience level?

Answer: Chi-square independence.
            `.trim(),

            remember:
                "Variable type + data structure + research objective = appropriate inference procedure.",

            activity: procedureSelectionActivity,

            questions: [

                mc(
                    "A researcher wants to estimate the difference between two independently sampled population win proportions. Which method is most appropriate?",

                    [
                        "One-proportion z-test",
                        "Two-proportion confidence interval",
                        "Chi-square goodness-of-fit",
                        "One-sample t-test"
                    ],

                    1,

                    "The target is an estimated difference between two population proportions, so use a two-proportion confidence interval."
                ),

                mc(
                    "A survey measures class year and preferred MTG deck archetype for each participant. The researcher asks whether these variables are associated. Which method is appropriate?",

                    [
                        "Chi-square goodness-of-fit",
                        "One-proportion confidence interval",
                        "Chi-square independence",
                        "Paired t-test"
                    ],

                    2,

                    "Both variables are categorical, and the objective is to test association."
                ),

                mc(
                    "A game designer predicts that four categories will occur with probabilities .10, .20, .30 and .40. Observed category counts are compared against that prediction. Which test should be used?",

                    [
                        "Chi-square goodness-of-fit",
                        "Chi-square independence",
                        "Two-proportion equality test",
                        "One-sample t-test"
                    ],

                    0,

                    "One categorical variable is compared against a fully specified probability distribution."
                )
            ],

            cheatSheet: sheet(

                "Select categorical inference methods based on the parameter, data structure, and research objective.",

                [
                    "Estimate one p: One-proportion CI.",
                    "Test one p: One-proportion hypothesis test.",
                    "Estimate p₁−p₂: Two-proportion CI.",
                    "Test equality of p₁ and p₂: Pooled two-proportion z-test.",
                    "One category distribution versus specified probabilities: Goodness-of-fit.",
                    "Association between two categorical variables: Independence.",
                    "For every procedure: Check conditions, calculate, and interpret in context."
                ],

                [],

                "Do not confuse goodness-of-fit with independence simply because both use chi-square statistics.",

                "Inference workflow:\n\n" +

                "1. Identify the variables and population.\n" +

                "2. Identify the parameter or research objective.\n" +

                "3. Select the inference procedure.\n" +

                "4. Check assumptions.\n" +

                "5. Calculate the interval or test statistic.\n" +

                "6. Interpret the result in context."
            )
        }
    ]
};

export default unit06;
