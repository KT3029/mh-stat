
/* ==================================================
   M.H. STAT
   MIDTERM 2 — PRACTICE EXAM 2

   APPLIED STATISTICAL INFERENCE

   Total points: 100
   Time limit: Unlimited
   Questions: 25

   Focus:
   - Independent statistical reasoning
   - Procedural error identification
   - Statistical calculations
   - Interpretation of statistical output
   - Independent distribution sketches
   - Selection of appropriate statistical tests
================================================== */


/* ==================================================
   QUESTION BUILDERS
================================================== */

const tf = (
    topicId,
    prompt,
    answer,
    explanation
) => ({
    type: "tf",
    topicId,
    prompt,
    answer,
    explanation,
    points: answer ? 1 : 2
});


const choice = (
    topicId,
    prompt,
    options,
    answer,
    explanation,
    points = 2
) => ({
    type: "choice",
    topicId,
    prompt,
    options,
    answer,
    explanation,
    points
});


const numeric = (
    topicId,
    prompt,
    answer,
    explanation,
    points = 2,
    tolerance = 0.01
) => ({
    type: "number",
    topicId,
    prompt,
    answer,
    explanation,
    points,
    tolerance
});


const written = (
    topicId,
    prompt,
    rubric,
    explanation
) => ({
    type: "written",
    topicId,
    prompt,
    explanation,

    rubric: rubric.map(
        ([label, points]) => ({
            label,
            points
        })
    ),

    points: rubric.reduce(
        (sum, item) => sum + item[1],
        0
    )
});


const sketch = (
    topicId,
    prompt,
    rubric,
    explanation
) => ({
    ...written(
        topicId,
        prompt,
        rubric,
        explanation
    ),

    type: "sketch"
});


const procedure = (
    topicId,
    prompt,
    statements,
    explanation
) => ({

    type: "procedure",

    topicId,

    prompt,

    statements: statements.map(
        ([text, error, correction]) => ({
            text,
            error,
            correction
        })
    ),

    explanation,

    points: statements.filter(
        item => item[1]
    ).length * 3
});


/* ==================================================
   SECTION 1
   GOODNESS-OF-FIT PROCEDURAL ANALYSIS

   5 actual errors × 3 points

   Total: 15 points
================================================== */

const goodnessOfFit = [

    procedure(

        "u06-goodness-of-fit",

        `A professional baseball stadium sells tickets
in four seating categories.

Management predicts the following distribution
of ticket purchases:

Upper deck: 40%
Lower deck: 30%
Club seating: 20%
Premium seating: 10%

A random sample of 250 independent ticket
purchases produces the following observed counts:

Upper deck: 120
Lower deck: 55
Club seating: 45
Premium seating: 30

The stadium manager wants to investigate whether
the true distribution of ticket purchases differs
from the predicted distribution.

The following proposed statistical analysis
contains procedural errors.

Identify every incorrect step and provide
a specific correction.

Some statements are correct.

Do not count consequences of earlier errors
as additional independent errors.

Scoring:

+1 point for correctly identifying an error.

+2 additional points for accurately explaining
and correcting the error.

−1 point for incorrectly identifying a
valid step as an error.

Minimum question score: zero.`,

        [

            [
                `STEP 1 — Research objective

I am comparing the observed distribution of
one categorical variable against a fully
specified theoretical distribution.

Therefore, I will use a chi-square
goodness-of-fit test.`,

                false,

                `Correct.

The response is seating category, and the
researcher is comparing its observed frequency
distribution against specified probabilities.

A goodness-of-fit test is appropriate,
subject to its assumptions.`
            ],

            [
                `STEP 2 — Null hypothesis

H₀:

pUpper = 0.40

pLower = 0.30

pClub = 0.20

pPremium = 0.10.`,

                false,

                `Correct.

The null hypothesis specifies all four
population category probabilities.

The probabilities sum to one.`
            ],

            [
                `STEP 3 — Alternative hypothesis

Hₐ:

Every population seating-category probability
is larger than its corresponding hypothesized
probability.`,

                true,

                `The alternative is incorrect.

The appropriate omnibus alternative is that
at least one population category probability
differs from its hypothesized value.

The alternative does not require every
probability to increase.

Indeed, all four probabilities cannot increase
simultaneously because they must sum to one.`
            ],

            [
                `STEP 4 — Expected counts

I calculate expected counts using:

Eᵢ = npᵢ

The expected counts are:

Upper deck = 250(0.40) = 100

Lower deck = 250(0.30) = 75

Club seating = 250(0.20) = 50

Premium seating = 250(0.10) = 25.`,

                false,

                `Correct.

Expected counts are calculated by multiplying
each hypothesized probability by the total
sample size.

The expected counts sum to 250.

All expected counts exceed five.`
            ],

            [
                `STEP 5 — Degrees of freedom

There are four categories.

Because each category contributes an observed
and expected count, the degrees of freedom
are equal to four.`,

                true,

                `For goodness-of-fit with fully specified
category probabilities:

df = k − 1.

There are four categories.

Therefore:

df = 4 − 1 = 3.

The category counts are constrained by their
fixed total, which removes one degree of freedom.`
            ],

            [
                `STEP 6 — Test statistic

I calculate the Pearson chi-square statistic
using:

χ² = Σ[(Oᵢ − Eᵢ)²/Eᵢ].

This compares observed and expected counts
across all four seating categories.`,

                false,

                `Correct.

The Pearson statistic sums the squared
observed-minus-expected differences divided
by the corresponding expected counts.

For these data:

χ² = 400/100 + 400/75 + 25/50 + 25/25

χ² ≈ 10.833.`
            ],

            [
                `STEP 7 — Direction of evidence

A chi-square statistic close to zero provides
stronger evidence against the null because
small values are less typical.`,

                true,

                `This reverses the direction of evidence.

A small Pearson chi-square statistic indicates
that observed counts are close to expected
counts.

Larger chi-square statistics indicate greater
disagreement with the null model.`
            ],

            [
                `STEP 8 — P-value

Because the alternative hypothesis allows
probabilities to increase or decrease,
I calculate a two-sided p-value using both
tails of the chi-square distribution.`,

                true,

                `The conventional Pearson chi-square
goodness-of-fit test uses the upper tail.

The squared discrepancies already account for
both positive and negative differences between
observed and expected counts.

Calculate:

P(χ² ≥ observed χ² | H₀).

Do not include the lower tail.`
            ],

            [
                `STEP 9 — Conclusion

Assuming the corrected test produces a
statistically significant result, the test
proves that upper-deck seating is more popular
than predicted and lower-deck seating is
less popular than predicted.`,

                true,

                `The omnibus goodness-of-fit test does not
establish specific category-level departures
as individually statistically significant.

The correct conclusion is:

There is statistically significant evidence
that the population distribution of ticket
purchases differs from the predicted
distribution.

Observed-minus-expected differences may
describe possible patterns, but specific
inferential claims require additional analysis.`
            ]
        ],

        `COMPLETE CORRECTED ANALYSIS

H₀ specifies the four seating probabilities.

Hₐ states that at least one probability differs
from its specified value.

Expected counts:

100, 75, 50, 25.

Degrees of freedom:

df = 4 − 1 = 3.

Pearson chi-square statistic:

χ² ≈ 10.833.

The upper-tail p-value is approximately 0.0127.

At α = 0.05, reject H₀.

There is evidence that the true distribution
of seating-category purchases differs from
the hypothesized distribution.

The omnibus result does not establish
specific significant category differences.

The five independent errors concern:

- Alternative hypothesis
- Degrees of freedom
- Direction of evidence
- P-value calculation
- Interpretation of the conclusion`
    )
];


