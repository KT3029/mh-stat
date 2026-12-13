
/* ==================================================
   M.H. STAT
   MIDTERM 2 — PRACTICE EXAM 3

   Midterm 2 Simulation

   Questions: 35
   Total points: 100
   Duration: 60 minutes
================================================== */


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
    criteria,
    explanation
) => ({
    type: "written",
    topicId,
    prompt,
    explanation,

    rubric: criteria.map(label => ({
        label,
        points: 1
    })),

    points: criteria.length
});


const sketch = (
    topicId,
    prompt,
    criteria,
    explanation
) => ({
    ...written(
        topicId,
        prompt,
        criteria,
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
        statement => statement[1]
    ).length * 3
});


/* ==================================================
   COVER PAGE
   1 POINT
================================================== */

const cover = [

    choice(

        "u05-decisions",

        `STAT 311 — MIDTERM 2 SIMULATION

Time limit: 60 minutes.
Total possible points: 100.

EXAMINATION INSTRUCTIONS

Complete this examination independently.

For true/false questions, identify whether each
statement is true or false. Correct false statements.

For procedural correction questions, identify the
incorrect steps and explain the necessary corrections.

For sketch questions, label your axes, distinguish
the distributions, and provide a written explanation.

For multiple-choice questions, select the single
most appropriate answer.

Review your answers before submitting.

Confirm that you have read and understood
these instructions.`,

        [
            "I have read and understood the examination instructions."
        ],

        0,

        "Examination instructions acknowledged.",

        1
    )
];


/* ==================================================
   QUESTION 1
   CHI-SQUARE CONCEPTS

   10 true/false statements
   15 points
================================================== */

const questionOne = [

    tf(

        "u06-goodness-of-fit",

        "A chi-square goodness-of-fit test can compare observed frequencies against a theoretical distribution whose category probabilities are unequal.",

        true,

        `The null hypothesis does not require
equal category probabilities.

Any valid fully specified categorical
probability distribution may be tested.`
    ),

    tf(

        "u06-chi-square-independence",

        "Under the null hypothesis of independence, an expected cell count is obtained by adding its row total and column total and dividing by the grand total.",

        false,

        `The correct calculation is:

E = (Row total × Column total)/Grand total.

The marginal totals are multiplied,
not added.`
    ),

    tf(

        "u06-chi-square-distribution",

        "The Pearson chi-square statistic cannot be negative when all expected counts are positive.",

        true,

        `The statistic is:

χ² = Σ[(O − E)²/E].

Each numerator is squared and each
denominator is positive.

Therefore, every contribution is
nonnegative.`
    ),

    tf(

        "u06-goodness-of-fit",

        "Rejecting the null hypothesis of a goodness-of-fit test establishes that every category probability differs significantly from its hypothesized value.",

        false,

        `A goodness-of-fit test is an
omnibus statistical procedure.

Rejection provides evidence that
the population distribution differs
from the hypothesized distribution.

It does not establish every individual
category difference.`
    ),

    tf(

        "u06-chi-square-independence",

        "A contingency table with three rows and four columns has six degrees of freedom for a chi-square test of independence.",

        true,

        `df = (r − 1)(c − 1).

df = (3 − 1)(4 − 1).

df = 2 × 3 = 6.`
    ),

    tf(

        "u06-chi-square-distribution",

        "The conventional Pearson chi-square test obtains a two-sided p-value by combining the lower and upper tails of the chi-square distribution.",

        false,

        `The conventional Pearson chi-square
test uses an upper-tail probability.

Large statistics represent greater
disagreement between observed and
expected frequencies.`
    ),

    tf(

        "u06-goodness-of-fit",

        "Expected frequencies of 12.5, 18.5, and 19 are possible for a goodness-of-fit test containing 50 observations.",

        true,

        `Expected frequencies may contain
decimal values.

These expected counts also sum to
the total sample size:

12.5 + 18.5 + 19 = 50.`
    ),

    tf(

        "u06-goodness-of-fit",

        "A goodness-of-fit test containing seven categories with fully specified null probabilities has seven degrees of freedom.",

        false,

        `For fully specified null probabilities:

df = k − 1.

Therefore:

df = 7 − 1 = 6.`
    ),

    tf(

        "u06-chi-square-independence",

        "An appropriate permutation procedure can shuffle one categorical variable relative to another while preserving their marginal frequencies.",

        true,

        `Shuffling breaks the observed
association while retaining the
category counts of each variable.

Repeated permutations can generate
a null reference distribution.`
    ),

    tf(

        "u06-chi-square-independence",

        "A statistically significant chi-square test of independence necessarily establishes a causal relationship between the two categorical variables.",

        false,

        `The test provides evidence of
statistical association.

Association alone does not establish
causation.`
    )
];


