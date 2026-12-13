
/* ==================================================
   M.H. STAT
   MIDTERM 2 — PRACTICE EXAM 1

   INFERENCE FOUNDATIONS

   Questions: 46
   Total points: 100
   Time limit: Unlimited

   Original assessment inspired by the returned
   STAT 311 Midterm 2.

   Covers:
   - Chi-square goodness-of-fit
   - Chi-square independence
   - Inference for proportions
   - Inference for means
   - Independent and paired samples
   - ANOVA
   - Statistical assumptions
   - Test statistic distributions
   - Statistical procedure selection
   - Procedural error correction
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
    extra = {}
) => ({
    type: "written",
    topicId,
    prompt,

    rubric: rubric.map(
        ([label, points]) => ({
            label,
            points
        })
    ),

    points: rubric.reduce(
        (sum, item) => sum + item[1],
        0
    ),

    ...extra
});


const sketch = (
    topicId,
    prompt,
    rubric,
    extra = {}
) => ({
    ...written(
        topicId,
        prompt,
        rubric,
        extra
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
   CHI-SQUARE CONCEPTS

   10 true/false statements

   5 true × 1 point = 5
   5 false × 2 points = 10

   Total: 15 points
================================================== */

const chiSquareConcepts = [

    tf(
        "u06-goodness-of-fit",

        "A chi-square goodness-of-fit test compares observed categorical frequencies with frequencies expected under a specified null model.",

        true,

        `The goodness-of-fit test measures discrepancies between observed and expected counts.

The null hypothesis specifies a categorical probability distribution.

The expected counts are calculated using that distribution.

The test evaluates whether the observed discrepancies provide evidence against the null model.`
    ),

    tf(
        "u06-chi-square-independence",

        "The chi-square test of independence and the goodness-of-fit test are unrelated procedures because they calculate expected counts differently.",

        false,

        `Both procedures use the Pearson chi-square statistic:

χ² = Σ[(O − E)²/E].

The goodness-of-fit test calculates expected counts from hypothesized category probabilities.

The independence test calculates expected counts from the independence model using marginal totals.

Both evaluate discrepancies between observed and expected frequencies.`
    ),

    tf(
        "u06-goodness-of-fit",

        "A goodness-of-fit test requires every category to have the same probability under the null hypothesis.",

        false,

        `The null probabilities do not need to be equal.

For example, a researcher may test:

p₁ = 0.20
p₂ = 0.30
p₃ = 0.50

These probabilities form a valid nonuniform null distribution because they are nonnegative and sum to one.`
    ),

    tf(
        "u06-chi-square-independence",

        "Under the null hypothesis of independence, an expected cell count can be calculated by multiplying the corresponding row total and column total, then dividing by the grand total.",

        true,

        `The expected count is:

E = (Row total × Column total)/Grand total.

This follows from the independence rule:

P(A and B) = P(A)P(B).

Multiplying the joint probability by the total sample size gives the expected frequency.`
    ),

    tf(
        "u06-chi-square-distribution",

        "A smaller Pearson chi-square statistic generally provides stronger evidence against the null hypothesis because it indicates a larger discrepancy between observed and expected counts.",

        false,

        `Larger chi-square statistics indicate greater discrepancies.

A small chi-square statistic means that the observed counts are relatively close to the expected counts.

Conventional Pearson chi-square tests use an upper-tail rejection region.`
    ),

    tf(
        "u06-goodness-of-fit",

        "The expected counts in a goodness-of-fit test must sum to the total number of observations when the null probabilities sum to one.",

        true,

        `Expected counts are calculated as Eᵢ = npᵢ.

Therefore:

ΣEᵢ = nΣpᵢ = n.

The total expected count equals the total observed count.`
    ),

    tf(
        "u06-chi-square-independence",

        "Rejecting the null hypothesis in a chi-square test of independence proves that every pair of categories is significantly associated.",

        false,

        `The chi-square independence test is an omnibus procedure.

Rejection provides evidence of an association between the two categorical variables.

It does not establish that every individual category combination differs significantly from its expected count.

Additional analysis is required to investigate specific patterns.`
    ),

    tf(
        "u06-chi-square-distribution",

        "The conventional Pearson chi-square goodness-of-fit test obtains its p-value from the upper tail of the appropriate chi-square distribution.",

        true,

        `The p-value is:

P(χ² ≥ observed χ² | H₀).

Large statistics indicate greater disagreement between the observed frequencies and the frequencies expected under the null hypothesis.`
    ),

    tf(
        "u06-goodness-of-fit",

        "Expected counts must be rounded to whole numbers before calculating the chi-square test statistic.",

        false,

        `Expected counts represent theoretical frequencies.

They do not need to be integers.

For example, an expected count of 18.75 is valid.

Rounding expected counts prematurely can alter the test statistic and p-value.`
    ),

    tf(
        "u06-chi-square-independence",

        "A randomization procedure for testing categorical independence can shuffle one variable's labels relative to the other while preserving the marginal totals.",

        true,

        `Shuffling one categorical variable relative to the other breaks the observed association while preserving its category counts.

Repeating this process creates a reference distribution of chi-square statistics under the randomization null model.`
    )
];