/* ==================================================
   SECTION 2
   CHI-SQUARE TEST OF INDEPENDENCE

   Four numerical questions × 2 points
   One written question × 4 points

   Total: 12 points
================================================== */

const independenceContext =

    `A university investigates the relationship
between participation in an academic mentoring
program and passing an introductory course.

A random sample of 100 independent students
produces the following observed counts:

                    Pass    Fail    Total

Mentoring             30      20       50

No mentoring          10      40       50

Total                 40      60      100

The researcher wants to determine whether
mentoring participation and course outcome
are associated in the student population.`;


const independence = [

    numeric(

        "u06-chi-square-independence",

        `${independenceContext}

Calculate the expected count for students
who participate in mentoring and pass
the course under the null hypothesis
of independence.`,

        20,

        `Expected count:

E = Row total × Column total / Grand total.

E = 50(40)/100.

E = 20.

Under independence, the expected number
of mentoring participants who pass is 20.`,

        2
    ),

    numeric(

        "u06-chi-square-independence",

        `${independenceContext}

Calculate the expected count for students
who do not participate in mentoring and
fail the course.`,

        30,

        `E = Row total × Column total / Grand total.

E = 50(60)/100.

E = 30.`,

        2
    ),

    numeric(

        "u06-chi-square-independence",

        `${independenceContext}

Calculate the complete Pearson chi-square
test statistic.

Use all four cells of the contingency table.

Do not apply a continuity correction.

Round your answer to three decimal places.`,

        50 / 3,

        `Expected counts:

20, 30, 20, 30.

χ² = Σ[(O − E)²/E].

χ² = (30 − 20)²/20

   + (20 − 30)²/30

   + (10 − 20)²/20

   + (40 − 30)²/30.

χ² = 5 + 3.3333 + 5 + 3.3333.

χ² ≈ 16.667.`,

        2,

        0.005
    ),

    numeric(

        "u06-chi-square-independence",

        `${independenceContext}

Calculate the degrees of freedom for
the chi-square test of independence.`,

        1,

        `df = (r − 1)(c − 1).

There are two rows and two columns,
excluding marginal totals.

df = (2 − 1)(2 − 1).

df = 1.`,

        2,

        0
    ),

    written(

        "u06-chi-square-independence",

        `${independenceContext}

The Pearson chi-square test produces:

χ² = 16.667

df = 1

p-value < 0.001

Use α = 0.05.

State the null and alternative hypotheses.

Make the appropriate statistical decision
and interpret the result.

Explain whether the result establishes
that mentoring causes students to pass.`,

        [

            [
                "States that H₀ specifies independence between mentoring participation and course outcome.",
                1
            ],

            [
                "States that Hₐ specifies an association between the two categorical variables.",
                1
            ],

            [
                "Rejects H₀ and concludes that there is statistically significant evidence of an association in the population.",
                1
            ],

            [
                "Explains that the observational study does not establish causation and may be affected by confounding.",
                1
            ]
        ],

        `H₀:

Mentoring participation and course outcome
are independent in the population.

Hₐ:

Mentoring participation and course outcome
are associated in the population.

Because p < 0.001 is below α = 0.05,
reject H₀.

There is statistically significant evidence
of an association between mentoring
participation and course outcome.

However, students were not randomly assigned
to mentoring.

Other characteristics, such as prior academic
preparation or motivation, may help explain
the observed association.

The test does not establish causation.`
    )
];