/* ==================================================
   QUESTION 2
   GOODNESS-OF-FIT PROCEDURAL CORRECTIONS

   4 actual errors
   12 points
================================================== */

const questionTwo = [

    procedure(

        "u06-goodness-of-fit",

        `A university dining hall predicts that
customers select their main meals according
to the following distribution:

Vegetarian: 25%
Chicken: 50%
Fish: 25%

A random sample of 100 independent purchases
produces these observed frequencies:

Vegetarian: 35
Chicken: 35
Fish: 30

The researcher wishes to determine whether
the true population distribution differs
from the predicted distribution.

The following proposed analysis contains
procedural errors.

Identify the incorrect statements and
provide specific corrections.

Some statements are correct.

Each actual error is worth three points:

1 point for identification.
2 points for explanation and correction.

Incorrectly flagging a valid statement
deducts one point.

The minimum question score is zero.

Do not count consequences of earlier
errors as additional independent errors.`,

        [

            [
                `STEP 1

H₀:

pVegetarian = 0.25
pChicken = 0.50
pFish = 0.25.`,

                false,

                `This is a correct null hypothesis.

It specifies all three category probabilities,
which sum to one.`
            ],

            [
                `STEP 2

The alternative hypothesis states that
all three population probabilities must
differ from their hypothesized values.`,

                true,

                `The correct alternative is that
at least one population category probability
differs from its hypothesized value.

It is not necessary for all three
probabilities to differ.`
            ],

            [
                `STEP 3

Expected frequencies are calculated
by multiplying the total sample size
by each hypothesized probability.

The expected frequencies are:

25, 50, and 25.`,

                false,

                `Correct.

100(0.25) = 25.

100(0.50) = 50.

100(0.25) = 25.`
            ],

            [
                `STEP 4

There are three meal categories.

Therefore, the chi-square reference
distribution has three degrees of freedom.`,

                true,

                `For a goodness-of-fit test with
fully specified null probabilities:

df = k − 1.

Therefore:

df = 3 − 1 = 2.`
            ],

            [
                `STEP 5

The Pearson chi-square statistic
is calculated using the sum of squared
observed-minus-expected differences
divided by the corresponding expected
frequencies.`,

                false,

                `Correct.

χ² = Σ[(O − E)²/E].`
            ],

            [
                `STEP 6

Because observed counts may be above
or below their expected values, I will
calculate a two-sided p-value using
both tails of the chi-square distribution.`,

                true,

                `The conventional Pearson goodness-of-fit
test uses the upper tail.

Positive and negative differences
both increase the squared discrepancy.`
            ],

            [
                `STEP 7

I will compare the correctly calculated
p-value with my prespecified significance
level of 0.05.`,

                false,

                `Correct.

Reject H₀ when the p-value is at most
the significance level.`
            ],

            [
                `STEP 8

If the corrected test is significant,
the result proves that all three meal
categories individually differ from
their predicted population probabilities.`,

                true,

                `The omnibus result provides evidence
that the overall population distribution
differs from the predicted distribution.

It does not establish that every
individual category probability differs.

Specific category comparisons require
appropriate follow-up analysis.`
            ]
        ],

        `COMPLETE CORRECTED ANALYSIS

H₀:

pVegetarian = 0.25
pChicken = 0.50
pFish = 0.25.

Hₐ:

At least one population probability
differs from its hypothesized value.

Expected frequencies:

25, 50, and 25.

Degrees of freedom:

df = 3 − 1 = 2.

Test statistic:

χ² = (35 − 25)²/25
   + (35 − 50)²/50
   + (30 − 25)²/25.

χ² = 4 + 4.5 + 1.

χ² = 9.5.

The upper-tail p-value is approximately
0.00865.

Because 0.00865 is below 0.05,
reject H₀.

There is statistically significant
evidence that the population distribution
of meal purchases differs from the
predicted distribution.

The four errors concern:

1. The alternative hypothesis.
2. Degrees of freedom.
3. The p-value tail.
4. The interpretation of the conclusion.`
    )
];