/* ==================================================
   SECTION 2
   MEANS, PROPORTIONS AND ANOVA

   10 true/false statements

   5 true × 1 point = 5
   5 false × 2 points = 10

   Total: 15 points
================================================== */

const inferenceConcepts = [

    tf(
        "u06-two-proportion-test",

        "For the conventional two-proportion Z test of H₀: p₁ = p₂, a pooled sample proportion estimates the common proportion specified by the null model.",

        true,

        `Under the equality null hypothesis, both populations share a common proportion.

The pooled estimate is:

p̂pool = (x₁ + x₂)/(n₁ + n₂).

This common estimate is used in the conventional null standard error.`
    ),

    tf(
        "u07-pooled-variance",

        "When comparing two independent population means, the null hypothesis of equal means automatically justifies pooling their sample variances.",

        false,

        `Equality of population means does not imply equality of population variances.

Pooling variances requires a separate, justified equal-variance assumption.

Welch's two-sample t-test does not require equal population variances.`
    ),

    tf(
        "u07-one-sample-test",

        "A Z procedure may be appropriate for inference about a population mean when the population standard deviation is known and the relevant sampling-distribution conditions are satisfied.",

        true,

        `When σ is known, the standard error can be calculated directly:

SE = σ/√n.

A suitable standardized statistic can use the standard normal reference distribution.`
    ),

    tf(
        "u07-one-sample-test",

        "The primary reason for using Student's t-distribution rather than the standard normal distribution is that the population mean is unknown.",

        false,

        `The population mean is unknown in both Z and t inference.

The usual reason for using the t-distribution in mean inference is that the population standard deviation is unknown and must be estimated using the sample standard deviation.`
    ),

    tf(
        "u07-anova-introduction",

        "Classical one-way ANOVA compares between-group and within-group variability to investigate whether population means are equal.",

        true,

        `ANOVA uses the F statistic:

F = MSbetween/MSwithin.

Large values indicate greater between-group variability relative to within-group variability.

This can provide evidence against equality of population means.`
    ),

    tf(
        "u07-anova-assumptions",

        "Rejecting the null hypothesis of Bartlett's test provides evidence that the population variances are equal.",

        false,

        `Bartlett's null hypothesis states that the population variances are equal.

Rejecting that null provides evidence against equal variances.

Failing to reject does not prove equality.

Bartlett's test also relies on normality assumptions.`
    ),

    tf(
        "u07-paired-observations",

        "A paired t-test can be performed by calculating one difference per pair and conducting inference on the population mean of those differences.",

        true,

        `Paired observations are dependent within each pair.

The analysis converts each pair into a single difference:

dᵢ = Beforeᵢ − Afterᵢ

or the opposite subtraction order, depending on the research question.

A one-sample t procedure is then applied to the differences.`
    ),

    tf(
        "u07-pairwise-comparisons",

        "After rejecting an ANOVA null hypothesis, testing every possible pair of means at an unadjusted 5% significance level guarantees a familywise Type I error rate of 5%.",

        false,

        `Conducting multiple tests increases the opportunity for false-positive results.

An unadjusted 5% significance level for each individual test does not guarantee a familywise error rate of 5%.

Methods such as Tukey's procedure or the Bonferroni adjustment can address multiple-comparison concerns.`
    ),

    tf(
        "u07-welch-test",

        "Two independent samples may contain different numbers of observations when using Welch's two-sample t-test.",

        true,

        `Welch's standard error is:

SE = √(s₁²/n₁ + s₂²/n₂).

The two sample sizes appear separately.

There is no requirement that n₁ = n₂.`
    ),

    tf(
        "u05-confidence-intervals",

        "After a particular frequentist confidence interval has been calculated, its confidence level is the probability that the fixed population parameter lies inside that specific interval.",

        false,

        `A particular calculated interval either contains the fixed parameter or does not.

The confidence level describes the long-run coverage rate of the interval construction procedure under its assumptions.

Before sampling, the future interval is random.`
    )
];