/* ==================================================
   SECTION 3
   INDEPENDENT TWO-SAMPLE T-TEST

   5 actual procedural errors × 3 points

   Total: 15 points
================================================== */

const independentMeans = [

    procedure(

        "u07-welch-test",

        `A sports science researcher investigates
whether a new recovery program improves
athletic performance.

Athletes are randomly assigned to either
a recovery-program group or a standard
training group.

Each athlete contributes one independent
performance score.

Recovery group:

Sample size = 64

Sample mean = 82.4 points

Sample standard deviation = 12 points

Standard training group:

Sample size = 48

Sample mean = 76.0 points

Sample standard deviation = 7 points

The researcher wants to determine whether
the population mean performance score
is higher under the recovery program.

Assume the samples satisfy the relevant
conditions for mean inference.

The analysis below contains procedural
errors.

Identify every incorrect step and provide
a precise correction.

Some steps are correct.

Do not count downstream consequences of
earlier mistakes as separate errors.

Each actual error is worth three points:

1 point for identification.

2 points for correction.

An incorrect flag deducts one point,
without reducing the total below zero.`,

        [

            [
                `STEP 1 — Parameter definitions

Let μR represent the population mean
performance score under the recovery program.

Let μS represent the population mean
performance score under standard training.`,

                false,

                `Correct.

These are population parameters describing
the two treatment conditions.`
            ],

            [
                `STEP 2 — Hypotheses

Hₐ: μR − μS > 0.

Because the research objective is expressed
in the alternative hypothesis, there is no
need to state a null hypothesis.`,

                true,

                `Both hypotheses must be specified.

An appropriate formulation is:

H₀: μR − μS = 0

Hₐ: μR − μS > 0.

More generally, the directional null is
μR − μS ≤ 0, with the conventional test
evaluated at the equality boundary.`
            ],

            [
                `STEP 3 — Sample structure

The observations are independent because
each athlete contributes one performance
score and participates in only one group.

A two-sample mean procedure is appropriate.`,

                false,

                `Correct under the stated independent
experimental design.

This is not paired data because there are
no repeated observations or matched pairs.`
            ],

            [
                `STEP 4 — Sample sizes

Before conducting the test, I randomly
remove 16 athletes from the recovery group
so that both groups contain 48 observations.

Equal sample sizes are required for an
independent two-sample t-test.`,

                true,

                `Independent two-sample t-tests do not
require equal sample sizes.

Retain all 64 recovery-group observations
and all 48 standard-training observations.

Unnecessary removal of valid observations
reduces available information and statistical
precision.`
            ],

            [
                `STEP 5 — Variance estimation

The sample standard deviations are
substantially different.

To make them more consistent, I will
combine them into a pooled variance estimate.

The equality-of-means null hypothesis
justifies this pooling.`,

                true,

                `Pooling requires a separately justified
equal-population-variance assumption.

The null hypothesis of equal means does not
imply equality of population variances.

There is no justified equal-variance
assumption in this scenario.

Welch's independent two-sample t-test is
the more appropriate conventional procedure.

Use:

SE = √(sR²/nR + sS²/nS).`
            ],

            [
                `STEP 6 — General test statistic

The general form of the standardized
difference-in-means statistic is:

t = [(x̄R − x̄S) − 0]/SE.

The standard error and reference degrees
of freedom should correspond to the
selected two-sample procedure.`,

                false,

                `Correct.

This standardizes the observed difference
relative to the null difference of zero.

For Welch's procedure, use the unpooled
standard error and Welch–Satterthwaite
degrees of freedom.`
            ],

            [
                `STEP 7 — P-value

Because the alternative hypothesis is
μR − μS > 0, I will calculate a two-sided
p-value from both tails of the
t-distribution.`,

                true,

                `The alternative is directional.

The correct p-value is the upper-tail
probability:

P(T ≥ observed t | H₀).

A two-sided p-value corresponds to an
alternative that the population means
differ in either direction.`
            ],

            [
                `STEP 8 — Statistical decision

I will compare the correctly calculated
p-value with the prespecified significance
level of α = 0.05.`,

                false,

                `Correct.

Reject H₀ when the p-value is at most
the selected significance level.

Otherwise, fail to reject H₀.`
            ],

            [
                `STEP 9 — Final conclusion

If the test is significant, it proves
that the population mean improvement
caused by the recovery program is
exactly 6.4 points.`,

                true,

                `The observed sample mean difference
is an estimate of the population mean
difference.

The hypothesis test evaluates evidence
against the null hypothesis.

It does not establish that the exact
population effect equals 6.4 points.

A suitable confidence interval would
quantify uncertainty about the magnitude.

An appropriate significant result supports
evidence that the recovery program has
a higher population mean performance score,
under the study design and assumptions.`
            ]
        ],

        `COMPLETE CORRECTED ANALYSIS

H₀: μR − μS = 0.

Hₐ: μR − μS > 0.

Retain all independent observations:

nR = 64.

nS = 48.

Use Welch's two-sample t-test.

Standard error:

SE = √(144/64 + 49/48).

SE ≈ 1.809.

Observed difference:

82.4 − 76.0 = 6.4.

Test statistic:

t = 6.4/1.809.

t ≈ 3.539.

Use the Welch–Satterthwaite degrees of freedom
and the corresponding upper-tail probability.

The result is statistically significant
at α = 0.05.

There is evidence that the population mean
performance score is higher under the recovery
program than under standard training.

The sample difference estimates the magnitude
but does not establish its exact population value.

The five procedural errors concern:

- Missing null hypothesis
- Unnecessary removal of observations
- Inappropriate variance pooling
- Incorrect p-value tail
- Overstatement of the population effect`
    )
];