/* ==================================================
   QUESTION 3
   STATISTICAL INFERENCE

   10 true/false statements
   15 points
================================================== */

const questionThree = [

    tf(

        "u06-two-proportion-test",

        "The conventional two-proportion Z test of equal population proportions uses a pooled estimate of the common population proportion.",

        true,

        `Under the equality null hypothesis:

p̂pool = (x₁ + x₂)/(n₁ + n₂).

The pooled estimate is used in the
conventional null standard error.`
    ),

    tf(

        "u07-pooled-variance",

        "Equality of population means automatically implies equality of population variances.",

        false,

        `Population means and population
variances are separate parameters.

Equal means do not justify a pooled
variance estimate.

Pooling requires a separately justified
common population variance assumption.`
    ),

    tf(

        "u07-paired-inference",

        "A paired t-test performs inference on the population mean of the differences between paired observations.",

        true,

        `Calculate one numerical difference
for each matched pair.

Then conduct a one-sample t procedure
on those differences.`
    ),

    tf(

        "u07-one-sample-test",

        "Student's t-distribution is required in ordinary mean inference solely because the population mean is unknown.",

        false,

        `The population mean is unknown
in both Z and t inference.

The usual reason for using t is
that the population standard deviation
must be estimated from sample data.`
    ),

    tf(

        "u05-confidence-intervals",

        "Before observations are collected, the endpoints of a confidence interval are random quantities.",

        true,

        `The interval endpoints depend
on the random sample.

Different samples generally produce
different confidence intervals.`
    ),

    tf(

        "u05-confidence-intervals",

        "After a particular frequentist 95% confidence interval has been calculated, there is a 95% probability that the fixed population parameter lies inside that interval.",

        false,

        `Once calculated, the interval
either contains the fixed parameter
or does not.

The confidence level describes the
long-run coverage of the interval
construction procedure.`
    ),

    tf(

        "u07-anova-introduction",

        "The classical one-way ANOVA F statistic compares between-group and within-group variability through their mean squares.",

        true,

        `F = MSbetween/MSwithin.

Large F statistics can provide evidence
that the population means are not all
equal.`
    ),

    tf(

        "u07-anova-assumptions",

        "Rejecting the null hypothesis of Bartlett's test provides evidence that the population variances are equal.",

        false,

        `Bartlett's null hypothesis
specifies equal population variances.

Rejecting that hypothesis provides
evidence against equal variances.

Failure to reject does not prove
that the variances are equal.`
    ),

    tf(

        "u07-welch-test",

        "Welch's independent two-sample t-test can accommodate unequal sample sizes and unequal population variances.",

        true,

        `Welch's standard error is:

SE = √(s₁²/n₁ + s₂²/n₂).

The procedure does not require
equal sample sizes or a common
population variance.`
    ),

    tf(

        "u07-pairwise-comparisons",

        "Conducting every possible pairwise comparison at an unadjusted significance level of 0.05 guarantees that the familywise Type I error rate is at most 0.05.",

        false,

        `Multiple comparisons create
additional opportunities for
false-positive results.

Appropriate adjustments, such as
Bonferroni or Tukey procedures,
can control familywise error.`
    )
];


