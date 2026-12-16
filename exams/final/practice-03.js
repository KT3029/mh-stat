
/* ==================================================
   M.H. STAT
   FINAL EXAM — PRACTICE 3

   Final Exam Simulation

   Total Points: 100
   Time Limit: 90 minutes

   Assessment Structure:
   - Cumulative statistical reasoning
   - Hypothesis test selection
   - Professor's exact distribution questions
   - Linear regression
   - Multiple regression and interactions
   - Logistic regression
   - Procedural error correction
================================================== */

const examId = "final-practice-03";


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
   COVER PAGE

   Total: 1 point
================================================== */

const cover = [

    choice(

        "u05-decisions",

        `STAT 311 — FINAL EXAM SIMULATION

M.H. STAT Practice Examination

Time allowed: 90 minutes.

Total possible points: 100.

EXAMINATION INSTRUCTIONS

Clearly communicate all answers.

For true/false questions, indicate whether
each statement is true or false.

For false statements, provide a brief
correction or clarification of the error.

For procedural correction questions,
identify incorrect statements and explain
the necessary corrections.

For graphical questions, provide appropriate
sketches with clearly labeled axes,
distributions, and other relevant features.

For regression questions, interpret results
in the context of the variables provided.

Where a mathematical expression is requested,
numerical evaluation is not necessary unless
explicitly stated.

Complete this practice examination independently.

Confirm that you have read and understood
the examination instructions.`,

        [
            "I have read and understood the instructions."
        ],

        0,

        "Examination instructions acknowledged.",

        1
    )
];


/* ==================================================
   QUESTION 1

   CUMULATIVE TRUE / FALSE

   10 statements
   5 true
   5 false

   Total: 15 points
================================================== */

const questionOne = [

    /* 1(a) */

    tf(

        "u01-randomization",

        "Randomly selecting participants from a population and randomly assigning participants to treatments address different aspects of statistical study design.",

        true,

        `Random sampling determines how individuals
are selected from the population.

It helps support generalization from the
sample to the target population.

Random assignment determines how participants
are allocated to experimental treatments.

It helps balance potential confounding
variables between treatment groups.

A study can have random sampling without
random assignment, or random assignment
without random sampling.`
    ),


    /* 1(b) */

    tf(

        "u01-variable-types",

        "A numerical identification number assigned to each participant is necessarily a quantitative variable because it is recorded using numerical digits.",

        false,

        `Numerical digits do not automatically
make a variable quantitative.

A participant identification number is
generally an identifier rather than a
meaningful numerical measurement.

For example, participant 400 does not
possess twice as much of a characteristic
as participant 200.

Quantitative variables have meaningful
numerical magnitudes or differences.

Other examples of numerical identifiers
include telephone numbers, postal codes,
and student identification numbers.`
    ),


    /* 1(c) */

    tf(

        "u05-p-values",

        "A p-value of 0.03 means that there is a 3% probability that the null hypothesis is true.",

        false,

        `A p-value is calculated under the
assumption that the null hypothesis
is true.

It represents the probability of observing
a test statistic at least as extreme
as the observed statistic, in the
direction or directions relevant to
the alternative hypothesis.

A p-value is not the probability that
the null hypothesis is true.

The correct interpretation depends on
the null model and the specified
alternative hypothesis.`
    ),


    /* 1(d) */

    tf(

        "u06-chi-square-distribution",

        "The conventional Pearson chi-square goodness-of-fit test uses an upper-tail probability even when the alternative allows departures from expected frequencies in either direction.",

        true,

        `The Pearson statistic is:

χ² = Σ[(O − E)²/E].

The difference between observed and
expected frequencies is squared.

Both positive and negative deviations
increase the statistic.

Larger chi-square statistics indicate
greater disagreement with the null model.

Consequently, the conventional Pearson
goodness-of-fit test uses an upper-tail
p-value.`
    ),


    /* 1(e) */

    tf(

        "u07-pooled-variance",

        "When the null hypothesis specifies that two population means are equal, their population variances must also be equal.",

        false,

        `Equality of population means does not
imply equality of population variances.

Two populations can have identical
means but very different spreads.

Pooling variances requires a separately
justified equal-population-variance
assumption.

Welch's two-sample t-test accommodates
unequal population variances.`
    ),


    /* 1(f) */

    tf(

        "u07-anova-introduction",

        "Rejecting the null hypothesis of a classical one-way ANOVA provides evidence that at least one population mean differs from another population mean.",

        true,

        `The ANOVA null hypothesis states
that all population means are equal.

The alternative states that the
population means are not all equal.

A significant ANOVA result provides
evidence that at least one mean
differs from another.

The omnibus ANOVA result does not,
by itself, identify the particular
groups responsible for the difference.

Appropriate follow-up comparisons
are required.`
    ),


    /* 1(g) */

    tf(

        "u11-regression-interpretation",

        "In a classical linear regression model, the fitted regression equation estimates the conditional mean of the response variable for specified predictor values.",

        true,

        `A linear regression equation estimates
the typical or mean value of the
response conditional on the predictors.

For simple linear regression:

E(Y | X = x) = β₀ + β₁x.

Individual observations may differ
from this conditional mean.

The regression line does not guarantee
that every observation lies exactly
on the fitted line.`
    ),


    /* 1(h) */

    tf(

        "u11-individual-pi",

        "For the same predictor value and confidence level, an ordinary linear regression confidence interval for the mean response is wider than the prediction interval for a new individual response.",

        false,

        `The prediction interval is wider.

The confidence interval describes
uncertainty in estimating the
population mean response.

The prediction interval includes both
uncertainty in estimating the mean
and additional individual variability.

Therefore, the prediction interval
must account for more uncertainty.`
    ),


    /* 1(i) */

    tf(

        "u12-three-scales",

        "In a logistic regression model without interactions involving predictor X, a one-unit increase in X multiplies the estimated odds of the event by exp(βX), holding other predictors constant.",

        true,

        `Logistic regression models:

log[p/(1 − p)] = η.

A one-unit increase in X changes
the log-odds by βX.

Exponentiating gives:

Odds ratio = exp(βX).

This is a multiplicative change
in odds.

It is not generally a constant
change in probability.

The absence of interactions involving X
makes this odds multiplier constant
across the other predictor values.`
    ),


    /* 1(j) */

    tf(

        "u12-logistic-term-pvalues",

        "If a categorical predictor has a nonsignificant main-effect coefficient in a logistic regression model, it can always be removed even when its interaction with another predictor is statistically significant.",

        false,

        `In an interaction model, the main
effect of a categorical predictor
describes its contrast at the reference
or zero value of the interacting
predictor.

A nonsignificant main effect does not
establish that the categorical
predictor is irrelevant at all values.

A significant interaction provides
evidence that the relationship depends
on the interacting predictor.

The model hierarchy principle generally
supports retaining the lower-order
terms that form a retained interaction.`
    )
];