/* ==================================================
   SECTION 4
   PAIRED OBSERVATIONS

   Three numerical questions × 2 points
   One written question × 4 points

   Total: 10 points
================================================== */

const pairedContext =

    `A researcher investigates whether a new
basketball training program improves
shooting performance.

The same 36 athletes complete a numerical
shooting-performance assessment before
and after the program.

For each athlete, define:

d = After score − Before score.

The paired differences have:

Number of pairs = 36.

Mean difference = 3 points.

Standard deviation of differences = 6 points.

The research objective is to determine
whether the population mean difference
is greater than zero.`;


const pairedInference = [

    numeric(

        "u07-paired-inference",

        `${pairedContext}

Calculate the estimated standard error
of the mean paired difference.`,

        1,

        `SE(d̄) = sd/√n.

SE = 6/√36.

SE = 6/6.

SE = 1 point.`,

        2
    ),

    numeric(

        "u07-paired-inference",

        `${pairedContext}

Using a null population mean difference
of zero, calculate the paired t statistic.`,

        3,

        `t = (d̄ − μd,₀)/(sd/√n).

t = (3 − 0)/1.

t = 3.

The observed mean difference is three
estimated standard errors above zero.`,

        2
    ),

    numeric(

        "u07-paired-inference",

        `${pairedContext}

Calculate the degrees of freedom for
the paired t-test.`,

        35,

        `A paired t-test is a one-sample t-test
applied to the paired differences.

df = n − 1.

df = 36 − 1.

df = 35.`,

        2,

        0
    ),

    written(

        "u07-paired-observations",

        `${pairedContext}

The paired t-test produces a one-sided
p-value of approximately 0.0025.

Use α = 0.05.

Explain why an independent two-sample
t-test would be inappropriate.

State both hypotheses and provide a
complete statistical conclusion.

Would these results alone prove that
the training program caused the improvement?`,

        [

            [
                "Explains that the same athletes are measured twice, creating paired rather than independent observations.",
                1
            ],

            [
                "States appropriate population mean-difference hypotheses: H₀: μd = 0 and Hₐ: μd > 0, or an equivalent directional formulation.",
                1
            ],

            [
                "Rejects H₀ and concludes that there is evidence of a positive population mean change in performance.",
                1
            ],

            [
                "Explains that the before-and-after design alone cannot isolate the program's causal effect from other changes over time.",
                1
            ]
        ],

        `The observations are paired because
each athlete contributes both a before
and an after measurement.

The appropriate analysis considers
one difference per athlete.

H₀: μd = 0.

Hₐ: μd > 0.

Because p ≈ 0.0025 is below 0.05,
reject H₀.

There is statistically significant
evidence that the population mean
performance change is positive.

However, without an appropriate
comparison group, changes over time
or other influences may contribute
to the observed improvement.`
    )
];


/* ==================================================
   SECTION 5
   ANOVA AND MULTIPLE COMPARISONS

   Four numerical questions × 2 points
   One written question × 4 points

   Total: 12 points
================================================== */

const anovaContext =

    `A researcher compares the performance
scores of athletes assigned to four
different training programs.

Each program contains ten independently
observed athletes.

The total sample size is 40.

The ANOVA output contains:

Source          SS       df       MS

Between        300       ?         ?

Within         720       ?         ?

Total         1020       39

Assume the conditions for classical
one-way ANOVA are satisfied.`;