/* ==================================================
   QUESTION 4
   NULL HYPOTHESIS IS FALSE

   Sketch and explanation
   9 points
================================================== */

const questionFour = [

    sketch(

        "u05-null-false",

        `Choose an appropriate hypothesis-testing
statistic of your choice.

Construct a rough sketch showing the
distribution of that statistic under
the null hypothesis.

Construct another sketch showing the
true sampling distribution of the
same statistic when the null hypothesis
is false.

Clearly identify your selected statistic.

Label and distinguish the distributions.

Explain how these sketches support
our theoretical understanding of
hypothesis testing when the null
hypothesis is false.

SCORING

Null distribution: 3 points.

True distribution: 3 points.

Written explanation: 3 points.`,

        [

            "Identifies an appropriate hypothesis-testing statistic rather than a raw observation.",

            "Draws the correct reference distribution under the null hypothesis.",

            "Correctly labels the statistic's horizontal axis and relevant distribution characteristics.",

            "Uses the same statistic under a specified or clearly implied false-null condition.",

            "Draws an appropriate true sampling distribution under the chosen alternative.",

            "Clearly distinguishes the two distributions using consistent scales.",

            "Explains the role of the null reference distribution in hypothesis testing.",

            "Explains how the true distribution differs under the selected alternative.",

            "Correctly explains statistical power or the possibility of Type II error."
        ],

        `MODEL RESPONSE

One valid choice is a standardized
one-sample Z statistic.

Assume independent normally distributed
observations with known population
standard deviation σ = 10.

Sample size:

n = 25.

Hypotheses:

H₀: μ = 60.
Hₐ: μ > 60.

Suppose the true population mean is 66.

The standard error is:

SE = 10/√25 = 2.

Under the null hypothesis:

Znull ~ N(0, 1).

Under the specified alternative:

δ = (66 − 60)/2 = 3.

Therefore:

Ztrue ~ N(3, 1).

The null distribution is centered
at zero.

The true distribution is centered
at three.

Both distributions use the same
standardized Z axis.

For a right-tailed test at α = 0.05,
the rejection boundary is approximately
Z = 1.645.

The null reference distribution
remains fixed.

The true distribution shifts toward
the rejection region under this
specified alternative.

The probability of rejection under
the alternative is statistical power.

A Type II error occurs when a false
null hypothesis is not rejected.

Other appropriate test statistics
and correctly explained distributions
are acceptable.`
    )
];


/* ==================================================
   QUESTION 5
   NULL HYPOTHESIS IS TRUE

   Sketch and explanation
   9 points
================================================== */

const questionFive = [

    sketch(

        "u05-null-true",

        `Choose an appropriate hypothesis-testing
statistic of your choice.

Construct a rough sketch showing the
distribution of that statistic under
the null hypothesis.

Construct another sketch showing the
true sampling distribution of the
same statistic when the null hypothesis
is true.

Clearly identify your selected statistic.

Label and distinguish both distributions.

Explain how the sketches support
our theoretical understanding of
hypothesis testing when the null
hypothesis is true.

SCORING

Null distribution: 3 points.

True distribution: 3 points.

Written explanation: 3 points.`,

        [

            "Identifies an appropriate hypothesis-testing statistic.",

            "Draws the appropriate null reference distribution.",

            "Correctly labels the statistic and null distribution characteristics.",

            "Uses the same test statistic for the true sampling distribution.",

            "Shows agreement between the null and true distributions under the specified null model.",

            "Clearly labels both distributions using consistent scales.",

            "Explains why the null and true distributions coincide.",

            "Explains that sampling variability can still produce extreme statistics.",

            "Correctly explains Type I error and its relationship to the significance level."
        ],

        `MODEL RESPONSE

One valid choice is a standardized
one-sample Z statistic.

Assume independent normally distributed
observations with known population
standard deviation.

Hypotheses:

H₀: μ = 40.
Hₐ: μ ≠ 40.

Suppose the true population mean is 40.

Under the null hypothesis:

Znull ~ N(0, 1).

The true sampling distribution is:

Ztrue ~ N(0, 1).

The distributions coincide because
the specified null model is true.

Both curves have the same center,
shape, and spread.

They may be drawn on the same axis
with overlapping labels or on two
separate matching axes.

For a two-sided test at α = 0.05,
the rejection boundaries are:

−1.96 and +1.96.

Each rejection tail contains
probability 0.025.

The total probability of rejecting
the true null is 0.05.

This is a Type I error.

Sampling variability explains why
rejection remains possible even
when the null hypothesis is true.

Other correctly explained statistics
and distributions are acceptable.`
    )
];


