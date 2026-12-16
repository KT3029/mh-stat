
/* ==================================================
   M.H. STAT
   FINAL EXAM — PRACTICE 1

   Comprehensive Foundations

   Total Points: 100
   Time Limit: Unlimited

   Coverage:
   - Midterm 1 review
   - Midterm 2 review
   - Null and true distributions
   - Linear regression
   - Logistic regression
================================================== */

const examId = "final-practice-01";


/* ==================================================
   QUESTION BUILDERS
================================================== */

const tf = (topicId, prompt, answer, explanation) => ({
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


/* ==================================================
   SECTION 1
   MIDTERM 1 — ESSENTIAL REVIEW

   Total: 10 points
================================================== */

const sectionOne = [

    choice(
        "u01-variable-types",

        `A university collects the following
information about its students:

- Student identification number
- Graduation year
- Academic major
- Satisfaction rating: Poor, Fair, Good,
  Very Good, Excellent

Which classification is correct?`,

        [
            "Graduation year is numerical, and satisfaction rating is ordinal categorical.",
            "Graduation year is nominal categorical, and satisfaction rating is numerical.",
            "Student identification number is a meaningful quantitative measurement.",
            "Academic major is ordinal categorical."
        ],

        0,

        `Graduation year has meaningful numerical
differences and ordering.

Satisfaction rating consists of categories
with an intrinsic order, making it ordinal.

Academic major is nominal categorical.

Student identification numbers are
identifiers rather than meaningful
quantitative measurements.`
    ),

    choice(
        "u02-graph-selection",

        `Researchers record the individual study
hours of students in four university courses.

They want to compare the distributions
of study hours across all four courses.

Which graphical representation is most
appropriate?`,

        [
            "A pie chart of average study hours",
            "A line chart connecting course averages",
            "Side-by-side boxplots",
            "A bar chart showing only the four means"
        ],

        2,

        `Side-by-side boxplots communicate
the center, spread, quartiles, and possible
outliers of each distribution.

A graph showing only group means does
not adequately describe the distributions.`
    ),

    choice(
        "u01-randomization",

        `A researcher randomly selects 200 students
from a university population.

The researcher then randomly assigns those
students to one of two study programs.

What is the primary purpose of random
assignment?`,

        [
            "To guarantee that the sample represents the entire population",
            "To reduce systematic differences between treatment groups",
            "To increase the population size",
            "To eliminate every possible source of measurement error"
        ],

        1,

        `Random assignment helps balance potential
confounding variables between treatments
on average.

Random sampling addresses how participants
are selected from a population.

Random assignment addresses how selected
participants receive treatments.

These procedures serve different purposes.`
    ),

    tf(
        "u02-spread",

        "If the original observations are measured in centimeters, their standard deviation is measured in square centimeters.",

        false,

        `Standard deviation has the same units
as the original observations.

If observations are measured in centimeters:

Standard deviation: centimeters.

Variance: square centimeters.

Standard deviation is the square root
of variance.`
    ),

    tf(
        "u05-confidence-intervals",

        "A particular calculated 95% frequentist confidence interval gives a 95% probability that the fixed population parameter lies inside that interval.",

        false,

        `After the interval has been calculated,
its endpoints and the population parameter
are fixed.

The interval either contains the parameter
or it does not.

The 95% confidence level describes the
long-run coverage rate of the procedure
used to construct the intervals.`
    )
];


/* ==================================================
   SECTION 2
   MIDTERM 2 — ESSENTIAL REVIEW

   Total: 12 points
================================================== */

const sectionTwo = [

    choice(
        "u06-goodness-of-fit",

        `A game developer claims that a random
reward generator produces four reward types
with probabilities:

Common: 0.50
Uncommon: 0.30
Rare: 0.15
Legendary: 0.05

A researcher records 1,000 independent
rewards and wants to test whether the
distribution agrees with these probabilities.

Which procedure is appropriate?`,

        [
            "Chi-square test of independence",
            "Chi-square goodness-of-fit test",
            "One-way ANOVA",
            "Independent two-sample t-test"
        ],

        1,

        `The researcher is comparing one observed
categorical distribution against a fully
specified theoretical distribution.

This is a goodness-of-fit problem.

An independence test instead investigates
the relationship between two categorical
variables.`
    ),

    numeric(
        "u06-chi-square-independence",

        `A contingency table contains:

Row total: 80
Column total: 50
Grand total: 200

Calculate the expected frequency of
the corresponding cell under the null
hypothesis of independence.`,

        20,

        `Expected count:

E = (Row total × Column total)
    / Grand total

E = (80 × 50)/200

E = 20.`,

        2
    ),

    tf(
        "u06-chi-square-distribution",

        "A conventional Pearson chi-square goodness-of-fit test calculates its p-value using both the lower and upper tails of the chi-square distribution.",

        false,

        `Pearson's chi-square statistic measures
the overall discrepancy between observed
and expected counts.

χ² = Σ[(O − E)²/E].

Both positive and negative discrepancies
increase the statistic because the
differences are squared.

Only large chi-square statistics provide
evidence against the conventional null
model.

Therefore, the p-value uses the upper tail.`
    ),

    tf(
        "u07-pooled-variance",

        "When testing whether two population means are equal, the null hypothesis of equal means automatically justifies pooling the population variances.",

        false,

        `Population means and population variances
are separate parameters.

Equal means do not imply equal variances.

Pooling requires a separately justified
equal-population-variance assumption.

Welch's two-sample t-test does not require
that assumption.`
    ),

    choice(
        "u07-anova-introduction",

        `A researcher investigates whether
the population mean final examination
scores differ across four independently
sampled teaching programs.

Assume the conditions for classical
one-way ANOVA are satisfied.

Which procedure should the researcher use?`,

        [
            "Two-proportion Z test",
            "Paired t-test",
            "Chi-square goodness-of-fit test",
            "One-way ANOVA"
        ],

        3,

        `The response variable is numerical.

There are four independent groups.

One-way ANOVA investigates whether
the population means are all equal.

A significant result does not identify
which specific population means differ.

Appropriate follow-up comparisons are
required for that purpose.`
    ),

    choice(
        "u07-paired-inference",

        `Thirty participants complete a numerical
memory assessment before and after a
training program.

The researcher wants to investigate
whether the population mean score
changes after the program.

Which test is appropriate?`,

        [
            "Independent two-sample t-test",
            "Paired t-test",
            "Two-proportion Z test",
            "Chi-square test of independence"
        ],

        1,

        `Each participant contributes two related
measurements.

Calculate one difference for each
participant:

Difference = After − Before.

Then conduct a one-sample t procedure
on the differences.

The two groups of measurements should
not be treated as independent.`
    )
];


/* ==================================================
   SECTION 3
   EXACT PROFESSOR SKETCH QUESTIONS

   These two prompts follow the wording
   of the lecture photographs.

   Question A: 9 points
   Question B: 9 points

   Total: 18 points
================================================== */

const sectionThree = [

    sketch(
        "u05-null-true",

        `Choose a hypothesis testing test statistic of your choice. Create a rough sketch of what the distribution looks like under the null hypothesis, as well as what the true distribution of the statistic looks like, assuming the null hypothesis is true. Make sure to distinguish the two distributions in some way. Explain how these two distributions support our theoretical understanding of hypothesis testing when the null is true. (3 points for each sketch, 3 points for explanation)`,

        [
            [
                "Identifies a valid test statistic rather than simply a raw measurement.",
                1
            ],
            [
                "Draws an appropriate reference distribution under the null hypothesis.",
                1
            ],
            [
                "Correctly labels the null distribution and the statistic's horizontal axis.",
                1
            ],
            [
                "Uses the same statistic for the true sampling distribution.",
                1
            ],
            [
                "Shows that the true and null distributions coincide under the specified true null model.",
                1
            ],
            [
                "Clearly distinguishes or labels the two distributions.",
                1
            ],
            [
                "Explains why the distributions agree when the null hypothesis is true.",
                1
            ],
            [
                "Recognizes that sampling variability can still produce extreme test statistics.",
                1
            ],
            [
                "Correctly explains Type I error or its relationship to the significance level.",
                1
            ]
        ],

        `MODEL ANSWER

Choose a one-sample Z test for a
population mean.

Assume independent observations from
a normal population with known standard
deviation.

H₀: μ = 100.

Hₐ: μ ≠ 100.

Suppose the true population mean
is actually 100.

The test statistic is:

Z = (x̄ − μ₀)/(σ/√n).

Under the null hypothesis:

Z ~ N(0, 1).

Because the null hypothesis is true,
the actual sampling distribution is
also N(0, 1).

DRAWING:

Draw two overlapping bell-shaped curves
centered at Z = 0.

Alternatively, draw two separate but
identical standard normal distributions.

Label one:

Null distribution.

Label the other:

True sampling distribution.

The horizontal axis represents the
Z test statistic, not the original
measurements.

For a two-sided test at α = 0.05:

Critical values are −1.96 and +1.96.

The combined rejection regions contain
5% of the null distribution.

EXPLANATION:

The actual data-generating process
agrees with the null model.

However, random sampling variability
can still produce an unusually large
or small test statistic.

Rejecting the null hypothesis when
it is true is a Type I error.

For this continuous Z test, the
probability of a Type I error is α.

OTHER ACCEPTABLE ANSWERS:

A correctly explained t, chi-square,
F, or other legitimate test statistic
may also receive full credit.

The curves need not be normal if
the chosen statistic does not have
a normal reference distribution.`
    ),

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
                "Correctly labels the null distribution and statistic's axis.",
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
                "Clearly distinguishes both distributions on consistent scales.",
                1
            ],
            [
                "Explains that the null reference distribution remains the basis of the test.",
                1
            ],
            [
                "Explains how the true sampling distribution differs under the alternative.",
                1
            ],
            [
                "Correctly explains statistical power or Type II error.",
                1
            ]
        ],

        `MODEL ANSWER

Choose a one-sample Z test.

Assume normally distributed independent
observations with known standard deviation.

Population standard deviation: σ = 10.

Sample size: n = 25.

H₀: μ = 100.

Hₐ: μ > 100.

Suppose the true population mean
is 104.

The test statistic is:

Z = (x̄ − 100)/(10/√25).

The standard error is:

SE = 10/5 = 2.

Under the null hypothesis:

Z ~ N(0, 1).

Under the specified alternative:

Expected Z = (104 − 100)/2 = 2.

Therefore, the true distribution is:

Z ~ N(2, 1).

DRAWING:

Draw a normal curve centered at zero.

Label it as the null distribution.

Draw another normal curve of the
same spread centered at two.

Label it as the true distribution.

Both curves must use the same
standardized Z axis.

For a right-tailed test with α = 0.05:

Critical value = 1.645.

EXPLANATION:

The null reference distribution
remains centered at zero because it
describes what the statistic would
look like if H₀ were true.

The true sampling distribution is
shifted because the actual population
mean differs from the null value.

Results in the rejection region
are more likely under this alternative.

The probability of rejecting H₀
under the specified alternative
is statistical power.

Failing to reject a false null
hypothesis is a Type II error.

The distributions can overlap, so
a false null hypothesis is not
guaranteed to be rejected.

OTHER ACCEPTABLE ANSWERS:

Other valid test statistics may
receive full credit.

For example, the alternative distribution
of a chi-square statistic can be
noncentral chi-square.

It is not necessary for every correct
alternative distribution to be a
translated normal curve.`
    )
];