const anova = [

    numeric(

        "u07-anova-calculations",

        `${anovaContext}

Calculate the degrees of freedom for
the between-group source of variation.`,

        3,

        `dfbetween = k − 1.

There are four groups.

dfbetween = 4 − 1 = 3.`,

        2,

        0
    ),

    numeric(

        "u07-anova-calculations",

        `${anovaContext}

Calculate the degrees of freedom for
the within-group source of variation.`,

        36,

        `dfwithin = N − k.

N = 40.

k = 4.

dfwithin = 40 − 4 = 36.`,

        2,

        0
    ),

    numeric(

        "u07-anova-calculations",

        `${anovaContext}

Calculate the ANOVA F statistic.

First determine the appropriate
between-group and within-group mean
squares.`,

        5,

        `MSbetween = SSbetween/dfbetween.

MSbetween = 300/3 = 100.

MSwithin = SSwithin/dfwithin.

MSwithin = 720/36 = 20.

F = MSbetween/MSwithin.

F = 100/20.

F = 5.`,

        2
    ),

    numeric(

        "u07-pairwise-comparisons",

        `After conducting an ANOVA comparing
four population means, a researcher
plans to investigate every possible
pair of means.

Using a Bonferroni adjustment and an
overall familywise significance level
of 0.05, calculate the adjusted
significance threshold.

Enter a decimal rounded to four
decimal places.`,

        0.05 / 6,

        `Number of possible pairs:

m = k(k − 1)/2.

m = 4(3)/2 = 6.

Bonferroni threshold:

αadjusted = 0.05/6.

αadjusted ≈ 0.0083.`,

        2,

        0.0001
    ),

    written(

        "u07-pairwise-comparisons",

        `${anovaContext}

The ANOVA produces a statistically
significant result at α = 0.05.

The researcher subsequently performs
six pairwise comparisons.

The unadjusted p-values are:

A versus B: 0.003

A versus C: 0.012

A versus D: 0.042

B versus C: 0.180

B versus D: 0.006

C versus D: 0.090

Explain the conclusion of the omnibus
ANOVA.

Using a Bonferroni correction for the
six comparisons, identify which pairs
remain statistically significant.

Explain why the unadjusted threshold
of 0.05 is inappropriate if the goal
is to control the familywise error
rate using Bonferroni.`,

        [

            [
                "Concludes that there is evidence that the four population means are not all equal.",
                1
            ],

            [
                "Identifies the adjusted threshold as approximately 0.00833.",
                1
            ],

            [
                "Correctly identifies A versus B and B versus D as the only significant pairwise comparisons.",
                1
            ],

            [
                "Explains that multiple comparisons increase the opportunity for Type I errors and that the Bonferroni adjustment controls the familywise error rate.",
                1
            ]
        ],

        `The omnibus ANOVA provides evidence
that at least one population mean differs
from another.

It does not establish that all means differ.

There are six pairwise comparisons.

The Bonferroni threshold is:

0.05/6 ≈ 0.00833.

Compare each unadjusted p-value with
this threshold.

A versus B: 0.003 — significant.

A versus C: 0.012 — not significant.

A versus D: 0.042 — not significant.

B versus C: 0.180 — not significant.

B versus D: 0.006 — significant.

C versus D: 0.090 — not significant.

Only A versus B and B versus D remain
statistically significant.

Using six unadjusted tests at 0.05 would
not generally control the probability
of at least one Type I error at 0.05.`
    )
];


/* ==================================================
   SECTION 6
   NULL AND TRUE TEST-STATISTIC DISTRIBUTIONS

   Two sketch questions × 9 points

   Total: 18 points

   Practice 2 removes the detailed sketching
   guidance provided in Practice 1.
================================================== */

const distributionSketches = [

    sketch(

        "u05-null-false",

        `TEST-STATISTIC DISTRIBUTIONS — CASE A

A manufacturer claims that the population
mean lifetime of a battery is 50 hours.

A researcher investigates whether the
true population mean is lower than
the manufacturer's claim.

Assume independent normally distributed
battery lifetimes and a known population
standard deviation of 10 hours.

A random sample contains 25 batteries.

The hypotheses are:

H₀: μ = 50

Hₐ: μ < 50

The significance level is α = 0.05.

Suppose the true population mean is
actually 46 hours.

Choose an appropriate test statistic.

Construct two sketches:

1. The distribution of the test statistic
   under the null hypothesis.

2. The true distribution of that same
   test statistic.

Clearly label and distinguish the
distributions.

Identify the rejection boundary.

Explain how the two distributions
illustrate hypothesis testing when
the null hypothesis is false.

Include the meanings of Type II error
and statistical power in your explanation.`,

        [

            [
                "Identifies a standardized one-sample Z statistic and labels the horizontal axis accordingly.",
                1
            ],

            [
                "Draws an appropriate normal null distribution centered at zero.",
                1
            ],

            [
                "Correctly places the left-tail rejection boundary at approximately Z = −1.645.",
                1
            ],

            [
                "Calculates or correctly identifies the standardized alternative mean as −2.",
                1
            ],

            [
                "Draws the true test-statistic distribution centered at −2 with standard deviation one.",
                1
            ],

            [
                "Clearly distinguishes the two distributions and uses a consistent standardized scale.",
                1
            ],

            [
                "Explains that the null reference distribution remains fixed even though the null hypothesis is false.",
                1
            ],

            [
                "Identifies Type II error as failure to reject under the specified false null, corresponding to the area right of the critical value under the true distribution.",
                1
            ],

            [
                "Identifies statistical power as rejection probability under the specified alternative, corresponding to the area left of the critical value under the true distribution.",
                1
            ]
        ],

        `MODEL RESPONSE

The test statistic is:

Z = (x̄ − μ₀)/(σ/√n).

The population standard deviation is known.

Under H₀:

Z ~ N(0, 1).

The standard error is:

SE = 10/√25 = 2.

Under the specified alternative:

δ = (46 − 50)/2 = −2.

Therefore:

Ztrue ~ N(−2, 1).

The true distribution is shifted two
standardized units to the left.

The left-tailed critical value is
approximately −1.645.

Reject H₀ for Z below this value.

Under the true distribution:

Type II error is the probability that
Z remains in the nonrejection region.

β = P(Ztrue ≥ −1.645).

β ≈ 0.361.

Power = 1 − β.

Power ≈ 0.639.

The null reference distribution remains
centered at zero, even when H₀ is false.`
    ),

    sketch(

        "u05-null-true",

        `TEST-STATISTIC DISTRIBUTIONS — CASE B

A researcher investigates whether the
population mean daily study duration
differs from four hours.

Assume independent normally distributed
observations and a known population
standard deviation.

The hypotheses are:

H₀: μ = 4

Hₐ: μ ≠ 4

The significance level is α = 0.01.

Suppose the true population mean
is exactly four hours.

Choose an appropriate test statistic.

Sketch its distribution under the null
hypothesis and its true distribution.

Clearly distinguish or label the two
distributions.

Identify the rejection regions.

Explain how the sketches illustrate
hypothesis testing when the null
hypothesis is true.

Explain whether rejecting a true null
hypothesis remains possible.`,

        [

            [
                "Identifies an appropriate standardized Z statistic rather than raw study durations.",
                1
            ],

            [
                "Draws a standard normal null distribution centered at zero.",
                1
            ],

            [
                "Labels the horizontal axis as Z and identifies the null distribution.",
                1
            ],

            [
                "Draws an appropriate true normal test-statistic distribution.",
                1
            ],

            [
                "Shows that the true distribution has the same center and spread as the null distribution.",
                1
            ],

            [
                "Clearly distinguishes the overlapping distributions through labels, line styles, or separate matching sketches.",
                1
            ],

            [
                "Correctly identifies two-sided rejection regions beyond approximately −2.576 and +2.576.",
                1
            ],

            [
                "Explains that each rejection tail contains 0.005 probability, for a total rejection probability of 0.01.",
                1
            ],

            [
                "Explains that rejecting a true null is a Type I error and remains possible because of sampling variability.",
                1
            ]
        ],

        `MODEL RESPONSE

The appropriate statistic is:

Z = (x̄ − μ₀)/(σ/√n).

Because the null hypothesis is true:

Znull ~ N(0, 1).

Ztrue ~ N(0, 1).

The two distributions overlap completely.

For a two-sided test with α = 0.01,
the critical values are approximately:

−2.576 and +2.576.

The lower rejection tail has probability
0.005.

The upper rejection tail also has
probability 0.005.

The total probability of rejecting
the true null hypothesis is 0.01.

This is the Type I error probability.

The true null does not guarantee that
every sample leads to failure to reject.

Random sampling variability can produce
extreme test statistics even when the
null hypothesis is true.`
    )
];