/* ==================================================
   QUESTION 6
   INDEPENDENT TWO-SAMPLE MEANS

   5 actual errors
   15 points
================================================== */

const questionSix = [

    procedure(

        "u07-welch-test",

        `A researcher compares athletic performance
scores from two independent training programs.

Program A:

Sample size = 50.
Sample mean = 74.
Sample standard deviation = 10.

Program B:

Sample size = 32.
Sample mean = 69.
Sample standard deviation = 4.

The researcher wants to investigate whether
Program A has a higher population mean
performance score than Program B.

Assume the appropriate sampling-distribution
conditions for mean inference are satisfied.

Equal population variances have not
been established.

The following proposed analysis contains
procedural errors.

Identify and correct the incorrect steps.

Some statements are correct.

Each actual error is worth three points:

1 point for identification.
2 points for correction.

Incorrect flags deduct one point.

The minimum question score is zero.

Do not count consequences of earlier
errors as additional independent errors.`,

        [

            [
                `STEP 1

Let μA and μB represent the population
mean performance scores for Programs
A and B, respectively.`,

                false,

                `Correct.

These are the appropriate population
parameters for the research question.`
            ],

            [
                `STEP 2

Hₐ: μA − μB > 0.

Since the alternative describes my
research objective, I do not need
to state a null hypothesis.`,

                true,

                `Both hypotheses must be specified.

H₀: μA − μB = 0.

Hₐ: μA − μB > 0.

The directional null may also be
expressed as μA − μB ≤ 0, with
the test evaluated at equality.`
            ],

            [
                `STEP 3

The response variable is numerical.

The observations belong to two
independent samples.

A suitable independent two-sample
mean procedure is appropriate.`,

                false,

                `Correct.

The observations are independent,
not paired.`
            ],

            [
                `STEP 4

I will randomly remove 18 observations
from Program A so that both samples
contain 32 observations.

Independent two-sample t-tests
require equal sample sizes.`,

                true,

                `Equal sample sizes are not required.

Retain all 50 Program A observations
and all 32 Program B observations.

Discarding valid observations
unnecessarily reduces information.`
            ],

            [
                `STEP 5

The sample standard deviations differ.

I will pool their sample variances
because the null hypothesis of equal
means justifies the equal-variance
assumption.`,

                true,

                `Equal population means do not imply
equal population variances.

A pooled procedure requires a separately
justified equal-variance assumption.

Use Welch's independent two-sample
t-test because that assumption has
not been established.`
            ],

            [
                `STEP 6

The general standardized statistic
is:

t = [(x̄A − x̄B) − 0]/SE.

The standard error must correspond
to the selected two-sample procedure.`,

                false,

                `Correct.

Welch's standard error is:

SE = √(sA²/nA + sB²/nB).`
            ],

            [
                `STEP 7

The reference distribution should
use degrees of freedom corresponding
to the selected two-sample procedure.`,

                false,

                `Correct.

Welch's procedure uses approximate
Welch–Satterthwaite degrees of freedom.`
            ],

            [
                `STEP 8

Because my alternative hypothesis
states that Program A has the higher
mean, I will calculate a two-sided
p-value.`,

                true,

                `The stated greater-than alternative
requires an upper-tail p-value.

A two-sided p-value corresponds to
an alternative that allows differences
in either direction.`
            ],

            [
                `STEP 9

I will compare the correctly calculated
p-value with my significance level
of α = 0.05.`,

                false,

                `Correct.

Reject the null hypothesis when
the p-value is at most the selected
significance level.`
            ],

            [
                `STEP 10

If the result is significant,
the hypothesis test establishes
that Program A has a population mean
exactly five points higher than
Program B.`,

                true,

                `Five points is the observed sample
mean difference.

It is an estimate of the population
mean difference, not its established
exact value.

The test evaluates evidence that
the population mean is higher.

An appropriate confidence interval
can quantify uncertainty about
the magnitude of the difference.`
            ]
        ],

        `COMPLETE CORRECTED ANALYSIS

H₀: μA − μB = 0.

Hₐ: μA − μB > 0.

Retain all observations:

nA = 50.
nB = 32.

Use Welch's independent two-sample
t-test.

Estimated standard error:

SE = √(100/50 + 16/32).

SE = √(2 + 0.5).

SE = √2.5.

SE ≈ 1.5811.

The observed mean difference is:

74 − 69 = 5.

Test statistic:

t = 5/1.5811.

t ≈ 3.1623.

Use the Welch–Satterthwaite degrees
of freedom and the corresponding
upper-tail probability.

The result is statistically significant
at α = 0.05.

There is evidence that Program A
has a higher population mean
performance score than Program B.

The five-point sample difference
is an estimate of the population
mean difference.

The five procedural errors are:

1. Missing null hypothesis.

2. Unnecessary removal of observations.

3. Unjustified pooling of variances.

4. Incorrect p-value tail.

5. Claiming an exact population difference.`
    )
];