/* ==================================================
   SECTION 4
   LINEAR REGRESSION

   Total: 30 points

   Covers:
   - Conditional normal distributions
   - Typical response
   - Confidence and prediction intervals
   - Interval width
   - Prediction equations
   - Numerical and categorical coefficients
   - Interactions
   - Model-term p-values
================================================== */

const sectionFour = [

    /* 4(a) — 3 points */

    sketch(
        "u11-conditional-distribution",

        `A researcher models examination scores
using the number of hours a student
spends studying.

The population regression model is:

Y | X = x ~ N(50 + 4x, 6²).

Create a graphical representation
showing the conditional distributions
of examination scores at:

X = 2 hours.
X = 5 hours.
X = 8 hours.

Explain what changes between the
distributions and what remains constant.`,

        [
            [
                "Draws normal conditional distributions centered at 58, 70, and 82.",
                1
            ],
            [
                "Shows the same spread for all three conditional distributions.",
                1
            ],
            [
                "Explains that the conditional mean changes with X while the conditional standard deviation remains 6.",
                1
            ]
        ],

        `The regression model describes the
distribution of Y for a given X.

At X = 2:

Mean = 50 + 4(2) = 58.

At X = 5:

Mean = 50 + 4(5) = 70.

At X = 8:

Mean = 50 + 4(8) = 82.

The conditional standard deviation
is always 6.

Draw three bell-shaped curves with
centers at 58, 70, and 82.

They should have the same width.

The regression equation describes
the shifting conditional mean of Y,
not the exact value of every
individual observation.`
    ),


    /* 4(b) — 3 points */

    written(
        "u11-regression-interpretation",

        `A fitted regression equation predicting
the weight of a package from its
volume is:

ŷ = 12 + 0.8x.

Weight is measured in kilograms.

Volume is measured in liters.

Explain what the equation predicts.

Interpret the intercept and slope
in the context of this model.`,

        [
            [
                "Explains that the equation estimates the conditional mean or typical weight at a given volume.",
                1
            ],
            [
                "Interprets the intercept as an estimated weight of 12 kg when volume is zero, with appropriate context.",
                1
            ],
            [
                "Interprets the slope as an estimated increase of 0.8 kg in mean weight per additional liter.",
                1
            ]
        ],

        `The equation estimates the mean
weight of packages at a specified
volume.

Intercept:

12 kilograms is the predicted mean
weight when volume equals zero.

This may not be physically meaningful
if zero lies outside the observed
range of volumes.

Slope:

For each additional liter of volume,
the predicted mean weight increases
by 0.8 kilograms.

The slope describes an estimated
relationship, not a guaranteed
individual change.`
    ),


    /* 4(c) — 4 points */

    written(
        "u11-mean-response-ci",

        `A regression model predicts the
resting heart rate of adults.

At X = 5 hours of exercise per week,
the model reports:

Predicted mean heart rate: 68 bpm.

95% confidence interval: (65, 71).

95% prediction interval: (54, 82).

Interpret both intervals in context.

Explain why the prediction interval
is wider.`,

            [
        [
            "Identifies the confidence interval as an interval for the population mean heart rate at X = 5.",
            1
        ],
        [
            "Provides an appropriate 95% confidence interpretation for the mean response.",
            1
        ],
        [
            "Identifies the prediction interval as an interval for the heart rate of a new individual at X = 5.",
            1
        ],
        [
            "Provides an appropriate interpretation of the prediction interval using the given bounds of 54 and 82 bpm.",
            1
        ],
        [
            "Explains that the confidence interval concerns uncertainty in estimating the conditional mean.",
            1
        ],
        [
            "Explains that the prediction interval includes additional individual residual variability.",
            1
        ]
    ],

        `CONFIDENCE INTERVAL:

We are 95% confident that the
population mean resting heart rate
of adults who exercise five hours
per week is between 65 and 71 bpm,
under the model assumptions.

PREDICTION INTERVAL:

The interval from 54 to 82 bpm
is a 95% prediction interval for
the resting heart rate of a new
individual who exercises five
hours per week.

The prediction interval is wider
because individual adults may
differ from the conditional mean.

It accounts for both:

1. Uncertainty in estimating
   the mean response.

2. Individual residual variability.

A confidence interval for a mean
is not an interval containing
95% of individual observations.`
    ),


    /* 4(d) — 4 points */

    sketch(
        "u11-interval-behavior",

        `A simple linear regression model
has a positive slope.

The mean of the observed explanatory
variable is x̄ = 10.

Sketch the fitted regression line
together with:

A 95% confidence band for the mean
response.

A 95% prediction band for an
individual response.

Show how the widths of the intervals
behave as X moves closer to and
farther from x̄ = 10.

Clearly label both bands.`,

        [
            [
                "Draws a fitted regression line with a positive slope.",
                1
            ],
            [
                "Draws the confidence band narrower than the prediction band.",
                1
            ],
            [
                "Shows that both interval types are narrowest at the mean of X and widen away from it.",
                1
            ],
            [
                "Clearly identifies the mean of X, both bands, and the axes.",
                1
            ]
        ],

        `For ordinary simple linear regression,
the mean-response standard error is:

SEmean = s × √[
    1/n + (x₀ − x̄)²/Sxx
].

The individual-prediction standard
error is:

SEpred = s × √[
    1 + 1/n + (x₀ − x̄)²/Sxx
].

Here:

s = residual standard deviation.

n = sample size.

x₀ = selected predictor value.

x̄ = sample mean of the predictor.

Sxx = sum of squared deviations
of X from its mean.

Both expressions increase as x₀
moves farther from x̄.

The prediction standard error contains
an additional 1 inside the square
root, making its interval wider.

DRAWING:

Draw an upward-sloping regression line.

Draw a narrow inner band around it.

Draw a wider outer band.

Both bands should be narrowest
at X = 10 and widen toward
the ends of the predictor range.

The inner band is the confidence
band for the mean response.

The outer band is the prediction
band for an individual response.`
    ),


    /* 4(e) — 3 points */

    numeric(
        "u11-prediction-equations",

        `A fitted multiple linear regression
equation is:

ŷ = 30 + 2.5x + 8D + 1.5xD.

Where:

x = hours of preparation.

D = 0 for Program A.

D = 1 for Program B.

Calculate the predicted response
for a participant in Program B
with 6 hours of preparation.`,

        62,

        `Substitute x = 6 and D = 1.

ŷ = 30 + 2.5(6) + 8(1) + 1.5(6)(1).

ŷ = 30 + 15 + 8 + 9.

ŷ = 62.

The interaction term must be
included because Program B has
D = 1.`,

        3
    ),


    /* 4(f) — 4 points */

    written(
        "u11-interaction-interpretation",

        `Consider the following fitted
regression equation:

ŷ = 30 + 2.5x + 8D + 1.5xD.

Where:

x = hours of preparation.

D = 0 for Program A.

D = 1 for Program B.

Write the simplified regression
equation for each program.

Interpret the interaction coefficient.`,

        [
            [
                "Correctly derives Program A: ŷ = 30 + 2.5x.",
                1
            ],
            [
                "Correctly derives Program B: ŷ = 38 + 4x.",
                1
            ],
            [
                "Explains that the Program A slope is 2.5 and Program B slope is 4.",
                1
            ],
            [
                "Interprets the interaction coefficient as a 1.5-unit difference between the program-specific slopes.",
                1
            ]
        ],

        `PROGRAM A

D = 0.

ŷ = 30 + 2.5x.

Intercept = 30.

Slope = 2.5.

PROGRAM B

D = 1.

ŷ = 30 + 2.5x + 8 + 1.5x.

ŷ = 38 + 4x.

Intercept = 38.

Slope = 4.

INTERACTION

The interaction coefficient is 1.5.

It means that the estimated slope
of preparation time is 1.5 units
greater for Program B than Program A.

The difference between the programs
at a given value of x is:

8 + 1.5x.

Therefore, the program difference
is not constant across preparation
times.`
    ),


    /* 4(g) — 3 points */

    written(
        "u11-categorical-coefficients",

        `A fitted regression model predicts
monthly transportation expenses:

ŷ = 40 + 12x + 35D.

Where:

x = number of commuting days.

D = 0 for bus commuters.

D = 1 for car commuters.

Interpret the numerical coefficient
and the categorical coefficient.

Identify the reference category.`,

        [
            [
                "Interprets 12 as a $12 increase in predicted mean expenses per additional commuting day, holding transportation type fixed.",
                1
            ],
            [
                "Interprets 35 as a $35 higher predicted mean expense for car commuters at the same number of commuting days.",
                1
            ],
            [
                "Identifies bus commuters as the reference category.",
                1
            ]
        ],

        `REFERENCE CATEGORY:

Bus commuters have D = 0.

NUMERICAL COEFFICIENT:

Holding transportation type constant,
each additional commuting day is
associated with an estimated $12
increase in mean monthly expenses.

CATEGORICAL COEFFICIENT:

At the same number of commuting
days, car commuters have a predicted
mean monthly expense $35 higher
than bus commuters.

Because this model has no interaction
term, the $35 difference is constant
across values of x.`
    ),


    /* 4(h) — 4 points */

    written(
        "u11-model-term-pvalues",

        `A fitted regression model produces
the following coefficient estimates
and p-values:

Term             Estimate     p-value

Intercept         30.0        0.001

Preparation        2.5        0.004

Program B          8.0        0.180

Preparation
× Program B        1.5        0.012

Use α = 0.05.

Identify which predictor terms are
statistically significant.

Explain the meaning of the interaction
p-value.

Does the nonsignificant Program B
coefficient establish that the two
programs have no differences?`,

        [
            [
                "Identifies Preparation as statistically significant.",
                1
            ],
            [
                "Identifies the interaction as significant and Program B main effect as nonsignificant.",
                1
            ],
            [
                "Explains that the interaction test concerns a difference between program-specific preparation slopes.",
                1
            ],
            [
                "Explains that the Program B main-effect test concerns the difference at x = 0 and does not establish equality across all x.",
                1
            ]
        ],

        `At α = 0.05:

Preparation:

p = 0.004.

Reject H₀ that the preparation slope
for the reference program is zero,
under the fitted interaction model.

Program B:

p = 0.180.

Fail to reject H₀ that the difference
between programs at x = 0 is zero.

This does not establish that the
difference is exactly zero.

Interaction:

p = 0.012.

Reject H₀ that the interaction
coefficient is zero.

There is evidence that the preparation
slopes differ between the two programs.

The Program B main-effect p-value
does not test whether the programs
are identical for every value of x.

In addition, a significant interaction
generally provides a reason to retain
its corresponding lower-order terms
in the model.`
    )
];