/* ==================================================
   QUESTION 2

   HYPOTHESIS TEST SELECTION

   3 questions
   2 points each

   Total: 6 points
================================================== */

const questionTwo = [

    /* 2(a) */

    choice(

        "u07-paired-inference",

        `A researcher measures the resting heart
rates of 45 participants before beginning
an exercise program and again after
completing the program.

The researcher wishes to investigate
whether the population mean resting
heart rate changes.

Which hypothesis testing procedure
is most appropriate?`,

        [
            "Independent two-sample t-test",

            "Chi-square test of independence",

            "Paired t-test",

            "Two-proportion Z test"
        ],

        2,

        `The same participants are measured
twice.

The observations are paired rather
than independent.

Calculate the difference between
the before and after measurements
for each participant.

A paired t-test conducts a one-sample
t procedure on these differences.

The relevant population parameter
is the mean paired difference.`
    ),


    /* 2(b) */

    choice(

        "u06-chi-square-independence",

        `A researcher records the preferred
method of transportation and employment
status of 600 adults.

Transportation categories:

Car, bus, bicycle, walking.

Employment categories:

Full-time, part-time, unemployed.

The researcher wishes to investigate
whether transportation preference
is associated with employment status.

Which procedure is most appropriate?`,

        [
            "One-way ANOVA",

            "Chi-square goodness-of-fit test",

            "Two-sample t-test",

            "Chi-square test of independence"
        ],

        3,

        `Both variables are categorical.

The research question concerns
association between two categorical
variables.

A chi-square independence test
compares observed cell frequencies
against expected frequencies under
the null hypothesis of independence.

A goodness-of-fit test instead compares
one observed categorical distribution
against specified theoretical probabilities.`
    ),


    /* 2(c) */

    choice(

        "u07-anova-assumptions",

        `Before conducting a classical one-way
ANOVA, a researcher wishes to investigate
whether five independent normally
distributed populations have equal
population variances.

Which hypothesis test directly addresses
this question?`,

        [
            "Bartlett's test",

            "Shapiro–Wilk test",

            "Chi-square goodness-of-fit test",

            "Two-proportion Z test"
        ],

        0,

        `Bartlett's test evaluates the null
hypothesis that the population variances
are equal.

H₀:

σ₁² = σ₂² = σ₃² = σ₄² = σ₅².

Rejection provides evidence against
the equal-variance assumption.

Failure to reject does not prove that
the variances are equal.

Shapiro–Wilk instead evaluates evidence
against a normal population distribution.

Bartlett's test is sensitive to
departures from normality.`
    )
];


/* ==================================================
   QUESTION 3

   PROFESSOR'S EXACT QUESTION

   NULL HYPOTHESIS IS TRUE

   Total: 9 points
================================================== */

const questionThree = [

    sketch(

        "u05-null-true",

        `Choose a hypothesis testing test statistic of your choice. Create a rough sketch of what the distribution looks like under the null hypothesis, as well as what the true distribution of the statistic looks like, assuming the null hypothesis is true. Make sure to distinguish the two distributions in some way. Explain how these two distributions support our theoretical understanding of hypothesis testing when the null is true. (3 points for each sketch, 3 points for explanation)`,

        [

            [
                "Identifies an appropriate hypothesis-testing statistic.",
                1
            ],

            [
                "Draws the correct null reference distribution for the chosen statistic.",
                1
            ],

            [
                "Correctly labels the null distribution and the horizontal test-statistic axis.",
                1
            ],

            [
                "Uses the same test statistic for the true sampling distribution.",
                1
            ],

            [
                "Shows that the true sampling distribution coincides with the appropriate null reference distribution.",
                1
            ],

            [
                "Clearly distinguishes or labels the two distributions using consistent scales.",
                1
            ],

            [
                "Explains why the null and true distributions agree when the null model is correct.",
                1
            ],

            [
                "Explains that random sampling variability can still produce unusual test statistics.",
                1
            ],

            [
                "Correctly explains Type I error or its connection to the significance level.",
                1
            ]
        ],

        `MODEL ANSWER

Consider a one-sample Z test for a
population mean.

Assume normally distributed independent
observations with known population
standard deviation.

H₀: μ = 100.

Hₐ: μ ≠ 100.

Suppose the actual population mean
is 100.

TEST STATISTIC

Z = (x̄ − μ₀)/(σ/√n).

Under H₀:

Z ~ N(0, 1).

Because the actual population mean
equals the hypothesized mean:

The true sampling distribution is
also N(0, 1).

EXPECTED DRAWING

Draw two identical bell-shaped curves
centered at Z = 0.

They can be drawn as overlapping curves
with different labels or as separate
identical distributions.

Label the horizontal axis Z.

Label one curve as the null distribution.

Label the other as the true distribution.

EXPLANATION

When the null hypothesis is true,
the actual distribution of the statistic
matches the reference distribution
used in the hypothesis test.

However, sampling variability still
exists.

An extreme test statistic can occur
even when the null hypothesis is true.

For a two-sided Z test with α = 0.05:

Reject when Z < −1.96 or Z > 1.96.

The combined rejection regions contain
approximately 5% of the distribution.

Rejecting a true null hypothesis
is a Type I error.

IMPORTANT GRADING NOTE

The student may choose another valid
test statistic.

For example:

A one-sample t-statistic under the
normal-population assumptions follows
a central t-distribution under its
null hypothesis.

A Pearson chi-square statistic has
an approximately chi-square reference
distribution under the appropriate
null model and regularity conditions.

The curves do not have to be normal
for every possible test statistic.

The critical requirement is that
the null and true distributions
agree under the specified true
null model.`
    )
];


/* ==================================================
   QUESTION 4

   PROFESSOR'S EXACT QUESTION

   NULL HYPOTHESIS IS FALSE

   Total: 9 points
================================================== */