/* ==================================================
   QUESTION 7
   HYPOTHESIS TEST SELECTION

   9 multiple-choice questions
   18 points
================================================== */

const questionSeven = [

    choice(

        "u07-procedure-selection",

        `Researchers compare population mean
reaction times from two independent
populations.

Both population standard deviations
are known.

Assume appropriate normal sampling-
distribution conditions.

Which hypothesis test is most appropriate?`,

        [
            "Paired t-test",
            "Two-sample Z test for means",
            "Two-proportion Z test",
            "Chi-square independence test"
        ],

        1,

        `The response is numerical.

The populations are independent.

The population standard deviations
are known.

A two-sample Z test for means is
appropriate under the stated conditions.`
    ),

    choice(

        "u07-anova-assumptions",

        `Which hypothesis test directly
investigates whether observations
provide evidence against a normal
population distribution?`,

        [
            "Bartlett's test",
            "One-way ANOVA",
            "Shapiro–Wilk test",
            "Chi-square test of independence"
        ],

        2,

        `The Shapiro–Wilk test evaluates
a null hypothesis of normality.

Rejection provides evidence
against normality.`
    ),

    choice(

        "u06-two-proportion-test",

        `Researchers compare the proportion
of students who own bicycles at
two universities.

Independent random samples are collected.

Assume sufficiently large expected
success and failure counts.

Which hypothesis test is appropriate?`,

        [
            "Two-proportion Z test",
            "Paired t-test",
            "One-sample t-test",
            "One-proportion Z test"
        ],

        0,

        `The response is binary:

Owns a bicycle or does not own a bicycle.

Two independent population proportions
are being compared.`
    ),

    choice(

        "u06-chi-square-independence",

        `A researcher investigates whether
preferred music genre is associated
with a student's academic year.

Both variables are recorded as
categories.

Which hypothesis test is most appropriate?`,

        [
            "One-way ANOVA",
            "Independent two-sample t-test",
            "Chi-square goodness-of-fit test",
            "Chi-square test of independence"
        ],

        3,

        `The two variables are categorical.

The research objective is to investigate
whether they are associated.`
    ),

    choice(

        "u07-anova-introduction",

        `A researcher compares mean sleep
duration across four independent
treatment groups.

Assume the conditions for classical
ANOVA are satisfied.

Which hypothesis test is appropriate?`,

        [
            "Two-proportion Z test",
            "One-way ANOVA",
            "Paired t-test",
            "Chi-square goodness-of-fit test"
        ],

        1,

        `The response is numerical.

There are four independent groups.

One-way ANOVA investigates whether
the population means are all equal.`
    ),

    choice(

        "u07-welch-test",

        `Two independent samples contain
numerical examination scores.

The population variances are unknown.

Equality of population variances
has not been established.

Which procedure is appropriate for
comparing the two population means?`,

        [
            "Pooled two-sample t-test",
            "Two-sample Z test for means",
            "Welch's two-sample t-test",
            "Paired t-test"
        ],

        2,

        `Welch's independent two-sample
t-test does not require equal
population variances.`
    ),

    choice(

        "u06-chi-square-independence",

        `Researchers investigate whether
housing type is associated with
preferred internet service provider.

Which statistical procedure is appropriate?`,

        [
            "Chi-square test of independence",
            "Paired t-test",
            "One-proportion Z test",
            "Chi-square goodness-of-fit test"
        ],

        0,

        `Housing type and preferred service
provider are both categorical variables.

The research question concerns
association between two categorical
variables.`
    ),

    choice(

        "u06-goodness-of-fit",

        `A six-sided die is designed to
produce outcomes with probabilities:

0.10, 0.15, 0.20, 0.20, 0.15, 0.20.

Researchers record many independent rolls.

They want to investigate whether
the observed distribution agrees
with the specified probabilities.

Which procedure is appropriate?`,

        [
            "One-way ANOVA",
            "Two-proportion Z test",
            "Chi-square test of independence",
            "Chi-square goodness-of-fit test"
        ],

        3,

        `A goodness-of-fit test compares
an observed categorical distribution
against a specified theoretical
probability distribution.`
    ),

    choice(

        "u07-anova-assumptions",

        `Researchers wish to investigate
whether five independent normally
distributed populations have equal
population variances.

Which hypothesis test directly
addresses this question?`,

        [
            "Shapiro–Wilk test",
            "Bartlett's test",
            "Paired t-test",
            "Two-sample Z test"
        ],

        1,

        `Bartlett's test evaluates:

H₀: σ₁² = σ₂² = ... = σ₅².

Rejecting the null provides evidence
that the population variances
are not all equal.`
    )
];