/* ==================================================
   SECTION 7
   ADVANCED STATISTICAL PROCEDURE SELECTION

   Six multiple-choice questions × 2 points

   Total: 12 points
================================================== */

const procedureSelection = [

    choice(

        "u07-paired-inference",

        `A researcher recruits 40 pairs of
identical twins.

Within each pair, one twin is assigned
to a new exercise program and the other
to a standard exercise program.

The outcome is a numerical fitness score.

The researcher wants to compare the
population mean fitness scores under
the two programs.

Which procedure best accounts for
the study design?`,

        [

            "Independent two-sample t-test",

            "Paired t-test",

            "Two-proportion Z test",

            "Chi-square test of independence"
        ],

        1,

        `The participants are deliberately
matched in twin pairs.

The two observations within each pair
are not treated as independent.

The appropriate analysis uses the
difference in fitness scores within
each pair and performs paired
mean inference.`
    ),

    choice(

        "u07-pooled-variance",

        `Two independent normally distributed
populations have unknown but equal
population variances, supported by
the measurement process and prior evidence.

The researcher wants to compare their
population means.

Which procedure explicitly incorporates
the common-variance assumption?`,

        [

            "Pooled independent two-sample t-test",

            "Paired t-test",

            "Two-proportion Z test",

            "Chi-square goodness-of-fit test"
        ],

        0,

        `The response is numerical and the
samples are independent.

The population variances are unknown,
but equality is justified in the scenario.

A pooled two-sample t-test explicitly
uses a common variance estimate.

Welch's procedure could also be used,
but it does not require or explicitly
impose equal population variances.`
    ),

    choice(

        "u06-goodness-of-fit",

        `A genetics researcher predicts that
four observable traits will occur in
the proportions:

9/16, 3/16, 3/16, and 1/16.

The researcher collects independent
observations and wants to investigate
whether the observed trait distribution
agrees with this theoretical distribution.

Which procedure is appropriate?`,

        [

            "One-proportion Z test",

            "Chi-square test of independence",

            "Chi-square goodness-of-fit test",

            "One-way ANOVA"
        ],

        2,

        `The research objective compares one
observed categorical distribution against
a fully specified probability distribution.

The probabilities do not have to be equal.

Use the chi-square goodness-of-fit test,
provided the expected-count conditions hold.`
    ),

    choice(

        "u06-chi-square-independence",

        `A university randomly samples students.

Each student reports:

Year in school:
First, second, third, or fourth.

Primary living arrangement:
Residence hall, apartment, or family home.

The researcher wants to determine whether
living arrangement is associated with
year in school.

Which statistical procedure is most suitable?`,

        [

            "Two-proportion Z test",

            "Chi-square goodness-of-fit test",

            "One-sample t-test",

            "Chi-square test of independence"
        ],

        3,

        `Both variables are categorical.

The researcher investigates whether
their joint distribution differs from
the independence model.

A chi-square independence test is
appropriate if its assumptions hold.`
    ),

    choice(

        "u07-anova-introduction",

        `A medical researcher randomly assigns
independent participants to five
different rehabilitation programs.

The outcome is the number of minutes
each participant can comfortably walk
after completing rehabilitation.

The researcher wishes to investigate
whether the five population mean
walking durations are equal.

Assume classical ANOVA conditions hold.

Which procedure is appropriate?`,

        [

            "Chi-square test of independence",

            "One-way ANOVA",

            "Paired t-test",

            "One-proportion Z test"
        ],

        1,

        `The response is numerical.

There are five independent groups.

The research question concerns equality
of population means across these groups.

Classical one-way ANOVA is appropriate.`
    ),

    choice(

        "u06-two-proportion-test",

        `A researcher surveys independent
samples of students from two universities.

At each university, students are classified
as either supporting or opposing a new
public transportation initiative.

The researcher wants to compare the
population percentage supporting the
initiative between the universities.

Assume sufficiently large expected
success and failure counts.

Which procedure most directly tests
equality of the two proportions?`,

        [

            "Independent two-sample t-test",

            "One-proportion Z test",

            "Two-proportion Z test",

            "Paired t-test"
        ],

        2,

        `The outcome is binary.

There are two independent populations.

The objective is to compare their
population proportions.

The conventional two-proportion Z test
directly addresses this equality hypothesis.`
    )
];