/* ==================================================
   SECTION 3
   EXPECTED COUNTS AND DEGREES OF FREEDOM

   6 numerical questions × 2 points

   Total: 12 points
================================================== */

const expectedCounts = [

    numeric(
        "u06-goodness-of-fit",

        `A sports merchandise store expects customers to purchase three types of products according to the following distribution:

Jerseys: 50%
Hats: 30%
Scarves: 20%

A sample contains 150 purchases.

Calculate the expected number of hat purchases under the null model.`,

        45,

        `Use:

Eᵢ = npᵢ.

n = 150.
pHat = 0.30.

EHat = 150(0.30) = 45.

The expected number of hat purchases is 45.`,

        2
    ),

    numeric(
        "u06-goodness-of-fit",

        `The same store records 153 purchases.

The null probability of purchasing a scarf is 0.20.

Calculate the expected scarf count.

Do not round to a whole number.`,

        30.6,

        `E = np.

E = 153(0.20).

E = 30.6.

Expected counts do not need to be integers.`,

        2,

        0.001
    ),

    numeric(
        "u06-goodness-of-fit",

        `A goodness-of-fit test compares observed counts across eight categories with eight fully specified null probabilities.

Calculate the degrees of freedom.

No parameters are estimated from the sample.`,

        7,

        `For a goodness-of-fit test with fully specified probabilities:

df = k − 1.

k = 8.

df = 8 − 1 = 7.`,

        2,

        0
    ),

    numeric(
        "u06-chi-square-independence",

        `A researcher records training program and shot outcome.

The observed contingency table is:

                 Success   Failure   Total
Program A           42        18       60
Program B           28        32       60
Total               70        50      120

Calculate the expected count for Program A and Success under the null hypothesis of independence.`,

        35,

        `Expected count:

E = Row total × Column total / Grand total.

E = 60(70)/120.

E = 35.`,

        2
    ),

    numeric(
        "u06-chi-square-independence",

        `A researcher constructs a contingency table with:

4 transportation categories
3 university-year categories

Calculate the degrees of freedom for the chi-square test of independence.`,

        6,

        `df = (r − 1)(c − 1).

r = 4.
c = 3.

df = (4 − 1)(3 − 1).

df = 3 × 2 = 6.`,

        2,

        0
    ),

    numeric(
        "u06-goodness-of-fit",

        `A six-sided die is rolled 120 times.

The observed frequencies are:

14, 18, 20, 22, 22, 24.

Under the fair-die null hypothesis, each expected frequency is 20.

Calculate the complete Pearson chi-square statistic.`,

        3.2,

        `χ² = Σ[(O − E)²/E].

Contributions:

(14 − 20)²/20 = 1.8.
(18 − 20)²/20 = 0.2.
(20 − 20)²/20 = 0.
(22 − 20)²/20 = 0.2.
(22 − 20)²/20 = 0.2.
(24 − 20)²/20 = 0.8.

Total χ² = 3.2.`,

        2,

        0.001
    )
];


/* ==================================================
   SECTION 4
   STANDARD ERRORS AND TEST STATISTICS

   6 numerical questions × 2 points

   Total: 12 points
================================================== */

