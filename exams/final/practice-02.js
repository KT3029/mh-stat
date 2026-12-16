
/* ==================================================
   M.H. STAT
   FINAL EXAM — PRACTICE 2

   Applied Statistical Reasoning

   Total Points: 100
   Time Limit: Unlimited

   Focus:
   - Applied statistical reasoning
   - Procedural error correction
   - Null and true distributions
   - Linear regression model interpretation
   - Logistic regression model interpretation
   - Numerical and categorical interactions
================================================== */

const examId = "final-practice-02";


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

    rubric: rubric.map(([label, points]) => ({
        label,
        points
    })),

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
    explanation,

    statements: statements.map(
        ([text, error, correction]) => ({
            text,
            error,
            correction
        })
    ),

    points: statements.filter(
        item => item[1]
    ).length * 3
});


/* ==================================================
   SECTION 1
   MIDTERM 1 — APPLIED STATISTICAL REASONING

   Total: 10 points
================================================== */

const sectionOne = [

    /* 1(a) — 6 points */

    procedure(

        "u01-study-design",

        `A university researcher investigates
whether attending optional review sessions
improves final examination performance.

The researcher randomly selects 150 students
from the university's enrollment records.

Students decide for themselves whether
to attend review sessions.

At the end of the quarter, examination
scores are collected.

The average examination score among
students attending review sessions is
higher than among students who do not attend.

The researcher makes the following statements.

Identify and correct the incorrect statements.

Each actual error is worth three points:

One point for identifying the error.
Two points for explaining the correction.

Incorrectly identifying a valid statement
as an error deducts one point.

The minimum score is zero.`,

        [

            [
                "Each sampled student represents one case in the dataset.",

                false,

                `Correct.

A case is an individual observational
unit represented in the dataset.`
            ],

            [
                "The explanatory variable is review-session attendance, and the response variable is examination score.",

                false,

                `Correct.

The researcher is investigating whether
attendance helps explain differences
in examination performance.`
            ],

            [
                "Because the students were randomly selected from the university population, this study is a randomized experiment.",

                true,

                `Random sampling and random assignment
are different procedures.

Students selected their own attendance
status.

The researcher did not randomly assign
students to attend or not attend.

Therefore, this is an observational study.`
            ],

            [
                "Examination score is numerical, while review-session attendance is a binary categorical variable.",

                false,

                `Correct.

Examination scores are quantitative
measurements.

Attendance has two categories.`
            ],

            [
                "The difference in average examination scores establishes that review-session attendance caused the improvement.",

                true,

                `An observed difference does not
establish causation.

Other variables, such as motivation,
prior academic ability, or study time,
may influence both attendance and
examination performance.

Random assignment would help address
these potential confounding variables.`
            ]
        ],

        `COMPLETE CORRECTED ANALYSIS

This is an observational study.

The researcher used random sampling,
which helps support generalization
to the target population when other
sampling conditions are satisfied.

However, the students were not
randomly assigned to attendance groups.

Consequently, the study may demonstrate
an association between attendance and
examination performance.

It does not establish that attendance
causes higher examination scores.

THE TWO ERRORS:

1. Confusing random sampling with
   random assignment.

2. Drawing a causal conclusion from
   an observational association.

IMPORTANT DISTINCTION

Random sampling concerns how individuals
are selected from the population.

Random assignment concerns how participants
are allocated to experimental treatments.`
    ),


    /* 1(b) — 4 points */

    written(

        "u05-p-values",

        `A researcher tests whether the proportion
of university students who regularly use
public transportation exceeds 0.50.

The hypotheses are:

H₀: p = 0.50.

Hₐ: p > 0.50.

The observed p-value is 0.032.

The researcher had selected a significance
level of α = 0.01 before collecting data.

State the appropriate statistical decision.

Interpret the p-value in context.

Explain why the decision does not prove
that exactly 50% of students use public
transportation.`,

        [
            [
                "Correctly compares 0.032 with the significance level of 0.01.",
                1
            ],
            [
                "Correctly fails to reject the null hypothesis.",
                1
            ],
            [
                "Interprets the p-value as the probability of obtaining a test statistic at least as extreme in the alternative direction, assuming the null hypothesis is true.",
                1
            ],
            [
                "Explains that insufficient evidence against the null does not establish that the population proportion equals 0.50.",
                1
            ]
        ],

        `STATISTICAL DECISION

p-value = 0.032.

α = 0.01.

Because 0.032 > 0.01, we fail to
reject the null hypothesis.

CONCLUSION

At the 1% significance level,
there is insufficient evidence
that more than half of university
students regularly use public
transportation.

P-VALUE INTERPRETATION

Assuming the true population
proportion is 0.50, the probability
of obtaining a test statistic at
least as large as the observed
test statistic is approximately 0.032.

This does not mean that there is
a 3.2% probability that H₀ is true.

FAILING TO REJECT

Failing to reject H₀ means that
the evidence was insufficient
under the selected decision rule.

It does not establish that the
population proportion equals 0.50.

Notice that the decision would
be different at α = 0.05.

The significance level should be
selected before examining the results.`
    )
];


/* ==================================================
   SECTION 2
   MIDTERM 2 — APPLIED STATISTICAL INFERENCE

   Total: 12 points
================================================== */