/* ==================================================
   SECTION 8
   RELATIONSHIPS AND CONFOUNDING

   One written response

   Total: 6 points
================================================== */

const confounding = [

    written(

        "u01-bias-confounding",

        `A university investigates factors
associated with obtaining a summer
internship.

Researchers collect observational data
from 500 students.

They record:

- Whether the student obtained an internship.
- Whether the student attended career workshops.
- Whether the student had previous work experience.

The researchers conduct two separate
hypothesis tests.

TEST A

Students who attended career workshops
had a higher observed internship
success proportion.

The association between workshop
attendance and internship success
produced:

p-value = 0.008.

TEST B

Students with previous work experience
had a higher observed internship
success proportion.

The association between previous work
experience and internship success
produced:

p-value = 0.002.

ADDITIONAL OBSERVATION

Students who attended career workshops
were also more likely to have previous
work experience.

This additional relationship was observed
descriptively but was not formally tested.

Use α = 0.05.

Answer the following questions:

1. What relationship is supported by Test A?

2. What relationship is supported by Test B?

3. What additional relationship complicates
   the interpretation of these findings?

4. Explain why the researchers cannot
   determine the separate causal effects
   of workshops and work experience
   using these two tests alone.`,

        [

            [
                "Identifies statistically significant evidence of an association between career workshop attendance and obtaining an internship.",
                1
            ],

            [
                "Correctly describes the observed direction: workshop attendees had a higher internship success proportion.",
                1
            ],

            [
                "Identifies statistically significant evidence of an association between previous work experience and obtaining an internship.",
                1
            ],

            [
                "Correctly describes the observed direction: students with prior experience had a higher internship success proportion.",
                1
            ],

            [
                "Identifies the additional association between workshop attendance and previous work experience.",
                1
            ],

            [
                "Explains that the explanatory variables are related and may confound one another's association with internship success; separate observational tests do not establish independent causal effects.",
                1
            ]
        ],

        `Both hypothesis tests produce p-values
below α = 0.05.

Test A provides evidence of an association
between workshop attendance and internship
success.

The observed internship success proportion
is higher among workshop attendees.

Test B provides evidence of an association
between previous work experience and
internship success.

The observed internship success proportion
is higher among students with previous
work experience.

However, workshop attendance and previous
work experience are also associated
with one another.

This additional relationship complicates
the interpretation.

For example, the apparent association
between workshop attendance and internship
success might partly reflect differences
in previous work experience.

The separate hypothesis tests cannot
establish independent causal effects.

A suitable multiple-variable analysis,
such as multiple logistic regression,
could investigate adjusted associations,
but causal conclusions would still
require appropriate design and assumptions.`
    )
];


/* ==================================================
   BUILD THE COMPLETE PRACTICE EXAM
================================================== */

const sections = [

    [
        "Goodness-of-fit procedural analysis",
        goodnessOfFit,
        15
    ],

    [
        "Categorical independence",
        independence,
        12
    ],

    [
        "Independent two-sample inference",
        independentMeans,
        15
    ],

    [
        "Paired observations",
        pairedInference,
        10
    ],

    [
        "ANOVA and multiple comparisons",
        anova,
        12
    ],

    [
        "Null and true test-statistic distributions",
        distributionSketches,
        18
    ],

    [
        "Advanced statistical procedure selection",
        procedureSelection,
        12
    ],

    [
        "Relationships and confounding",
        confounding,
        6
    ]
];


const id = "midterm-02-practice-02";


const questions = sections.flatMap(

    ([section, items], sectionIndex) =>

        items.map((question, index) => ({

            ...question,

            id:
                `${id}-s${sectionIndex + 1}-q${index + 1}`,

            section,

            label:
                `${sectionIndex + 1}(${String.fromCharCode(97 + index)})`
        }))
);


/* ==================================================
   EXAM EXPORT
================================================== */

export const midtermTwoPracticeTwo = {

    id,

    stage: "midterm-02",

    number: 2,

    title: "Applied Statistical Inference",

    description:
        "An untimed advanced assessment emphasizing complete statistical analyses, procedural corrections, chi-square calculations, independent and paired mean inference, ANOVA, multiple comparisons, independent test-statistic sketches, procedure selection, and confounding.",

    durationMinutes: null,

    questions
};