const calculations = [

    numeric(
        "u06-two-proportion-test",

        `Two independent samples provide the following results:

Group A:
48 successes out of 80 observations.

Group B:
42 successes out of 70 observations.

Calculate the pooled sample proportion for the conventional equality hypothesis test.

Enter a decimal.`,

        0.6,

        `p̂pool = (x₁ + x₂)/(n₁ + n₂).

p̂pool = (48 + 42)/(80 + 70).

p̂pool = 90/150 = 0.60.`,

        2,

        0.001
    ),

    numeric(
        "u07-one-sample-test",

        `A sample of 36 athletes has:

Sample mean = 54
Sample standard deviation = 12

The researcher tests H₀: μ = 50.

Calculate the one-sample t statistic.`,

        2,

        `t = (x̄ − μ₀)/(s/√n).

Standard error = 12/√36 = 2.

t = (54 − 50)/2 = 2.

The observed mean is two estimated standard errors above its hypothesized value.`,

        2
    ),

    numeric(
        "u07-welch-test",

        `Two independent samples have:

Group A:
n₁ = 25
s₁ = 10

Group B:
n₂ = 16
s₂ = 8

Calculate the estimated standard error for the difference of means using Welch's procedure.

Round to three decimal places.`,

        Math.sqrt(8),

        `SE = √(s₁²/n₁ + s₂²/n₂).

SE = √(100/25 + 64/16).

SE = √(4 + 4).

SE = √8 ≈ 2.828.`,

        2,

        0.005
    ),

    numeric(
        "u07-paired-inference",

        `Twenty-five athletes complete a reaction-time test before and after a training program.

The paired differences have:

Mean difference = 4
Standard deviation of differences = 10

Test H₀: μd = 0.

Calculate the paired t statistic.`,

        2,

        `t = (d̄ − μd,₀)/(sd/√n).

SE = 10/√25 = 2.

t = (4 − 0)/2 = 2.

The analysis concerns the mean of the 25 paired differences.`,

        2
    ),

    numeric(
        "u07-anova-calculations",

        `A one-way ANOVA produces:

Between-group mean square = 96

Within-group mean square = 24

Calculate the F statistic.`,

        4,

        `F = MSbetween/MSwithin.

F = 96/24 = 4.

The between-group mean square is four times the within-group mean square.`,

        2
    ),

    numeric(
        "u07-pairwise-comparisons",

        `A researcher plans six pairwise comparisons after an ANOVA.

The desired familywise significance level is 0.05.

Calculate the Bonferroni-adjusted significance threshold for each comparison.

Enter a decimal rounded to four decimal places.`,

        0.05 / 6,

        `Bonferroni threshold:

αadjusted = αfamily/m.

αadjusted = 0.05/6.

αadjusted ≈ 0.0083.

Each comparison uses this adjusted threshold.`,

        2,

        0.0001
    )
];


/* ==================================================
   SECTION 5
   STATISTICAL PROCEDURE SELECTION

   9 multiple-choice questions × 2 points

   Total: 18 points

   Inspired by the procedure-selection section
   of the original examination.
================================================== */