/* ==================================================
   QUESTION 8
   RELATIONSHIPS AND CONFOUNDING

   Written response
   6 points
================================================== */

const questionEight = [

    written(

        "u01-bias-confounding",

        `A researcher investigates factors
associated with successfully completing
a marathon.

Two separate observational hypothesis
tests produce the following findings.

TEST A

Marathon completion and participation
in a structured training plan.

Completion proportion among runners
following a structured plan: 0.88.

Completion proportion among runners
without a structured plan: 0.65.

P-value = 0.004.

TEST B

Marathon completion and previous
marathon experience.

Completion proportion among experienced
runners: 0.90.

Completion proportion among inexperienced
runners: 0.62.

P-value = 0.001.

ADDITIONAL OBSERVATION

Experienced runners were more likely
to follow structured training plans.

This additional relationship was
observed descriptively but was not
formally tested.

Use α = 0.05.

Identify the two relationships supported
by the hypothesis tests.

Identify the additional relationship
that complicates the interpretation
of these findings.

Explain why it creates a complication.

SCORING

First relationship: 2 points.

Second relationship: 2 points.

Complicating relationship: 2 points.`,

        [

            "Identifies statistically significant evidence of an association between structured training and marathon completion.",

            "Correctly describes the higher observed completion proportion among runners following structured training plans.",

            "Identifies statistically significant evidence of an association between previous experience and marathon completion.",

            "Correctly describes the higher observed completion proportion among experienced runners.",

            "Identifies the additional descriptive association between previous experience and structured training.",

            "Explains potential confounding and why separate observational hypothesis tests cannot establish independent causal effects."
        ],

        `MODEL RESPONSE

Both hypothesis-test p-values are
below the significance level of 0.05.

The first test provides evidence
of an association between structured
training and marathon completion.

The observed completion proportion
is higher among runners following
structured training plans.

The second test provides evidence
of an association between previous
marathon experience and completion.

Experienced runners have a higher
observed completion proportion.

However, experienced runners are
also more likely to follow structured
training plans.

The explanatory variables are therefore
associated with one another.

Prior experience may help explain
the apparent relationship between
structured training and marathon
completion.

This creates a potential confounding
complication.

The separate observational tests
cannot establish the independent
causal effects of the two variables.

The additional relationship was
observed descriptively and was not
formally tested.`
    )
];