/* ==================================================
   SECTION POINT VALIDATION

   Every section is checked independently.
================================================== */

for (const [section, items, expectedTotal] of sections) {

    const actualTotal = items.reduce(
        (sum, question) =>
            sum + question.points,
        0
    );

    if (actualTotal !== expectedTotal) {

        throw new Error(
            `Midterm 2 Practice 2 — Section "${section}" ` +
            `must contain ${expectedTotal} points. ` +
            `Found ${actualTotal}.`
        );
    }
}


/* ==================================================
   COMPLETE EXAM VALIDATION
================================================== */

const totalPoints = questions.reduce(
    (sum, question) =>
        sum + question.points,
    0
);


if (totalPoints !== 100) {

    throw new Error(
        `Midterm 2 Practice 2 must contain 100 points. ` +
        `Found ${totalPoints}.`
    );
}


if (questions.length !== 25) {

    throw new Error(
        `Midterm 2 Practice 2 must contain 25 questions. ` +
        `Found ${questions.length}.`
    );
}


const questionIds = new Set();

const validTypes = new Set([

    "tf",

    "choice",

    "number",

    "written",

    "sketch",

    "procedure"
]);


for (const question of questions) {


    /* --------------------------------------------
       Validate question identity
    -------------------------------------------- */

    if (!question.id) {

        throw new Error(
            "Question is missing an ID."
        );
    }


    if (questionIds.has(question.id)) {

        throw new Error(
            `Duplicate question ID: ${question.id}`
        );
    }

    questionIds.add(question.id);


    /* --------------------------------------------
       Validate required properties
    -------------------------------------------- */

    if (!question.topicId) {

        throw new Error(
            `Missing topic ID: ${question.id}`
        );
    }


    if (
        typeof question.prompt !== "string" ||
        !question.prompt.trim()
    ) {

        throw new Error(
            `Missing question prompt: ${question.id}`
        );
    }


    if (!validTypes.has(question.type)) {

        throw new Error(
            `Invalid question type: ${question.id}`
        );
    }


    if (
        !Number.isFinite(question.points) ||
        question.points <= 0
    ) {

        throw new Error(
            `Invalid point value: ${question.id}`
        );
    }


    /* --------------------------------------------
       True/false validation
    -------------------------------------------- */

    if (question.type === "tf") {

        const expectedPoints =
            question.answer ? 1 : 2;

        if (
            typeof question.answer !== "boolean" ||
            question.points !== expectedPoints
        ) {

            throw new Error(
                `Invalid true/false question: ${question.id}`
            );
        }
    }


    /* --------------------------------------------
       Multiple-choice validation
    -------------------------------------------- */

    if (question.type === "choice") {

        if (
            !Array.isArray(question.options) ||
            question.options.length === 0 ||
            !Number.isInteger(question.answer) ||
            question.answer < 0 ||
            question.answer >= question.options.length
        ) {

            throw new Error(
                `Invalid multiple-choice question: ${question.id}`
            );
        }
    }


    /* --------------------------------------------
       Numerical answer validation
    -------------------------------------------- */

    if (question.type === "number") {

        if (
            !Number.isFinite(question.answer) ||
            !Number.isFinite(question.tolerance) ||
            question.tolerance < 0
        ) {

            throw new Error(
                `Invalid numerical question: ${question.id}`
            );
        }
    }


    /* --------------------------------------------
       Written and sketch rubric validation
    -------------------------------------------- */

    if (
        question.type === "written" ||
        question.type === "sketch"
    ) {

        if (
            !Array.isArray(question.rubric) ||
            question.rubric.length === 0
        ) {

            throw new Error(
                `Missing rubric: ${question.id}`
            );
        }

        const rubricTotal = question.rubric.reduce(
            (sum, criterion) =>
                sum + criterion.points,
            0
        );

        if (rubricTotal !== question.points) {

            throw new Error(
                `Rubric mismatch: ${question.id}`
            );
        }

        for (const criterion of question.rubric) {

            if (
                typeof criterion.label !== "string" ||
                !criterion.label.trim() ||
                !Number.isFinite(criterion.points) ||
                criterion.points <= 0
            ) {

                throw new Error(
                    `Invalid rubric criterion: ${question.id}`
                );
            }
        }
    }


    /* --------------------------------------------
       Procedural error validation
    -------------------------------------------- */

    if (question.type === "procedure") {

        if (
            !Array.isArray(question.statements) ||
            question.statements.length === 0
        ) {

            throw new Error(
                `Missing procedure statements: ${question.id}`
            );
        }

        for (const statement of question.statements) {

            if (
                typeof statement.text !== "string" ||
                typeof statement.error !== "boolean" ||
                typeof statement.correction !== "string"
            ) {

                throw new Error(
                    `Invalid procedure statement: ${question.id}`
                );
            }
        }

        const errorCount = question.statements.filter(
            statement => statement.error
        ).length;

        if (question.points !== errorCount * 3) {

            throw new Error(
                `Procedure scoring mismatch: ${question.id}`
            );
        }
    }
}


/* ==================================================
   TIMER VALIDATION
================================================== */

if (midtermTwoPracticeTwo.durationMinutes !== null) {

    throw new Error(
        "Midterm 2 Practice 2 must remain untimed."
    );
}


/* ==================================================
   DEFAULT EXPORT
================================================== */

export default midtermTwoPracticeTwo;