const procedureSelection = [

    choice(
        "u07-procedure-selection",

        `A researcher wants to compare the mean running times of athletes from two independent populations.

Both population standard deviations are known.

The sampling distributions of the means satisfy the appropriate normality conditions.

Which procedure is most suitable?`,

        [
            "Independent two-sample Z test for means",
            "One-sample t-test",
            "Two-proportion Z test",
            "Chi-square test of independence"
        ],

        0,

        `The response is numerical.

Two independent population means are being compared.

Both population standard deviations are known.

Therefore, a suitable independent two-sample Z test for means is appropriate.`
    ),

    choice(
        "u07-anova-assumptions",

        `Before conducting a classical ANOVA, a researcher wants to investigate whether the observations within a particular group provide evidence against a normal population distribution.

Which test directly addresses normality?`,

        [
            "Bartlett's test",
            "Chi-square test of independence",
            "Shapiro–Wilk test",
            "Two-sample t-test"
        ],

        2,

        `The Shapiro–Wilk test evaluates a null hypothesis of normality.

Rejecting the null provides evidence against normality.

Failing to reject does not establish that the population is exactly normal.`
    ),

    choice(
        "u06-two-proportion-test",

        `A university compares the proportion of undergraduate and graduate students who regularly use the campus gym.

Independent samples are collected from both groups.

The expected success and failure counts are sufficiently large.

Which procedure is appropriate?`,

        [
            "One-sample Z test for a proportion",
            "Two-proportion Z test",
            "Independent two-sample t-test",
            "One-way ANOVA"
        ],

        1,

        `The response is binary:

Regular gym use or no regular gym use.

The researchers compare proportions across two independent groups.

The conventional two-proportion Z test is appropriate.`
    ),

    choice(
        "u06-chi-square-independence",

        `A researcher collects a contingency table containing:

Preferred transportation method:
Bus, car, bicycle, walking

Year in university:
First, second, third, fourth

The researcher wants to investigate association between these two categorical variables.

Which procedure is appropriate?`,

        [
            "Chi-square goodness-of-fit test",
            "Paired t-test",
            "One-proportion Z test",
            "Chi-square test of independence"
        ],

        3,

        `Both variables are categorical.

The research objective is to investigate whether their distributions are associated.

The chi-square independence test addresses this objective, provided its assumptions hold.`
    ),

    choice(
        "u07-anova-introduction",

        `A researcher randomly assigns independently trained athletes to one of four training programs.

The numerical response is their final performance score.

The researcher wants to investigate whether the four population mean scores differ.

Assume the conditions for classical ANOVA hold.

Which procedure is appropriate?`,

        [
            "Paired t-test",
            "One-way ANOVA",
            "Two-proportion Z test",
            "Chi-square goodness-of-fit test"
        ],

        1,

        `ANOVA evaluates equality of means across multiple independent groups.

Here, the response is numerical and there are four training groups.`
    ),

    choice(
        "u07-welch-test",

        `A researcher compares numerical reading proficiency scores for students from two independent educational programs.

The population standard deviations are unknown.

There is no justified equal-population-variance assumption.

Which procedure is appropriate?`,

        [
            "Welch's independent two-sample t-test",
            "Pooled two-sample t-test",
            "Chi-square test of independence",
            "Paired t-test"
        ],

        0,

        `The outcome is numerical and the two groups are independent.

Because equal population variances cannot be justified, Welch's two-sample t-test is the appropriate conventional choice.`
    ),

    choice(
        "u07-paired-inference",

        `Thirty basketball players complete a shooting accuracy drill before and after participating in a training program.

The response is a numerical score for each player.

The researcher wants to investigate whether the population mean score changed.

Which procedure is appropriate?`,

        [
            "Independent two-sample Z test",
            "One-way independent-groups ANOVA",
            "Paired t-test",
            "Chi-square goodness-of-fit test"
        ],

        2,

        `The same participants are measured twice.

The observations are paired.

Calculate each player's score difference and perform inference on the mean difference.`
    ),

    choice(
        "u06-goodness-of-fit",

        `A manufacturer produces a spinner with five possible outcomes.

The manufacturer claims that the five outcomes have specified probabilities of:

0.10, 0.15, 0.20, 0.25, 0.30.

A researcher records the outcomes of many independent spins and wants to evaluate whether these probabilities are accurate.

Which procedure is appropriate?`,

        [
            "Chi-square test of independence",
            "One-way ANOVA",
            "Independent two-sample t-test",
            "Chi-square goodness-of-fit test"
        ],

        3,

        `The researcher compares an observed categorical distribution against a fully specified theoretical distribution.

This is a goodness-of-fit problem.`
    ),

    choice(
        "u07-anova-assumptions",

        `A researcher plans a classical one-way ANOVA involving four independent populations.

The populations can reasonably be modeled as normal.

The researcher wants to test whether their population variances are equal.

Which test directly addresses this question?`,

        [
            "Shapiro–Wilk test",
            "Bartlett's test",
            "Paired t-test",
            "Two-proportion Z test"
        ],

        1,

        `Bartlett's test evaluates:

H₀: σ₁² = σ₂² = ... = σk².

The test provides evidence against equal variances when rejected.

Its normality assumption is important.`
    )
];


/* ==================================================
   SECTION 6
   GUIDED TEST-STATISTIC SKETCHES

   2 sketch questions × 6 points

   Total: 12 points

   Practice 1 provides additional guidance.

   Practice 2 and Practice 3 will gradually
   remove these hints.
================================================== */