const sectionTwo = [

    /* 2(a) — 9 points */

    procedure(

        "u06-chi-square-independence",

        `A researcher investigates whether
students' housing arrangements are
associated with their preferred
method of transportation.

A random sample of 200 students
produces the following contingency table:

                    Bus    Bike    Car    Total

On campus            40      40     20      100

Off campus           50      20     30      100

Total                90      60     50      200

The researcher proposes the following
statistical analysis.

Assume independent observations and
appropriate sampling conditions.

Identify and correct all procedural errors.

Each actual error is worth three points.

Incorrect flags deduct one point.

Do not count consequences of earlier
errors as independent additional errors.`,

        [

            [
                "H₀: Housing arrangement and transportation preference are independent in the population.",

                false,

                `Correct.

The null hypothesis of a chi-square
independence test states that the two
categorical variables are independent.`
            ],

            [
                "Hₐ: Housing arrangement and transportation preference are associated in the population.",

                false,

                `Correct.

The alternative permits any association
between the categorical variables.`
            ],

            [
                "Because the expected table contains six cells, the reference distribution has six degrees of freedom.",

                true,

                `The degrees of freedom for an
independence test are:

df = (r − 1)(c − 1).

There are two housing categories
and three transportation categories.

df = (2 − 1)(3 − 1).

df = 2.`
            ],

            [
                "The expected number of on-campus students who prefer the bus is calculated as (100 × 90)/200 = 45.",

                false,

                `Correct.

Expected frequency under independence:

E = Row total × Column total
    / Grand total.`
            ],

            [
                "The Pearson chi-square statistic compares all observed cell counts with their corresponding expected counts.",

                false,

                `Correct.

χ² = Σ[(O − E)²/E].`
            ],

            [
                "Because the alternative does not specify a direction, I must calculate a two-sided chi-square p-value.",

                true,

                `The conventional Pearson chi-square
test always evaluates the upper tail.

Large chi-square statistics indicate
greater discrepancies between observed
and expected frequencies.

A nondirectional alternative does
not require two tails of the
chi-square reference distribution.`
            ],

            [
                "The correctly calculated Pearson statistic should be compared with the appropriate chi-square reference distribution.",

                false,

                `Correct.

The reference distribution must use
the appropriate degrees of freedom.`
            ],

            [
                "If the corrected test is significant, it proves that living on campus causes students to prefer bicycles.",

                true,

                `A significant independence test
provides evidence of an association.

It does not establish causation.

It also does not establish a specific
significant cell-level difference without
appropriate follow-up analysis.`
            ]
        ],

        `COMPLETE CORRECTED ANALYSIS

H₀:

Housing arrangement and transportation
preference are independent.

Hₐ:

Housing arrangement and transportation
preference are associated.

EXPECTED COUNTS

Both housing categories contain
100 observations.

Expected table:

                    Bus    Bike    Car

On campus            45      30     25

Off campus           45      30     25

DEGREES OF FREEDOM

df = (2 − 1)(3 − 1) = 2.

TEST STATISTIC

χ² = (40 − 45)²/45
   + (40 − 30)²/30
   + (20 − 25)²/25
   + (50 − 45)²/45
   + (20 − 30)²/30
   + (30 − 25)²/25.

χ² ≈ 9.778.

P-VALUE

Using the upper tail of a chi-square
distribution with two degrees of freedom:

p ≈ 0.0075.

DECISION

At α = 0.05, reject H₀.

There is statistically significant
evidence of an association between
housing arrangement and transportation
preference.

The result does not establish
a causal relationship.

THREE ERRORS

1. Incorrect degrees of freedom.

2. Incorrect two-sided p-value.

3. Unsupported causal conclusion.`
    ),


    /* 2(b) — 3 points */

    numeric(

        "u06-standard-error-selection",

        `Researchers compare the proportion
of successful applicants at two
independent universities.

University A:

n₁ = 200.
Successful applicants = 120.

University B:

n₂ = 200.
Successful applicants = 80.

The null hypothesis is:

H₀: p₁ = p₂.

Calculate the pooled null standard
error used in the conventional
two-proportion Z test.

Enter your answer as a decimal
rounded to four decimal places.`,

        0.05,

        `STEP 1: Calculate the pooled proportion.

p̂pool = (120 + 80)/(200 + 200).

p̂pool = 200/400.

p̂pool = 0.50.

STEP 2: Use the pooled null
standard error formula.

SE = √[p̂pool(1 − p̂pool)
       × (1/n₁ + 1/n₂)].

STEP 3: Substitute.

SE = √[0.50(0.50)
       × (1/200 + 1/200)].

SE = √[0.25 × 0.01].

SE = √0.0025.

SE = 0.05.

WHY POOL?

The null hypothesis specifies equal
population proportions.

Therefore, the conventional equality
test estimates a common proportion
using the combined sample.

For a standard confidence interval
for the difference between proportions,
we would generally use separate
sample proportion estimates instead.`,

        3,

        0.0001
    )
];


/* ==================================================
   SECTION 3
   PROFESSOR'S EXACT DISTRIBUTION QUESTIONS

   Total: 18 points

   Preserved from lecture photographs.
================================================== */