const questionFour = [

    sketch(

        "u05-null-false",

        `Choose a hypothesis testing test statistic of your choice. Create a rough sketch of what the distribution looks like under the null hypothesis, as well as what the true distribution of the statistic looks like, assuming the null hypothesis is false. Make sure to distinguish the two distributions in some way. Explain how these two distributions support our theoretical understanding of hypothesis testing when the null is false. (3 points for each sketch, 3 points for explanation)`,

        [

            [
                "Identifies an appropriate hypothesis-testing statistic.",
                1
            ],

            [
                "Draws the correct null reference distribution.",
                1
            ],

            [
                "Labels the null distribution and the test-statistic axis.",
                1
            ],

            [
                "Uses the same statistic under a specified false-null condition.",
                1
            ],

            [
                "Draws an appropriate true sampling distribution under the specified alternative.",
                1
            ],

            [
                "Clearly distinguishes the two distributions using consistent scales.",
                1
            ],

            [
                "Explains the role of the unchanged null reference distribution in hypothesis testing.",
                1
            ],

            [
                "Explains how the true distribution differs when the hypothesized parameter is incorrect.",
                1
            ],

            [
                "Correctly explains power or the possibility of Type II error.",
                1
            ]
        ],

        `MODEL ANSWER

Consider a one-sample Z test.

A researcher tests the population
mean score on a standardized assessment.

H₀: μ = 70.

Hₐ: μ > 70.

Assume:

Population standard deviation σ = 12.

Sample size n = 36.

Normally distributed independent observations.

Suppose the actual population mean
is 76.

STANDARD ERROR

SE = σ/√n.

SE = 12/√36.

SE = 12/6.

SE = 2.

TEST STATISTIC

Z = (x̄ − 70)/2.

NULL DISTRIBUTION

Under the null hypothesis:

Z ~ N(0, 1).

TRUE DISTRIBUTION

The actual population mean is 76.

The expected value of Z is:

(76 − 70)/2 = 3.

Therefore:

Z ~ N(3, 1).

EXPECTED DRAWING

Draw a normal curve centered at Z = 0.

Label it as the null distribution.

Draw a second normal curve centered
at Z = 3.

Label it as the true distribution.

Both distributions have standard
deviation 1.

Draw them on the same scale.

For a right-tailed test at α = 0.05,
the rejection boundary is approximately:

Z = 1.645.

EXPLANATION

The null distribution represents
what the statistic would look like
if the null hypothesis were correct.

Because the actual population mean
is greater than the hypothesized mean,
the true distribution shifts to
the right.

Consequently, extreme positive test
statistics are more likely under
this alternative.

Power is the probability of rejecting
the null hypothesis when the specified
alternative is true.

A Type II error occurs when we fail
to reject a false null hypothesis.

The distributions can overlap.

Therefore, a false null is not
guaranteed to be rejected.

OTHER ACCEPTABLE ANSWERS

A left-shifting distribution is
acceptable for an appropriate
lower-mean alternative.

Other correctly described test
statistics are acceptable.

A t-statistic under a nonzero mean
difference follows a noncentral
t-distribution under the usual
normal-population assumptions.

The alternative distribution is
not necessarily a simple shifted
copy for every test statistic.`
    )
];


/* ==================================================
   QUESTION 5

   LINEAR REGRESSION DISTRIBUTIONS
   AND INTERVALS

   3 question parts

   Total: 12 points
================================================== */