const distributionSketches = [

    sketch(
        "u05-null-false",

        `GUIDED SKETCH 1 — THE NULL HYPOTHESIS IS FALSE

A researcher conducts a right-tailed one-sample Z test.

The population standard deviation is known.

H₀: μ = 100

Hₐ: μ > 100

The sample size is 25.
The population standard deviation is 10.

Suppose the true population mean is actually 105.

The significance level is α = 0.05.

Complete the following tasks using the drawing canvas and written explanation.

1. Draw the null distribution of the standardized test statistic Z.

2. Draw the true distribution of Z under the specified alternative.

3. Distinguish both distributions using labels or different colors.

4. Mark the critical value Z = 1.645.

5. Explain what these distributions demonstrate about hypothesis testing when the null hypothesis is false.

GUIDANCE:

The horizontal axis should represent Z, not the original measurements.

The null reference distribution is N(0, 1).

Calculate the standardized alternative mean using:

δ = (μtrue − μ₀)/(σ/√n).`,

        [

            [
                "Correctly draws a standard normal null distribution centered at Z = 0.",
                1
            ],

            [
                "Labels the horizontal axis as the standardized test statistic Z rather than the raw response.",
                1
            ],

            [
                "Correctly draws the true Z distribution centered at δ = (105 − 100)/(10/√25) = 2.5.",
                1
            ],

            [
                "Clearly distinguishes the null and true distributions.",
                1
            ],

            [
                "Places the rejection boundary at approximately Z = 1.645.",
                1
            ],

            [
                "Explains that the shifted true distribution creates a greater probability of rejection for this alternative, while the null reference distribution remains unchanged.",
                1
            ]
        ],

        {
            explanation:

                `MODEL RESPONSE

The null reference distribution is:

Znull ~ N(0, 1).

The standard error is:

SE = 10/√25 = 2.

The standardized alternative mean is:

δ = (105 − 100)/2 = 2.5.

Therefore:

Ztrue ~ N(2.5, 1).

The true distribution is shifted to the right.

The critical value remains Z = 1.645.

Under the specified alternative, the area to the right of the critical value represents statistical power.

The area to the left represents the probability of a Type II error.

The null distribution itself does not move.`
        }
    ),

    sketch(
        "u05-null-true",

        `GUIDED SKETCH 2 — THE NULL HYPOTHESIS IS TRUE

Consider a two-sided one-sample Z test.

H₀: μ = 75

Hₐ: μ ≠ 75

The population standard deviation is known.

Suppose the true population mean is exactly 75.

The significance level is α = 0.05.

Complete the following tasks:

1. Draw the null reference distribution of Z.

2. Draw the true distribution of Z.

3. Clearly distinguish or label both distributions, even if they overlap.

4. Mark the critical values −1.96 and +1.96.

5. Explain how the graph demonstrates the probability of making a Type I error.

GUIDANCE:

Because the null hypothesis is true, the true distribution of Z should agree with the null reference distribution.`,

        [

            [
                "Draws a standard normal null distribution centered at zero.",
                1
            ],

            [
                "Draws a true distribution that overlaps the null distribution.",
                1
            ],

            [
                "Labels both distributions and identifies Z as the horizontal-axis quantity.",
                1
            ],

            [
                "Marks both critical values at approximately −1.96 and +1.96.",
                1
            ],

            [
                "Identifies the two rejection regions beyond the critical values.",
                1
            ],

            [
                "Explains that the combined rejection probability is α = 0.05 and represents the probability of rejecting a true null hypothesis.",
                1
            ]
        ],

        {
            explanation:

                `MODEL RESPONSE

The null and true distributions are identical:

Znull ~ N(0, 1).

Ztrue ~ N(0, 1).

For a two-sided test with α = 0.05, the critical values are approximately −1.96 and +1.96.

Each rejection tail contains 0.025 probability.

The combined rejection probability is 0.05.

Because the null hypothesis is true, rejection would constitute a Type I error.

A true null hypothesis does not guarantee that every sample will lead to failure to reject.`
        }
    )
];


/* ==================================================
   SECTION 7
   STATISTICAL INTERPRETATION

   2 written questions × 5 points

   Total: 10 points
================================================== */

