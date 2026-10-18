// Original FocusED workshops: extend existing first-unit practice without adding syllabus units.
const questionSet = (key, skill, question, answer, minutes) => ({key,skill,question,answer,minutes});

export const CALCULUS_MASTERY_WORKSHOPS = [
 {
  key:'ab-limit-arguments-workshop',
  title:'Workshop: build a complete limit and continuity argument',
  subjectKey:'calculus-ab',
  unitKey:'limits-continuity',
  order:1,
  body:String.raw`## Learning outcomes

By the end of this workshop, you should be able to turn a plausible limit value into a justified conclusion, repair a piecewise function at a joining point, and explain exactly what the Intermediate Value Theorem guarantees. Keep three questions separate: what happens near the input, what value is assigned at the input, and whether those two results agree. A correct number without that distinction can hide an incorrect argument.

## Start with the claim you need to prove

The statement lim_(x→a) f(x)=L describes nearby outputs as inputs approach a. Inputs can approach from the left and the right, and the input a itself is omitted when testing that approach. Consequently, a limit can exist when f(a) is undefined. It can also exist when f(a) is defined but different from L. Continuity adds the requirement f(a)=L to an existing finite limit and a defined function value.

For an interior point, calculate both one-sided limits whenever the rule changes there. Write the left result and right result before combining them. Equal finite results give a two-sided finite limit. Unequal results mean no two-sided limit exists. Changing one filled point cannot fix a disagreement between whole branches of nearby values. At a domain endpoint, use the side available within the interval when discussing continuity on that interval.

A table or graph helps you choose a claim to investigate. Several nearby values close to 5 support the prediction that the limit is 5; they do not control every input closer to the point. A narrow spike could lie between sampled inputs. When a formula is available, algebra and continuity of familiar functions supply a justification that finite sampling cannot. Record an estimate as an estimate until that justification is established.

## Worked example 1 — cancel a factor without changing the domain silently

Define p(x)=(x²−x−6)/(x−3) for x≠3, and let p(3)=k. Find the limit at 3 and choose k for continuity.

Direct substitution into the quotient gives 0/0. This identifies a problem with substitution; it is neither zero nor evidence that the limit fails. Factor the numerator as (x−3)(x+2). For every x≠3, cancellation gives p(x)=x+2. The restriction matters: the cancellation describes the punctured neighborhood, which means the nearby inputs with the central input removed.

$$
\lim_{x\to 3}\frac{x^2-x-6}{x-3}=\lim_{x\to 3}(x+2)=5.
$$

The polynomial x+2 is continuous, so its limit at 3 is 5. Both sides therefore approach 5. Since the value at 3 is k, the only continuous choice is k=5. If k=8, the same limit remains 5, but p is discontinuous because 8≠5. If no value is assigned, the same limit still exists, but the defined-value condition for continuity fails. All three versions share the same nearby behavior.

As a check, p(2.9)=4.9 and p(3.1)=5.1. These agree with the algebra, but the argument depends on the factorization, not on those two numbers. Cancel factors that multiply an entire numerator and denominator; do not cancel the x in a sum such as (x+2)/x.

## Worked example 2 — let each side impose its own condition

On the interval [−1,1], define f(x)=[√(9+6x)−3]/x for x<0, f(0)=b, and f(x)=ax+2a−1 for x>0. Determine a and b for continuity throughout the interval.

For the left limit at 0, substitution again gives 0/0. Multiplying by the conjugate gives [√(9+6x)−3]/x=6/[√(9+6x)+3] for x≠0. The numerator arose from (9+6x)−9=6x. The denominator of the simplified expression tends to 6, so the left limit is 1. The radical is defined on the stated left interval because 9+6x≥3 there.

$$
\lim_{x\to 0^-}f(x)=\lim_{x\to 0^-}\frac{6}{\sqrt{9+6x}+3}=1.
$$

The right branch is a linear polynomial, so its right limit is 2a−1. A two-sided limit requires 2a−1=1, giving a=1. The function value must then match that common limit, so b=1. These conditions have different jobs: a aligns the nearby branches, and b fills their shared joining value.

With these choices, the left branch is continuous away from 0 because its original denominator is nonzero there, and the right branch is continuous because it is linear. The join is continuous by the limit-and-value checks. At −1 and 1, the appropriate one-sided continuity follows from those same branch formulas. Thus the conclusion concerns the entire specified interval, not just its middle point. Assigning b=1 while leaving a arbitrary would repair only the point value, not the two-sided approach.

## Worked example 3 — turn continuity into an existence statement

Let H(x)=x³+x−5. Prove that H has a zero between 3/2 and 8/5 without solving a cubic equation.

H is a polynomial and is continuous on the whole closed interval [3/2,8/5]. Exact endpoint evaluations give H(3/2)=27/8+12/8−40/8=−1/8 and H(8/5)=512/125+200/125−625/125=87/125. Zero lies strictly between these outputs. By the Intermediate Value Theorem, there is at least one c in the open interval (3/2,8/5) with H(c)=0.

$$
H\left(\frac{3}{2}\right)=-\frac{1}{8}<0<\frac{87}{125}=H\left(\frac{8}{5}\right).
$$

Every part of the conclusion has a reason. The closed interval is where continuity is checked. The open interval is where the zero lies because neither endpoint is a zero. The theorem gives existence, while these endpoint calculations give a location bracket. They do not give the exact root or, on their own, prove uniqueness. A narrower bracket could be obtained by checking a new interior input and retaining two endpoints with opposite signs.

## Common mistakes and a repair routine

When reviewing a solution, locate the first unsupported step. If a denominator tends to zero, the ordinary quotient limit law cannot immediately be used. A 0/0 expression calls for analysis; a nonzero numerator over a vanishing denominator calls for a sign and direction check. For example, 1/(x−2) tends to −∞ from the left and +∞ from the right, so there is no single two-sided infinite sign.

For continuity, write the defined value, left limit, and right limit separately. For an existence argument, name the continuous function, the complete closed interval, and the target value between its endpoint outputs. A sign change across an unexamined discontinuity is insufficient. These short checks make the reasoning inspectable and often reveal an error before more calculation is needed.

## Self-checks with answers

1. A function equals x+4 whenever x≠2, but its value at 2 is −1. What is its limit at 2, and is it continuous there?

Answer: the limit is 6 because the nearby linear rule approaches 6. It is not continuous because its assigned value is −1. Replacing only that value by 6 restores continuity.

2. Suppose the left limit of g at 0 is 3 and the right limit is 4. Can any choice of g(0) make g continuous?

Answer: no. The two-sided limit does not exist because 3≠4. Assigning a central value changes neither one-sided limit.

3. A continuous function on [2,5] has outputs −7 and 1 at the endpoints. Must it equal −2 somewhere inside?

Answer: yes. The Intermediate Value Theorem applies on that closed interval, and −7<−2<1 places the required input strictly inside. The endpoint data alone do not say how many such inputs exist.`,
  questions:[
   questionSet('ab-repair-and-secondary-limit','Factoring, continuity, and a second limit',
`Let F(x)=(x²−4x−5)/(x−5) for x≠5, and let F(5)=k.
(a) Find both one-sided limits at 5 and the two-sided limit, justifying the algebra.
(b) Determine the unique value of k that makes F continuous at 5. Explain what happens if k=0 instead.
(c) Evaluate lim_(x→5)[F(x)−6]/(x−5). State why the selected value of k does not affect this last limit.`,
`(a) Factor x²−4x−5=(x−5)(x+1). For x≠5, F(x)=x+1, so the left and right limits both equal 6. Their agreement establishes lim_(x→5)F(x)=6. Cancellation is used only off 5 and does not define the original quotient at 5.
(b) The value F(5)=k is defined, and the finite limit exists and equals 6. Matching the value to the limit requires k=6. For k=0 the limit still equals 6, but a removable discontinuity remains because the value and limit differ.
(c) At inputs x≠5, [F(x)−6]/(x−5)=[(x+1)−6]/(x−5)=(x−5)/(x−5)=1. The limit is therefore 1. A limit excludes the central input, so neither F(5)=6 nor any other assigned k changes the nearby quotient. No differentiation rule is needed.`,16),
   questionSet('ab-radical-join-with-endpoint','Rationalization and two continuity constraints',
`Define G on [−1,2] by G(x)=[√(16+x)−4]/x for −1≤x<0, G(0)=c, and G(x)=ax+b for 0<x≤2.
(a) Find the left-hand limit at 0 without a derivative rule.
(b) Find a,b,c so that G is continuous on [−1,2] and G(2)=9/8.
(c) A student uses the original expression at x=0 and declares continuity impossible. Explain the error, and verify that no other point of the specified interval creates a continuity problem.`,
`(a) Multiply by the conjugate: [√(16+x)−4]/x=x/[x(√(16+x)+4)]=1/[√(16+x)+4] for x≠0. Its left limit at 0 is 1/8.
(b) The right-hand limit of ax+b at 0 is b. Matching one-sided limits gives b=1/8. Matching the defined point value then gives c=1/8. Finally G(2)=2a+1/8=9/8 gives 2a=1, hence a=1/2. These are the unique values satisfying all three constraints.
(c) The quotient is not the definition at x=0; that input has the separate rule G(0)=c. Its missing quotient value does not prevent a limit. For −1≤x<0, the radicand is at least 15 and x is nonzero, so the original branch is continuous there. The linear branch is continuous for 0<x≤2, and the verified limits establish continuity at the join. At −1 and 2 use continuity from within the interval. Thus the entire closed interval is covered.`,20),
   questionSet('ab-ivt-validity-and-bracket','Distinguishing an IVT guarantee from a discontinuous counterexample',
`Consider P(x)=x³−x−1 on [1,2]. Also define R(x)=(x²−1)/(x−1) for x≠1 on [0,2], with R(1)=0.
(a) Prove that P has a zero strictly between 5/4 and 4/3 using exact endpoint values.
(b) Since R(0)=1 and R(2)=3, a student claims R must equal 2 somewhere. Test that claim directly and explain whether the Intermediate Value Theorem applies.
(c) Replace R(1)=0 by R(1)=k. Choose k to restore continuity and then find an input where the repaired function equals 5/2. State which conclusions use a theorem and which use algebra.`,
`(a) P is a polynomial, hence continuous on [5/4,4/3]. P(5/4)=125/64−80/64−64/64=−19/64, while P(4/3)=64/27−36/27−27/27=1/27. These have opposite signs. The Intermediate Value Theorem guarantees at least one zero in (5/4,4/3). The calculation does not locate an exact zero or by itself establish uniqueness.
(b) For x≠1, R(x)=x+1. An output of 2 would require x=1, but the separately assigned value there is 0. Therefore R never equals 2 on the given interval. The two-sided limit at 1 is 2, unequal to R(1), so continuity on [0,2] fails and the theorem does not apply.
(c) Set k=2, the limit of x+1 at 1. The repaired function then equals x+1 on every point of [0,2] and is continuous. Its endpoint outputs straddle 5/2, so the theorem guarantees an input; algebra gives the precise input x=3/2. Both the exact input and its membership in the interval can be checked directly.`,22),
  ],
 },
 {
  key:'bc-domain-and-boundaries-workshop',
  title:'Workshop: control domains, directions, and bounds in limits',
  subjectKey:'calculus-bc',
  unitKey:'limits-continuity',
  order:1,
  body:String.raw`## Learning outcomes

This workshop develops three habits within limits and continuity: preserve domain restrictions during simplification, track signs when inputs go to negative infinity, and use bounds to control an oscillating factor. The aim is to explain why each conclusion follows. A sophisticated-looking expression may still be resolved with factorization, a conjugate, familiar continuity, and the squeeze theorem. Decide which idea applies before starting algebra.

## Build a map of the possible trouble points

For a rational expression, list the original denominator zeros before canceling anything. A canceled factor can reveal a finite limit at an excluded input. An uncanceled denominator zero requires further analysis, usually with one-sided signs. These two situations describe different nearby behavior even though the original expression is undefined in each case. Preserve the original domain when reporting the function itself.

A vertical asymptote is supported by unbounded behavior from at least one side of a finite input. It is not established merely by finding a denominator zero. A horizontal asymptote describes a finite limit as x tends to positive or negative infinity. Calculate the two directions separately when signs, roots, or different branches could distinguish them. Behavior at a finite hole says nothing by itself about behavior at infinity.

## Worked example 1 — one formula, three different limit decisions

Let R(x)=(x²−5x+6)/[(x−2)(x−4)]. Its original domain excludes 2 and 4. Classify its behavior at those inputs and at both infinities.

Factor the numerator as (x−2)(x−3). For x≠2,4, the simplified expression is (x−3)/(x−4). Near 2 its denominator tends to −2, which is nonzero, so the quotient limit law applies. The limit is (2−3)/(2−4)=1/2. The excluded point at 2 is removable: assigning the value 1/2 there would make the extended function continuous at that point. This assignment does not remove the separate restriction at 4.

Near 4, the numerator x−3 is positive and approaches 1. The denominator x−4 is negative on the left and positive on the right. Thus lim_(x→4−)R(x)=−∞ and lim_(x→4+)R(x)=+∞. The line x=4 is a vertical asymptote. There is no single two-sided infinite sign, and no finite assigned value R(4) could repair this unbounded behavior.

$$
\lim_{x\to 4^-}R(x)=-\infty,\qquad \lim_{x\to 4^+}R(x)=+\infty.
$$

For infinity, divide the simplified numerator and denominator by x: R(x)=(1−3/x)/(1−4/x). The fractions involving 1/x tend to zero for both directions, giving a limit of 1 at both positive and negative infinity. Therefore y=1 is a horizontal asymptote in both directions. This reasoning treats 2, 4, and infinity as three separate limit questions; cancellation at one point is never permission to ignore all the others.

## Worked example 2 — the absolute value hidden inside a square root

Evaluate lim_(x→−∞)[√(4x²−3x)+2x]. First check that the expression is real for all sufficiently negative x. Its radicand is x(4x−3), which is nonnegative for x≤0 or x≥3/4. The negative tail of the real line is therefore available for this limit.

For negative x, √(x²)=|x|=−x. Consequently the root behaves like −2x, and adding 2x suggests cancellation. This is an indeterminate subtraction in size, not a license to subtract infinity as a number. Multiply by the conjugate to obtain √(4x²−3x)+2x=(−3x)/[√(4x²−3x)−2x]. The denominator is positive for negative x, so this equality is valid on the tail being examined.

Divide numerator and denominator by −x, which is positive there. The expression becomes 3/[√(4−3/x)+2]. As x tends to negative infinity, 3/x tends to zero, and the denominator tends to 4. The limit is 3/4. The positive answer also agrees with the original expression: for negative x, 4x²−3x>4x², so its root exceeds −2x and their stated sum is positive.

$$
\lim_{x\to-\infty}\left(\sqrt{4x^2-3x}+2x\right)=\lim_{x\to-\infty}\frac{3}{\sqrt{4-3/x}+2}=\frac{3}{4}.
$$

The tempting shortcut √(4x²−3x)/x=√(4−3/x) is false for negative x; the left side is negative and the displayed right side is nonnegative. Dividing by |x| would give the positive root expression. In the positive direction the original sum grows without bound because both √(4x²−3x) and 2x are positive and 2x alone grows without bound. The two directions genuinely need different conclusions.

## Worked example 3 — suppress oscillation, then use continuity

For x≠1, define g(x)=2+(x−1)cos[1/(x−1)], with g(1)=c. Angles are in radians. Find c for continuity, then justify that g takes the value 2 at some input strictly between 1+1/(2π) and 1+1/π.

The cosine factor always lies between −1 and 1, but multiplying inequalities directly by x−1 would reverse their directions on one side. Instead use an absolute-value bound: |(x−1)cos[1/(x−1)]|≤|x−1|. Equivalently, 2−|x−1|≤g(x)≤2+|x−1| for x≠1. Both bounds tend to 2 as x approaches 1 from either side. The squeeze theorem therefore gives the two-sided limit 2, and the required point value is c=2.

$$
\begin{gathered}
2-|x-1|\le g(x)\le 2+|x-1|\quad(x\ne 1),\\
\lim_{x\to 1}g(x)=2.
\end{gathered}
$$

This conclusion does not require the cosine factor itself to have a limit. Its oscillation can continue while the multiplying amplitude shrinks to zero. A product limit law that assumes a limit for each factor would not be the justification here; the bounds supply the missing control.

Let a=1+1/(2π) and b=1+1/π, so 1<a<b. At a, the cosine argument is 2π, giving g(a)=2+1/(2π)>2. At b it is π, giving g(b)=2−1/π<2. The formula is continuous throughout [a,b] because x−1 never vanishes there and the component functions are continuous. The Intermediate Value Theorem now guarantees at least one input d in (a,b) with g(d)=2. The squeeze argument concerned behavior at 1; the theorem argument concerns this separate closed interval away from 1.

## Common mistakes and a checking routine

Start with the original domain, then write the simplified equality with its restrictions. Before an infinite limit, mark the signs of the factors on each requested side. Before dividing a square root by x, decide whether x is eventually positive or negative. Before squeezing, verify bounds on a whole punctured neighborhood and confirm that both bounding limits agree. Finally, distinguish the finite approach value, an assigned point value, and an infinite growth statement in your conclusion.

## Self-checks with answers

1. What is lim_(x→−∞)√(x²)/x?

Answer: −1, because √(x²)=|x|=−x whenever x<0. Replacing the root by x would give an incorrect sign.

2. Does (x²−1)/(x−1) have a vertical asymptote at 1?

Answer: no. For x≠1 it equals x+1 and approaches 2. The original function has a removable discontinuity there, which can be repaired with the value 2.

3. If 4−3|x|≤v(x)≤4+3|x| for all sufficiently small nonzero x, must v(0) be 4?

Answer: the bounds force the limit at 0 to be 4, but they do not determine v(0). Continuity at 0 requires a defined value of 4 as an additional condition.`,
  questions:[
   questionSet('bc-rational-domain-and-secondary-limit','A hole, an asymptote, and a refined local limit',
`Let A(x)=(x²−x−6)/[(x−3)(x+1)].
(a) State the original domain and simplify with all restrictions retained.
(b) Classify the excluded input 3 and find the value that repairs continuity there. Determine both one-sided limits at −1.
(c) Find the limits at positive and negative infinity.
(d) Evaluate lim_(x→3)[A(x)−5/4]/(x−3) using algebra alone.`,
`(a) The original denominator vanishes at 3 and −1, so the domain is all real numbers except those two inputs. Factor x²−x−6=(x−3)(x+2); therefore A(x)=(x+2)/(x+1) only for x≠3,−1.
(b) At 3 the simplified denominator is 4≠0. Both sides approach 5/4, so 3 is a removable discontinuity and the continuous extension has value 5/4. Near −1 the numerator tends to 1 and is positive. The denominator x+1 is negative on the left and positive on the right. Thus the left limit is −∞ and the right limit is +∞, giving a vertical asymptote x=−1 without a single two-sided infinite sign.
(c) Divide numerator and denominator by x to get (1+2/x)/(1+1/x). Each direction has limit 1, so y=1 is the horizontal asymptote in both directions.
(d) For nearby x≠3, [A(x)−5/4]/(x−3)=[4(x+2)−5(x+1)]/[4(x+1)(x−3)]=(3−x)/[4(x+1)(x−3)]=−1/[4(x+1)]. The limit is −1/16. The calculation requires cancellation at noncentral inputs and does not use a derivative rule.`,25),
   questionSet('bc-radical-two-directions','Negative infinity and the sign of a square root',
`Let B(x)=√(9x²+6x)+3x and C(x)=√(9x²+6x)−3x.
(a) Determine their real domain and explain why both tails needed below lie in that domain.
(b) Find lim_(x→−∞)B(x) and lim_(x→∞)C(x) by conjugates.
(c) Determine lim_(x→∞)B(x). A student writes √(9x²+6x)/x=√(9+6/x) for negative x. Correct that equality and explain its effect on the first limit.`,
`(a) The radicand factors as 3x(3x+2), which is nonnegative on (−∞,−2/3] and [0,∞). Both functions share that domain, including all sufficiently positive and all sufficiently negative inputs.
(b) On the negative tail, B(x)=6x/[√(9x²+6x)−3x]. Divide by −x>0 to obtain −6/[√(9+6/x)+3], which tends to −1. For C on the positive tail, C(x)=6x/[√(9x²+6x)+3x]. Dividing by x>0 gives 6/[√(9+6/x)+3], which tends to 1. The signs differ because the two tails and conjugates differ.
(c) For positive x, B(x)≥3x, so B(x) tends to +∞. For negative x, √(9x²+6x)=|x|√(9+6/x)=−x√(9+6/x), hence division by x gives −√(9+6/x). Omitting that minus sign incorrectly turns the cancellation in B at negative infinity into two apparently reinforcing negative terms. As a check, on x<−2/3 the root is less than −3x, so B(x)<0, consistent with its finite negative limit −1.`,23),
   questionSet('bc-squeeze-and-ivt-target','A shrinking oscillation and an intermediate target curve',
`For x≠−2, let W(x)=3+(x+2)²sin[1/(x+2)], and let W(−2)=k. Angles are in radians.
(a) Establish a two-sided limit at −2 using explicit bounds, and choose k for continuity.
(b) Let a=−2+2/(3π) and b=−2+2/π. Prove that some d strictly between a and b satisfies W(d)=3+(d+2)²/2. Your argument must identify a continuous function and calculate its endpoint signs.
(c) Explain why a limit for sin[1/(x+2)] is unnecessary in part (a), and why part (b) does not establish uniqueness.`,
`(a) Since −1≤sin[1/(x+2)]≤1 and (x+2)²≥0, the bounds are 3−(x+2)²≤W(x)≤3+(x+2)² for x≠−2. Both outer functions tend to 3 from both sides, so the squeeze theorem gives lim_(x→−2)W(x)=3. Continuity requires and is achieved by k=3.
(b) Define J(x)=W(x)−3−(x+2)²/2=(x+2)²{sin[1/(x+2)]−1/2}. We have −2<a<b, so every input in [a,b] avoids the singular input −2; J is continuous on that whole closed interval. At a, 1/(a+2)=3π/2, so J(a)=[4/(9π²)](−1−1/2)=−2/(3π²)<0. At b the angle is π/2, so J(b)=[4/π²](1−1/2)=2/π²>0. The Intermediate Value Theorem guarantees a d in (a,b) with J(d)=0, which is exactly the requested equality.
(c) Boundedness of the sine factor together with the shrinking square amplitude is sufficient; the squeeze theorem does not require that factor to converge. The continuity and endpoint signs in part (b) guarantee at least one zero of J. They give no restriction preventing multiple zeros, so uniqueness needs a separate argument and has not been claimed.`,27),
  ],
 },
];