/* ==================================================
   SECTION 5
   LOGISTIC REGRESSION

   Total: 30 points

   Covers:
   - Linear versus logistic regression
   - Log-odds
   - Odds
   - Probability
   - Scale conversions
   - Prediction equations
   - Numerical coefficients
   - Categorical coefficients
   - Interactions
   - Model-term p-values
================================================== */

const sectionFive = [

    /* 5(a) — 3 points */

    written(
        "u12-linear-vs-logistic",

        `A researcher wants to predict whether
a student will pass or fail a course
based on the number of hours spent
studying.

Explain why logistic regression is
more appropriate than ordinary linear
regression for this response.

Describe the type of response variable
and the range of fitted probabilities.`,

        [
            [
                "Identifies pass/fail as a binary categorical response.",
                1
            ],
            [
                "Explains that logistic regression models the log-odds of the outcome using predictors.",
                1
            ],
            [
                "Explains that the logistic transformation produces fitted probabilities between zero and one.",
                1
            ]
        ],

        `The response variable is binary:

Pass = 1.

Fail = 0.

Ordinary linear regression models
a numerical conditional mean using
a linear equation and can produce
predictions below zero or above one
when applied directly to binary data.

Logistic regression models:

log[p/(1 − p)] = η.

The fitted probability is:

p = exp(η)/(1 + exp(η)).

For finite values of η, fitted
probabilities lie strictly between
zero and one.

The conditional response follows a
Bernoulli distribution rather than
the usual normal-error model used
in classical linear regression.`
    ),


    /* 5(b) — 2 points */

    numeric(
        "u12-three-scales",

        `The probability that a randomly
selected participant completes a
training program is 0.80.

Calculate the odds of completion.`,

        4,

        `Odds = p/(1 − p).

Odds = 0.80/0.20.

Odds = 4.

The odds of completion are 4 to 1.

This means the probability of completion
is four times the probability of
noncompletion.

Odds of 4 are not the same as a
probability of 4.`,

        2
    ),


    /* 5(c) — 2 points */

    numeric(
        "u12-scale-conversions",

        `A logistic regression model produces
predicted log-odds of 1.2.

Convert these log-odds into odds.

Round your answer to two decimal places.`,

        Math.exp(1.2),

        `Log-odds = ln(odds).

Therefore:

Odds = exp(log-odds).

Odds = exp(1.2).

Odds ≈ 3.32.

Use the exponential function to
convert log-odds into ordinary odds.`,

        2,

        0.01
    ),


    /* 5(d) — 2 points */

    numeric(
        "u12-scale-conversions",

        `The estimated odds of an event
occurring are 3.

Convert the odds into probability.`,

        0.75,

        `Probability = Odds/(1 + Odds).

p = 3/(1 + 3).

p = 3/4.

p = 0.75.

The estimated event probability
is 75%.`,

        2
    ),


    /* 5(e) — 3 points */

    sketch(
        "u12-logistic-sigmoid",

        `A fitted logistic regression model is:

log[p/(1 − p)] = −4 + 0.8x.

Sketch the predicted probability
of the event occurring as a function
of x.

Label the axes and indicate where
the predicted probability equals 0.5.

Explain why the relationship is not
a straight line on the probability scale.`,

        [
            [
                "Draws an increasing S-shaped logistic probability curve bounded by zero and one.",
                1
            ],
            [
                "Correctly identifies the midpoint at x = 5, where probability equals 0.5.",
                1
            ],
            [
                "Explains that the linear log-odds equation is transformed nonlinearly into probability.",
                1
            ]
        ],

        `The linear predictor is:

η = −4 + 0.8x.

The probability equation is:

p = exp(−4 + 0.8x)
    / [1 + exp(−4 + 0.8x)].

At p = 0.5:

Odds = 1.

Log-odds = 0.

Solve:

−4 + 0.8x = 0.

x = 5.

Draw an increasing S-shaped curve.

The horizontal axis is x.

The vertical axis is predicted
probability, ranging from 0 to 1.

The curve passes through (5, 0.5).

The log-odds are linear in x,
but the probability is a nonlinear
transformation of the log-odds.

Therefore, equal changes in x
do not produce constant changes
in probability.`
    ),


    /* 5(f) — 4 points */

    written(
        "u12-prediction-construction",

        `A logistic regression model predicts
the probability that a student passes
a course.

log[p/(1 − p)] =
    −2 + 0.4x + 0.6D + 0.2xD.

Where:

x = weekly study hours.

D = 0 for independent studying.

D = 1 for group studying.

Write the complete expression for
the predicted probability that a
group-studying student who studies
six hours per week passes the course.

You do not need to evaluate the
exponential expression.`,

        [
            [
                "Correctly substitutes x = 6 and D = 1 into the model.",
                1
            ],
            [
                "Includes the interaction contribution 0.2(6)(1).",
                1
            ],
            [
                "Obtains the correct linear predictor of 2.2 or an equivalent unsimplified expression.",
                1
            ],
            [
                "Writes the correct probability transformation exp(η)/(1 + exp(η)).",
                1
            ]
        ],

        `STEP 1: Substitute the values.

η = −2 + 0.4(6) + 0.6(1)
    + 0.2(6)(1).

STEP 2: Simplify the log-odds.

η = −2 + 2.4 + 0.6 + 1.2.

η = 2.2.

STEP 3: Convert to probability.

p = exp(2.2)/(1 + exp(2.2)).

An acceptable unsimplified answer is:

p = exp[−2 + 0.4(6) + 0.6(1)
        + 0.2(6)(1)]
    /
    {1 + exp[−2 + 0.4(6) + 0.6(1)
        + 0.2(6)(1)]}.

An equivalent expression using
1/[1 + exp(−η)] is also correct.

Optional numerical evaluation:

p ≈ 0.90025.

The professor's study guide indicates
that writing the correct expression
may be sufficient without evaluating it.`
    ),


    /* 5(g) — 4 points */

    written(
        "u12-odds-ratio-interpretation",

        `A fitted logistic regression model
without interaction terms predicts
whether an applicant receives a job offer.

log[p/(1 − p)] = −3 + 0.5x + 0.7D.

Where:

x = years of professional experience.

D = 1 if the applicant completed
a professional certification.

D = 0 otherwise.

Interpret the coefficient of experience
on the log-odds scale.

Convert it to an odds ratio and
interpret the odds ratio.

Explain whether it represents a
constant increase in probability.`,

        [
            [
                "Interprets 0.5 as the increase in predicted log-odds per additional year of experience, holding certification fixed.",
                1
            ],
            [
                "Correctly computes or expresses the odds ratio as exp(0.5), approximately 1.65.",
                1
            ],
            [
                "Interprets the odds ratio as approximately 65% higher estimated odds per additional year.",
                1
            ],
            [
                "Explains that the probability change is not constant and depends on the starting probability.",
                1
            ]
        ],

        `LOG-ODDS INTERPRETATION:

Holding certification status constant,
each additional year of professional
experience increases the estimated
log-odds of a job offer by 0.5.

ODDS RATIO:

OR = exp(0.5).

OR ≈ 1.6487.

The estimated odds of a job offer
are multiplied by approximately
1.65 for each additional year.

This corresponds to an increase
in estimated odds of approximately:

(1.6487 − 1) × 100%

= 64.87%.

It is not a 65 percentage-point
increase in probability.

The same multiplicative change
in odds can produce different
changes in probability depending
on the original probability.`
    ),


    /* 5(h) — 3 points */

    written(
        "u12-categorical-reference",

        `Consider the following logistic
regression equation without interactions:

log[p/(1 − p)] = −3 + 0.5x + 0.7D.

Where:

x = years of experience.

D = 0 for applicants without
professional certification.

D = 1 for applicants with
professional certification.

Identify the reference category.

Interpret the certification coefficient
on both the log-odds and odds scales.`,

        [
            [
                "Identifies applicants without certification as the reference category.",
                1
            ],
            [
                "Explains that certified applicants have estimated log-odds 0.7 higher at the same experience level.",
                1
            ],
            [
                "Interprets exp(0.7), approximately 2.01, as the estimated odds ratio comparing certified to uncertified applicants.",
                1
            ]
        ],

        `REFERENCE GROUP:

Applicants without professional
certification, because D = 0.

LOG-ODDS:

At the same experience level,
certified applicants have estimated
log-odds of receiving an offer
that are 0.7 units higher.

ODDS:

OR = exp(0.7).

OR ≈ 2.014.

At the same experience level,
certified applicants have estimated
odds of receiving an offer that
are approximately 2.01 times
those of uncertified applicants.

This is not a claim that their
probability of receiving an offer
is twice as large.

The observational relationship also
does not, by itself, establish
a causal effect of certification.`
    ),


    /* 5(i) — 4 points */

    written(
        "u12-logistic-interactions",

        `A fitted logistic regression model is:

log[p/(1 − p)] =
    −2 + 0.4x + 0.6D + 0.2xD.

Where:

x = weekly study hours.

D = 0 for independent studying.

D = 1 for group studying.

Write a simplified log-odds equation
for each group.

Determine the per-hour odds ratio
for each group.

Interpret the interaction term.`,

        [
            [
                "Derives the independent-study equation η = −2 + 0.4x.",
                1
            ],
            [
                "Derives the group-study equation η = −1.4 + 0.6x.",
                1
            ],
            [
                "Identifies the per-hour odds ratios as exp(0.4) and exp(0.6), respectively.",
                1
            ],
            [
                "Explains that the interaction is a 0.2 difference in log-odds slopes, or a ratio of per-hour odds ratios equal to exp(0.2).",
                1
            ]
        ],

        `INDEPENDENT STUDY

D = 0.

η = −2 + 0.4x.

For each additional hour:

Odds ratio = exp(0.4).

Odds ratio ≈ 1.49.

GROUP STUDY

D = 1.

η = −2 + 0.4x + 0.6 + 0.2x.

η = −1.4 + 0.6x.

For each additional hour:

Odds ratio = exp(0.6).

Odds ratio ≈ 1.82.

INTERACTION

The study-hour slope on the
log-odds scale differs by:

0.6 − 0.4 = 0.2.

The ratio of the per-hour odds
ratios is:

exp(0.6)/exp(0.4).

= exp(0.2).

≈ 1.22.

This means that the per-hour odds
multiplier is approximately 22%
larger for group studying.

It does not mean that group-study
probabilities increase by a constant
additional 20 percentage points.`
    ),


    /* 5(j) — 3 points */

    written(
        "u12-logistic-term-pvalues",

        `A fitted logistic regression model
produces the following results:

Term             Estimate     p-value

Intercept         −2.0        0.001

Study hours        0.4        0.003

Group study        0.6        0.210

Study hours
× Group study      0.2        0.018

Use α = 0.05.

Identify the statistically significant
predictor terms.

Interpret the interaction p-value.

Explain why a nonsignificant group
main effect does not establish that
group studying is irrelevant.`,

        [
            [
                "Identifies study hours and the interaction as significant, and the group-study main effect as nonsignificant.",
                1
            ],
            [
                "Explains that the interaction p-value provides evidence that the study-hour log-odds slopes differ across groups.",
                1
            ],
            [
                "Explains that the group main effect concerns the group contrast at x = 0 rather than at every study-hour value.",
                1
            ]
        ],

        `STUDY HOURS

p = 0.003.

Reject the null hypothesis that
the study-hour log-odds slope is
zero in the reference group.

GROUP STUDY

p = 0.210.

Fail to reject the null hypothesis
that the log-odds difference between
groups is zero at x = 0.

This is not proof that the groups
are identical.

INTERACTION

p = 0.018.

Reject the null hypothesis that
the interaction coefficient is zero.

There is evidence that the association
between study hours and log-odds
of passing differs by study group.

A nonsignificant main effect does
not invalidate a significant interaction.

The predictor terms must be interpreted
together in the context of the model.`
    )
];