const interpretation = [

    written(
        "u07-anova-introduction",

        `A researcher compares the mean performance scores of four independent training programs.

The classical one-way ANOVA produces:

F = 4.82

p-value = 0.006

The selected significance level is α = 0.05.

Answer all of the following:

1. State the null hypothesis using population means.

2. State the alternative hypothesis.

3. Make the appropriate statistical decision.

4. Interpret the result in the context of the training programs.

5. Explain why this result alone cannot establish that every program differs from every other program.`,

        [

            [
                "States H₀: μ₁ = μ₂ = μ₃ = μ₄.",
                1
            ],

            [
                "States that the alternative is that not all population means are equal.",
                1
            ],

            [
                "Rejects H₀ because 0.006 is less than 0.05.",
                1
            ],

            [
                "Concludes that there is statistically significant evidence that the four population mean performance scores are not all equal.",
                1
            ],

            [
                "Explains that ANOVA is an omnibus test and that specific differences require suitable follow-up comparisons, with attention to multiple testing.",
                1
            ]
        ],

        {
            explanation:

                `The ANOVA null hypothesis is:

H₀: μ₁ = μ₂ = μ₃ = μ₄.

The alternative is that at least one population mean differs from another.

Because p = 0.006 < 0.05, reject H₀.

There is statistically significant evidence that the population mean performance scores are not all equal across the four training programs.

However, the omnibus result does not identify which particular programs differ.

Appropriate follow-up comparisons are needed.`
        }
    ),

    written(
        "u01-bias-confounding",

        `A university investigates factors associated with passing a difficult introductory course.

Two separate hypothesis tests produce the following findings:

Test A:
Students attending tutoring sessions have a higher observed passing proportion than students who do not attend tutoring.

p-value = 0.004.

Test B:
Students who study more than ten hours per week have a higher observed passing proportion than students who study ten hours or less.

p-value = 0.012.

The researchers also observe that students who attend tutoring tend to study more hours per week.

Use α = 0.05.

Explain:

1. What relationship is supported by Test A?

2. What relationship is supported by Test B?

3. Why does the relationship between tutoring attendance and study hours complicate interpretation?

4. Why can these findings not automatically establish that tutoring causes students to pass?`,

        [

            [
                "Identifies evidence of an association between tutoring attendance and passing the course.",
                1
            ],

            [
                "Identifies evidence of an association between study duration and passing the course.",
                1
            ],

            [
                "Recognizes the observed association between tutoring attendance and study duration.",
                1
            ],

            [
                "Explains that study duration may confound or complicate the estimated association between tutoring and passing.",
                1
            ],

            [
                "Explains that observational associations alone do not establish causation and that additional design or modeling evidence would be required.",
                1
            ]
        ],

        {
            explanation:

                `Both p-values fall below α = 0.05.

There is evidence of an association between tutoring attendance and passing.

There is also evidence of an association between study duration and passing.

However, tutoring attendance and study duration are themselves associated.

This makes it difficult to distinguish their individual relationships with course outcomes using the two separate tests alone.

Study duration may be a confounding factor, depending on the underlying causal relationships.

The observational results do not automatically establish that tutoring causes improved passing rates.`
        }
    )
];


/* ==================================================
   SECTION 8
   ASSUMPTIONS AND PROCEDURAL CORRECTIONS

   2 actual errors × 3 points

   Total: 6 points

   There are also valid steps.

   The student must identify only the errors.
================================================== */

const proceduralCorrections = [

    procedure(
        "u06-goodness-of-fit",

        `A campus bookstore predicts that customers select three types of products with the following probabilities:

Stationery: 0.25
Textbooks: 0.35
Clothing: 0.40

A random sample contains 130 purchases.

The researcher wishes to determine whether the observed purchase distribution differs from the hypothesized distribution.

The proposed analysis contains procedural errors.

Identify the incorrect statements and provide specific corrections.

There are no arithmetic errors in the stated calculations.

Do not identify downstream consequences of an earlier error as additional independent errors.

Scoring:

1 point for identifying each actual error.
2 additional points for correctly explaining and correcting it.
−1 point for incorrectly identifying a valid statement as an error.

The minimum score for this question is zero.`,

        [

            [
                "The null hypothesis is H₀: pStationery = 0.25, pTextbooks = 0.35, and pClothing = 0.40.",

                false,

                `This is a valid null hypothesis.

It specifies all three category probabilities.

The probabilities sum to one.`
            ],

            [
                "The alternative hypothesis states that at least one population category probability differs from its hypothesized value.",

                false,

                `This is the correct omnibus alternative for a conventional goodness-of-fit test.`
            ],

            [
                "Expected counts are 32.5, 45.5, and 52 because each null probability is multiplied by the total sample size of 130.",

                false,

                `These are the correct expected counts.

130(0.25) = 32.5.

130(0.35) = 45.5.

130(0.40) = 52.

The expected counts sum to 130.`
            ],

            [
                "Before calculating the chi-square statistic, I will round the expected counts to integers because customer purchases can only be recorded as whole numbers.",

                true,

                `Expected counts are theoretical frequencies.

They may contain decimal values.

Retain the original expected counts of 32.5, 45.5, and 52.

Premature rounding can distort the chi-square statistic.`
            ],

            [
                "Because there are three categories with fully specified null probabilities, the degrees of freedom equal 3 − 1 = 2.",

                false,

                `The degrees-of-freedom calculation is correct for this goodness-of-fit test.`
            ],

            [
                "After obtaining the Pearson chi-square statistic, I will calculate a two-sided p-value using extreme values from both the lower and upper tails of the chi-square distribution.",

                true,

                `The conventional Pearson goodness-of-fit test uses an upper-tail p-value.

Use:

P(χ² ≥ observed χ² | H₀).

Larger chi-square values represent greater disagreement with the null model.

A small statistic does not provide the same type of evidence against goodness-of-fit.`
            ],

            [
                "If the test is statistically significant, I will conclude that there is evidence that the population purchase distribution differs from the hypothesized distribution.",

                false,

                `This is an appropriate omnibus conclusion.

The result does not automatically identify which specific category probabilities differ.`
            ]
        ],

        `The analysis contains two independent errors:

1. Premature rounding of expected counts.

2. Using a two-sided rather than upper-tail p-value.

Both errors concern statistical procedure, not arithmetic.

Expected counts may contain decimals, and conventional Pearson chi-square goodness-of-fit inference uses the upper tail.`
    )
];