const sectionThree = [

    /* 3(a) — 9 points */

    sketch(

        "u05-null-true",

        `Choose a hypothesis testing test statistic of your choice. Create a rough sketch of what the distribution looks like under the null hypothesis, as well as what the true distribution of the statistic looks like, assuming the null hypothesis is true. Make sure to distinguish the two distributions in some way. Explain how these two distributions support our theoretical understanding of hypothesis testing when the null is true. (3 points for each sketch, 3 points for explanation)`,

        [

            [
                "Identifies a legitimate hypothesis-testing statistic.",
                1
            ],

            [
                "Draws the appropriate null reference distribution.",
                1
            ],

            [
                "Correctly labels the horizontal axis and null distribution.",
                1
            ],

            [
                "Uses the same statistic for the true sampling distribution.",
                1
            ],

            [
                "Correctly shows that the true and null distributions coincide under the specified true null model.",
                1
            ],

            [
                "Clearly distinguishes or labels both distributions.",
                1
            ],

            [
                "Explains why the actual sampling distribution agrees with the null reference distribution.",
                1
            ],

            [
                "Recognizes that random sampling variability may still produce extreme values.",
                1
            ],

            [
                "Correctly explains Type I error and its connection to the significance level.",
                1
            ]
        ],

        `MODEL ANSWER USING A T-STATISTIC

Suppose we conduct a one-sample
t-test for a population mean.

H₀: μ = 50.

Hₐ: μ ≠ 50.

Assume 25 independent observations
from a normally distributed population
with unknown population standard deviation.

TEST STATISTIC

T = (x̄ − μ₀)/(s/√n).

WHERE

x̄ = observed sample mean.

μ₀ = hypothesized population mean.

s = sample standard deviation.

n = sample size.

Under H₀:

T = (x̄ − 50)/(s/5).

NULL DISTRIBUTION

T follows a central t-distribution
with 24 degrees of freedom.

TRUE DISTRIBUTION

Suppose the actual population mean
really is 50.

The true sampling distribution
is also a central t-distribution
with 24 degrees of freedom.

DRAWING

Draw two symmetric, bell-shaped
t-distributions centered at T = 0.

The distributions should overlap.

Label one as the null distribution.

Label the other as the true distribution.

The horizontal axis represents T,
not the original measurements.

EXPLANATION

The null model accurately describes
the true population mean.

Consequently, the two distributions
coincide.

Random sampling variability can
still generate extreme T values.

For a two-sided test with α = 0.05,
the rejection regions contain a total
of 5% of the reference distribution.

Rejecting the null when it is true
is a Type I error.

OTHER ACCEPTABLE ANSWERS

A correct Z-test example is equally
acceptable.

A correctly explained chi-square or
F-statistic example may also be valid.

The important requirements are the
appropriate statistic, reference
distribution, matching true distribution,
and statistical explanation.`
    ),


    /* 3(b) — 9 points */

    sketch(

        "u05-null-false",

        `Choose a hypothesis testing test statistic of your choice. Create a rough sketch of what the distribution looks like under the null hypothesis, as well as what the true distribution of the statistic looks like, assuming the null hypothesis is false. Make sure to distinguish the two distributions in some way. Explain how these two distributions support our theoretical understanding of hypothesis testing when the null is false. (3 points for each sketch, 3 points for explanation)`,

        [

            [
                "Identifies a legitimate hypothesis-testing statistic.",
                1
            ],

            [
                "Draws the appropriate null reference distribution.",
                1
            ],

            [
                "Correctly labels the null distribution and test-statistic axis.",
                1
            ],

            [
                "Uses the same statistic under a specified false-null condition.",
                1
            ],

            [
                "Draws an appropriate true sampling distribution under the alternative.",
                1
            ],

            [
                "Distinguishes the distributions using clear labels and consistent scales.",
                1
            ],

            [
                "Explains why the null reference distribution remains the basis of the hypothesis test.",
                1
            ],

            [
                "Explains why the actual sampling distribution differs from the null distribution.",
                1
            ],

            [
                "Correctly explains statistical power or Type II error.",
                1
            ]
        ],

        `MODEL ANSWER USING A Z-STATISTIC

Suppose a manufacturer claims that
its packages have a mean weight
of 500 grams.

H₀: μ = 500.

Hₐ: μ < 500.

Assume normally distributed independent
observations.

Known population standard deviation:

σ = 20 grams.

Sample size:

n = 100.

Suppose the actual population mean
is 496 grams.

STANDARD ERROR

SE = σ/√n.

SE = 20/√100.

SE = 2 grams.

TEST STATISTIC

Z = (x̄ − 500)/2.

NULL DISTRIBUTION

Under H₀:

Z ~ N(0, 1).

TRUE DISTRIBUTION

Because the actual population mean
is 496:

Expected Z = (496 − 500)/2.

Expected Z = −2.

Therefore:

Z ~ N(−2, 1).

DRAWING

Draw the null distribution centered
at Z = 0.

Draw the true distribution centered
at Z = −2.

Both curves have standard deviation 1.

In this example, the true distribution
shifts LEFT rather than right.

For a lower-tailed test at α = 0.05,
the rejection boundary is approximately
Z = −1.645.

EXPLANATION

The null distribution describes what
we expect if the hypothesized mean
of 500 grams is correct.

Because the actual mean is lower,
the true sampling distribution of
the statistic shifts left.

Values within the rejection region
are more likely under this alternative.

Power is the probability of rejecting
the null under the specified alternative.

Here, power is approximately 0.639.

The Type II error probability is
approximately 0.361.

A false null is not guaranteed to
be rejected because the distributions
can overlap.

OTHER ACCEPTABLE ANSWERS

A right-shifting distribution is
also acceptable if supported by a
different specified alternative.

Other valid test statistics may be
used with their appropriate null
and alternative distributions.`
    )
];


/* ==================================================
   SECTION 4
   LINEAR REGRESSION — APPLIED INTERPRETATION

   Total: 30 points
================================================== */