const questionFive = [

    /* 5(a) — 4 points */

    sketch(

        "u11-conditional-distribution",

        `Suppose the relationship between
the distance traveled by a delivery
vehicle and its fuel consumption
can be modeled as follows:

Y | X = x ~ N(3 + 0.08x, 1.5²).

Where:

Y represents fuel consumption in liters.

X represents distance traveled in kilometers.

Create a graphical representation
of this regression model at three
different predictor values:

X = 25.

X = 50.

X = 100.

Explain what the regression equation
represents in terms of these distributions.`,

        [

            [
                "Correctly identifies conditional means of 5, 7, and 11 liters.",
                1
            ],

            [
                "Draws approximately normal conditional distributions at the selected predictor values.",
                1
            ],

            [
                "Shows a constant conditional standard deviation of 1.5 liters.",
                1
            ],

            [
                "Explains that the regression equation describes a shifting conditional mean rather than an exact response for every vehicle trip.",
                1
            ]
        ],

        `CONDITIONAL DISTRIBUTION

Y | X = x ~ N(3 + 0.08x, 1.5²).

The conditional mean is:

μY|X = 3 + 0.08x.

The conditional standard deviation
is 1.5 liters.

AT X = 25

μY|X = 3 + 0.08(25).

μY|X = 5 liters.

AT X = 50

μY|X = 3 + 0.08(50).

μY|X = 7 liters.

AT X = 100

μY|X = 3 + 0.08(100).

μY|X = 11 liters.

EXPECTED SKETCH

Three bell-shaped distributions
centered at 5, 7, and 11 liters.

All three should have the same width.

Alternatively, a regression diagram
with conditional distributions
drawn at the selected X values
is acceptable.

INTERPRETATION

The regression equation describes
the expected or typical fuel
consumption at a given distance.

As distance increases, the conditional
mean increases.

The conditional standard deviation
remains constant under the model.

Individual fuel consumption values
can differ from their conditional means.`
    ),


    /* 5(b) — 4 points */

    written(

        "u11-mean-response-ci",

        `A researcher uses a linear regression
model to predict monthly apartment rent
from apartment floor area.

For apartments measuring 700 square feet,
the following results are obtained:

Predicted rent: $1,850.

95% confidence interval: ($1,780, $1,920).

95% prediction interval: ($1,320, $2,380).

Interpret both intervals in the context
of the regression analysis.

Explain why the intervals have
different widths.`,

        [

            [
                "Identifies the confidence interval as an interval for the population mean rent of 700-square-foot apartments.",
                1
            ],

            [
                "Correctly interprets the confidence interval using the bounds $1,780 and $1,920.",
                1
            ],

            [
                "Correctly interprets the prediction interval as applying to the rent of a new individual 700-square-foot apartment.",
                1
            ],

            [
                "Explains that individual prediction includes residual variability in addition to uncertainty in estimating the mean.",
                1
            ]
        ],

        `CONFIDENCE INTERVAL

We are 95% confident that the
population mean monthly rent of
700-square-foot apartments is
between $1,780 and $1,920,
assuming the model is appropriate.

PREDICTION INTERVAL

The interval from $1,320 to $2,380
is a 95% prediction interval for
the monthly rent of a new individual
700-square-foot apartment.

Under the regression assumptions,
the prediction procedure has 95%
coverage for a new response.

WHY ARE THE WIDTHS DIFFERENT?

The confidence interval concerns
uncertainty about the conditional mean.

The prediction interval must additionally
account for natural differences among
individual apartments of the same size.

For example, two apartments with
identical floor areas may have
different rents because of their
locations, amenities, age, or condition.

These remaining differences contribute
to individual residual variability.

The prediction interval is therefore
wider than the confidence interval.

COMMON INCORRECT ANSWER

"The confidence interval contains
95% of individual apartment rents."

That interpretation confuses a
mean-response confidence interval
with an individual prediction interval.`
    ),


    /* 5(c) — 4 points */

    sketch(

        "u11-interval-behavior",

        `A classical simple linear regression
model has a positive fitted slope.

The mean observed value of the
explanatory variable is 40.

Create a rough graphical display
of the fitted regression equation,
the pointwise 95% confidence
interval boundaries for the mean
response, and the pointwise 95%
prediction interval boundaries for
individual responses.

Explain how the intervals behave
as the predictor value changes.`,

        [

            [
                "Draws a positively sloped fitted regression line with appropriate axes.",
                1
            ],

            [
                "Draws the prediction boundaries outside the confidence boundaries.",
                1
            ],

            [
                "Shows that both interval types are narrowest at X = 40 and widen away from that value.",
                1
            ],

            [
                "Correctly labels the intervals and explains their changing widths in relation to the mean of X.",
                1
            ]
        ],

        `EXPECTED GRAPH

Horizontal axis: X.

Vertical axis: Y.

Draw a positively sloped regression line.

Draw an inner pair of curves representing
confidence intervals for the mean response.

Draw an outer pair of curves representing
prediction intervals for individuals.

Mark X = 40.

Both sets of intervals should be
narrowest at X = 40.

Their widths should increase as
X moves farther from 40.

WHY?

For ordinary simple linear regression:

SEmean = s × √[
    1/n + (x₀ − x̄)²/Sxx
].

SEprediction = s × √[
    1 + 1/n + (x₀ − x̄)²/Sxx
].

Both expressions contain the squared
distance between x₀ and x̄.

The farther the selected predictor
value is from the sample predictor
mean, the greater the corresponding
uncertainty.

The prediction interval contains an
additional residual-variance component.

Consequently, it remains wider than
the confidence interval.

IMPORTANT

The question concerns ordinary
pointwise intervals.

The student does not need to
reproduce the exact mathematical
curvature of the boundaries.

A clearly labeled conceptual sketch
showing the correct relative widths
and widening behavior is sufficient.`
    )
];


/* ==================================================
   QUESTION 6

   MULTIPLE LINEAR REGRESSION
   AND INTERACTION TERMS

   Total: 18 points
================================================== */

