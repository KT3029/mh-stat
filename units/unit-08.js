
/* ==================================================
   M.H. STAT
   UNIT 08 — SIMPLE LINEAR REGRESSION

   13 lessons
   39 mastery questions
   13 interactive activities
   Progressive formula cheat sheet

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

function mean(values) {
    return values.reduce(
        (sum, value) => sum + value, 0
    ) / values.length;
}

function sum(values) {
    return values.reduce((a, b) => a + b, 0);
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


/* ==================================================
   2. HYPOTHETICAL DATASETS
================================================== */

/*
   Reuse the baseball dataset from Unit 2.

   x = Home runs
   y = Runs batted in
*/

const baseball = [
    [10, 45],
    [15, 65],
    [20, 55],
    [30, 95],
    [35, 85],
    [40, 105]
];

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


/* Regularized incomplete beta function */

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


/* Student t distribution */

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

    return t > 0 ? 1 - tail : tail;
}

function tPValue(t, df, alternative = "two") {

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

    for (let i = 0; i < 65; i++) {

        const mid = (low + high) / 2;

        if (tCDF(mid, df) < p) {
            low = mid;
        } else {
            high = mid;
        }
    }

    return (low + high) / 2;
}


/* ==================================================
   4. LINEAR REGRESSION CALCULATIONS
================================================== */

function fitRegression(data) {

    const n = data.length;

    const xs = data.map(point => point[0]);
    const ys = data.map(point => point[1]);

    const xbar = mean(xs);
    const ybar = mean(ys);

    const sxx = sum(
        xs.map(x => (x - xbar) ** 2)
    );

    const syy = sum(
        ys.map(y => (y - ybar) ** 2)
    );

    const sxy = sum(
        data.map(
            ([x, y]) => (x - xbar) * (y - ybar)
        )
    );

    if (sxx === 0) {
        throw new Error(
            "Regression requires variation in the predictor."
        );
    }

    const b1 = sxy / sxx;
    const b0 = ybar - b1 * xbar;

    const predictions = xs.map(
        x => b0 + b1 * x
    );

    const residuals = ys.map(
        (y, i) => y - predictions[i]
    );

    const sse = sum(
        residuals.map(e => e * e)
    );

    const sst = syy;

    const ssr = Math.max(0, sst - sse);

    const r = syy > 0
        ? sxy / Math.sqrt(sxx * syy)
        : NaN;

    const r2 = sst > 0
        ? 1 - sse / sst
        : NaN;

    const df = n - 2;

    const residualSD = df > 0
        ? Math.sqrt(sse / df)
        : NaN;

    const slopeSE = residualSD / Math.sqrt(sxx);

    const interceptSE = residualSD * Math.sqrt(
        1 / n + xbar * xbar / sxx
    );

    const adjustedR2 = 1 -
        (1 - r2) * (n - 1) / (n - 2);

    return {
        n,
        xbar,
        ybar,
        sxx,
        syy,
        sxy,
        b0,
        b1,
        predictions,
        residuals,
        sse,
        sst,
        ssr,
        r,
        r2,
        df,
        residualSD,
        slopeSE,
        interceptSE,
        adjustedR2,

        predict(x) {
            return b0 + b1 * x;
        }
    };
}

const baseballFit = fitRegression(baseball);


/* Calculate squared error for any proposed line */

function squaredError(data, b0, b1) {

    return sum(
        data.map(([x, y]) => {
            const e = y - (b0 + b1 * x);
            return e * e;
        })
    );
}


/* Regression coefficient hypothesis test */

function coefficientTest(
    estimate,
    se,
    df,
    nullValue = 0,
    alternative = "two"
) {

    if (se <= 0) {
        return {
            t: NaN,
            pValue: NaN
        };
    }

    const t = (estimate - nullValue) / se;

    return {
        t,
        pValue: tPValue(t, df, alternative)
    };
}


/* Regression coefficient confidence interval */

function coefficientCI(
    estimate,
    se,
    df,
    confidence = .95
) {

    const critical = inverseT(
        (1 + confidence) / 2,
        df
    );

    const margin = critical * se;

    return {
        critical,
        margin,
        lower: estimate - margin,
        upper: estimate + margin
    };
}


/* Mean-response and individual prediction intervals */