/* ==================================================
   EXAMINATION STRUCTURE
================================================== */

const examId = "midterm-02-practice-03";


const sections = [

    [
        0,
        "Examination Instructions",
        cover,
        1
    ],

    [
        1,
        "Chi-square Concepts",
        questionOne,
        15
    ],

    [
        2,
        "Goodness-of-fit Procedural Corrections",
        questionTwo,
        12
    ],

    [
        3,
        "Statistical Inference",
        questionThree,
        15
    ],

    [
        4,
        "Test-statistic Distributions",
        questionFour,
        9
    ],

    [
        5,
        "Test-statistic Distributions Continued",
        questionFive,
        9
    ],

    [
        6,
        "Independent Means Procedural Corrections",
        questionSix,
        15
    ],

    [
        7,
        "Hypothesis Test Selection",
        questionSeven,
        18
    ],

    [
        8,
        "Relationships and Confounding",
        questionEight,
        6
    ]
];


/* ==================================================
   BUILD QUESTIONS
================================================== */

const questions = sections.flatMap(

    ([number, title, items]) =>

        items.map((question, index) => ({

            ...question,

            id:
                `${examId}-s${number}-q${index + 1}`,

            section:
                number === 0
                    ? title
                    : `Question ${number} — ${title}`,

            label:
                number === 0
                    ? "Cover"
                    : items.length === 1
                        ? String(number)
                        : `${number}(${String.fromCharCode(97 + index)})`
        }))
);


/* ==================================================
   SECTION VALIDATION
================================================== */

for (const [number, title, items, expected] of sections) {

    const actual = items.reduce(

        (sum, question) =>
            sum + question.points,

        0
    );

    if (actual !== expected) {

        throw new Error(
            `Section ${number} must contain ${expected} points. Found ${actual}.`
        );
    }
}


/* ==================================================
   TOTAL VALIDATION
================================================== */

const totalPoints = questions.reduce(

    (sum, question) =>
        sum + question.points,

    0
);


if (totalPoints !== 100) {

    throw new Error(
        `Midterm 2 Practice 3 must contain 100 points. Found ${totalPoints}.`
    );
}


if (questions.length !== 35) {

    throw new Error(
        `Midterm 2 Practice 3 must contain 35 questions. Found ${questions.length}.`
    );
}


if (
    new Set(questions.map(question => question.id)).size
    !== questions.length
) {

    throw new Error(
        "Midterm 2 Practice 3 contains duplicate question IDs."
    );
}


/* ==================================================
   EXAMINATION EXPORT
================================================== */

export const midtermTwoPracticeThree = {

    id: examId,

    stage: "midterm-02",

    number: 3,

    title: "Midterm 2 Simulation",

    description:
        "A timed examination covering chi-square inference, statistical reasoning, ANOVA, independent test-statistic sketches, procedural corrections, hypothesis test selection, and confounding.",

    durationMinutes: 60,

    questions
};


export default midtermTwoPracticeThree;