const questionSix = [

    /* 6(a) — 3 points */

    written(

        "u11-prediction-equations",

        `Questions 6(a) through 6(d) concern
the following fitted regression model.

A researcher investigates factors
associated with a runner's race
completion time.

The response Y is completion time
in minutes.

The predictors are:

x = average weekly training hours.

z = years of competitive experience.

D = 0 for runners following
    an independent training plan.

D = 1 for runners receiving
    professional coaching.

The regression output is:

Term                  Estimate    p-value

Intercept               240.0      0.001

Training hours           −5.0      0.004

Experience               −3.0      0.018

Coaching                  8.0      0.210

Training × Coaching      −2.0      0.012

Write the fitted regression equation.

Then write the expression for the
predicted completion time of a runner
with six weekly training hours,
four years of experience, and
professional coaching.

You do not need to evaluate the
prediction expression.`,

        [

            [
                "Correctly constructs the complete fitted equation including all coefficients.",
                1
            ],

            [
                "Correctly substitutes x = 6, z = 4, and D = 1.",
                1
            ],

            [
                "Includes the interaction term and obtains a correct complete prediction expression or the equivalent value of 194.",
                1
            ]
        ],

        `FITTED REGRESSION EQUATION

ŷ = 240 − 5x − 3z + 8D − 2xD.

PREDICTOR VALUES

x = 6.

z = 4.

D = 1.

PREDICTION EXPRESSION

ŷ = 240 − 5(6) − 3(4)
    + 8(1) − 2(6)(1).

This is sufficient when numerical
evaluation is not required.

OPTIONAL EVALUATION

ŷ = 240 − 30 − 12 + 8 − 12.

ŷ = 194 minutes.

COMMON MISTAKE

Omitting −2xD would incorrectly
remove the interaction contribution.

The correct expression includes
all model terms.`
    ),


    /* 6(b) — 4 points */

    written(

        "u11-numerical-coefficients",

        `Use the fitted race completion
time model:

ŷ = 240 − 5x − 3z + 8D − 2xD.

Where:

x = weekly training hours.

z = years of competitive experience.

D = 0 for independent training.

D = 1 for professional coaching.

Interpret the coefficients:

−5 for training hours.

−3 for experience.

8 for coaching.

Clearly identify the circumstances
under which each interpretation
is applicable.`,

        [

            [
                "Interprets −5 as a five-minute decrease in predicted mean completion time per additional training hour for independent runners.",
                1
            ],

            [
                "Recognizes that the experience variable is held constant when interpreting the training-hours coefficient.",
                1
            ],

            [
                "Interprets −3 as a three-minute decrease in predicted mean completion time per additional year of experience, holding training and coaching fixed.",
                1
            ],

            [
                "Interprets 8 as the coached-minus-independent predicted mean difference at zero training hours, holding experience fixed.",
                1
            ]
        ],

        `TRAINING HOURS: −5

Because the model includes an
interaction between training hours
and coaching, the coefficient −5
describes the training-hour slope
when D = 0.

Among independently training runners,
each additional weekly training hour
is associated with a five-minute
decrease in predicted mean completion
time, holding experience constant.

EXPERIENCE: −3

Holding training hours and coaching
status constant, an additional year
of competitive experience is associated
with a three-minute decrease in
predicted mean completion time.

Experience does not participate in
an interaction in this model.

COACHING: 8

The coefficient 8 compares coached
and independent runners when x = 0,
holding experience constant.

At zero training hours, coached
runners have a predicted mean
completion time eight minutes higher.

At other training-hour values,
the coaching contrast changes
because of the interaction term.

The model does not imply that
coaching always increases completion
time by eight minutes.

If zero training hours is outside
the observed predictor range, this
main-effect interpretation may have
limited practical relevance.`
    ),


    /* 6(c) — 4 points */

    written(

        "u11-interaction-interpretation",

        `Consider the race completion time model:

ŷ = 240 − 5x − 3z + 8D − 2xD.

Where:

x = weekly training hours.

z = years of competitive experience.

D = 0 for independent training.

D = 1 for professional coaching.

Write a simplified regression
equation for each training group.

Interpret the interaction coefficient.

Determine the predicted difference
between coached and independent
runners when both train six hours
per week and have the same experience.`,

        [

            [
                "Correctly derives the independent-training equation ŷ = 240 − 5x − 3z.",
                1
            ],

            [
                "Correctly derives the coached-training equation ŷ = 248 − 7x − 3z.",
                1
            ],

            [
                "Interprets −2 as the difference between training-hour slopes, with the coached slope two minutes more negative.",
                1
            ],

            [
                "Obtains a coached-minus-independent predicted difference of −4 minutes at x = 6.",
                1
            ]
        ],

        `INDEPENDENT TRAINING

D = 0.

ŷ = 240 − 5x − 3z.

Training slope = −5.

COACHED TRAINING

D = 1.

ŷ = 240 − 5x − 3z + 8 − 2x.

ŷ = 248 − 7x − 3z.

Training slope = −7.

INTERACTION

The interaction coefficient is −2.

It represents the difference between
the coached and independent training
slopes.

−7 − (−5) = −2.

The association between an additional
training hour and predicted completion
time is two minutes more negative
for coached runners.

GENERAL GROUP DIFFERENCE

Coached prediction minus independent
prediction:

(248 − 7x − 3z)
− (240 − 5x − 3z).

= 8 − 2x.

AT X = 6

Difference = 8 − 2(6).

Difference = −4.

At six training hours and the same
experience level, coached runners
have a predicted mean completion
time four minutes shorter than
independent runners.

This is a model-based association,
not necessarily a causal effect
of professional coaching.`
    ),


    /* 6(d) — 4 points */

    written(

        "u11-model-term-pvalues",

        `The race completion time regression
produces the following results:

Term                  Estimate    p-value

Intercept               240.0      0.001

Training hours           −5.0      0.004

Experience               −3.0      0.018

Coaching                  8.0      0.210

Training × Coaching      −2.0      0.012

Use α = 0.05.

Identify the statistically significant
predictor terms.

State and interpret the hypotheses
associated with the interaction
p-value.

Evaluate the claim that coaching
is unrelated to race completion
time because its main-effect
p-value exceeds 0.05.`,

        [

            [
                "Identifies training hours, experience, and the interaction as significant, with coaching main effect nonsignificant.",
                1
            ],

            [
                "States H₀: βinteraction = 0 and Hₐ: βinteraction ≠ 0, or equivalent slope-equality hypotheses.",
                1
            ],

            [
                "Rejects the interaction null and concludes that there is evidence of differing training-hour slopes.",
                1
            ],

            [
                "Explains that the nonsignificant coaching main effect concerns the group contrast at zero training hours rather than every possible training level.",
                1
            ]
        ],

        `SIGNIFICANT PREDICTOR TERMS

Training hours:

p = 0.004.

Experience:

p = 0.018.

Training × Coaching:

p = 0.012.

All are below α = 0.05.

The coaching main effect has:

p = 0.210.

It is not statistically significant
at the selected significance level.

INTERACTION HYPOTHESES

H₀: βinteraction = 0.

Hₐ: βinteraction ≠ 0.

These hypotheses compare the
training-hour slopes between
coached and independent runners.

Because 0.012 < 0.05, reject H₀.

There is evidence that the
training-hour relationship differs
between the groups.

COACHING MAIN EFFECT

The main-effect coefficient tests
the group contrast when training
hours equal zero, holding experience
constant.

The coaching contrast at a general
training level is:

8 − 2x.

Therefore, a nonsignificant main
effect does not establish that
coaching has no relationship with
completion time across all training
levels.

The interaction provides evidence
that the training relationship
depends on coaching status.`
    ),


    /* 6(e) — 3 points */

    written(

        "u11-interaction-interpretation",

        `A different researcher fits the
following regression equation:

ŷ = 12 + 4x − 2z + 0.6xz.

Both x and z are numerical predictors.

Write the slope of the relationship
between X and the predicted response
as a function of Z.

Determine that slope when z = 5.

Interpret the interaction coefficient.`,

        [

            [
                "Correctly identifies the general X slope as 4 + 0.6z.",
                1
            ],

            [
                "Correctly obtains an X slope of 7 when z = 5.",
                1
            ],

            [
                "Explains that each one-unit increase in Z increases the X slope by 0.6 response units per unit of X.",
                1
            ]
        ],

        `ORIGINAL MODEL

ŷ = 12 + 4x − 2z + 0.6xz.

GROUP TERMS INVOLVING X

ŷ = (12 − 2z) + (4 + 0.6z)x.

The conditional slope of X is:

4 + 0.6z.

AT Z = 5

Slope = 4 + 0.6(5).

Slope = 4 + 3.

Slope = 7.

INTERACTION INTERPRETATION

For each one-unit increase in Z,
the predicted response slope
associated with X increases by 0.6.

Because both predictors are numerical,
this is a numerical-by-numerical
interaction.

The coefficient 4 is the X slope
when Z equals zero.

It is not the X slope at every
possible value of Z.`
    )
];


/* ==================================================
   QUESTION 7

   LOGISTIC REGRESSION
   PROCEDURAL CORRECTIONS

   4 actual errors
   3 points per error

   Total: 12 points
================================================== */