const sectionFour = [

    /* 4(a) — 5 points */

    sketch(

        "u11-conditional-distribution",

        `A transportation researcher models
the duration of a bicycle commute
using the distance traveled.

The population model is:

Y | X = x ~ N(8 + 3x, 4²).

Where:

Y = commuting duration in minutes.

X = distance traveled in kilometers.

Sketch the conditional distributions
of commuting duration at the following
three distances:

X = 2 kilometers.

X = 6 kilometers.

X = 10 kilometers.

Clearly label the conditional means,
the response axis, and the distributions.

Explain how this representation differs
from treating the regression line as
a deterministic prediction of every
individual commute.`,

        [

            [
                "Correctly identifies the conditional means as 14, 26, and 38 minutes.",
                1
            ],

            [
                "Draws three approximately normal conditional distributions.",
                1
            ],

            [
                "Shows that all three distributions have the same standard deviation of 4 minutes.",
                1
            ],

            [
                "Clearly labels the response axis and the corresponding distance for each distribution.",
                1
            ],

            [
                "Explains that regression describes the conditional mean while individual responses vary around it.",
                1
            ]
        ],

        `STEP 1: Identify the model.

Y | X = x ~ N(8 + 3x, 4²).

The conditional mean is:

E(Y | X = x) = 8 + 3x.

The conditional variance is 16.

The conditional standard deviation
is 4 minutes.

STEP 2: Find the conditional means.

At X = 2:

μY|X = 8 + 3(2) = 14.

At X = 6:

μY|X = 8 + 3(6) = 26.

At X = 10:

μY|X = 8 + 3(10) = 38.

MODEL SKETCH

Draw three bell-shaped distributions
centered at 14, 26, and 38 minutes.

Their widths should be identical.

An acceptable alternative is to
draw an upward-sloping regression
line with conditional distributions
at the three selected predictor values.

INTERPRETATION

The typical commuting duration
increases by three minutes for each
additional kilometer.

However, people traveling the same
distance can have different actual
commuting durations.

The normal conditional distributions
represent that remaining variability.

The fitted or population regression
line describes a conditional mean,
not a guaranteed individual response.`
    ),


    /* 4(b) — 5 points */

    sketch(

        "u11-interval-behavior",

        `A simple linear regression analysis
predicts monthly electricity consumption
using the average outdoor temperature.

The fitted regression line has a
negative slope.

The average observed temperature is
15 degrees Celsius.

The researcher constructs pointwise
95% confidence intervals for the
mean response and 95% prediction
intervals for new individual responses.

Sketch the fitted regression line
and both sets of interval boundaries.

Show how the interval widths behave
at temperatures close to 15 degrees
and farther from 15 degrees.

Explain the difference between the
two interval types.`,

        [

            [
                "Draws a downward-sloping regression line and correctly labels the axes.",
                1
            ],

            [
                "Draws the confidence interval boundaries inside the prediction interval boundaries.",
                1
            ],

            [
                "Shows that both intervals are narrowest at X = 15 and become wider away from it.",
                1
            ],

            [
                "Explains that the confidence interval estimates the population mean response at a specified temperature.",
                1
            ],

            [
                "Explains that the prediction interval concerns a new individual response and includes additional residual variability.",
                1
            ]
        ],

        `MODEL SKETCH

The horizontal axis is outdoor
temperature in degrees Celsius.

The vertical axis is monthly
electricity consumption.

Draw a downward-sloping regression line.

Draw a narrow inner band around
the fitted line.

Draw a wider outer band around
the fitted line.

Mark X = 15 on the horizontal axis.

Both bands should be narrowest at
X = 15 and widen as X moves away
from that value.

CONFIDENCE INTERVAL

A confidence interval estimates
the population mean electricity
consumption at a particular temperature.

PREDICTION INTERVAL

A prediction interval describes
uncertainty about the electricity
consumption of a new individual
observation at that temperature.

WHY IS THE PREDICTION INTERVAL WIDER?

The prediction interval includes
uncertainty about the estimated mean
and the natural variation of individual
observations around that mean.

STANDARD ERROR COMPARISON

SEmean = s × √[
    1/n + (x₀ − x̄)²/Sxx
].

SEprediction = s × √[
    1 + 1/n + (x₀ − x̄)²/Sxx
].

The additional 1 represents the
individual residual variability.

For ordinary simple linear regression,
both expressions are minimized at
x₀ = x̄.

The intervals remain wider farther
away from the center of the observed
predictor values, even if the
regression slope is negative.`
    ),


    /* 4(c) — 4 points */

    written(

        "u11-mean-response-ci",

        `A regression model predicts the
amount of time required to complete
a programming assignment.

For students with four hours of
prior programming practice, the
model reports:

Predicted completion time: 80 minutes.

95% confidence interval: (74, 86).

95% prediction interval: (45, 115).

A student makes the following claims:

"The confidence interval means that
95% of students with four hours of
prior practice finish between 74
and 86 minutes."

"The prediction interval estimates
the average completion time of all
students with four hours of practice."

Evaluate both claims.

Provide a statistically correct
interpretation of each interval.`,

        [

            [
                "Identifies the first claim as incorrect.",
                1
            ],

            [
                "Correctly interprets (74, 86) as a confidence interval for the population mean completion time.",
                1
            ],

            [
                "Identifies the second claim as incorrect.",
                1
            ],

            [
                "Correctly interprets (45, 115) as a prediction interval for a new individual student's completion time.",
                1
            ]
        ],

        `Both claims are incorrect.

FIRST CLAIM

The interval from 74 to 86 minutes
is a confidence interval for the
population mean completion time,
conditional on four hours of prior
programming practice.

A correct interpretation is:

We are 95% confident that the
population mean completion time
for students with four hours of
prior practice is between 74
and 86 minutes, assuming the
regression model is appropriate.

This does not mean that 95% of
individual students finish within
that narrow range.

SECOND CLAIM

The interval from 45 to 115 minutes
is a prediction interval for the
completion time of a new individual
student with four hours of practice.

Under the model assumptions, the
prediction procedure has approximately
95% coverage for a new response.

The interval is wider because
individual completion times vary
around the conditional mean.

The student has reversed the
purposes of the two interval types.`
    ),


    /* 4(d) — 4 points */

    written(

        "u11-prediction-equations",

        `A multiple linear regression model
predicts the monthly electricity
consumption of households.

The fitted model is:

ŷ = 120 + 18x − 25D + 4xD + 6z.

Where:

x = number of household residents.

z = number of electric appliances
    in a specified appliance category.

D = 0 for households without
    a heat pump.

D = 1 for households with
    a heat pump.

Electricity consumption is measured
in kilowatt-hours.

Write the complete prediction
expression for a household with:

Four residents.

Three appliances in the specified
category.

A heat pump.

You do not need to evaluate
the expression.`,

        [

            [
                "Correctly substitutes x = 4.",
                1
            ],

            [
                "Correctly substitutes D = 1 and z = 3.",
                1
            ],

            [
                "Correctly includes the interaction term 4(4)(1).",
                1
            ],

            [
                "Writes the complete correct prediction expression or obtains the equivalent numerical prediction of 201.",
                1
            ]
        ],

        `The fitted equation is:

ŷ = 120 + 18x − 25D + 4xD + 6z.

Substitute the household's predictor
values:

x = 4.

D = 1.

z = 3.

COMPLETE PREDICTION EXPRESSION

ŷ = 120 + 18(4) − 25(1)
    + 4(4)(1) + 6(3).

This is sufficient for full credit
if the question does not require
numerical evaluation.

OPTIONAL EVALUATION

ŷ = 120 + 72 − 25 + 16 + 18.

ŷ = 201 kilowatt-hours.

COMMON MISTAKES

Omitting the interaction term.

Using D = 0 for a household
with a heat pump.

Treating the interaction coefficient
as a constant four-unit addition.

Forgetting to substitute the
additional numerical predictor z.`
    ),


    /* 4(e) — 6 points */

    written(

        "u11-interaction-interpretation",

        `A researcher investigates the
relationship between examination
performance, study time, and sleep.

The fitted linear regression model is:

ŷ = 25 + 3x + 4z + 0.5xz.

Where:

x = hours spent studying.

z = hours of sleep.

ŷ = predicted examination score.

Answer the following:

1. Write a simplified regression
   equation relating score to study
   time for a student who sleeps
   four hours.

2. Write a simplified regression
   equation relating score to study
   time for a student who sleeps
   eight hours.

3. Interpret the coefficient 0.5.

4. Explain why the coefficient 3
   is not the effect of study time
   at every possible sleep duration.`,

        [

            [
                "Correctly derives the four-hour sleep equation: ŷ = 41 + 5x.",
                2
            ],

            [
                "Correctly derives the eight-hour sleep equation: ŷ = 57 + 7x.",
                2
            ],

            [
                "Interprets 0.5 as the increase in the study-time slope per additional hour of sleep.",
                1
            ],

            [
                "Explains that the coefficient 3 is the study-time slope when z = 0, while the general slope is 3 + 0.5z.",
                1
            ]
        ],

        `ORIGINAL MODEL

ŷ = 25 + 3x + 4z + 0.5xz.

This is a numerical-by-numerical
interaction because both x and z
are numerical predictors.

PART 1: FOUR HOURS OF SLEEP

Set z = 4.

ŷ = 25 + 3x + 4(4) + 0.5x(4).

ŷ = 25 + 3x + 16 + 2x.

ŷ = 41 + 5x.

The predicted examination score
increases by five points per
additional study hour at z = 4.

PART 2: EIGHT HOURS OF SLEEP

Set z = 8.

ŷ = 25 + 3x + 4(8) + 0.5x(8).

ŷ = 25 + 3x + 32 + 4x.

ŷ = 57 + 7x.

The predicted examination score
increases by seven points per
additional study hour at z = 8.

PART 3: INTERACTION

The coefficient of xz is 0.5.

For every additional hour of sleep,
the estimated study-time slope
increases by 0.5 examination points
per study hour.

PART 4: MAIN EFFECT

The model can be rearranged as:

ŷ = (25 + 4z) + (3 + 0.5z)x.

The general study-time slope is:

3 + 0.5z.

The coefficient 3 represents the
study-time slope only when z = 0.

Because an interaction is present,
the association between study time
and examination score depends on
the value of sleep duration.

These coefficients describe model
associations, not necessarily
causal effects.`
    ),


    /* 4(f) — 6 points */

    written(

        "u11-model-term-pvalues",

        `A researcher fits a multiple linear
regression model predicting employee
training assessment scores.

The predictors are:

x = hours of preparation.

D = 0 for standard training.

D = 1 for specialized training.

z = years of previous experience.

The coefficient table is:

Term                 Estimate    p-value

Intercept              42.0       0.001

Preparation             2.4       0.003

Specialized training    5.0       0.120

Experience              1.8       0.008

Preparation
× Specialized          −0.9       0.021

Use α = 0.05.

Answer the following:

1. Identify the statistically significant
   predictor terms.

2. Interpret the experience coefficient.

3. Determine the preparation slope for
   each training program.

4. Interpret the interaction p-value.

5. Explain why the nonsignificant
   specialized-training main effect
   does not establish that both
   training programs are equivalent.`,

        [

            [
                "Identifies preparation, experience, and the interaction as significant, while the specialized-training main effect is nonsignificant.",
                1
            ],

            [
                "Interprets experience as an estimated increase of 1.8 score points per additional year, holding other predictors fixed.",
                1
            ],

            [
                "Correctly identifies the standard-training preparation slope as 2.4.",
                1
            ],

            [
                "Correctly identifies the specialized-training preparation slope as 1.5.",
                1
            ],

            [
                "Explains that the interaction p-value provides evidence of different preparation slopes.",
                1
            ],

            [
                "Explains that the specialized-training main effect concerns the group difference at zero preparation hours and does not establish equivalence elsewhere.",
                1
            ]
        ],

        `FITTED MODEL

ŷ = 42 + 2.4x + 5D + 1.8z − 0.9xD.

PART 1: SIGNIFICANT TERMS

Preparation:

p = 0.003.

Significant at α = 0.05.

Experience:

p = 0.008.

Significant.

Preparation × Specialized training:

p = 0.021.

Significant.

Specialized-training main effect:

p = 0.120.

Not statistically significant.

PART 2: EXPERIENCE

Holding preparation and training
program fixed, each additional year
of experience is associated with an
estimated 1.8-point increase in the
mean assessment score.

PART 3: PROGRAM-SPECIFIC SLOPES

STANDARD TRAINING

D = 0.

ŷ = 42 + 2.4x + 1.8z.

Preparation slope = 2.4.

SPECIALIZED TRAINING

D = 1.

ŷ = 47 + 1.5x + 1.8z.

Preparation slope = 2.4 − 0.9.

Preparation slope = 1.5.

PART 4: INTERACTION P-VALUE

H₀: βinteraction = 0.

Hₐ: βinteraction ≠ 0.

Because p = 0.021 < 0.05,
there is evidence that the
preparation slopes differ between
the training programs.

PART 5: MAIN EFFECT

The coefficient 5 represents the
specialized-versus-standard difference
when x = 0, holding z constant.

At other preparation times,
the predicted program difference is:

5 − 0.9x.

Consequently, the nonsignificant
main effect does not demonstrate
that the training programs have
identical predicted outcomes at
all preparation times.

The interaction must be considered
when interpreting the model.`
    )
];