function predictionIntervals(
    model,
    x,
    confidence = .95
) {

    const estimate = model.predict(x);

    const critical = inverseT(
        (1 + confidence) / 2,
        model.df
    );

    const h = 1 / model.n
        + (x - model.xbar) ** 2 / model.sxx;

    const meanSE =
        model.residualSD * Math.sqrt(h);

    const predictionSE =
        model.residualSD * Math.sqrt(1 + h);

    const ciMargin = critical * meanSE;
    const piMargin = critical * predictionSE;

    return {
        estimate,
        critical,
        meanSE,
        predictionSE,

        ciLower: estimate - ciMargin,
        ciUpper: estimate + ciMargin,

        piLower: estimate - piMargin,
        piUpper: estimate + piMargin
    };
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
        ([key, value]) => node.setAttribute(key, value)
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


/* Generic Cartesian coordinate system */

function axes(
    svg,
    xmin, xmax,
    ymin, ymax,
    xLabel,
    yLabel,
    height = 300
) {

    const left = 60;
    const right = 510;
    const top = 35;
    const bottom = height - 55;

    const sx = x =>
        left + (x - xmin) / (xmax - xmin)
        * (right - left);

    const sy = y =>
        bottom - (y - ymin) / (ymax - ymin)
        * (bottom - top);

    for (let i = 0; i <= 5; i++) {

        const x = xmin + (xmax - xmin) * i / 5;
        const y = ymin + (ymax - ymin) * i / 5;

        line(svg, sx(x), top, sx(x), bottom);
        line(svg, left, sy(y), right, sy(y));

        text(
            svg,
            sx(x),
            bottom + 18,
            format(x, 1),
            colors.muted,
            10
        );

        text(
            svg,
            left - 8,
            sy(y) + 4,
            format(y, 1),
            colors.muted,
            10,
            "end"
        );
    }

    line(svg, left, bottom, right, bottom, colors.muted);
    line(svg, left, top, left, bottom, colors.muted);

    text(svg, 285, height - 8, xLabel, colors.muted);

    text(
        svg, left, 17,
        yLabel, colors.muted, 11, "start"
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
   Regression scatterplot
-------------------------------------------------- */

function regressionChart(data, settings = {}) {

    const {
        b0,
        b1,
        showLine = true,
        showResiduals = false,
        showSquares = false,
        selected = null,
        predictionX = null,
        xLabel = "Home runs",
        yLabel = "RBIs"
    } = settings;

    const svg = chart(310, "Regression scatterplot");

    const xs = data.map(p => p[0]);
    const ys = data.map(p => p[1]);

    if (predictionX !== null) {
        xs.push(predictionX);
    }

    const xmin = Math.min(0, ...xs) - 1;
    const xmax = Math.max(...xs, 5) + 5;

    if (showLine) {
        ys.push(
            b0 + b1 * xmin,
            b0 + b1 * xmax
        );
    }

    const ymin = Math.min(0, ...ys) - 5;
    const ymax = Math.max(...ys, 10) + 10;

    const { sx, sy } = axes(
        svg,
        xmin, xmax,
        ymin, ymax,
        xLabel, yLabel,
        310
    );

    if (showLine) {

        line(
            svg,
            sx(xmin),
            sy(b0 + b1 * xmin),
            sx(xmax),
            sy(b0 + b1 * xmax),
            colors.purple,
            3
        );
    }

    data.forEach(([x, y], i) => {

        const predicted = b0 + b1 * x;

        if (showLine && showResiduals) {

            if (showSquares) {

                const size = Math.abs(
                    sy(y) - sy(predicted)
                );

                svg.append(svgEl("rect", {
                    x: sx(x),
                    y: Math.min(sy(y), sy(predicted)),
                    width: size,
                    height: size,
                    fill: colors.red,
                    "fill-opacity": .12,
                    stroke: colors.red,
                    "stroke-opacity": .5
                }));
            }

            line(
                svg,
                sx(x), sy(y),
                sx(x), sy(predicted),
                colors.red, 2, true
            );

            dot(
                svg,
                sx(x),
                sy(predicted),
                colors.purple,
                3
            );
        }

        dot(
            svg,
            sx(x), sy(y),
            selected === i ? colors.amber : colors.text,
            selected === i ? 7 : 5
        );
    });

    if (predictionX !== null && showLine) {

        const prediction = b0 + b1 * predictionX;

        dot(
            svg,
            sx(predictionX),
            sy(prediction),
            colors.green,
            7
        );

        line(
            svg,
            sx(predictionX),
            sy(prediction),
            sx(predictionX),
            sy(ymin),
            colors.green,
            1.5,
            true
        );

        text(
            svg,
            sx(predictionX),
            sy(prediction) - 12,
            `ŷ=${format(prediction, 2)}`,
            colors.green
        );
    }

    return svg;
}


/* --------------------------------------------------
   Residual diagnostic plot
-------------------------------------------------- */

function residualChart(points, label = "Residual plot") {

    const svg = chart(290, label);

    const xs = points.map(p => p[0]);
    const ys = points.map(p => p[1]);

    const bound = Math.max(
        1,
        ...ys.map(Math.abs)
    ) * 1.2;

    const { sx, sy } = axes(
        svg,
        Math.min(...xs) - 1,
        Math.max(...xs) + 1,
        -bound,
        bound,
        "Fitted values",
        "Residuals",
        290
    );

    line(
        svg,
        sx(Math.min(...xs) - 1),
        sy(0),
        sx(Math.max(...xs) + 1),
        sy(0),
        colors.muted,
        2,
        true
    );

    points.forEach(([x, y]) => {
        dot(svg, sx(x), sy(y), colors.purple);
    });

    return svg;
}


/* Illustrative Q-Q plots */

function qqChart(kind = "normal") {

    const theoretical = [
        -1.73, -1.13, -.76, -.47, -.15,
        .15, .47, .76, 1.13, 1.73
    ];

    const observed = theoretical.map((x, i) => {

        if (kind === "heavy") {
            return x + .25 * x * x * x;
        }

        if (kind === "skew") {
            return Math.exp(x * .65) - 1;
        }

        return x + Math.sin(i * 2) * .07;
    });

    const svg = chart(290, "Normal Q-Q plot");

    const bound = Math.max(
        2,
        ...observed.map(Math.abs)
    ) + .4;

    const { sx, sy } = axes(
        svg,
        -2, 2,
        -bound, bound,
        "Theoretical normal quantiles",
        "Observed residual quantiles",
        290
    );

    line(
        svg,
        sx(-2), sy(-2),
        sx(2), sy(2),
        colors.muted,
        1.5,
        true
    );

    theoretical.forEach((x, i) => {

        dot(
            svg,
            sx(x),
            sy(observed[i]),
            colors.purple
        );
    });

    return svg;
}


/* --------------------------------------------------
   t-distribution with shaded p-value
-------------------------------------------------- */

function tChart(t, df, alternative = "two") {

    const bound = Math.max(4, Math.abs(t) + 1);

    const svg = chart(270, "Regression t-test");

    const left = 45;
    const right = 505;
    const bottom = 210;
    const top = 35;

    const maxDensity = tPDF(0, df) * 1.12;

    const sx = x =>
        left + (x + bound) / (2 * bound)
        * (right - left);

    const sy = x =>
        bottom - tPDF(x, df)
        / maxDensity * (bottom - top);

    function shade(a, b) {

        if (b <= a) return;

        let d = `M${sx(a)} ${bottom} `;

        for (let i = 0; i <= 160; i++) {

            const x = a + (b - a) * i / 160;

            d += `L${sx(x)} ${sy(x)} `;
        }

        d += `L${sx(b)} ${bottom} Z`;

        svg.append(svgEl("path", {
            d,
            fill: colors.red,
            "fill-opacity": .5
        }));
    }

    if (alternative === "two") {

        shade(-bound, -Math.abs(t));
        shade(Math.abs(t), bound);

    } else if (alternative === "left") {

        shade(-bound, t);

    } else {

        shade(t, bound);
    }

    const points = Array.from(
        { length: 401 },
        (_, i) => -bound + 2 * bound * i / 400
    );

    const d = points.map(
        (x, i) =>
            `${i === 0 ? "M" : "L"}${sx(x)} ${sy(x)}`
    ).join(" ");

    svg.append(svgEl("path", {
        d,
        fill: "none",
        stroke: colors.purple,
        "stroke-width": 3
    }));

    line(svg, left, bottom, right, bottom, colors.muted);

    for (let i = 0; i <= 8; i++) {

        const x = -bound + 2 * bound * i / 8;

        text(
            svg,
            sx(x), bottom + 18,
            format(x, 1),
            colors.muted, 10
        );
    }

    line(
        svg,
        sx(t), top,
        sx(t), bottom,
        colors.amber,
        2,
        true
    );

    text(
        svg,
        sx(t), 23,
        `t=${format(t, 3)}`,
        colors.amber
    );

    text(
        svg, 270, 15,
        `t-distribution: df=${df}`,
        colors.text
    );

    text(
        svg, 270, 258,
        "Standardized coefficient test statistic",
        colors.muted
    );

    return svg;
}


/* --------------------------------------------------
   Confidence interval diagram
-------------------------------------------------- */

function coefficientIntervalChart(
    estimate,
    lower,
    upper
) {

    const svg = chart(
        170,
        "Regression coefficient confidence interval"
    );

    const xmin = Math.min(0, lower) - .3;
    const xmax = Math.max(0, upper) + .3;

    const sx = x =>
        45 + (x - xmin) / (xmax - xmin) * 460;

    line(
        svg,
        sx(0), 25,
        sx(0), 125,
        colors.amber, 2, true
    );

    text(
        svg, sx(0), 18,
        "Zero", colors.amber
    );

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

    line(svg, 45, 125, 505, 125, colors.muted);

    text(
        svg, 270, 160,
        "Population slope",
        colors.muted
    );

    return svg;
}


/* --------------------------------------------------
   Confidence and prediction bands
-------------------------------------------------- */

function predictionBandChart(
    data,
    model,
    inputX,
    confidence = .95
) {

    const svg = chart(
        340,
        "Confidence and prediction intervals"
    );

    const xs = data.map(p => p[0]);

    const xmin = Math.min(...xs) - 5;
    const xmax = Math.max(...xs) + 5;

    const points = Array.from(
        { length: 101 },
        (_, i) => {

            const x =
                xmin + (xmax - xmin) * i / 100;

            return {
                x,
                ...predictionIntervals(
                    model, x, confidence
                )
            };
        }
    );

    const ys = [
        ...data.map(p => p[1]),
        ...points.map(p => p.piLower),
        ...points.map(p => p.piUpper)
    ];

    const ymin = Math.min(...ys) - 5;
    const ymax = Math.max(...ys) + 5;

    const { sx, sy } = axes(
        svg,
        xmin, xmax,
        ymin, ymax,
        "Home runs",
        "RBIs",
        340
    );

    function drawBand(
        upperKey,
        lowerKey,
        color,
        opacity
    ) {

        const upper = points.map(
            (p, i) =>
                `${i === 0 ? "M" : "L"}` +
                `${sx(p.x)} ${sy(p[upperKey])}`
        ).join(" ");

        const lower = [...points].reverse().map(
            p => `L${sx(p.x)} ${sy(p[lowerKey])}`
        ).join(" ");

        svg.append(svgEl("path", {
            d: upper + " " + lower + " Z",
            fill: color,
            "fill-opacity": opacity,
            stroke: color,
            "stroke-width": 1
        }));
    }

    drawBand(
        "piUpper",
        "piLower",
        colors.blue,
        .15
    );

    drawBand(
        "ciUpper",
        "ciLower",
        colors.purple,
        .3
    );

    line(
        svg,
        sx(xmin), sy(model.predict(xmin)),
        sx(xmax), sy(model.predict(xmax)),
        colors.purple, 3
    );

    data.forEach(([x, y]) => {
        dot(svg, sx(x), sy(y), colors.text, 4);
    });

    const result = predictionIntervals(
        model, inputX, confidence
    );

    line(
        svg,
        sx(inputX), sy(result.piLower),
        sx(inputX), sy(result.piUpper),
        colors.blue, 3
    );

    line(
        svg,
        sx(inputX), sy(result.ciLower),
        sx(inputX), sy(result.ciUpper),
        colors.purple, 5
    );

    dot(
        svg,
        sx(inputX),
        sy(result.estimate),
        colors.green, 6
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


/* ==================================================
   6. ACTIVITY BUILDERS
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

        container.append(
            controls,
            visual,
            output
        );

        redraw();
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

function alternativeSymbol(value) {

    return {
        two: "≠",
        left: "<",
        right: ">"
    }[value];
}

function decisionText(p, alpha = .05) {

    if (!Number.isFinite(p)) {
        return "The test statistic is undefined.";
    }

    return p <= alpha
        ? `Reject H₀ at α=${alpha}.`
        : `Fail to reject H₀ at α=${alpha}.`;
}

function displayP(p) {

    return p < .0001
        ? p.toExponential(3)
        : p.toFixed(4);
}


/* ==================================================
   7. INTERACTIVE ACTIVITIES
================================================== */


/* --------------------------------------------------
   8.1 — Regression foundations
-------------------------------------------------- */

const foundationsActivity = choiceActivity(

    "Identify the Predictor and Response",

    "Select a hypothetical research question and identify what is being predicted.",

    [
        {
            label: "Baseball performance",

            chart: () => regressionChart(baseball, {
                b0: baseballFit.b0,
                b1: baseballFit.b1
            }),

            explanation:
                "Research question: Can home runs help predict RBIs?\n\n" +

                "Explanatory variable X: Home runs.\n" +
                "Response variable Y: RBIs.\n\n" +

                "Both variables are numerical.\n\n" +

                "Simple linear regression describes a linear relationship and predicts the response from one predictor."
        },

        {
            label: "Basketball training",

            explanation:
                "Research question: Does practice time predict free-throw percentage?\n\n" +

                "Explanatory variable X: Practice hours.\n" +
                "Response variable Y: Free-throw percentage.\n\n" +

                "A fitted association does not by itself prove that additional practice causes the observed difference."
        },

        {
            label: "Football statistics",

            explanation:
                "Research question: Can passing attempts predict passing yards?\n\n" +

                "Explanatory variable X: Passing attempts.\n" +
                "Response variable Y: Passing yards.\n\n" +

                "The slope describes how predicted yards change as attempts increase."
        },

        {
            label: "Reverse the variables",

            explanation:
                "Predicting RBIs from home runs and predicting home runs from RBIs are different regression problems.\n\n" +

                "Correlation is symmetric, but regression distinguishes the predictor and the response."
        }
    ]
);


/* --------------------------------------------------
   8.2 — Linear regression models
-------------------------------------------------- */

const modelActivity = calculatorActivity(

    "Build a Regression Model",

    "Change the estimated intercept, slope and predictor value.",

    [
        slider("b0", "Intercept", 0, 60, 25),

        slider("b1", "Slope", -1, 4, 2, .1),

        slider("x", "Home runs", 0, 50, 30)
    ],

    ({ b0, b1, x }, visual, output) => {

        const predicted = b0 + b1 * x;

        visual.append(

            regressionChart(baseball, {
                b0,
                b1,
                predictionX: x
            })
        );

        output.textContent =
            "Population model:\n" +

            "Y = β₀ + β₁X + ε\n\n" +

            "Proposed fitted equation:\n" +

            `ŷ = ${b0} ${b1 < 0 ? "−" : "+"} ${Math.abs(b1)}x\n\n` +

            `At x=${x}:\n` +

            `ŷ = ${b0} + (${b1})(${x})\n` +

            `= ${format(predicted)} RBIs\n\n` +

            "The population coefficients β₀ and β₁ are unknown parameters. The fitted coefficients b₀ and b₁ are estimates calculated from sample data.\n\n" +

            "The adjustable line is a proposed model, not necessarily the least squares solution." +

            (
                predicted < 0
                    ? "\n\nWarning: This model produces an unrealistic negative prediction."
                    : ""
            );
    }
);


/* --------------------------------------------------
   8.3 — Slope and intercept
-------------------------------------------------- */

const coefficientsActivity = calculatorActivity(

    "Interpret the Regression Coefficients",

    "Predict RBIs using a hypothetical regression equation. Explore how changing each coefficient affects the model.",

    [
        slider("b0", "Intercept", 0, 50, 25),

        slider("b1", "Slope", -1, 3, 2, .1),

        slider("x", "Home runs", 0, 50, 30)
    ],

    ({ b0, b1, x }, visual, output) => {

        visual.append(

            regressionChart(baseball, {
                b0,
                b1,
                predictionX: x
            })
        );

        const interpretation = b1 === 0

            ? "The predicted response does not change as home runs increase."

            : `Each additional home run is associated with ${Math.abs(b1)} ${b1 > 0 ? "more" : "fewer"} predicted RBIs.`;

        output.textContent =
            `Intercept b₀=${b0}\n\n` +

            `Predicted RBIs at zero home runs: ${b0}\n\n` +

            `Slope b₁=${b1} RBIs per home run\n\n` +

            interpretation +

            `\n\nPrediction at ${x} home runs:\n` +

            `ŷ=${format(b0 + b1 * x)} RBIs\n\n` +

            "The intercept may have limited practical meaning when zero is outside the range of observed predictors.";
    }
);


/* --------------------------------------------------
   8.4 — Predictions and residuals
-------------------------------------------------- */

const residualActivity = calculatorActivity(

    "Calculate an Individual Residual",

    "Choose one player from the hypothetical baseball dataset and compare the observed outcome with the least squares prediction.",

    [
        slider(
            "player",
            "Observation number",
            1, baseball.length, 4
        )
    ],

    ({ player }, visual, output) => {

        const i = player - 1;

        const [x, y] = baseball[i];

        const predicted = baseballFit.predict(x);

        const residual = y - predicted;

        visual.append(

            regressionChart(baseball, {
                b0: baseballFit.b0,
                b1: baseballFit.b1,
                showResiduals: true,
                selected: i
            }),

            dataTable(
                ["Quantity", "Value"],

                [
                    ["Home runs", x],
                    ["Observed RBIs", y],
                    ["Predicted RBIs", predicted],
                    ["Residual", residual]
                ]
            )
        );

        output.textContent =
            `Fitted equation:\n` +

            `ŷ=${format(baseballFit.b0)} + ${format(baseballFit.b1)}x\n\n` +

            `Observed y=${y}\n` +

            `Predicted ŷ=${format(predicted)}\n\n` +

            "Residual = observed − predicted\n" +

            `e=${y}−${format(predicted)}\n` +

            `=${format(residual)} RBIs\n\n` +

            (
                residual > 0

                    ? "The model underestimated the observed response."

                    : residual < 0

                        ? "The model overestimated the observed response."

                        : "The model predicted this observation exactly."
            );
    }
);


/* --------------------------------------------------
   8.5 — Least squares laboratory
-------------------------------------------------- */

function leastSquaresActivity(container) {

    container.append(

        el("h3", "Find the Best-Fitting Line"),

        el(
            "p",
            "Adjust the slope and intercept to minimize the sum of squared residuals. Then compare your solution with the calculated least squares line."
        )
    );

    const controls = el(
        "div",
        undefined,
        "activity-controls"
    );

    const interceptLabel = el("label");
    const slopeLabel = el("label");

    const intercept = document.createElement("input");

    intercept.type = "range";
    intercept.min = 0;
    intercept.max = 60;
    intercept.step = .01;
    intercept.value = 10;
    intercept.style.width = "100%";

    intercept.setAttribute(
        "aria-label",
        "Regression intercept"
    );

    const slope = document.createElement("input");

    slope.type = "range";
    slope.min = 0;
    slope.max = 4;
    slope.step = .001;
    slope.value = 2.5;
    slope.style.width = "100%";

    slope.setAttribute(
        "aria-label",
        "Regression slope"
    );

    const visual = el("div");
    const output = activityOutput();

    let showSquares = false;

    let exactFit = false;

    function redraw() {

        const b0 = exactFit
            ? baseballFit.b0
            : Number(intercept.value);

        const b1 = exactFit
            ? baseballFit.b1
            : Number(slope.value);

        const sse = squaredError(baseball, b0, b1);

        interceptLabel.textContent =
            `Intercept: ${format(b0, 3)}`;

        slopeLabel.textContent =
            `Slope: ${format(b1, 4)}`;

        visual.replaceChildren(

            regressionChart(baseball, {
                b0,
                b1,
                showResiduals: true,
                showSquares
            })
        );

        output.textContent =
            `Proposed model:\n` +

            `ŷ=${format(b0, 3)} + ${format(b1, 4)}x\n\n` +

            `Current SSE=${format(sse)}\n\n` +

            `Minimum possible SSE=${format(baseballFit.sse)}\n\n` +

            `Additional squared error=${format(Math.max(0, sse - baseballFit.sse))}\n\n` +

            (
                Math.abs(sse - baseballFit.sse) < .01

                    ? "You have reached the least squares solution."

                    : "Try adjusting both coefficients to reduce the squared prediction errors."
            );
    }

    intercept.addEventListener("input", () => {
        exactFit = false;
        redraw();
    });

    slope.addEventListener("input", () => {
        exactFit = false;
        redraw();
    });

    controls.append(

        activityButton(
            "Calculate least squares line",
            () => {

                intercept.value = baseballFit.b0;
                slope.value = baseballFit.b1;

                exactFit = true;

                redraw();
            }
        ),

        activityButton(
            "Toggle squared residuals",
            () => {
                showSquares = !showSquares;
                redraw();
            }
        ),

        activityButton(
            "Reset",
            () => {
                intercept.value = 10;
                slope.value = 2.5;
                showSquares = false;
                exactFit = false;
                redraw();
            }
        )
    );

    container.append(
        interceptLabel,
        intercept,
        slopeLabel,
        slope,
        controls,
        visual,
        output
    );

    redraw();
}


/* --------------------------------------------------
   8.6 — Correlation and R²
-------------------------------------------------- */

const correlationActivity = calculatorActivity(

    "Relationship Strength Laboratory",

    "Adjust the noise and direction of a hypothetical numerical relationship. Compare correlation and R².",

    [
        slider("slope", "Relationship slope", -3, 3, 2, .25),

        slider("noise", "Noise multiplier", 0, 5, 1, .25)
    ],

    ({ slope, noise }, visual, output) => {

        const errors = [
            -4, 7, -6, 3, -5,
            8, -3, 5, -7, 2
        ];

        const data = errors.map(
            (error, i) => {

                const x = 5 + i * 4;

                return [
                    x,
                    120 + slope * x + noise * error
                ];
            }
        );

        const fit = fitRegression(data);

        visual.append(

            regressionChart(data, {
                b0: fit.b0,
                b1: fit.b1,
                xLabel: "Predictor X",
                yLabel: "Response Y"
            })
        );

        if (!Number.isFinite(fit.r2)) {

            output.textContent =
                "The response is constant.\n\n" +

                "Correlation and R² are undefined because the total response variation is zero.";

            return;
        }

        output.textContent =
            `Correlation r=${format(fit.r)}\n\n` +

            `Coefficient of determination R²=${format(fit.r2)}\n\n` +

            `r²=${format(fit.r * fit.r)}\n\n` +

            `Explained variation=${format(fit.r2 * 100, 2)}%\n\n` +

            `Unexplained variation=${format((1 - fit.r2) * 100, 2)}%\n\n` +

            "Correlation describes direction and strength of linear association.\n\n" +

            "R² describes the proportion of observed response variation explained by the fitted model. It does not describe the direction of the relationship.";
    }
);


/* --------------------------------------------------
   8.7 — Regression assumptions
-------------------------------------------------- */

const assumptionsActivity = choiceActivity(

    "Check the Regression Model",

    "Explore the four classical conditions used for simple linear regression inference.",

    [
        {
            label: "Linearity",

            chart: () => {

                const data = Array.from(
                    { length: 12 },

                    (_, i) => [
                        i + 1,
                        20 + (i - 5.5) ** 2
                    ]
                );

                const fit = fitRegression(data);

                return regressionChart(data, {
                    b0: fit.b0,
                    b1: fit.b1,
                    xLabel: "Predictor",
                    yLabel: "Response"
                });
            },

            explanation:
                "The conditional mean response should follow an approximately linear relationship with the predictor.\n\n" +

                "A curved scatterplot or systematic residual pattern suggests a straight line may be inappropriate."
        },

        {
            label: "Independence",

            explanation:
                "Errors should be independent under the classical model.\n\n" +

                "Repeated measurements from the same athlete, clustered observations and time-dependent measurements may violate this assumption.\n\n" +

                "Independence is primarily evaluated using study design."
        },

        {
            label: "Equal variance",

            chart: () => residualChart(
                Array.from(
                    { length: 16 },
                    (_, i) => [
                        10 + i,
                        (i % 2 === 0 ? 1 : -1)
                        * (.2 + i * .15)
                    ]
                )
            ),

            explanation:
                "The error variance should remain approximately constant across predictor values.\n\n" +

                "A funnel-shaped residual plot suggests heteroscedasticity, or nonconstant error variance."
        },

        {
            label: "Normal errors",

            chart: () => qqChart("normal"),

            explanation:
                "The classical small-sample t and F inference procedures assume normally distributed errors.\n\n" +

                "A normal Q-Q plot helps investigate this assumption.\n\n" +

                "The predictor itself does not have to be normally distributed."
        }
    ]
);


/* --------------------------------------------------
   8.8 — Residual analysis
-------------------------------------------------- */

const diagnosticPatterns = {

    random: [
        .3, -.6, .7, -.3, .5,
        -.7, .2, .6, -.5, .4,
        -.2, .5, -.6, .1, -.3
    ],

    curved: Array.from(
        { length: 15 },
        (_, i) => 2.1 * ((i - 7) / 7) ** 2 - .7
    ),

    funnel: [
        .1, -.1, .15, -.2, .3,
        -.4, .5, -.7, .8, -1,
        1.2, -1.4, 1.6, -1.7, 1.9
    ],

    outlier: [
        .3, -.3, .4, -.2, .2,
        -.4, .5, 2.1, -.4, .1,
        -.4, .3, -.2, .2, -.3
    ]
};

function patternChart(name) {

    return residualChart(
        diagnosticPatterns[name].map(
            (value, i) => [20 + i * 5, value]
        )
    );
}

const diagnosticsActivity = choiceActivity(

    "Residual Diagnostic Laboratory",

    "Select a diagnostic pattern and identify which regression assumption may be questionable. These plots are illustrative.",

    [
        {
            label: "Random scatter",

            chart: () => patternChart("random"),

            explanation:
                "Residuals fluctuate around zero with reasonably constant spread.\n\n" +

                "This is consistent with linearity and constant variance, but does not prove that every assumption holds."
        },

        {
            label: "Curved pattern",

            chart: () => patternChart("curved"),

            explanation:
                "The residuals show a systematic curved pattern.\n\n" +

                "The fitted line may be missing a nonlinear relationship."
        },

        {
            label: "Funnel pattern",

            chart: () => patternChart("funnel"),

            explanation:
                "Residual spread increases with fitted values.\n\n" +

                "The constant-variance assumption may be violated."
        },

        {
            label: "Outlier",

            chart: () => patternChart("outlier"),

            explanation:
                "An observation has an unusually large residual.\n\n" +

                "Investigate the observation and its potential influence before taking action."
        },

        {
            label: "Normal Q-Q plot",

            chart: () => qqChart("normal"),

            explanation:
                "Residual quantiles approximately follow a straight reference line.\n\n" +

                "This is consistent with approximately normal errors."
        },

        {
            label: "Heavy-tailed Q-Q plot",

            chart: () => qqChart("heavy"),

            explanation:
                "The tails deviate systematically from the reference line.\n\n" +

                "The residual distribution may have heavier tails than a normal distribution."
        },

        {
            label: "Skewed Q-Q plot",

            chart: () => qqChart("skew"),

            explanation:
                "The residual quantiles display systematic asymmetry relative to the reference line.\n\n" +

                "The error distribution may be skewed."
        }
    ]
);


/* --------------------------------------------------
   8.9 — Outliers, leverage and influence
-------------------------------------------------- */

function influenceActivity(container) {

    container.append(

        el("h3", "The Influential Player Experiment"),

        el(
            "p",
            "Add an observation to the original baseball dataset and compare the fitted regression coefficients."
        )
    );

    const controls = el(
        "div",
        undefined,
        "activity-controls"
    );

    const visual = el("div");
    const output = activityOutput();

    function analyze(extra, description) {

        const data = extra
            ? [...baseball, extra]
            : [...baseball];

        const fit = fitRegression(data);

        visual.replaceChildren(

            regressionChart(data, {
                b0: fit.b0,
                b1: fit.b1,
                selected: extra ? data.length - 1 : null
            }),

            dataTable(

                ["Quantity", "Original", "Modified"],

                [
                    ["Intercept", baseballFit.b0, fit.b0],

                    ["Slope", baseballFit.b1, fit.b1],

                    ["Correlation", baseballFit.r, fit.r],

                    ["R²", baseballFit.r2, fit.r2]
                ]
            )
        );

        let extraDetails = "";

        if (extra) {

            const [x, y] = extra;

            const leverage =
                1 / fit.n
                + (x - fit.xbar) ** 2 / fit.sxx;

            const residual = y - fit.predict(x);

            const cook =
                fit.residualSD > 0 && leverage < 1

                    ? residual * residual
                        / (2 * fit.residualSD ** 2)
                        * leverage
                        / (1 - leverage) ** 2

                    : NaN;

            extraDetails =
                `\n\nAdded observation: (${x}, ${y})\n` +

                `Leverage=${format(leverage)}\n` +

                `Residual=${format(residual)}\n` +

                `Cook's distance=${format(cook)}\n\n` +

                `Slope change=${format(fit.b1 - baseballFit.b1)}`;
        }

        output.textContent =
            description + extraDetails +

            "\n\nAn unusual observation is not automatically a mistake. Influence is assessed by how strongly it changes the fitted model.";
    }

    controls.append(

        activityButton(
            "Original dataset",
            () => analyze(
                null,
                "The original six hypothetical players."
            )
        ),

        activityButton(
            "Large response residual",
            () => analyze(
                [25, 140],
                "An observation near the center of the predictor distribution has an unusually high response."
            )
        ),

        activityButton(
            "High leverage, follows trend",
            () => analyze(
                [65, baseballFit.predict(65)],
                "An observation far from the average predictor value follows the original fitted trend."
            )
        ),

        activityButton(
            "High leverage, breaks trend",
            () => analyze(
                [65, 40],
                "An observation with an unusual predictor value and a response that departs from the original trend may substantially change the regression line."
            )
        )
    );

    container.append(
        controls,
        visual,
        output
    );

    analyze(
        null,
        "The original six hypothetical players."
    );
}


/* --------------------------------------------------
   8.10 — Regression hypothesis tests
-------------------------------------------------- */

const slopeTestActivity = calculatorActivity(

    "Is the Regression Slope Significant?",

    "Adjust hypothetical coefficient estimates, standard errors and sample sizes. Test a population regression slope.",

    [
        slider("b1", "Estimated slope", -3, 4, 2, .1),

        slider("se", "Slope standard error", .1, 2, .5, .1),

        slider("n", "Sample size", 5, 100, 22),

        slider("nullValue", "Hypothesized slope", -2, 2, 0, .5),

        alternativeOptions
    ],

    ({ b1, se, n, nullValue, alternative }, visual, output) => {

        const df = n - 2;

        const result = coefficientTest(
            b1, se, df,
            nullValue,
            alternative
        );

        visual.append(
            tChart(result.t, df, alternative)
        );

        output.textContent =
            `H₀: β₁=${nullValue}\n` +

            `Hₐ: β₁ ${alternativeSymbol(alternative)} ${nullValue}\n\n` +

            `Estimated slope=${b1}\n` +

            `Slope SE=${se}\n\n` +

            `df=${n}−2=${df}\n\n` +

            `t=(${b1}−${nullValue})/${se}\n` +

            `=${format(result.t)}\n\n` +

            `P-value=${displayP(result.pValue)}\n\n` +

            decisionText(result.pValue) +

            "\n\nA significant nonzero slope supports a linear association under the model assumptions. It does not automatically establish causation.";
    }
);


/* --------------------------------------------------
   8.11 — Coefficient confidence intervals
-------------------------------------------------- */

const coefficientCIActivity = calculatorActivity(

    "Estimate the Population Slope",

    "Change the estimated slope, standard error, sample size and confidence level.",

    [
        slider("b1", "Estimated slope", -3, 4, 2, .1),

        slider("se", "Slope standard error", .1, 2, .5, .1),

        slider("n", "Sample size", 5, 100, 22),

        confidenceOptions
    ],

    ({ b1, se, n, confidence }, visual, output) => {

        const df = n - 2;

        const level = Number(confidence);

        const result = coefficientCI(
            b1, se, df, level
        );

        visual.append(

            coefficientIntervalChart(
                b1,
                result.lower,
                result.upper
            )
        );

        const containsZero =
            result.lower <= 0
            && result.upper >= 0;

        output.textContent =
            `Estimated slope=${b1}\n` +

            `Slope SE=${se}\n` +

            `Degrees of freedom=${df}\n\n` +

            `Critical t=${format(result.critical)}\n\n` +

            `Margin of error=${format(result.margin)}\n\n` +

            `CI=(${format(result.lower)}, ${format(result.upper)})\n\n` +

            (
                containsZero

                    ? "The interval includes zero. A zero population slope is compatible with this interval."

                    : "The interval excludes zero. The corresponding two-sided slope test rejects a zero-slope null at the matching significance level."
            ) +

            `\n\nWe are ${level * 100}% confident that the population slope is within the calculated interval, assuming the model conditions hold.`;
    }
);


/* --------------------------------------------------
   8.12 — Confidence versus prediction intervals
-------------------------------------------------- */

const predictionsActivity = calculatorActivity(

    "How Uncertain Is the Prediction?",

    "Compare a pointwise confidence interval for the mean response with a prediction interval for one new individual player.",

    [
        slider("x", "Home runs", 5, 45, 30),

        confidenceOptions
    ],

    ({ x, confidence }, visual, output) => {

        const level = Number(confidence);

        const result = predictionIntervals(
            baseballFit,
            x,
            level
        );

        visual.append(

            predictionBandChart(
                baseball,
                baseballFit,
                x,
                level
            ),

            dataTable(

                ["Interval", "Lower", "Upper"],

                [
                    [
                        "Mean response CI",
                        result.ciLower,
                        result.ciUpper
                    ],

                    [
                        "Individual PI",
                        result.piLower,
                        result.piUpper
                    ]
                ]
            )
        );

        const extrapolation = x < 10 || x > 40;

        output.textContent =
            `Home runs=${x}\n` +

            `Predicted RBIs=${format(result.estimate)}\n\n` +

            `Mean-response SE=${format(result.meanSE)}\n` +

            `Individual prediction SE=${format(result.predictionSE)}\n\n` +

            `Purple region: ${level * 100}% pointwise confidence intervals for the mean response.\n\n` +

            `Blue region: ${level * 100}% pointwise prediction intervals for individual outcomes.\n\n` +

            "The individual prediction interval is wider because it includes individual outcome variability." +

            (
                extrapolation

                    ? "\n\nWarning: This predictor value lies outside the observed data range. This is extrapolation."

                    : "\n\nThis predictor value lies within the observed data range."
            );
    }
);


/* --------------------------------------------------
   8.13 — Interpreting R output
-------------------------------------------------- */

function regressionOutputActivity(container) {

    container.append(

        el("h3", "Read the Regression Summary"),

        el(
            "p",
            "Explore a regression summary calculated from the original six hypothetical baseball observations."
        )
    );

    const fit = baseballFit;

    const interceptTest = coefficientTest(
        fit.b0,
        fit.interceptSE,
        fit.df
    );

    const slopeTest = coefficientTest(
        fit.b1,
        fit.slopeSE,
        fit.df
    );

    const code = el(
        "pre",

        "model <- lm(RBI ~ HR, data = baseball)\n" +
        "summary(model)"
    );

    code.style.whiteSpace = "pre-wrap";

    container.append(

        code,

        dataTable(

            [
                "Coefficient",
                "Estimate",
                "Std. Error",
                "t value",
                "Pr(>|t|)"
            ],

            [
                [
                    "(Intercept)",
                    fit.b0,
                    fit.interceptSE,
                    interceptTest.t,
                    displayP(interceptTest.pValue)
                ],

                [
                    "HR",
                    fit.b1,
                    fit.slopeSE,
                    slopeTest.t,
                    displayP(slopeTest.pValue)
                ]
            ]
        ),

        dataTable(

            ["Model statistic", "Value"],

            [
                ["Residual standard error", fit.residualSD],

                ["Residual degrees of freedom", fit.df],

                ["Multiple R-squared", fit.r2],

                ["Adjusted R-squared", fit.adjustedR2]
            ]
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
            "Estimate",

            `The estimated HR slope is ${format(fit.b1)}.\n\n` +

            `Each additional home run is associated with approximately ${format(fit.b1, 2)} more predicted RBIs.`
        ],

        [
            "Standard error",

            `Slope SE=${format(fit.slopeSE)}.\n\n` +

            "The coefficient standard error estimates how much the slope estimator varies across repeated samples."
        ],

        [
            "t value",

            `t=${format(fit.b1)}/${format(fit.slopeSE)}\n` +

            `=${format(slopeTest.t)}.\n\n` +

            "The estimated slope is this many estimated standard errors away from zero."
        ],

        [
            "P-value",

            `Two-sided slope p-value=${displayP(slopeTest.pValue)}.\n\n` +

            decisionText(slopeTest.pValue) +

            "\n\nThis tests H₀:β₁=0, not the probability that the null hypothesis is true."
        ],

        [
            "Residual SD",

            `Residual standard error=${format(fit.residualSD)} RBIs.\n\n` +

            "This estimates the standard deviation of the errors around the population regression line."
        ],

        [
            "R²",

            `R²=${format(fit.r2)}.\n\n` +

            `The fitted model explains approximately ${format(fit.r2 * 100, 2)}% of the observed variation in RBIs.`
        ],

        [
            "Adjusted R²",

            `Adjusted R²=${format(fit.adjustedR2)}.\n\n` +

            "Adjusted R² incorporates the number of predictors relative to sample size. It penalizes unnecessary model complexity."
        ],

        [
            "R functions",

            "lm(RBI ~ HR, data=baseball)\n" +

            "Fits the regression model.\n\n" +

            "summary(model)\n" +

            "Displays coefficient estimates and model statistics.\n\n" +

            "confint(model)\n" +

            "Calculates coefficient confidence intervals.\n\n" +

            "predict(model, newdata=data.frame(HR=30), interval='prediction')\n" +

            "Calculates an individual prediction interval."
        ]
    ];

    explanations.forEach(([label, explanation]) => {

        controls.append(
            activityButton(label, () => {
                output.textContent = explanation;
            })
        );
    });

    container.append(controls, output);

    output.textContent = explanations[0][1];
}


/* ==================================================
   8. UNIT CONTENT
================================================== */

const unit08 = {

    id: "simple-linear-regression",

    number: "08",

    title: "Simple Linear Regression",

    description:
        "Model numerical relationships, interpret regression coefficients, " +

        "evaluate model quality, diagnose assumptions, " +

        "and perform statistical inference.",

    video: {
        title: "Unit 08 — Simple Linear Regression",
        duration: "",
        platform: "NotebookLM",
        url: "https://notebook.google.com/notebook/b938f82f-7c47-4e5f-9a30-5cddfa851461/artifact/ac8dcae5-b561-4dc8-bb68-4ef030ce363d"
    },

    topics: [

        /* ==========================================
           8.1 — REGRESSION FOUNDATIONS
        ========================================== */

        {
            id: "u08-regression-foundations",

            number: "8.1",

            title: "Regression Foundations",

            icon: "↗",

            theme: "Baseball Analytics",

            explanation: `
Regression models relationships between variables.

In simple linear regression, one explanatory variable is used to model a numerical response variable.

The explanatory variable is also called the predictor or independent variable.

The response variable is also called the outcome or dependent variable.

The word independent in independent variable does not automatically mean statistical independence.

Regression can describe an association, estimate an average response, or predict a new observation.

A scatterplot is useful for examining the relationship between two numerical variables.

Correlation measures the direction and strength of a linear association.

Regression provides an equation that predicts a response from an explanatory variable.

Correlation is symmetric.

Regression distinguishes the explanatory and response variables.

A regression relationship does not automatically establish causation.
            `.trim(),

            example: `
Suppose a baseball analyst studies the relationship between home runs and RBIs.

Predictor X:
Number of home runs.

Response Y:
Number of RBIs.

A regression equation might be:

ŷ=25+2x.

A player with 30 home runs has predicted RBIs:

ŷ=25+2(30)

=85.

This model describes a hypothetical association, not necessarily a causal relationship.
            `.trim(),

            remember:
                "Correlation describes a relationship. Regression models a response using predictors.",

            activity: foundationsActivity,

            questions: [

                mc(
                    "A model predicts RBIs using home runs. Which variable is the response?",
                    [
                        "Home runs",
                        "RBIs",
                        "The regression slope"
                    ],
                    1,
                    "RBIs are the outcome being predicted."
                ),

                tf(
                    "Swapping the explanatory and response variables always produces the same regression equation.",
                    false,
                    "Regression distinguishes predictor and response variables, unlike correlation."
                ),

                mc(
                    "A strong regression relationship establishes which conclusion?",
                    [
                        "The explanatory variable necessarily causes the response",
                        "There is a modeled association between the variables",
                        "The model predicts every observation perfectly"
                    ],
                    1,
                    "Regression association alone does not establish causation or perfect prediction."
                )
            ],

            cheatSheet: sheet(

                "Simple linear regression models a numerical response using one explanatory variable.",

                [
                    "X: Explanatory variable or predictor.",
                    "Y: Response variable or outcome.",
                    "Scatterplots help assess numerical relationships.",
                    "Correlation is symmetric.",
                    "Regression is directional.",
                    "Association is not proof of causation."
                ],

                [],

                "Do not confuse a statistical predictor with a proven causal factor.",

                "Example: Predicting RBIs from home runs uses HR as X and RBI as Y."
            )
        },


        /* ==========================================
           8.2 — LINEAR MODELS
        ========================================== */

        {
            id: "u08-linear-models",

            number: "8.2",

            title: "Linear Regression Models",

            icon: "β",

            theme: "Baseball Performance",

            explanation: `
The population simple linear regression model is:

Y=β₀+β₁X+ε.

β₀ is the population intercept.

β₁ is the population slope.

ε is the random error term.

The conditional mean response is:

E(Y|X=x)=β₀+β₁x.

This assumes the conditional mean of the error is zero.

The population coefficients are generally unknown.

Sample data are used to estimate them.

The fitted regression equation is:

ŷ=b₀+b₁x.

b₀ is the estimated intercept.

b₁ is the estimated slope.

ŷ is the fitted or predicted response.

The random error ε is not directly observed.

A residual is an observable estimate of the difference between an observation and its fitted value.

Do not confuse population parameters with sample estimates.
            `.trim(),

            example: `
Suppose the unknown population relationship is:

Y=β₀+β₁X+ε.

An analyst collects data and estimates:

b₀=25.
b₁=2.

The fitted equation is:

ŷ=25+2x.

For x=30 home runs:

ŷ=25+2(30)

=85 RBIs.

The fitted value estimates the average response at that predictor value.

An individual player's actual RBIs may differ from 85.
            `.trim(),

            remember:
                "β₀ and β₁ are population parameters. b₀ and b₁ are sample estimates.",

            activity: modelActivity,

            questions: [

                mc(
                    "Which symbol represents the unknown population slope?",
                    ["b₀", "β₁", "ŷ"],
                    1,
                    "β₁ denotes the population regression slope."
                ),

                numeric(
                    "For ŷ=25+2x, calculate the predicted response when x=20.",
                    65,
                    "ŷ=25+2(20)=65."
                ),

                tf(
                    "The random error ε and the fitted value ŷ represent the same quantity.",
                    false,
                    "The fitted value estimates the mean response. The random error describes deviation from the population conditional mean."
                )
            ],

            cheatSheet: sheet(

                "Distinguish the population regression model from its fitted sample equation.",

                [
                    "β₀: Population intercept.",
                    "β₁: Population slope.",
                    "ε: Random population error.",
                    "b₀: Estimated intercept.",
                    "b₁: Estimated slope.",
                    "ŷ: Fitted or predicted response."
                ],

                [

                    formula(
                        "Population Regression Model",
                        "Y = β₀ + β₁X + ε",
                        "Describe a numerical response as a linear conditional mean plus random error.",
                        [
                            ["Y", "Response variable"],
                            ["X", "Explanatory variable"],
                            ["β₀", "Population intercept"],
                            ["β₁", "Population slope"],
                            ["ε", "Random error"]
                        ],
                        "Suppose β₀=25, β₁=2, X=30 and ε=5 in a theoretical model.",
                        [
                            "Conditional mean=25+2(30)=85",
                            "Y=85+5",
                            "=90"
                        ],
                        "The individual outcome is five units above its population conditional mean."
                    ),

                    formula(
                        "Fitted Regression Equation",
                        "ŷ = b₀ + b₁x",
                        "Predict the response using estimated regression coefficients.",
                        [
                            ["ŷ", "Predicted response"],
                            ["b₀", "Estimated intercept"],
                            ["b₁", "Estimated slope"],
                            ["x", "Predictor value"]
                        ],
                        "A fitted baseball model has b₀=25 and b₁=2.",
                        [
                            "x=30",
                            "ŷ=25+2(30)",
                            "=85"
                        ],
                        "The model predicts 85 RBIs."
                    )
                ],

                "Do not treat estimated coefficients as known population parameters."
            )
        },


        /* ==========================================
           8.3 — SLOPE AND INTERCEPT
        ========================================== */

        {
            id: "u08-coefficient-interpretation",

            number: "8.3",

            title: "Interpreting Slopes & Intercepts",

            icon: "b₁",

            theme: "Baseball Scouting",

            explanation: `
The slope describes the predicted change in the response associated with a one-unit increase in the predictor.

A positive slope describes an increasing fitted relationship.

A negative slope describes a decreasing fitted relationship.

A zero slope describes a constant fitted response.

The slope units are:

Response units per predictor unit.

The intercept is the predicted response when the predictor equals zero.

The intercept has the same units as the response.

The intercept may not have a useful practical interpretation if zero is outside the observed predictor range.

Regression coefficients describe modeled associations.

Do not automatically interpret the slope as a causal effect.
            `.trim(),

            example: `
Consider the equation:

ŷ=25+2x.

Here x is home runs and ŷ is predicted RBIs.

Intercept:

The model predicts 25 RBIs for a player with zero home runs.

Slope:

Each additional home run is associated with two additional predicted RBIs.

A player with 30 home runs has predicted RBIs of 85.

A player with 31 home runs has predicted RBIs of 87.

The predicted difference is two RBIs.
            `.trim(),

            remember:
                "Slope means predicted change in Y per one-unit increase in X.",

            activity: coefficientsActivity,

            questions: [

                mc(
                    "In ŷ=25+2x, what does the slope represent if x is home runs and y is RBIs?",
                    [
                        "Two additional predicted RBIs per additional home run",
                        "Two additional home runs per RBI",
                        "A 2% probability of hitting a home run"
                    ],
                    0,
                    "Slope units are response units divided by predictor units."
                ),

                numeric(
                    "A regression slope is 2.5. How much does the predicted response change when x increases by 4?",
                    10,
                    "Change in predicted response=b₁Δx=2.5(4)=10."
                ),

                tf(
                    "A regression intercept always has a meaningful real-world interpretation.",
                    false,
                    "The predictor value zero may be outside the meaningful or observed range."
                )
            ],

            cheatSheet: sheet(

                "Regression coefficients describe the fitted relationship in the original measurement units.",

                [
                    "Slope: Change in predicted Y per unit X.",
                    "Intercept: Predicted Y at X=0.",
                    "Slope units: Y units/X units.",
                    "Intercept units: Y units.",
                    "Positive slope: Increasing relationship.",
                    "Negative slope: Decreasing relationship."
                ],

                [

                    formula(
                        "Predicted Response Change",
                        "Δŷ = b₁Δx",
                        "Calculate the predicted response change for a specified predictor change.",
                        [
                            ["Δŷ", "Change in predicted response"],
                            ["b₁", "Estimated slope"],
                            ["Δx", "Change in predictor"]
                        ],
                        "The fitted slope is 2 RBIs per home run and home runs increase by 5.",
                        [
                            "b₁=2",
                            "Δx=5",
                            "Δŷ=2(5)",
                            "=10 RBIs"
                        ],
                        "Five additional home runs are associated with ten additional predicted RBIs."
                    )
                ],

                "Do not reverse the predictor and response units when interpreting slope."
            )
        },


        /* ==========================================
           8.4 — PREDICTIONS AND RESIDUALS
        ========================================== */

        {
            id: "u08-predictions-residuals",

            number: "8.4",

            title: "Predictions & Residuals",

            icon: "e",

            theme: "Baseball Analytics",

            explanation: `
A predicted value is the response estimated by a fitted regression equation.

Calculate a prediction by substituting a predictor value into the equation.

A residual is the observed response minus the fitted response.

e=y−ŷ.

A positive residual means the observed response is above the fitted line.

The model underestimated the observation.

A negative residual means the observed response is below the fitted line.

The model overestimated the observation.

A zero residual means the observation lies on the fitted line.

Residuals have the same units as the response variable.

Residuals help measure prediction error and diagnose whether a model is appropriate.
            `.trim(),

            example: `
Consider the illustrative equation:

ŷ=25+2x.

A player has 30 home runs and 95 actual RBIs.

Predicted RBIs:

ŷ=25+2(30)

=85.

Residual:

e=95−85

=10.

The residual is positive.

The model underestimated the player's observed RBIs by ten.
            `.trim(),

            remember:
                "Residual = observed − predicted. Positive residual means underprediction.",

            activity: residualActivity,

            questions: [

                numeric(
                    "A model predicts 85 RBIs and the observed outcome is 95. Calculate the residual.",
                    10,
                    "e=95−85=10."
                ),

                numeric(
                    "An observed response is 70 and its fitted response is 82. Calculate the residual.",
                    -12,
                    "e=70−82=−12."
                ),

                mc(
                    "What does a negative residual indicate?",
                    [
                        "The model underestimated the observed response",
                        "The model overestimated the observed response",
                        "The regression slope must be negative"
                    ],
                    1,
                    "A negative residual means the fitted response is larger than the observed response."
                )
            ],

            cheatSheet: sheet(

                "Residuals measure the difference between observations and fitted values.",

                [
                    "Prediction: Substitute x into the fitted equation.",
                    "Residual=observed−predicted.",
                    "Positive residual: Underprediction.",
                    "Negative residual: Overprediction.",
                    "Residual units match the response units."
                ],

                [

                    formula(
                        "Predicted Value",
                        "ŷᵢ = b₀+b₁xᵢ",
                        "Calculate the fitted value at a specified predictor.",
                        [
                            ["ŷᵢ", "Fitted response"],
                            ["b₀", "Estimated intercept"],
                            ["b₁", "Estimated slope"],
                            ["xᵢ", "Observed predictor"]
                        ],
                        "The equation is ŷ=25+2x and x=30.",
                        [
                            "ŷ=25+2(30)",
                            "=25+60",
                            "=85 RBIs"
                        ],
                        "The model predicts 85 RBIs."
                    ),

                    formula(
                        "Residual",
                        "eᵢ = yᵢ−ŷᵢ",
                        "Calculate the signed prediction error for an observed response.",
                        [
                            ["eᵢ", "Residual"],
                            ["yᵢ", "Observed response"],
                            ["ŷᵢ", "Fitted response"]
                        ],
                        "A player has 95 observed RBIs and 85 predicted RBIs.",
                        [
                            "yᵢ=95",
                            "ŷᵢ=85",
                            "eᵢ=95−85",
                            "=10"
                        ],
                        "The model underpredicts this observation by ten RBIs."
                    )
                ],

                "Do not calculate residuals as predicted minus observed."
            )
        },


        /* ==========================================
           8.5 — LEAST SQUARES
        ========================================== */

        {
            id: "u08-least-squares",

            number: "8.5",

            title: "Least Squares Regression",

            icon: "SSE",

            theme: "Baseball Model Fitting",

            explanation: `
Ordinary least squares selects regression coefficients that minimize the sum of squared residuals.

The residual sum of squares is:

SSE=Σ(yᵢ−ŷᵢ)².

Squaring prevents positive and negative residuals from cancelling.

Large residuals contribute more heavily to the objective.

The least squares slope is:

b₁=Σ(xᵢ−x̄)(yᵢ−ȳ)/Σ(xᵢ−x̄)².

An equivalent expression is:

b₁=r(sᵧ/sₓ).

The least squares intercept is:

b₀=ȳ−b₁x̄.

A least squares regression line with an intercept passes through the point (x̄,ȳ).

The residuals sum to zero, apart from numerical rounding.

Least squares minimizes squared vertical deviations, not perpendicular distances to the fitted line.
            `.trim(),

            example: `
Suppose:

x̄=25.
ȳ=75.
sₓ=10.
sᵧ=20.
r=.80.

Calculate slope:

b₁=.80(20/10)

=1.6.

Calculate intercept:

b₀=75−1.6(25)

=35.

Fitted equation:

ŷ=35+1.6x.

At x=25:

ŷ=35+1.6(25)

=75.

The fitted line passes through (25,75).
            `.trim(),

            remember:
                "Least squares minimizes the sum of squared vertical residuals.",

            activity: leastSquaresActivity,

            questions: [

                numeric(
                    "Residuals are 3, −4 and 0. Calculate SSE.",
                    25,
                    "SSE=3²+(−4)²+0²=9+16=25."
                ),

                numeric(
                    "Given r=.80, sᵧ=20 and sₓ=10, calculate the least squares slope.",
                    1.6,
                    "b₁=r(sᵧ/sₓ)=.80(20/10)=1.6."
                ),

                numeric(
                    "Given x̄=25, ȳ=75 and b₁=1.6, calculate the least squares intercept.",
                    35,
                    "b₀=ȳ−b₁x̄=75−1.6(25)=35."
                )
            ],

            cheatSheet: sheet(

                "Ordinary least squares estimates coefficients by minimizing squared residuals.",

                [
                    "Minimize SSE.",
                    "Square residuals before adding them.",
                    "The fitted line passes through (x̄,ȳ).",
                    "Residuals sum to zero when an intercept is included.",
                    "Slope sign matches correlation sign."
                ],

                [

                    formula(
                        "Residual Sum of Squares",
                        "SSE = Σ(yᵢ−ŷᵢ)²",
                        "Measure the total squared fitted prediction error.",
                        [
                            ["yᵢ", "Observed response"],
                            ["ŷᵢ", "Fitted response"],
                            ["Σ", "Sum over observations"]
                        ],
                        "Three residuals are 3, −4 and 0.",
                        [
                            "SSE=3²+(−4)²+0²",
                            "=9+16+0",
                            "=25"
                        ],
                        "The total squared residual error is 25 squared response units."
                    ),

                    formula(
                        "Least Squares Slope",
                        "b₁ = r(sᵧ/sₓ)",
                        "Calculate a simple regression slope from correlation and sample standard deviations.",
                        [
                            ["r", "Sample correlation"],
                            ["sᵧ", "Sample SD of responses"],
                            ["sₓ", "Sample SD of predictors"]
                        ],
                        "r=.80, sᵧ=20 and sₓ=10.",
                        [
                            "b₁=.80(20/10)",
                            "=.80(2)",
                            "=1.6"
                        ],
                        "The fitted response increases by 1.6 units per predictor unit."
                    ),

                    formula(
                        "Slope from Centered Sums",
                        "b₁ = Sxy/Sxx",
                        "Calculate the least squares slope directly from centered data.",
                        [
                            ["Sxy", "Σ(xᵢ−x̄)(yᵢ−ȳ)"],
                            ["Sxx", "Σ(xᵢ−x̄)²"]
                        ],
                        "Predictor values are 1,2,3 and response values are 3,5,7.",
                        [
                            "x̄=2 and ȳ=5",
                            "Sxy=(−1)(−2)+0(0)+1(2)=4",
                            "Sxx=(−1)²+0²+1²=2",
                            "b₁=4/2=2"
                        ],
                        "The least squares slope equals two."
                    ),

                    formula(
                        "Least Squares Intercept",
                        "b₀ = ȳ−b₁x̄",
                        "Calculate the intercept after finding the slope.",
                        [
                            ["ȳ", "Sample mean response"],
                            ["x̄", "Sample mean predictor"],
                            ["b₁", "Estimated slope"]
                        ],
                        "ȳ=75, x̄=25 and b₁=1.6.",
                        [
                            "b₀=75−1.6(25)",
                            "=75−40",
                            "=35"
                        ],
                        "The fitted intercept equals 35 response units."
                    )
                ],

                "Do not minimize the ordinary signed sum of residuals or confuse squared vertical error with perpendicular distance."
            )
        },


        /* ==========================================
           8.6 — CORRELATION AND R²
        ========================================== */

        {
            id: "u08-correlation-r-squared",

            number: "8.6",

            title: "Correlation & R²",

            icon: "R²",

            theme: "Sports Analytics",

            explanation: `
Correlation r measures the direction and strength of a linear association between two numerical variables.

It ranges from −1 to +1.

The coefficient of determination R² measures the proportion of observed response variation explained by a fitted least squares regression model with an intercept.

The total sum of squares is:

SST=Σ(yᵢ−ȳ)².

The residual sum of squares is:

SSE=Σ(yᵢ−ŷᵢ)².

The explained sum of squares is:

SSR=Σ(ŷᵢ−ȳ)².

For ordinary least squares with an intercept:

SST=SSR+SSE.

Therefore:

R²=SSR/SST

=1−SSE/SST.

In simple linear regression with an intercept:

R²=r².

R² does not indicate the direction of the relationship.

A large R² does not prove that the model is appropriate, causal, or accurate for future observations.
            `.trim(),

            example: `
Suppose:

SST=1000.
SSE=200.

Explained sum of squares:

SSR=1000−200

=800.

R²=1−200/1000

=.80.

The fitted model explains 80% of the observed response variability.

The remaining 20% is residual variation.

If this is simple linear regression with an intercept, the magnitude of correlation is:

|r|=√.80

≈.8944.

The slope determines whether r is positive or negative.
            `.trim(),

            remember:
                "R² measures explained variation, not prediction accuracy as a percentage.",

            activity: correlationActivity,

            questions: [

                numeric(
                    "A regression model has SSE=200 and SST=1000. Calculate R².",
                    .80,
                    "R²=1−200/1000=.80."
                ),

                numeric(
                    "A simple linear regression with an intercept has correlation r=−.80. Calculate R².",
                    .64,
                    "R²=r²=(−.80)²=.64."
                ),

                tf(
                    "An R² of .80 means exactly 80% of predictions are correct.",
                    false,
                    "R² describes the proportion of observed response variation explained by the model."
                )
            ],

            cheatSheet: sheet(

                "Correlation describes linear association; R² describes explained response variation.",

                [
                    "−1≤r≤1.",
                    "R² is nonnegative and at most one for ordinary in-sample least squares with an intercept and nonconstant response.",
                    "R²=r² in simple linear regression with an intercept.",
                    "R² does not indicate direction.",
                    "High R² does not establish causation or model validity."
                ],

                [

                    formula(
                        "Sample Correlation",
                        "r = Sxy/√(Sxx Syy)",
                        "Measure the direction and strength of linear association.",
                        [
                            ["Sxy", "Σ(xᵢ−x̄)(yᵢ−ȳ)"],
                            ["Sxx", "Σ(xᵢ−x̄)²"],
                            ["Syy", "Σ(yᵢ−ȳ)²"]
                        ],
                        "Sxy=40, Sxx=25 and Syy=100.",
                        [
                            "r=40/√(25×100)",
                            "=40/50",
                            "=.80"
                        ],
                        "The variables have a positive linear association."
                    ),

                    formula(
                        "Total Sum of Squares",
                        "SST = Σ(yᵢ−ȳ)²",
                        "Measure total observed response variation around its mean.",
                        [
                            ["yᵢ", "Observed response"],
                            ["ȳ", "Mean observed response"]
                        ],
                        "Responses are 10,20,30.",
                        [
                            "ȳ=20",
                            "SST=(10−20)²+(20−20)²+(30−20)²",
                            "=100+0+100",
                            "=200"
                        ],
                        "The total squared response variation is 200."
                    ),

                    formula(
                        "Explained Sum of Squares",
                        "SSR = SST−SSE",
                        "Calculate explained variation for ordinary least squares with an intercept.",
                        [
                            ["SSR", "Explained sum of squares"],
                            ["SST", "Total sum of squares"],
                            ["SSE", "Residual sum of squares"]
                        ],
                        "SST=1000 and SSE=200.",
                        [
                            "SSR=1000−200",
                            "=800"
                        ],
                        "The model accounts for 800 units of squared response variation."
                    ),

                    formula(
                        "Coefficient of Determination",
                        "R² = 1−SSE/SST",
                        "Measure explained response variation.",
                        [
                            ["SSE", "Residual sum of squares"],
                            ["SST", "Total sum of squares"]
                        ],
                        "SSE=200 and SST=1000.",
                        [
                            "R²=1−200/1000",
                            "=1−.20",
                            "=.80"
                        ],
                        "The fitted model explains 80% of observed response variation."
                    ),

                    formula(
                        "Correlation and R²",
                        "R² = r²",
                        "Relate correlation to R² for simple least squares regression with an intercept.",
                        [
                            ["r", "Sample correlation"],
                            ["R²", "Coefficient of determination"]
                        ],
                        "The sample correlation is −.80.",
                        [
                            "R²=(−.80)²",
                            "=.64"
                        ],
                        "64% of response variation is explained, and the relationship has a negative slope."
                    )
                ],

                "Do not interpret R² as a causal percentage or a percentage of exactly correct predictions."
            )
        },


        /* ==========================================
           8.7 — REGRESSION ASSUMPTIONS
        ========================================== */

        {
            id: "u08-regression-assumptions",

            number: "8.7",

            title: "Regression Assumptions",

            icon: "✓?",

            theme: "Statistical Diagnostics",

            explanation: `
Classical linear regression inference uses several important assumptions.

LINEARITY:

The conditional mean of Y is a linear function of X.

INDEPENDENCE:

The errors are independent under the model.

CONSTANT VARIANCE:

The error variance is constant across predictor values.

NORMALITY:

Errors are normally distributed for exact classical small-sample t and F inference.

A useful memory aid is LINE:

L: Linearity.
I: Independence.
N: Normality of errors.
E: Equal error variance.

Normality of X is not required.

The marginal distribution of Y does not necessarily need to be normal.

Normality is not required simply to calculate least squares estimates.

However, it matters for the exact classical small-sample inference procedures taught in this course.

Independence and sampling conditions determine the validity and scope of statistical conclusions.
            `.trim(),

            example: `
Suppose an analyst predicts baseball RBIs from home runs.

Check the scatterplot for an approximately linear trend.

Check residual-versus-fitted plots for systematic curvature and changing spread.

Inspect a normal Q-Q plot of residuals.

Determine whether observations come from independent sampling units.

If many observations are collected from the same player, the errors may be dependent.

A high R² does not resolve any of these assumption violations.
            `.trim(),

            remember:
                "LINE: Linearity, Independence, Normal errors, Equal error variance.",

            activity: assumptionsActivity,

            questions: [

                mc(
                    "Which quantity is assumed approximately normal for classical small-sample regression inference?",
                    [
                        "The predictor variable itself",
                        "The errors conditional on the predictor",
                        "Every regression coefficient"
                    ],
                    1,
                    "The classical model assumes normal errors, not necessarily normal predictors."
                ),

                mc(
                    "Which assumption is most directly evaluated through study design?",
                    [
                        "Independence",
                        "The sign of the slope",
                        "The value of R²"
                    ],
                    0,
                    "Study design determines whether observations or errors have unmodeled dependence."
                ),

                tf(
                    "A high R² guarantees that all regression assumptions hold.",
                    false,
                    "Model fit and model assumptions must be evaluated separately."
                )
            ],

            cheatSheet: sheet(

                "Classical regression inference uses the LINE conditions.",

                [
                    "L: Linear conditional mean.",
                    "I: Independent errors.",
                    "N: Normal errors for exact classical inference.",
                    "E: Equal error variance.",
                    "Use residual diagnostics and study design.",
                    "Predictors do not need to be normally distributed."
                ],

                [],

                "Do not check normality of the predictor instead of investigating the error distribution.",

                "R diagnostic commands:\n" +

                "plot(model, which=1)\n" +

                "plot(model, which=2)"
            )
        },


        /* ==========================================
           8.8 — RESIDUAL ANALYSIS
        ========================================== */

        {
            id: "u08-residual-analysis",

            number: "8.8",

            title: "Residual Analysis & Diagnostics",

            icon: "∿",

            theme: "Final Exam Preparation",

            explanation: `
Residual plots help identify systematic problems with a fitted regression model.

A residual-versus-fitted plot displays fitted values on the horizontal axis and residuals on the vertical axis.

An appropriate linear model with constant error variance often produces residuals that fluctuate around zero without a clear systematic pattern.

A curved pattern suggests possible nonlinearity.

A funnel pattern suggests changing error variance.

The technical term for changing error variance is heteroscedasticity.

An unusually large residual may indicate a response outlier.

A normal Q-Q plot compares ordered residuals with theoretical normal quantiles.

Approximately straight Q-Q plots are consistent with normal errors.

Systematic curvature or large tail departures may suggest nonnormality.

Residual diagnostic plots provide evidence about assumptions.

They do not prove that assumptions are satisfied.
            `.trim(),

            example: `
A regression residual plot has narrow vertical spread for small fitted values and wider spread for large fitted values.

This is a funnel pattern.

It suggests heteroscedasticity.

The ordinary constant-variance standard error formula may be inappropriate.

Possible responses include investigating the model, considering transformations, or using an appropriate variance-robust inference procedure.

Do not simply remove observations to create a more attractive diagnostic plot.
            `.trim(),

            remember:
                "Curvature suggests nonlinearity. A funnel suggests nonconstant variance.",

            activity: diagnosticsActivity,

            questions: [

                mc(
                    "A residual-versus-fitted plot shows a U-shaped pattern. What problem does this suggest?",
                    [
                        "Possible nonlinearity",
                        "Perfect normality",
                        "The predictor must be categorical"
                    ],
                    0,
                    "A systematic curve indicates that the linear mean model may miss nonlinear structure."
                ),

                mc(
                    "A residual plot becomes progressively wider as fitted values increase. Which assumption may be violated?",
                    [
                        "Equal error variance",
                        "The number of observations is finite",
                        "The slope is positive"
                    ],
                    0,
                    "Changing residual spread suggests nonconstant error variance."
                ),

                mc(
                    "Which plot is commonly used to investigate regression error normality?",
                    [
                        "Pie chart",
                        "Normal Q-Q plot",
                        "Bar chart of predictor labels"
                    ],
                    1,
                    "A normal Q-Q plot compares residual quantiles with theoretical normal quantiles."
                )
            ],

            cheatSheet: sheet(

                "Residual diagnostic plots investigate whether a fitted regression model is appropriate.",

                [
                    "Random residual scatter: Consistent with linearity and constant variance.",
                    "Curved residual pattern: Possible nonlinearity.",
                    "Funnel pattern: Possible heteroscedasticity.",
                    "Large isolated residual: Potential response outlier.",
                    "Straight Q-Q plot: Consistent with normal errors.",
                    "Independence must be considered separately."
                ],

                [],

                "Do not interpret a random-looking residual plot as definitive proof of every assumption.",

                "R:\n" +

                "plot(fitted(model), residuals(model))\n" +

                "abline(h=0)\n" +

                "qqnorm(residuals(model))\n" +

                "qqline(residuals(model))"
            )
        },


        /* ==========================================
           8.9 — OUTLIERS AND INFLUENCE
        ========================================== */

        {
            id: "u08-outliers-leverage-influence",

            number: "8.9",

            title: "Outliers, Leverage & Influence",

            icon: "!",

            theme: "Baseball Scouting",

            explanation: `
An outlier, a high-leverage observation and an influential observation are related but distinct concepts.

A response outlier has an unusually large residual relative to the fitted model.

A high-leverage observation has an unusual predictor value.

Leverage depends on the predictor values rather than the observed responses.

In simple linear regression with an intercept:

hᵢ=1/n+(xᵢ−x̄)²/Sxx.

Observations far from the average predictor value tend to have greater leverage.

An influential observation substantially changes fitted coefficients or predictions when included or removed.

A high-leverage observation that follows the existing trend may have little influence on the fitted coefficients.

A high-leverage observation that departs from the trend may have considerable influence.

Cook's distance summarizes influence on the fitted model.

Diagnostic thresholds are investigation guidelines, not automatic deletion rules.

Never remove an observation solely because its removal improves the model.
            `.trim(),

            example: `
Most players in a hypothetical baseball dataset have between 10 and 40 home runs.

One player has 65 home runs.

That player may have high leverage because the predictor value is unusual.

If their RBIs follow the existing regression trend, the fitted slope may change very little.

If their RBIs are far below that trend, the observation may substantially change the fitted slope.

The observation would then be influential.

Investigate whether the observation is accurate and whether the model appropriately describes it.
            `.trim(),

            remember:
                "Outlier: unusual residual. Leverage: unusual X. Influence: changes the fitted model.",

            activity: influenceActivity,

            questions: [

                mc(
                    "An observation has an explanatory-variable value far from the other predictor values. What characteristic does it have?",
                    [
                        "Potentially high leverage",
                        "Necessarily a large positive residual",
                        "Necessarily a negative slope"
                    ],
                    0,
                    "Leverage is determined by predictor values."
                ),

                tf(
                    "Every high-leverage observation must be highly influential.",
                    false,
                    "A high-leverage observation may follow the original trend and cause little change in the coefficients."
                ),

                mc(
                    "What defines an influential observation?",
                    [
                        "It has the smallest predictor value",
                        "It substantially changes the fitted model when included or removed",
                        "Its response equals the sample mean"
                    ],
                    1,
                    "Influence concerns the effect of an observation on the fitted model."
                )
            ],

            cheatSheet: sheet(

                "Outliers, leverage and influence describe different ways observations can affect regression.",

                [
                    "Response outlier: Unusually large residual.",
                    "High leverage: Unusual predictor value.",
                    "Influence: Substantial change to fitted results.",
                    "High leverage does not guarantee influence.",
                    "Cook's distance summarizes influence.",
                    "Investigate observations before considering removal."
                ],

                [

                    formula(
                        "Leverage in Simple Regression",
                        "hᵢ = 1/n+(xᵢ−x̄)²/Sxx",
                        "Measure the leverage of a predictor value in simple regression with an intercept.",
                        [
                            ["hᵢ", "Observation leverage"],
                            ["n", "Sample size"],
                            ["xᵢ", "Observation predictor value"],
                            ["x̄", "Mean predictor"],
                            ["Sxx", "Σ(xᵢ−x̄)²"]
                        ],
                        "n=10, xᵢ=30, x̄=20 and Sxx=500.",
                        [
                            "1/n=.10",
                            "(30−20)²/500=.20",
                            "hᵢ=.10+.20",
                            "=.30"
                        ],
                        "The observation has leverage .30."
                    ),

                    formula(
                        "Cook's Distance",
                        "Dᵢ = [eᵢ²/(2sₑ²)] × [hᵢ/(1−hᵢ)²]",
                        "Summarize influence in simple ordinary least squares regression with an intercept.",
                        [
                            ["Dᵢ", "Cook's distance"],
                            ["eᵢ", "Residual"],
                            ["sₑ", "Residual standard error"],
                            ["hᵢ", "Leverage"],
                            ["2", "Number of fitted coefficients"]
                        ],
                        "Residual=4, residual SD=2 and leverage=.20.",
                        [
                            "eᵢ²/(2sₑ²)=16/8=2",
                            "hᵢ/(1−hᵢ)²=.20/.64=.3125",
                            "Dᵢ=2(.3125)",
                            "=.625"
                        ],
                        "Cook's distance is .625. Investigate influence in the context of the model."
                    )
                ],

                "Never equate high leverage with a guaranteed large residual or automatically delete unusual observations.",

                "R:\n" +

                "hatvalues(model)\n" +

                "cooks.distance(model)\n" +

                "plot(model, which=4)"
            )
        },


        /* ==========================================
           8.10 — REGRESSION HYPOTHESIS TESTS
        ========================================== */

        {
            id: "u08-regression-tests",

            number: "8.10",

            title: "Regression Hypothesis Tests",

            icon: "t",

            theme: "Baseball Regression Inference",

            explanation: `
Regression inference evaluates hypotheses about unknown population regression coefficients.

For a test of a linear association:

H₀: β₁=0.

Hₐ: β₁≠0.

A zero population slope means the conditional mean response does not change linearly with the predictor under the specified model.

A zero slope does not rule out every possible nonlinear relationship.

The residual standard error is:

sₑ=√[SSE/(n−2)].

The estimated standard error of the slope is:

SE(b₁)=sₑ/√Sxx.

The test statistic is:

t=(b₁−β₁,₀)/SE(b₁).

For the conventional zero-slope null:

t=b₁/SE(b₁).

The classical reference distribution is Student t with n−2 degrees of freedom.

Choose the tail according to the alternative hypothesis.

Compare the p-value with a predetermined significance level.
            `.trim(),

            example: `
An illustrative baseball regression produces:

Estimated slope b₁=2.

Slope standard error=.50.

Sample size n=22.

Test:

H₀: β₁=0.

Hₐ: β₁≠0.

Degrees of freedom:

df=22−2=20.

Test statistic:

t=(2−0)/.50

=4.

Two-sided p-value≈.0007.

At α=.05, reject H₀.

There is statistically significant evidence of a nonzero population linear slope under the model assumptions.
            `.trim(),

            remember:
                "Test population coefficients β, using estimated coefficients b and their standard errors.",

            activity: slopeTestActivity,

            questions: [

                numeric(
                    "An estimated slope is 2 and its SE is .50. Calculate t for H₀:β₁=0.",
                    4,
                    "t=(2−0)/.50=4."
                ),

                numeric(
                    "A simple linear regression with an intercept uses 22 observations. Calculate residual degrees of freedom.",
                    20,
                    "df=n−2=22−2=20."
                ),

                mc(
                    "A two-sided slope test produces p=.002 at α=.05. What is the correct conclusion?",
                    [
                        "There is evidence that the population slope is nonzero",
                        "The population slope equals the sample slope exactly",
                        "The predictor is proven to cause the response"
                    ],
                    0,
                    "Reject the zero-slope null, assuming the inference conditions hold."
                )
            ],

            cheatSheet: sheet(

                "A regression coefficient test evaluates evidence about the corresponding population parameter.",

                [
                    "Typical H₀:β₁=0.",
                    "Use the slope estimate and its SE.",
                    "Simple regression residual df=n−2.",
                    "Choose the correct alternative and tail probability.",
                    "A significant slope does not establish causation.",
                    "A zero linear slope does not rule out nonlinear association."
                ],

                [

                    formula(
                        "Residual Standard Error",
                        "sₑ = √[SSE/(n−2)]",
                        "Estimate the error standard deviation in simple linear regression with an intercept.",
                        [
                            ["sₑ", "Residual standard error"],
                            ["SSE", "Residual sum of squares"],
                            ["n", "Number of observations"]
                        ],
                        "SSE=180 and n=22.",
                        [
                            "df=22−2=20",
                            "sₑ=√(180/20)",
                            "=√9",
                            "=3"
                        ],
                        "The estimated error standard deviation is three response units."
                    ),

                    formula(
                        "Slope Standard Error",
                        "SE(b₁) = sₑ/√Sxx",
                        "Estimate the sampling uncertainty of the slope under classical regression assumptions.",
                        [
                            ["sₑ", "Residual standard error"],
                            ["Sxx", "Σ(xᵢ−x̄)²"],
                            ["SE(b₁)", "Estimated slope standard error"]
                        ],
                        "Residual SD=3 and Sxx=36.",
                        [
                            "SE(b₁)=3/√36",
                            "=3/6",
                            "=.50"
                        ],
                        "The estimated slope standard error is .50 response units per predictor unit."
                    ),

                    formula(
                        "Intercept Standard Error",
                        "SE(b₀) = sₑ√(1/n+x̄²/Sxx)",
                        "Estimate uncertainty in the fitted intercept under classical assumptions.",
                        [
                            ["sₑ", "Residual standard error"],
                            ["n", "Sample size"],
                            ["x̄", "Mean predictor"],
                            ["Sxx", "Centered predictor sum of squares"]
                        ],
                        "sₑ=4, n=25, x̄=10 and Sxx=400.",
                        [
                            "SE(b₀)=4√(1/25+100/400)",
                            "=4√(.04+.25)",
                            "≈2.154"
                        ],
                        "The intercept's estimated standard error is approximately 2.154 response units."
                    ),

                    formula(
                        "Regression Degrees of Freedom",
                        "df = n−2",
                        "Determine residual df for simple regression with an intercept.",
                        [
                            ["n", "Sample size"],
                            ["2", "Intercept and slope coefficients"]
                        ],
                        "The sample contains 22 observations.",
                        [
                            "df=22−2",
                            "=20"
                        ],
                        "Use a t reference distribution with 20 degrees of freedom."
                    ),

                    formula(
                        "Slope Test Statistic",
                        "t = (b₁−β₁,₀)/SE(b₁)",
                        "Test a hypothesized population slope.",
                        [
                            ["b₁", "Estimated slope"],
                            ["β₁,₀", "Hypothesized slope"],
                            ["SE(b₁)", "Slope standard error"]
                        ],
                        "b₁=2, β₁,₀=0 and slope SE=.50.",
                        [
                            "t=(2−0)/.50",
                            "=4"
                        ],
                        "The estimated slope is four estimated standard errors above zero."
                    ),

                    formula(
                        "Two-Sided Regression P-Value",
                        "p = 2P(Tdf ≥ |t|)",
                        "Calculate a two-sided coefficient test p-value.",
                        [
                            ["Tdf", "Student t reference variable"],
                            ["t", "Observed test statistic"],
                            ["df", "Residual degrees of freedom"]
                        ],
                        "Observed t=4 and df=20.",
                        [
                            "|t|=4",
                            "Use the t-distribution with df=20",
                            "p≈.0007"
                        ],
                        "Reject the zero-slope null at α=.05."
                    )
                ],

                "Do not use n−1 degrees of freedom for ordinary simple linear regression with an intercept.",

                "R:\n" +

                "summary(lm(RBI ~ HR, data=baseball))\n\n" +

                "2 * pt(-abs(4), df=20)"
            )
        },


        /* ==========================================
           8.11 — COEFFICIENT CONFIDENCE INTERVALS
        ========================================== */

        {
            id: "u08-coefficient-intervals",

            number: "8.11",

            title: "Regression Confidence Intervals",

            icon: "CI",

            theme: "Sports Model Inference",

            explanation: `
A regression coefficient confidence interval estimates an unknown population coefficient.

For the population slope:

CI=b₁±t*SE(b₁).

For the population intercept:

CI=b₀±t*SE(b₀).

The critical value uses the appropriate confidence level and residual degrees of freedom.

For simple linear regression with an intercept:

df=n−2.

If a two-sided slope confidence interval excludes zero, the corresponding classical two-sided zero-slope hypothesis test rejects at the matching significance level.

If the interval includes zero, a zero slope is compatible with the interval.

Including zero does not prove that the population slope equals zero.

Coefficient confidence intervals concern population regression parameters, not individual response predictions.
            `.trim(),

            example: `
Suppose:

b₁=2.
SE(b₁)=.50.
n=22.

For a 95% confidence interval:

df=20.

t*≈2.086.

Margin of error:

ME=2.086(.50)

=1.043.

Confidence interval:

2±1.043

=(.957,3.043).

We are 95% confident that the population slope lies between approximately .957 and 3.043 RBIs per additional home run.

The interval excludes zero.
            `.trim(),

            remember:
                "A slope confidence interval estimates β₁, not an individual player's response.",

            activity: coefficientCIActivity,

            questions: [

                numeric(
                    "An estimated slope is 2, its SE is .50 and t*=2.086. Calculate the lower confidence endpoint.",
                    .957,
                    "Lower endpoint=2−2.086(.50)=.957."
                ),

                mc(
                    "A 95% slope confidence interval is (−.4,1.8). What does this imply?",
                    [
                        "The population slope is proven zero",
                        "Zero is compatible with the interval",
                        "The predictor must cause the response"
                    ],
                    1,
                    "The interval contains zero, so a zero slope is not excluded."
                ),

                tf(
                    "A confidence interval for the population slope is the same as a prediction interval for an individual response.",
                    false,
                    "The slope interval estimates a coefficient, while a prediction interval concerns a new outcome."
                )
            ],

            cheatSheet: sheet(

                "Coefficient intervals quantify uncertainty in population regression parameters.",

                [
                    "Estimate ± critical value × SE.",
                    "Use residual degrees of freedom.",
                    "Slope interval estimates β₁.",
                    "Intercept interval estimates β₀.",
                    "An interval containing zero does not prove equality.",
                    "Coefficient intervals are not prediction intervals."
                ],

                [

                    formula(
                        "Slope Confidence Interval",
                        "CI = b₁ ± t*SE(b₁)",
                        "Estimate the population regression slope.",
                        [
                            ["b₁", "Estimated slope"],
                            ["t*", "Critical t value"],
                            ["SE(b₁)", "Slope standard error"]
                        ],
                        "b₁=2, slope SE=.50 and df=20.",
                        [
                            "95% t*≈2.086",
                            "ME=2.086(.50)=1.043",
                            "CI=2±1.043",
                            "=(.957,3.043)"
                        ],
                        "The population slope is estimated to lie between .957 and 3.043 at the 95% confidence level."
                    ),

                    formula(
                        "Intercept Confidence Interval",
                        "CI = b₀ ± t*SE(b₀)",
                        "Estimate the population intercept.",
                        [
                            ["b₀", "Estimated intercept"],
                            ["t*", "Critical t value"],
                            ["SE(b₀)", "Intercept standard error"]
                        ],
                        "b₀=25, SE(b₀)=5 and supplied t*=2.086.",
                        [
                            "ME=2.086(5)=10.43",
                            "CI=25±10.43",
                            "=(14.57,35.43)"
                        ],
                        "The interval estimates the population mean response at x=0."
                    )
                ],

                "Do not interpret a coefficient confidence interval as the range containing individual observations.",

                "R: confint(model, level=.95)"
            )
        },


        /* ==========================================
           8.12 — PREDICTION INTERVALS
        ========================================== */

        {
            id: "u08-prediction-intervals",

            number: "8.12",

            title: "Confidence vs. Prediction Intervals",

            icon: "PI",

            theme: "Baseball Predictions",

            explanation: `
Regression can estimate an average response or predict an individual outcome.

A confidence interval for the mean response estimates:

E(Y|X=x₀).

A prediction interval estimates a range for one new individual response at x₀.

Both intervals are centered at the fitted prediction:

ŷ₀=b₀+b₁x₀.

The mean-response standard error is:

SEmean=sₑ√[1/n+(x₀−x̄)²/Sxx].

The individual prediction standard error is:

SEpred=sₑ√[1+1/n+(x₀−x̄)²/Sxx].

The extra 1 represents individual error variability.

At the same predictor value and confidence level, the classical individual prediction interval is wider when residual variability is positive.

Both intervals generally become wider farther away from the average predictor value.

Interpolation uses predictor values within the observed range.

Extrapolation uses predictor values outside the observed range.

Extrapolation can be unreliable because the fitted relationship may not continue beyond the observed data.

The displayed curves represent pointwise intervals, not simultaneous confidence bands.
            `.trim(),

            example: `
Suppose a fitted baseball regression predicts:

ŷ₀=85 RBIs at 30 home runs.

Assume:

Residual SD=10.
n=25.
x̄=30.
x₀=30.

For the mean response:

SEmean=10√(1/25)

=2.

For an individual prediction:

SEpred=10√(1+1/25)

≈10.198.

With df=23, the 95% critical t is approximately 2.069.

Mean-response confidence interval:

85±2.069(2)

≈(80.86,89.14).

Individual prediction interval:

85±2.069(10.198)

≈(63.90,106.10).

The individual interval is much wider.
            `.trim(),

            remember:
                "Confidence interval: Average response. Prediction interval: Individual new response.",

            activity: predictionsActivity,

            questions: [

                mc(
                    "Which interval estimates the average RBIs among all players with 30 home runs?",
                    [
                        "Mean-response confidence interval",
                        "Individual prediction interval",
                        "Slope confidence interval"
                    ],
                    0,
                    "A mean-response confidence interval estimates the conditional population mean."
                ),

                tf(
                    "At the same predictor value and confidence level, an ordinary individual prediction interval is wider than the mean-response confidence interval when residual variability is positive.",
                    true,
                    "The individual prediction interval includes additional individual error variance."
                ),

                mc(
                    "A model is fitted using players with 10–40 home runs. Predicting at 65 home runs is an example of what?",
                    [
                        "Interpolation",
                        "Extrapolation",
                        "Random sampling"
                    ],
                    1,
                    "The predictor value is outside the observed data range."
                )
            ],

            cheatSheet: sheet(

                "Distinguish uncertainty about a mean response from uncertainty about an individual future response.",

                [
                    "Mean-response CI estimates E(Y|X=x₀).",
                    "Prediction interval concerns one new observation.",
                    "Both are centered at ŷ₀.",
                    "Prediction intervals include individual variability.",
                    "Uncertainty increases away from x̄.",
                    "Avoid unsupported extrapolation."
                ],

                [

                    formula(
                        "Mean-Response Standard Error",
                        "SEmean = sₑ√[1/n+(x₀−x̄)²/Sxx]",
                        "Estimate uncertainty in the fitted mean response at x₀.",
                        [
                            ["sₑ", "Residual standard error"],
                            ["n", "Sample size"],
                            ["x₀", "Prediction input"],
                            ["x̄", "Mean observed predictor"],
                            ["Sxx", "Σ(xᵢ−x̄)²"]
                        ],
                        "sₑ=10, n=25 and x₀=x̄=30.",
                        [
                            "(x₀−x̄)²=0",
                            "SEmean=10√(1/25)",
                            "=10(.20)",
                            "=2"
                        ],
                        "The estimated standard error of the mean response is two RBIs."
                    ),

                    formula(
                        "Individual Prediction Standard Error",
                        "SEpred = sₑ√[1+1/n+(x₀−x̄)²/Sxx]",
                        "Estimate uncertainty when predicting an independent new individual response.",
                        [
                            ["sₑ", "Residual standard error"],
                            ["n", "Sample size"],
                            ["x₀", "New predictor value"],
                            ["x̄", "Mean predictor"],
                            ["Sxx", "Centered predictor sum of squares"],
                            ["1", "Individual error variance contribution inside the square root"]
                        ],
                        "sₑ=10, n=25 and x₀=x̄.",
                        [
                            "SEpred=10√(1+1/25)",
                            "=10√1.04",
                            "≈10.198"
                        ],
                        "Individual prediction uncertainty is greater than mean-response uncertainty."
                    ),

                    formula(
                        "Mean-Response Confidence Interval",
                        "CImean = ŷ₀ ± t*SEmean",
                        "Estimate the average population response at a fixed predictor value.",
                        [
                            ["ŷ₀", "Fitted prediction"],
                            ["t*", "Critical t value"],
                            ["SEmean", "Mean-response standard error"]
                        ],
                        "ŷ₀=85, SEmean=2 and t*=2.069.",
                        [
                            "ME=2.069(2)=4.138",
                            "CI=85±4.138",
                            "≈(80.86,89.14)"
                        ],
                        "The interval estimates the population average RBIs for players at this predictor value."
                    ),

                    formula(
                        "Individual Prediction Interval",
                        "PI = ŷ₀ ± t*SEpred",
                        "Predict a new individual response under the classical regression model.",
                        [
                            ["ŷ₀", "Fitted prediction"],
                            ["t*", "Critical t value"],
                            ["SEpred", "Individual prediction standard error"]
                        ],
                        "ŷ₀=85, SEpred≈10.198 and t*=2.069.",
                        [
                            "ME≈2.069(10.198)",
                            "≈21.10",
                            "PI≈85±21.10",
                            "≈(63.90,106.10)"
                        ],
                        "The interval describes uncertainty in a new individual player's outcome."
                    )
                ],

                "Do not use a mean-response confidence interval when the goal is predicting one individual.",

                "R:\n" +

                "predict(model, newdata=data.frame(HR=30), interval='confidence')\n\n" +

                "predict(model, newdata=data.frame(HR=30), interval='prediction')"
            )
        },


        /* ==========================================
           8.13 — INTERPRETING REGRESSION OUTPUT
        ========================================== */

        {
            id: "u08-regression-output",

            number: "8.13",

            title: "Interpreting Regression Output",

            icon: ">_",

            theme: "R & Final Exam Preparation",

            explanation: `
Statistical software summarizes fitted regression models.

In R, simple linear regression can be fitted using:

lm(Y ~ X, data=mydata).

The coefficient table usually contains:

Estimate:
The estimated regression coefficient.

Std. Error:
The estimated sampling standard deviation of that coefficient.

t value:
The estimate divided by its standard error for a zero-coefficient null.

Pr(>|t|):
The two-sided p-value for testing whether the corresponding population coefficient equals zero.

Residual standard error:
An estimate of the error standard deviation.

Multiple R-squared:
The proportion of observed response variation explained by the fitted model.

Adjusted R-squared:
A version of R² that adjusts for sample size and the number of predictors.

For a model with p predictors and an intercept:

Adjusted R²=1−(1−R²)(n−1)/(n−p−1).

In simple linear regression, p=1.

Adjusted R² may be negative.

The overall F-test evaluates whether all non-intercept slope coefficients are zero.

In simple linear regression with one predictor:

F=t².

The overall F-test and corresponding two-sided slope t-test produce the same p-value.
            `.trim(),

            example: `
Consider a separate illustrative regression summary:

Term          Estimate    SE      t

Intercept       25        5      5

Home runs        2        .5     4

Sample size=22.

Residual df=20.

Slope estimate=2:

Each additional home run is associated with two more predicted RBIs.

Slope SE=.5:

This estimates sampling uncertainty in the slope.

Slope t=4:

The slope is four estimated standard errors above zero.

Two-sided p-value≈.0007.

Overall F statistic:

F=4²=16.

For this simple regression:

R²=F/(F+dfResidual)

=16/(16+20)

≈.4444.

Approximately 44.44% of observed response variation is explained.

Adjusted R²:

1−(1−.4444)(21/20)

≈.4167.
            `.trim(),

            remember:
                "Read the estimate for effect direction and magnitude, and the SE, t and p-value for uncertainty.",

            activity: regressionOutputActivity,

            questions: [

                mc(
                    "Which R output column contains the estimated regression slope?",
                    [
                        "Estimate",
                        "Std. Error",
                        "Pr(>|t|)"
                    ],
                    0,
                    "The Estimate column reports the fitted regression coefficients."
                ),

                numeric(
                    "A coefficient estimate is −.60 and its standard error is .20. Calculate the t statistic for a zero-coefficient null.",
                    -3,
                    "t=−.60/.20=−3."
                ),

                mc(
                    "In ordinary simple linear regression, R²=.64. What does this mean?",
                    [
                        "64% of observed response variation is explained by the fitted model",
                        "The slope equals .64",
                        "64% of future predictions must be exactly correct"
                    ],
                    0,
                    "R² measures explained observed response variation."
                )
            ],

            cheatSheet: sheet(

                "Regression output summarizes coefficient estimates, uncertainty, significance and model fit.",

                [
                    "Estimate: Fitted coefficient.",
                    "Std. Error: Estimated coefficient uncertainty.",
                    "t value: Standardized coefficient estimate.",
                    "Pr(>|t|): Two-sided coefficient p-value.",
                    "Residual standard error: Estimated error SD.",
                    "R²: Explained observed variation.",
                    "Adjusted R²: Complexity-adjusted fit measure.",
                    "Simple regression: F=t² for the zero-slope test."
                ],

                [

                    formula(
                        "Coefficient t Statistic",
                        "t = estimate/standard error",
                        "Interpret a software coefficient test against zero.",
                        [
                            ["estimate", "Estimated regression coefficient"],
                            ["standard error", "Estimated sampling SD of coefficient"]
                        ],
                        "Estimated slope=2 and SE=.50.",
                        [
                            "t=2/.50",
                            "=4"
                        ],
                        "The estimated slope is four estimated standard errors above zero."
                    ),

                    formula(
                        "Adjusted R-Squared",
                        "Adjusted R² = 1−(1−R²)(n−1)/(n−p−1)",
                        "Adjust R² for sample size and number of predictors in a model with an intercept.",
                        [
                            ["R²", "Ordinary coefficient of determination"],
                            ["n", "Sample size"],
                            ["p", "Number of non-intercept predictor coefficients"]
                        ],
                        "R²=4/9, n=22 and p=1.",
                        [
                            "1−R²=5/9",
                            "n−1=21",
                            "n−p−1=20",
                            "Adjusted R²=1−(5/9)(21/20)",
                            "≈.4167"
                        ],
                        "Adjusted R² accounts for model complexity relative to sample size."
                    ),

                    formula(
                        "Simple Regression F and t",
                        "F = t²",
                        "Relate the overall simple-regression F-test to the two-sided zero-slope t-test.",
                        [
                            ["F", "Overall regression F statistic"],
                            ["t", "Zero-slope t statistic"]
                        ],
                        "The regression slope test produces t=4.",
                        [
                            "F=4²",
                            "=16"
                        ],
                        "The overall F-test and the corresponding two-sided slope test have the same p-value."
                    ),

                    formula(
                        "Regression Overall F Statistic",
                        "F = (SSR/p)/(SSE/(n−p−1))",
                        "Compare explained mean square with residual mean square for ordinary regression with an intercept.",
                        [
                            ["SSR", "Explained sum of squares"],
                            ["SSE", "Residual sum of squares"],
                            ["p", "Number of non-intercept predictor coefficients"],
                            ["n", "Sample size"]
                        ],
                        "SSR=800, SSE=200, n=22 and p=1.",
                        [
                            "MSR=800/1=800",
                            "MSE=200/20=10",
                            "F=800/10",
                            "=80"
                        ],
                        "The explained mean square is 80 times the residual mean square."
                    )
                ],

                "A small p-value does not automatically mean that a model is practically useful or satisfies all assumptions.",

                "R commands:\n\n" +

                "model <- lm(RBI ~ HR, data=baseball)\n" +

                "summary(model)\n" +

                "confint(model)\n" +

                "anova(model)\n" +

                "coef(model)\n" +

                "residuals(model)\n" +

                "fitted(model)"
            )
        }
    ]
};

export default unit08;