const questionSeven = [

    procedure(

        "u13-procedure-errors",

        `A researcher investigates whether
the amount of previous programming
practice is associated with passing
a technical certification examination.

The binary response is recorded as:

Y = 1 if the participant passes.

Y = 0 if the participant does not pass.

The fitted logistic regression model is:

log[p/(1 − p)] = −3 + 0.6x.

Where:

x = hours of previous programming
    practice.

The p-value for the practice-hours
coefficient is 0.008.

The researcher wants to interpret
the model at α = 0.05.

The following analysis contains
procedural and interpretation errors.

Identify and correct the errors.

There are no intentional arithmetic
errors in the calculations shown.

Each actual error is worth three points:

One point for identification.

Two points for correction.

Incorrectly flagging a valid statement
deducts one point.

The minimum total score is zero.

Do not count consequences of previously
identified errors as additional errors.`,

        [

            [
                `The response is binary because
participants either pass or do not pass.
Logistic regression is an appropriate
model for investigating the conditional
probability of passing.`,

                false,

                `This statement is correct.

The response has two possible outcomes.

Binary logistic regression models
the conditional event probability
through a log-odds link.`
            ],


            [
                `The fitted equation −3 + 0.6x
directly represents the probability
that a participant passes the examination.`,

                true,

                `The fitted linear equation represents
predicted log-odds, not probability.

η = −3 + 0.6x.

To obtain probability:

p = exp(η)/(1 + exp(η)).`
            ],


            [
                `For a participant with five hours
of previous programming practice,
the fitted linear predictor is:

−3 + 0.6(5) = 0.`,

                false,

                `This calculation is correct.

η = −3 + 3.

η = 0.

The fitted log-odds equal zero.`
            ],


            [
                `Since this participant has a fitted
linear predictor equal to zero,
the ordinary odds of passing are zero.`,

                true,

                `Ordinary odds are obtained by
exponentiating the log-odds.

Odds = exp(0).

Odds = 1.

The odds of passing are 1 to 1.

The corresponding probability is:

p = 1/(1 + 1).

p = 0.5.`
            ],


            [
                `The odds ratio corresponding to a
one-hour increase in programming
practice is exp(0.6), which is
approximately 1.822.`,

                false,

                `This is correct.

The log-odds slope is 0.6.

Exponentiating produces an odds ratio
of approximately 1.822.`
            ],


            [
                `Therefore, each additional hour of
programming practice increases the
probability of passing by approximately
82.2 percentage points.`,

                true,

                `The coefficient implies an approximate
82.2% increase in estimated odds,
not an 82.2 percentage-point increase
in probability.

The odds multiplier is:

exp(0.6) ≈ 1.822.

Changes in probability depend on
the starting probability and the
nonlinear logistic transformation.`
            ],


            [
                `The null hypothesis associated
with the practice-hours coefficient is:

H₀: βpractice = 0.

The two-sided alternative is:

Hₐ: βpractice ≠ 0.`,

                false,

                `This correctly specifies the usual
two-sided coefficient test.

The null corresponds to no linear
association between practice hours
and the log-odds of passing under
the specified model.`
            ],


            [
                `Because the p-value is 0.008,
there is a 0.8% probability that
the practice-hours coefficient
is actually zero.`,

                true,

                `The p-value is not the probability
that the coefficient equals zero.

Under the null hypothesis and model
assumptions, it is the probability
of obtaining a relevant test statistic
at least as extreme as the observed
statistic.

Because 0.008 < 0.05, we reject
the null hypothesis.

There is evidence of an association
between practice hours and the
log-odds of passing.`
            ]
        ],

        `COMPLETE CORRECTED ANALYSIS

The fitted logistic regression model is:

η = −3 + 0.6x.

This equation predicts log-odds.

To obtain ordinary odds:

Odds = exp(−3 + 0.6x).

To obtain probability:

p = exp(−3 + 0.6x)
    / [1 + exp(−3 + 0.6x)].

FOR X = 5

η = −3 + 0.6(5).

η = 0.

Odds = exp(0).

Odds = 1.

Probability = 1/(1 + 1).

Probability = 0.5.

COEFFICIENT INTERPRETATION

A one-hour increase in previous
programming practice is associated
with an increase of 0.6 in
predicted log-odds.

The estimated odds multiplier is:

exp(0.6) ≈ 1.822.

This represents approximately
82.2% higher estimated odds
per additional practice hour.

It does not represent a constant
increase in passing probability.

HYPOTHESIS TEST

H₀: βpractice = 0.

Hₐ: βpractice ≠ 0.

p-value = 0.008.

α = 0.05.

Reject H₀.

There is evidence that practice
hours are associated with the
log-odds of passing.

THE FOUR PROCEDURAL ERRORS

1. Treating the linear predictor
   as probability.

2. Treating zero log-odds as
   zero ordinary odds.

3. Interpreting an odds increase
   as a probability increase.

4. Interpreting the p-value as
   the probability that the
   coefficient is zero.`
    )
];


/* ==================================================
   QUESTION 8

   LOGISTIC REGRESSION MODEL
   INTERPRETATION AND INTERACTIONS

   Total: 18 points
================================================== */