/* ==================================================
   SECTION 5
   LOGISTIC REGRESSION — APPLIED INTERPRETATION

   Total: 30 points
================================================== */

const sectionFive = [

    /* 5(a) — 4 points */

    procedure(

        "u12-linear-vs-logistic",

        `A wildlife researcher investigates
whether the body mass of a penguin
can help predict whether it belongs
to a particular species.

The response is coded:

Y = 1 if the penguin belongs
      to the target species.

Y = 0 otherwise.

The researcher fits this logistic model:

log[p/(1 − p)] = −18 + 0.004x.

Where x is body mass in grams.

Evaluate the following statements.

Select the correct answer in the
question immediately following
this scenario.`,

        [

            [
                "The response variable is binary.",

                false,

                `Correct.

The outcome has two categories.`
            ]
        ],

        `This scenario is assessed by
the multiple-choice and written
questions below.`
    )
];


/* ==================================================
   REPLACE SECTION 5 WITH SCORED QUESTIONS

   Each question is compatible with the
   existing examination grading engine.
================================================== */

sectionFive.length = 0;


sectionFive.push(

    /* 5(a) — 4 points */

    written(

        "u12-linear-vs-logistic",

        `A wildlife researcher investigates
whether penguin body mass can help
predict membership in a particular
penguin species.

Y = 1 if the penguin belongs
      to the target species.

Y = 0 otherwise.

The fitted logistic regression is:

log[p/(1 − p)] = −18 + 0.004x.

Where x is body mass in grams.

A student claims:

"The model predicts the actual
response using a straight line.

The response has normally distributed
errors with constant variance."

Explain why this description is
incorrect.

Describe the response distribution,
the linear predictor, and the
relationship between the predictor
and probability scales.`,

        [

            [
                "Identifies the response as binary and conditionally Bernoulli.",
                1
            ],

            [
                "Explains that −18 + 0.004x represents fitted log-odds rather than the raw response or probability.",
                1
            ],

            [
                "Explains that the probability is obtained using the nonlinear logistic transformation.",
                1
            ],

            [
                "Explains that the classical constant-variance normal-error model is not the usual logistic regression response model.",
                1
            ]
        ],

        `LOGISTIC REGRESSION

The response is binary.

For a given predictor value:

Y | X = x ~ Bernoulli(p(x)).

The conditional mean is:

E(Y | X = x) = p(x).

The linear predictor is:

η = −18 + 0.004x.

This represents the predicted
log-odds of target-species membership.

It does not directly represent
the fitted probability.

PROBABILITY TRANSFORMATION

p(x) = exp(η)/(1 + exp(η)).

Therefore:

p(x) = exp(−18 + 0.004x)
       / [1 + exp(−18 + 0.004x)].

The probability curve is nonlinear
and remains between zero and one.

CONDITIONAL VARIANCE

For a Bernoulli response:

Var(Y | X = x) = p(x)[1 − p(x)].

The conditional variance generally
changes as the fitted probability
changes.

Unlike the usual classical linear
regression model, logistic regression
does not assume normally distributed
individual response errors with
constant variance.`
    ),


    /* 5(b) — 4 points */

    written(

        "u12-scale-conversions",

        `A fitted logistic regression model
produces predicted log-odds of −1.5
for an individual observation.

Convert this value into ordinary odds.

Then convert those odds into probability.

Write the relevant mathematical
expressions and explain why negative
log-odds do not imply a negative
probability.

Numerical approximations are optional.`,

        [

            [
                "Correctly writes the odds as exp(−1.5).",
                1
            ],

            [
                "Correctly constructs the probability expression exp(−1.5)/[1 + exp(−1.5)].",
                1
            ],

            [
                "Explains that negative log-odds correspond to odds between zero and one.",
                1
            ],

            [
                "Explains that the probability is positive and below 0.5.",
                1
            ]
        ],

        `GIVEN

Log-odds = −1.5.

STEP 1: CONVERT TO ODDS

Odds = exp(log-odds).

Odds = exp(−1.5).

Odds ≈ 0.2231.

The event is less likely to occur
than not to occur.

STEP 2: CONVERT TO PROBABILITY

p = Odds/(1 + Odds).

p = exp(−1.5)/[1 + exp(−1.5)].

p ≈ 0.1824.

The predicted probability is
approximately 18.24%.

WHY CAN LOG-ODDS BE NEGATIVE?

The natural logarithm of a positive
number smaller than one is negative.

For example:

ln(0.2231) ≈ −1.5.

However, the exponential of any
finite real number is positive.

Consequently, ordinary odds
cannot be negative.

The resulting probability remains
strictly between zero and one.

REFERENCE VALUES

Log-odds = 0:

Odds = 1.

Probability = 0.5.

Negative log-odds:

Odds < 1.

Probability < 0.5.

Positive log-odds:

Odds > 1.

Probability > 0.5.`
    ),


    /* 5(c) — 5 points */

    written(

        "u12-odds-ratio-interpretation",

        `Consider the penguin classification
model:

log[p/(1 − p)] = −18 + 0.004x.

Where x is body mass in grams.

Answer the following:

1. Interpret the body-mass coefficient
   on the log-odds scale.

2. Write the odds ratio for a one-gram
   increase in body mass.

3. Write the odds ratio for a 100-gram
   increase in body mass.

4. Interpret the 100-gram odds ratio.

5. Explain why the coefficient does
   not represent a constant change
   in species-membership probability.`,

        [

            [
                "Interprets 0.004 as the increase in predicted log-odds per additional gram.",
                1
            ],

            [
                "Correctly writes the one-gram odds ratio as exp(0.004).",
                1
            ],

            [
                "Correctly writes the 100-gram odds ratio as exp(100 × 0.004) = exp(0.4).",
                1
            ],

            [
                "Interprets the 100-gram increase as multiplying the predicted odds by approximately 1.49, or increasing the odds by approximately 49%.",
                1
            ],

            [
                "Explains that probability changes depend on the initial probability because the logistic transformation is nonlinear.",
                1
            ]
        ],

        `PART 1: LOG-ODDS COEFFICIENT

For each additional gram of
body mass, the estimated log-odds
of belonging to the target species
increase by 0.004.

PART 2: ONE-GRAM ODDS RATIO

OR = exp(0.004).

OR ≈ 1.004008.

The estimated odds are multiplied
by approximately 1.004 for each
additional gram.

This represents an increase of
approximately 0.4% in odds.

PART 3: 100-GRAM ODDS RATIO

Change in log-odds:

100 × 0.004 = 0.4.

OR = exp(0.4).

OR ≈ 1.4918.

PART 4: INTERPRETATION

A penguin that weighs 100 grams
more has estimated odds of target
species membership approximately
1.49 times as large.

This corresponds to approximately
49.18% higher estimated odds.

PART 5: PROBABILITY

The odds ratio is constant for
a fixed increase in body mass
under this simple logistic model.

However, the change in probability
is not constant.

For example, multiplying odds by
1.49 has a different probability
impact when the starting probability
is 0.10 versus 0.50.

A 49% increase in odds is not
a 49 percentage-point increase
in probability.`
    ),


    /* 5(d) — 5 points */

    written(

        "u12-prediction-construction",

        `A medical research dataset contains
a binary recovery outcome.

The fitted logistic regression model is:

log[p/(1 − p)] =
    −3 + 0.3x + 0.8D − 0.1xD + 0.02z.

Where:

p = probability of recovery.

x = number of treatment sessions.

z = age in years.

D = 0 for treatment method A.

D = 1 for treatment method B.

Write the complete mathematical
expression for the predicted probability
of recovery for a 40-year-old
individual receiving treatment B
with six treatment sessions.

You do not need to evaluate the
exponential expression.

Identify which part of your expression
represents log-odds and which part
represents probability.`,

        [

            [
                "Correctly substitutes x = 6 and z = 40.",
                1
            ],

            [
                "Correctly substitutes D = 1 for treatment B.",
                1
            ],

            [
                "Correctly includes the interaction contribution −0.1(6)(1).",
                1
            ],

            [
                "Obtains η = −0.2 or an equivalent correct unsimplified linear predictor.",
                1
            ],

            [
                "Correctly writes the logistic probability transformation and distinguishes it from the log-odds expression.",
                1
            ]
        ],

        `STEP 1: IDENTIFY THE INPUTS

x = 6.

D = 1.

z = 40.

STEP 2: CONSTRUCT THE LINEAR PREDICTOR

η = −3 + 0.3(6) + 0.8(1)
    − 0.1(6)(1) + 0.02(40).

η = −3 + 1.8 + 0.8 − 0.6 + 0.8.

η = −0.2.

This value represents the predicted
log-odds of recovery.

STEP 3: CONVERT TO PROBABILITY

p = exp(η)/(1 + exp(η)).

p = exp(−0.2)/[1 + exp(−0.2)].

An equivalent answer is:

p = 1/[1 + exp(0.2)].

The complete unsimplified logistic
expression is also acceptable.

OPTIONAL EVALUATION

p ≈ 0.4502.

The predicted probability is
approximately 45.02%.

COMMON MISTAKES

Reporting −0.2 as the probability.

Reporting exp(−0.2) as the probability
rather than as the odds.

Omitting the interaction term.

Using the wrong treatment indicator.

Remember that the logistic regression
equation produces log-odds before
the probability transformation.`
    ),


    /* 5(e) — 6 points */

    written(

        "u12-logistic-interactions",

        `A researcher models the probability
that an employee completes a
professional training program.

The fitted logistic regression
contains two binary predictors:

A = 0 if the employee has no
      previous relevant experience.

A = 1 if the employee has
      previous relevant experience.

B = 0 if the employee studies
      independently.

B = 1 if the employee receives
      a structured mentorship program.

The model is:

log[p/(1 − p)] =
    −2 + 0.7A + 0.9B − 0.4AB.

Answer the following:

1. Identify the reference group.

2. Write the predicted log-odds
   for each of the four possible
   combinations of A and B.

3. Determine the mentorship odds
   ratio among employees with no
   previous experience.

4. Determine the mentorship odds
   ratio among employees with
   previous experience.

5. Interpret the interaction
   coefficient of −0.4.`,

        [

            [
                "Identifies employees with no experience and independent study as the reference group.",
                1
            ],

            [
                "Correctly obtains log-odds of −2 and −1.3 for A = 0, B = 0 and A = 1, B = 0.",
                1
            ],

            [
                "Correctly obtains log-odds of −1.1 and −0.8 for A = 0, B = 1 and A = 1, B = 1.",
                1
            ],

            [
                "Correctly obtains exp(0.9) as the mentorship odds ratio for employees without previous experience.",
                1
            ],

            [
                "Correctly obtains exp(0.5) as the mentorship odds ratio for employees with previous experience.",
                1
            ],

            [
                "Explains that the mentorship log-odds contrast is 0.4 smaller among experienced employees, or that the ratio of mentorship odds ratios equals exp(−0.4).",
                1
            ]
        ],

        `MODEL

η = −2 + 0.7A + 0.9B − 0.4AB.

This is a binary-by-binary interaction.

REFERENCE GROUP

A = 0.

B = 0.

Employees without previous experience
who study independently.

FOUR GROUPS

GROUP 1

A = 0, B = 0.

η = −2.

GROUP 2

A = 1, B = 0.

η = −2 + 0.7.

η = −1.3.

GROUP 3

A = 0, B = 1.

η = −2 + 0.9.

η = −1.1.

GROUP 4

A = 1, B = 1.

η = −2 + 0.7 + 0.9 − 0.4.

η = −0.8.

MENTORSHIP EFFECT WITHOUT EXPERIENCE

When A = 0:

η = −2 + 0.9B.

The mentorship log-odds contrast
is 0.9.

OR = exp(0.9).

OR ≈ 2.46.

MENTORSHIP EFFECT WITH EXPERIENCE

When A = 1:

η = −1.3 + 0.5B.

The mentorship log-odds contrast
is 0.9 − 0.4 = 0.5.

OR = exp(0.5).

OR ≈ 1.65.

INTERACTION INTERPRETATION

The interaction coefficient is −0.4.

It indicates that the mentorship
log-odds contrast is 0.4 smaller
among experienced employees.

The ratio of the mentorship odds
ratios is:

exp(0.5)/exp(0.9).

= exp(−0.4).

≈ 0.6703.

The mentorship odds multiplier
among experienced employees is
approximately 67% of the mentorship
odds multiplier among employees
without prior experience.

This is not a constant 40%
decrease in probability.`
    ),


    /* 5(f) — 6 points */

    written(

        "u12-logistic-term-pvalues",

        `A researcher fits a logistic
regression model predicting whether
a student passes a professional
certification examination.

The coefficient table is:

Term                Estimate    p-value

Intercept             −2.5       0.001

Study hours            0.5       0.002

Previous experience    0.8       0.190

Practice tests         0.3       0.014

Study hours
× Experience          −0.2       0.009

Where:

x = study hours.

z = number of practice tests taken.

D = 0 for students without
    previous experience.

D = 1 for students with
    previous experience.

Use α = 0.05.

Answer the following:

1. Identify all statistically significant
   predictor terms.

2. Determine the study-hour log-odds
   slope for students without previous
   experience.

3. Determine the study-hour log-odds
   slope for students with previous
   experience.

4. Interpret the interaction p-value.

5. Interpret the practice-test coefficient
   on the odds scale.

6. Explain why the nonsignificant
   experience main effect does not
   establish that experience is
   unrelated to passing probability.`,

        [

            [
                "Identifies study hours, practice tests, and the interaction as significant, with experience main effect nonsignificant.",
                1
            ],

            [
                "Identifies the study-hour log-odds slope without previous experience as 0.5.",
                1
            ],

            [
                "Identifies the study-hour log-odds slope with previous experience as 0.3.",
                1
            ],

            [
                "Explains that the interaction p-value provides evidence that study-hour log-odds slopes differ by experience.",
                1
            ],

            [
                "Interprets exp(0.3), approximately 1.35, as the odds multiplier per additional practice test, holding other predictors fixed.",
                1
            ],

            [
                "Explains that the experience main effect concerns the group contrast at zero study hours and does not establish equality across all study-hour values.",
                1
            ]
        ],

        `FITTED LOGISTIC MODEL

η = −2.5 + 0.5x + 0.8D
    + 0.3z − 0.2xD.

PART 1: SIGNIFICANCE

Study hours:

p = 0.002.

Statistically significant.

Previous experience:

p = 0.190.

Main effect is not significant.

Practice tests:

p = 0.014.

Statistically significant.

Study hours × Experience:

p = 0.009.

Statistically significant.

PART 2: NO PREVIOUS EXPERIENCE

D = 0.

η = −2.5 + 0.5x + 0.3z.

Study-hour log-odds slope = 0.5.

The study-hour odds ratio is:

exp(0.5) ≈ 1.65.

PART 3: PREVIOUS EXPERIENCE

D = 1.

η = −1.7 + 0.3x + 0.3z.

Study-hour log-odds slope = 0.3.

The study-hour odds ratio is:

exp(0.3) ≈ 1.35.

PART 4: INTERACTION

H₀: βinteraction = 0.

Hₐ: βinteraction ≠ 0.

Because p = 0.009 < 0.05,
there is evidence that the
study-hour log-odds slope differs
depending on previous experience.

The fitted slope is smaller for
students with previous experience.

PART 5: PRACTICE TESTS

The coefficient is 0.3.

OR = exp(0.3).

OR ≈ 1.3499.

Holding study hours and experience
status fixed, each additional
practice test is associated with
approximately 35% higher estimated
odds of passing.

This is not a 35 percentage-point
increase in passing probability.

PART 6: EXPERIENCE MAIN EFFECT

The main-effect coefficient of 0.8
compares the two experience groups
at x = 0, holding practice tests fixed.

At a general study-hour value,
the experience log-odds contrast is:

0.8 − 0.2x.

The associated odds ratio is:

exp(0.8 − 0.2x).

The group contrast therefore depends
on study hours.

A nonsignificant main effect does
not establish that the groups are
identical at every possible value
of the interacting predictor.`
    )
);