/* ==================================================
   SECTION ORGANIZATION
================================================== */

const sections = [

    {
        title: "Midterm 1 — Essential Review",
        expectedPoints: 10,
        questions: sectionOne
    },

    {
        title: "Midterm 2 — Essential Review",
        expectedPoints: 12,
        questions: sectionTwo
    },

    {
        title: "Null and True Test-statistic Distributions",
        expectedPoints: 18,
        questions: sectionThree
    },

    {
        title: "Linear Regression",
        expectedPoints: 30,
        questions: sectionFour
    },

    {
        title: "Logistic Regression",
        expectedPoints: 30,
        questions: sectionFive
    }
];


/* ==================================================
   BUILD THE COMPLETE EXAMINATION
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
   VALIDATE EVERY SECTION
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


/* ==================================================
   VALIDATE TOTAL POINTS
================================================== */

const totalPoints = questions.reduce(

    (sum, question) =>
        sum + question.points,

    0
);


if (totalPoints !== 100) {

    throw new Error(

        `Final Exam Practice 1 must contain ` +
        `100 points. Found ${totalPoints}.`
    );
}


/* ==================================================
   VALIDATE QUESTION COUNT
================================================== */

if (questions.length !== 31) {

    throw new Error(

        `Final Exam Practice 1 must contain ` +
        `31 question parts. Found ${questions.length}.`
    );
}


/* ==================================================
   VALIDATE QUESTION IDS
================================================== */

const uniqueQuestionIds = new Set(

    questions.map(question => question.id)
);


if (uniqueQuestionIds.size !== questions.length) {

    throw new Error(

        "Final Exam Practice 1 contains duplicate question IDs."
    );
}


/* ==================================================
   EXAMINATION EXPORT
================================================== */

export const finalPracticeOne = {

    id: examId,

    stage: "final",

    number: 1,

    title: "Comprehensive Foundations",

    description:
        "A cumulative final examination covering selected Midterm 1 and Midterm 2 concepts, the professor's distribution-sketch prompts, linear regression, logistic regression, interval interpretation, interaction terms, and model-term p-values.",

    durationMinutes: null,

    questions
};


export default finalPracticeOne;


/* ==================================================
   END OF FINAL EXAM PRACTICE 1
================================================== */