const questionEight = [

    /* 8(a) — 3 points */

    written(

        "u12-prediction-construction",

        `Questions 8(a) through 8(e) concern
a logistic regression analysis of
successful marathon completion.

The binary response is:

Y = 1 if the runner completes
      the marathon.

Y = 0 otherwise.

The predictors are:

x = weekly training hours.

z = number of previously completed
    marathons.

D = 0 for runners without
    a structured training plan.

D = 1 for runners with
    a structured training plan.

The fitted model output is:

Term                Estimate    p-value

Intercept             −3.0       0.001

Training hours         0.4       0.003

Previous marathons     0.3       0.009

Structured plan        0.8       0.170

Training × Plan        0.2       0.015

Write the mathematical expression
for the predicted probability that
a runner completes the marathon if
the runner trains five hours per
week, has completed two previous
marathons, and follows a structured
training plan.

Numerical evaluation is not required.`,

        [

            [
                "Correctly substitutes x = 5, z = 2, and D = 1.",
                1
            ],

            [
                "Includes all terms, including the interaction, and obtains a linear predictor of 1.4 or an equivalent expression.",
                1
            ],

            [
                "Correctly transforms the linear predictor into probability using the logistic function.",
                1
            ]
        ],

        `FITTED MODEL

η = −3 + 0.4x + 0.3z + 0.8D + 0.2xD.

SUBSTITUTE

x = 5.

z = 2.

D = 1.

η = −3 + 0.4(5) + 0.3(2)
    + 0.8(1) + 0.2(5)(1).

η = −3 + 2 + 0.6 + 0.8 + 1.

η = 1.4.

PREDICTED PROBABILITY

p = exp(1.4)/[1 + exp(1.4)].

Equivalent answer:

p = 1/[1 + exp(−1.4)].

The complete unsimplified expression
is equally acceptable.

OPTIONAL EVALUATION

p ≈ 0.8022.

The fitted model predicts a
completion probability of
approximately 80.22%.

Reporting 1.4 as the probability
would be incorrect because it
represents log-odds.`
    ),


    /* 8(b) — 3 points */

    written(

        "u12-odds-ratio-interpretation",

        `Consider the fitted logistic model:

η = −3 + 0.4x + 0.3z + 0.8D + 0.2xD.

Where:

x = weekly training hours.

z = previous completed marathons.

D = structured training indicator.

Interpret the coefficient 0.3
associated with previous marathons.

Express the relationship on both
the log-odds and ordinary odds scales.

Explain whether it represents a
constant change in probability.`,

        [

            [
                "Interprets 0.3 as an increase in predicted log-odds per additional previously completed marathon, holding other predictors fixed.",
                1
            ],

            [
                "Correctly expresses the odds ratio as exp(0.3), approximately 1.35, with an appropriate contextual interpretation.",
                1
            ],

            [
                "Explains that the odds multiplier does not represent a constant change in probability.",
                1
            ]
        ],

        `LOG-ODDS INTERPRETATION

Holding weekly training hours and
structured-plan status fixed,
each additional previously completed
marathon is associated with an
increase of 0.3 in predicted
log-odds of completion.

ORDINARY ODDS INTERPRETATION

OR = exp(0.3).

OR ≈ 1.3499.

The estimated odds of completion
are multiplied by approximately
1.35 for each additional previously
completed marathon, holding other
predictors fixed.

This corresponds to approximately
35% higher estimated odds.

PROBABILITY

This does not imply a constant
35 percentage-point increase
in probability.

The probability change depends on
the initial probability because
the logistic transformation is
nonlinear.`
    ),


    /* 8(c) — 4 points */

    written(

        "u12-logistic-interactions",

        `Consider the fitted logistic model:

η = −3 + 0.4x + 0.3z + 0.8D + 0.2xD.

Where:

x = weekly training hours.

z = previous completed marathons.

D = 0 for runners without a
    structured training plan.

D = 1 for runners with a
    structured training plan.

Write the simplified log-odds
equation for each training group.

Determine the per-hour training
odds ratio for each group.

Interpret the interaction coefficient.`,

        [

            [
                "Correctly derives the reference-group equation η = −3 + 0.4x + 0.3z.",
                1
            ],

            [
                "Correctly derives the structured-plan equation η = −2.2 + 0.6x + 0.3z.",
                1
            ],

            [
                "Correctly identifies the training-hour odds ratios as exp(0.4) and exp(0.6), respectively.",
                1
            ],

            [
                "Interprets 0.2 as the difference between log-odds slopes or exp(0.2) as the ratio of per-hour odds ratios.",
                1
            ]
        ],

        `REFERENCE GROUP

D = 0.

η = −3 + 0.4x + 0.3z.

Training-hour log-odds slope:

0.4.

Per-hour odds ratio:

exp(0.4) ≈ 1.4918.

STRUCTURED TRAINING

D = 1.

η = −3 + 0.4x + 0.3z
    + 0.8 + 0.2x.

η = −2.2 + 0.6x + 0.3z.

Training-hour log-odds slope:

0.6.

Per-hour odds ratio:

exp(0.6) ≈ 1.8221.

INTERACTION

The interaction coefficient 0.2
means that the training-hour slope
on the log-odds scale is 0.2
greater among structured-plan
runners.

The ratio of per-hour odds ratios is:

exp(0.6)/exp(0.4).

= exp(0.2).

≈ 1.2214.

The per-hour training odds multiplier
is approximately 22% greater
in the structured-plan group.

This is not a constant 20% or
22 percentage-point difference
in completion probability.`
    ),


    /* 8(d) — 4 points */

    written(

        "u12-logistic-term-pvalues",

        `The marathon completion model produces
the following coefficient output:

Term                Estimate    p-value

Intercept             −3.0       0.001

Training hours         0.4       0.003

Previous marathons     0.3       0.009

Structured plan        0.8       0.170

Training × Plan        0.2       0.015

Use α = 0.05.

Interpret the statistical significance
of the predictor terms.

Explain the specific hypothesis
addressed by the interaction p-value.

Explain whether the structured-plan
main-effect result establishes that
the training plan is irrelevant
to completion probability.`,

        [

            [
                "Identifies training hours, previous marathons, and the interaction as significant, while the structured-plan main effect is nonsignificant.",
                1
            ],

            [
                "Identifies the interaction null as βinteraction = 0, with the usual two-sided alternative.",
                1
            ],

            [
                "Interprets rejection as evidence that the training-hour log-odds slopes differ between plan groups.",
                1
            ],

            [
                "Explains that the plan main effect concerns the contrast at zero training hours and does not establish equality at all training levels.",
                1
            ]
        ],

        `STATISTICAL SIGNIFICANCE

At α = 0.05:

Training hours:

p = 0.003.

Significant.

Previous marathons:

p = 0.009.

Significant.

Training × Plan:

p = 0.015.

Significant.

Structured-plan main effect:

p = 0.170.

Not statistically significant.

INTERACTION TEST

H₀: βinteraction = 0.

Hₐ: βinteraction ≠ 0.

Reject H₀ because:

0.015 < 0.05.

There is evidence that the
training-hour log-odds slope
differs between the plan groups.

PLAN MAIN EFFECT

The main-effect coefficient 0.8
represents the group log-odds
contrast at x = 0, holding
previous marathons constant.

The general group contrast is:

0.8 + 0.2x.

The corresponding conditional
odds ratio is:

exp(0.8 + 0.2x).

The group contrast therefore
changes with training hours.

Failing to reject the main-effect
null does not establish equality
between the groups at every
training level.

The significant interaction
must be considered when interpreting
the role of the training plan.`
    ),


    /* 8(e) — 4 points */

    sketch(

        "u12-logistic-sigmoid",

        `Consider the following two simplified
logistic regression models for
marathon completion.

For this question, assume both
runners have completed zero
previous marathons.

Without a structured plan:

log[p/(1 − p)] = −3 + 0.4x.

With a structured plan:

log[p/(1 − p)] = −2.2 + 0.6x.

Where x represents weekly
training hours.

Create a rough graphical display
comparing the fitted probability
relationships for the two groups
over nonnegative training hours.

Clearly identify the axes and
distinguish the groups.

Explain what the graphical display
communicates about the interaction
between training hours and plan status.`,

        [

            [
                "Draws two increasing logistic probability curves over nonnegative training hours, with probabilities bounded between zero and one.",
                1
            ],

            [
                "Shows the structured-plan curve above the independent-plan curve over the displayed nonnegative training range.",
                1
            ],

            [
                "Correctly labels the predictor axis, probability axis, and the two training groups.",
                1
            ],

            [
                "Explains that the different log-odds slopes produce different nonlinear probability relationships, rather than a constant probability difference.",
                1
            ]
        ],

        `WITHOUT STRUCTURED TRAINING

η₀ = −3 + 0.4x.

p₀ = 1/[1 + exp(3 − 0.4x)].

WITH STRUCTURED TRAINING

η₁ = −2.2 + 0.6x.

p₁ = 1/[1 + exp(2.2 − 0.6x)].

AT X = 0

Without plan:

p₀ ≈ 0.0474.

With plan:

p₁ ≈ 0.0998.

AT X = 5

Without plan:

η₀ = −1.

p₀ ≈ 0.2689.

With plan:

η₁ = 0.8.

p₁ ≈ 0.6900.

AT X = 10

Without plan:

η₀ = 1.

p₀ ≈ 0.7311.

With plan:

η₁ = 3.8.

p₁ ≈ 0.9781.

EXPECTED GRAPH

Horizontal axis:

Weekly training hours.

Vertical axis:

Predicted completion probability.

Draw two increasing S-shaped curves
bounded between zero and one.

The structured-plan curve should
appear above the independent-plan
curve throughout the nonnegative
training range.

The structured-plan curve reaches
a predicted probability of 0.5
at a smaller training-hour value.

WITHOUT PLAN MIDPOINT

−3 + 0.4x = 0.

x = 7.5.

WITH PLAN MIDPOINT

−2.2 + 0.6x = 0.

x ≈ 3.67.

INTERACTION

The log-odds slopes differ:

0.4 versus 0.6.

This produces different nonlinear
probability relationships.

The probability difference is
not constant across training hours.

Both curves approach a probability
of one at sufficiently large
predictor values.

The existence of a fitted association
does not by itself establish that
the training plan causally increases
marathon completion.`
    )
];