/* ==================================================
   EXAMINATION SECTIONS
================================================== */

const sections = [

    {
        title: "Midterm 1 — Applied Statistical Reasoning",
        expectedPoints: 10,
        questions: sectionOne
    },

    {
        title: "Midterm 2 — Applied Statistical Inference",
        expectedPoints: 12,
        questions: sectionTwo
    },

    {
        title: "Null and True Test-statistic Distributions",
        expectedPoints: 18,
        questions: sectionThree
    },

    {
        title: "Linear Regression — Applied Interpretation",
        expectedPoints: 30,
        questions: sectionFour
    },

    {
        title: "Logistic Regression — Applied Interpretation",
        expectedPoints: 30,
        questions: sectionFive
    }
];


/* ==================================================
   BUILD ALL EXAMINATION QUESTIONS
================================================== */

const questions = sections.flatMap(

    (section, sectionIndex) =>

        section.questions.map(
            (question, questionIndex) => ({

                ...question,

                id:
                    `${examId}-s${sectionIndex + 1}-q${questionIndex + 1}`,

                section:
                    section.title,

                label:
                    `${sectionIndex + 1}(${String.fromCharCode(
                        97 + questionIndex
                    )})`
            })
        )
);


/* ==================================================
   INTERNAL VALIDATION
================================================== */