/* ==================================================
   BUILD THE COMPLETE PRACTICE EXAM
================================================== */

const sections = [

    [
        "Chi-square concepts",
        chiSquareConcepts,
        15
    ],

    [
        "Means, proportions and ANOVA",
        inferenceConcepts,
        15
    ],

    [
        "Expected counts and degrees of freedom",
        expectedCounts,
        12
    ],

    [
        "Standard errors and test statistics",
        calculations,
        12
    ],

    [
        "Statistical procedure selection",
        procedureSelection,
        18
    ],

    [
        "Guided test-statistic distributions",
        distributionSketches,
        12
    ],

    [
        "Statistical interpretation",
        interpretation,
        10
    ],

    [
        "Assumptions and procedural corrections",
        proceduralCorrections,
        6
    ]
];


const id = "midterm-02-practice-01";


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

export const midtermTwoPracticeOne = {

    id,

    stage: "midterm-02",

    number: 1,

    title: "Inference Foundations",

    description:
        "An untimed foundational examination covering chi-square inference, proportions, means, ANOVA, statistical procedure selection, guided test-statistic sketches, written interpretations, and procedural corrections.",

    durationMinutes: null,

    questions
};


/* ==================================================
   SECTION VALIDATION

   Prevent incorrect section totals.
================================================== */

for (const [section, items, expectedTotal] of sections) {

    const actualTotal = items.reduce(
        (sum, question) =>
            sum + question.points,
        0
    );

    if (actualTotal !== expectedTotal) {

        throw new Error(
            `Midterm 2 Practice 1 — Section "${section}" ` +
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
        `Midterm 2 Practice 1 must contain 100 points. ` +
        `Found ${totalPoints}.`
    );
}


if (questions.length !== 46) {

    throw new Error(
        `Midterm 2 Practice 1 must contain 46 questions. ` +
        `Found ${questions.length}.`
    );
}


const questionIds = new Set();


for (const question of questions) {

    if (questionIds.has(question.id)) {

        throw new Error(
            `Duplicate question ID: ${question.id}`
        );
    }

    questionIds.add(question.id);


    if (!question.topicId) {

        throw new Error(
            `Missing topic ID: ${question.id}`
        );
    }


    if (
        !Number.isFinite(question.points) ||
        question.points <= 0
    ) {

        throw new Error(
            `Invalid points: ${question.id}`
        );
    }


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


    if (question.type === "choice") {

        if (
            !Array.isArray(question.options) ||
            !Number.isInteger(question.answer) ||
            question.answer < 0 ||
            question.answer >= question.options.length
        ) {

            throw new Error(
                `Invalid multiple-choice answer: ${question.id}`
            );
        }
    }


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


    if (question.rubric) {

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

        const errorCount =
            question.statements.filter(
                statement => statement.error
            ).length;

        if (question.points !== errorCount * 3) {

            throw new Error(
                `Procedure scoring mismatch: ${question.id}`
            );
        }
    }
}


if (midtermTwoPracticeOne.durationMinutes !== null) {

    throw new Error(
        "Midterm 2 Practice 1 must remain untimed."
    );
}


/* ==================================================
   DEFAULT EXPORT
================================================== */

export default midtermTwoPracticeOne;