/* ==================================================
   EXAMINATION STRUCTURE
================================================== */

const sections = [

    {
        number: 0,
        title: "Examination Instructions",
        expectedPoints: 1,
        questions: cover
    },

    {
        number: 1,
        title: "Cumulative Statistical Concepts",
        expectedPoints: 15,
        questions: questionOne
    },

    {
        number: 2,
        title: "Hypothesis Test Selection",
        expectedPoints: 6,
        questions: questionTwo
    },

    {
        number: 3,
        title: "Test-statistic Distributions",
        expectedPoints: 9,
        questions: questionThree
    },

    {
        number: 4,
        title: "Test-statistic Distributions Continued",
        expectedPoints: 9,
        questions: questionFour
    },

    {
        number: 5,
        title: "Linear Regression Distributions and Intervals",
        expectedPoints: 12,
        questions: questionFive
    },

    {
        number: 6,
        title: "Multiple Linear Regression",
        expectedPoints: 18,
        questions: questionSix
    },

    {
        number: 7,
        title: "Logistic Regression Procedural Corrections",
        expectedPoints: 12,
        questions: questionSeven
    },

    {
        number: 8,
        title: "Logistic Regression Model Interpretation",
        expectedPoints: 18,
        questions: questionEight
    }
];


/* ==================================================
   BUILD COMPLETE EXAMINATION
================================================== */

const questions = sections.flatMap(

    section =>

        section.questions.map(
            (question, questionIndex) => ({

                ...question,

                id:
                    `${examId}-s${section.number}-q${questionIndex + 1}`,

                section:
                    section.number === 0
                        ? section.title
                        : `Question ${section.number} — ${section.title}`,

                label:
                    section.number === 0
                        ? "Cover"
                        : section.questions.length === 1
                            ? String(section.number)
                            : `${section.number}(${String.fromCharCode(
                                97 + questionIndex
                            )})`
            })
        )
);


/* ==================================================
   VALIDATE SECTION POINTS
================================================== */

for (const section of sections) {

    const actualPoints = section.questions.reduce(

        (sum, question) =>
            sum + question.points,

        0
    );

    if (actualPoints !== section.expectedPoints) {

        throw new Error(

            `Final Practice 3, section ${section.number}: ` +
            `expected ${section.expectedPoints} points, ` +
            `found ${actualPoints}.`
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

        `Final Exam Practice 3 must contain ` +
        `100 points. Found ${totalPoints}.`
    );
}


/* ==================================================
   VALIDATE QUESTION COUNT
================================================== */

if (questions.length !== 30) {

    throw new Error(

        `Final Exam Practice 3 must contain ` +
        `30 question parts. Found ${questions.length}.`
    );
}


/* ==================================================
   VALIDATE UNIQUE QUESTION IDS
================================================== */

const uniqueQuestionIds = new Set(

    questions.map(question => question.id)
);


if (uniqueQuestionIds.size !== questions.length) {

    throw new Error(

        "Final Exam Practice 3 contains duplicate question IDs."
    );
}


/* ==================================================
   VALIDATE RUBRICS AND PROCEDURAL SCORING
================================================== */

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

export const finalPracticeThree = {

    id: examId,

    stage: "final",

    number: 3,

    title: "Final Exam Simulation",

    description:
        "A comprehensive timed STAT 311 examination modeled on the course's assessment style, emphasizing cumulative statistical reasoning, exact test-statistic distribution prompts, linear and logistic regression, interval interpretation, interactions, procedural corrections, and model-term significance.",

    durationMinutes: 90,

    questions
};


export default finalPracticeThree;


/* ==================================================
   END OF FINAL EXAM PRACTICE 3
================================================== */