for (const section of sections) {

    const actualPoints = section.questions.reduce(

        (sum, question) =>
            sum + question.points,

        0
    );

    if (actualPoints !== section.expectedPoints) {

        throw new Error(

            `Section "${section.title}" must contain ` +
            `${section.expectedPoints} points. ` +
            `Found ${actualPoints}.`
        );
    }
}


/* Validate the examination total. */

const totalPoints = questions.reduce(

    (sum, question) =>
        sum + question.points,

    0
);


if (totalPoints !== 100) {

    throw new Error(

        `Final Exam Practice 2 must contain ` +
        `100 points. Found ${totalPoints}.`
    );
}


/* Validate the expected number of question parts. */

if (questions.length !== 18) {

    throw new Error(

        `Final Exam Practice 2 must contain ` +
        `18 question parts. Found ${questions.length}.`
    );
}


/* Validate question identity. */

const uniqueQuestionIds = new Set(

    questions.map(question => question.id)
);


if (uniqueQuestionIds.size !== questions.length) {

    throw new Error(

        "Final Exam Practice 2 contains duplicate question IDs."
    );
}


/* Validate all written and sketch rubrics. */

for (const question of questions) {

    if (
        question.type === "written" ||
        question.type === "sketch"
    ) {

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
    }

    if (question.type === "procedure") {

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
   EXAMINATION EXPORT
================================================== */

export const finalPracticeTwo = {

    id: examId,

    stage: "final",

    number: 2,

    title: "Applied Statistical Reasoning",

    description:
        "An advanced cumulative practice examination emphasizing procedural corrections, model interpretation, linear and logistic regression predictions, confidence and prediction intervals, numerical and categorical interactions, odds ratios, and model-term significance.",

    durationMinutes: null,

    questions
};


export default finalPracticeTwo;


/* ==================================================
   END OF FINAL EXAM PRACTICE 2
================================================== */
