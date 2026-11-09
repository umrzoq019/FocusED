// Original teaching material. Official sources establish syllabus scope and paper routes.
// These are FocusED lessons and practice questions, not reproduced Cambridge papers.
import { CAMBRIDGE_COMPUTER_SCIENCE_SUBJECTS } from './cambridge-computer-science.mjs';
import { FURTHER_MATH_SUBJECTS } from './cambridge-further-mathematics.mjs';
const maths9709 = 'https://www.cambridgeinternational.org/Images/697427-2026-2027-syllabus.pdf';
const maths0580 = 'https://www.cambridgeinternational.org/Images/662466-2025-2027-syllabus.pdf';
const practice = `
## How to practise this unit
First read the definitions and reconstruct both worked examples without looking at the next line. For each line, say what rule permits the transformation. Then answer the four self-checks on paper before revealing the answers. A correct final value with unexplained or invalid working is not yet reliable understanding. If your result differs, find the first line where the two methods diverge and classify the error: interpretation, method selection, algebra, arithmetic, units or accuracy.

On your second attempt, change one number or one condition and predict how the solution should change. Write that prediction before calculating. Finally, mix these questions with questions from the preceding unit so that you must choose a method rather than repeat a visible pattern. Keep an error log containing the incorrect step, its correction and a short explanation. Return to the topic after two days and again after a week. Use the current official specimen and past-paper resources for examination-format practice; the examples here teach the method and do not represent a complete examination.
`;
function unit(key,name,order,topics,body,questions,flashcards) {
 return { key,name,order,topics,lessons:[{key:`${key}-lesson`,title:`${name}: concepts, methods and worked examples`,body:`# ${name}\n\nSyllabus references: ${topics.join('; ')}.\n\n${body}\n${practice}\n## Self-checks with answers\n${questions.map((row,index)=>`${index+1}. ${row.question}\nAnswer: ${row.answer}`).join('\n\n')}`}],questions,flashcards };
}
const q=(question,answer)=>({question,answer});
const card=(front,back)=>({front,back});
const p1 = [
 unit('p1-quadratics','AS Paper 1 · 1.1 Quadratics',1,['9709 1.1: square completion, roots, inequalities and substitution'],`
## Meaning and representation
A quadratic has the form ax² + bx + c with a ≠ 0. Its graph is a parabola: it opens upwards if a is positive and downwards if a is negative. Three equivalent forms answer different questions. Expanded form displays coefficients and the y-intercept c. Factorised form a(x-r)(x-s) displays roots when real factors exist. Completed-square form a(x-h)²+k displays the vertex (h,k) and axis of symmetry x=h. Choose the form that makes the requested information visible instead of applying the quadratic formula automatically.

To complete the square, first factor a out of the terms containing x. Half the coefficient of x inside the bracket gives the number added to x. Add and subtract its square so that the expression remains unchanged. For an equation, you can then isolate the square and take square roots, remembering both signs. The quadratic formula x=(-b±√(b²-4ac))/(2a) works for any quadratic with a ≠ 0. The discriminant D=b²-4ac describes the number of real roots: two if D>0, one repeated root if D=0, and none if D<0.

An inequality asks for an interval rather than isolated roots. Find the boundary roots, sketch the parabola or use a sign table, and determine where the expression is positive or negative. Include a boundary root for ≤ or ≥ and exclude it for < or >. A quadratic with positive leading coefficient is negative between two distinct roots and positive outside them. Reverse that sign pattern when the leading coefficient is negative.

## Worked example 1: vertex and minimum
Write 2x²-12x+7 in completed-square form. Factor 2 from the x terms: 2(x²-6x)+7. Since x²-6x=(x-3)²-9, the expression becomes 2(x-3)²-18+7=2(x-3)²-11. Therefore the vertex is (3,-11), the axis is x=3, and the minimum value is -11. The coefficient 2 is positive, so this is a minimum rather than a maximum. Substituting x=3 into the original expression gives 18-36+7=-11, an independent check of the vertex value.

## Worked example 2: an inequality and a disguised quadratic
Solve x²-5x+6≤0. Factor to obtain (x-2)(x-3)≤0. The graph opens upwards and meets the axis at 2 and 3, so the expression is non-positive for 2≤x≤3. Testing x=2.5 gives -0.25 and confirms the interval.

Now solve x⁴-5x²+4=0. Let u=x². Then u²-5u+4=(u-1)(u-4)=0, so u=1 or u=4. Convert back to x: x=±1 or x=±2. The substitution is not the final answer. If a transformed equation produced u=-1, it would give no real x because x² cannot be negative.

## Connecting curves and equations
To solve a linear equation together with a quadratic relation, isolate one variable in the linear equation and substitute into the other. For y=x+1 and y=x²-1, substitution gives x²-x-2=0, hence x=2 or -1. The corresponding points are (2,3) and (-1,0). Calculate both coordinates and check both original equations. When a parameter is involved, using the discriminant after substitution tells you whether two curves cross, touch or fail to meet.

## Common errors
Do not halve b before factoring out a. Do not forget the multiplier on the compensation term when completing the square. A repeated root is one distinct real value, not two different solutions. Never turn an inequality into a single equation and stop at its roots. If you multiply or divide an inequality by a negative number, reverse the inequality sign.`,[
 q('Complete the square for x²+8x+3.','(x+4)²-13; vertex (-4,-13).'),
 q('For x²-4x+k=0, when are there real roots?','D=16-4k≥0, so k≤4; k=4 gives a repeated root.'),
 q('Solve x²-9>0.','x<-3 or x>3; the boundary values are excluded.'),
 q('Solve x⁴-10x²+9=0 over the real numbers.','Set u=x²: (u-1)(u-9)=0, so x=±1 or ±3.')
 ],[card('What does completed-square form show?','a(x-h)²+k shows the vertex (h,k) and axis x=h.'),card('What does a zero discriminant mean?','One repeated real root; a tangent intersection in an appropriate curve problem.'),card('How do you solve a quadratic inequality?','Find roots, determine signs on intervals, and include or exclude boundary points as required.')]),
 unit('p1-functions','AS Paper 1 · 1.2 Functions',2,['9709 1.2: domain, range, composition, inverse and graph transformations'],`
## Inputs, outputs and permitted values
A function assigns exactly one output to each allowed input. Its domain is the set of allowed inputs and its range is the set of actual outputs produced from that domain. A formula alone does not determine a function completely: changing the domain can change the range and whether an inverse exists. For f(x)=x² on all real x, the range is y≥0, but f is not one-to-one because f(2)=f(-2). Restricting the domain to x≥0 makes the function one-to-one.

Before evaluating, inspect restrictions. A denominator cannot be zero. A real square root requires a non-negative quantity inside it. For a rational expression, cancellation may simplify the formula but does not restore an excluded original input. For example, (x²-1)/(x-1)=x+1 only for x≠1. Retaining that restriction matters when giving the domain and interpreting a graph with a missing point.

For a composite gf, apply f first, then g: (gf)(x)=g(f(x)). The output of f must be an allowed input to g. In general gf and fg differ. Write a substitution with brackets around the whole inner expression, then simplify. Check the resulting domain using both functions, not just the simplified expression. Composition is a process of feeding an output into another rule; it is not multiplication of two function values.

## Worked example 1: composition and order
Let f(x)=2x+1 and g(x)=x², both with real domains. Then (fg)(x)=f(g(x))=2x²+1. In the other order, (gf)(x)=g(f(x))=(2x+1)²=4x²+4x+1. At x=2 the first composite gives 9 and the second gives 25. This numerical check demonstrates why order cannot be ignored. Both composites have the entire real line as domain here, because both constituent functions accept every real input.

## Inverse functions
An inverse reverses the input-output relationship. Write y=f(x), rearrange to express x in terms of y, and then swap variable names. The domain of f⁻¹ is the range of f, and its range is the domain of f. Inverse notation is not reciprocal notation: f⁻¹(x) does not mean 1/f(x). The graphs of a function and its inverse are reflections in y=x because every point (a,b) becomes (b,a).

## Worked example 2: a necessary restriction
Take f(x)=2x²+1 with x≥0. Its range is y≥1. From y=2x²+1, obtain x²=(y-1)/2. The original domain selects x=√((y-1)/2), not the negative square root. Thus f⁻¹(x)=√((x-1)/2) with x≥1. Check the composition: f⁻¹(f(3))=f⁻¹(19)=√9=3. Without the original x≥0 restriction, there would be two possible inputs for many outputs, so an inverse function could not reverse the rule uniquely.

## Graph transformations
In y=f(x)+a, every point moves vertically by a. In y=f(x-a), every point moves right by a. Multiplying outside, y=af(x), changes vertical distances by factor a and reflects across the x-axis if a<0. Multiplying inside, y=f(ax), changes horizontal distances by factor 1/|a| and reflects across the y-axis if a<0. Use a known point to verify a description: if (2,5) is on y=f(x), then (1,5) is on y=f(2x).

## Common errors
State domain restrictions explicitly. Do not apply an outer function to an invalid inner output. The inside of f(x+3) shifts left, not right. Describe a stretch with its direction and scale factor; saying only “a stretch of 2” is ambiguous. Include y=x on an inverse graph sketch and show how key coordinates swap.`,[
 q('For f(x)=3x-5, find f⁻¹(x).','(x+5)/3; both domain and range are all real numbers.'),
 q('Find the real domain of √(x-4)/(x-6).','x≥4 with x≠6.'),
 q('If f(x)=x+2 and g(x)=3x, find gf(x).','g(f(x))=3(x+2)=3x+6.'),
 q('Describe y=2f(x-3).','Translate the original graph 3 units right, then stretch vertically by factor 2.')
 ],[card('What is the domain of an inverse?','The range of the original one-to-one function.'),card('What order does gf mean?','Apply f first, then g.'),card('What is the horizontal scale factor in f(ax)?','1/|a|; if a is negative there is also reflection in the y-axis.')]),
 unit('p1-coordinate','AS Paper 1 · 1.3 Coordinate geometry',3,['9709 1.3: lines, circles, distance, intersections and tangency'],`
## Turning geometry into algebra
Coordinate geometry connects a diagram to equations. For points A(x₁,y₁) and B(x₂,y₂), the gradient is m=(y₂-y₁)/(x₂-x₁), provided x₂≠x₁. A vertical line has equation x=c and no finite gradient. Distance comes from Pythagoras: AB=√[(x₂-x₁)²+(y₂-y₁)²]. The midpoint averages the coordinates separately. Keep coordinates paired; using one subtraction in the reverse order changes a gradient's sign.

A line through (x₁,y₁) with gradient m has equation y-y₁=m(x-x₁). This point-gradient form is often the cleanest starting point. You can rearrange to y=mx+c or ax+by+c=0 afterwards. Parallel non-vertical lines have equal gradients. Perpendicular lines with finite non-zero gradients satisfy m₁m₂=-1. Horizontal and vertical lines are the special perpendicular pair; do not try to divide by zero to obtain their gradients.

## Worked example 1: perpendicular bisector
Let A=(1,2) and B=(5,4). The midpoint M is (3,3). The gradient of AB is (4-2)/(5-1)=1/2, so the perpendicular gradient is -2. The perpendicular bisector passes through M and has equation y-3=-2(x-3), or y=-2x+9. Check a point on it, such as (0,9): squared distances to A and B are 1+49=50 and 25+25=50. Equal distances are the defining property of a perpendicular bisector.

## Circles and completed squares
The equation (x-a)²+(y-b)²=r² represents a circle with centre (a,b) and radius r. An expanded equation can be converted by completing the square in x and y separately. For x²+y²+2gx+2fy+c=0, the centre is (-g,-f) and r²=g²+f²-c. A positive radius squared gives a circle; zero gives a single point and a negative value gives no real points. Avoid reading the centre directly from the signs inside the brackets: x+2 corresponds to centre coordinate -2.

## Worked example 2: a tangent to a circle
Consider x²+y²-4x+6y-12=0. Complete the squares: (x-2)²+(y+3)²=25. The centre is C=(2,-3) and radius is 5. The point P=(5,1) lies on the circle because its displacement from the centre is (3,4), whose squared length is 25. The radius CP has gradient 4/3, so the tangent gradient is -3/4. The tangent is y-1=-(3/4)(x-5), equivalently 3x+4y=19. Substituting P checks the constant, while perpendicularity checks the geometric reasoning.

## Intersections and parameter questions
To find where a line meets a circle or parabola, substitute the line's expression for y into the curve equation. Solve the resulting quadratic for x, and use the line to find y. The quadratic discriminant distinguishes two intersections, a repeated intersection at tangency, and no real intersection. For example, substituting y=k into x²+y²=9 gives x²=9-k². A horizontal line meets the circle twice when |k|<3, touches it when |k|=3, and misses it when |k|>3. Interpret the algebra in the diagram rather than reporting an unexplained condition.

## Common errors
Always calculate both coordinates of an intersection. A tangent at a point is perpendicular to the radius through that point, not to an arbitrary chord. For an expanded circle equation, the coefficients of x and y are twice the signed offsets. Show any square completion needed to identify the centre. Keep exact fractions and radicals until a decimal answer is explicitly requested.`,[
 q('Find the midpoint and gradient between (-1,4) and (3,-2).','Midpoint (1,1); gradient -6/4=-3/2.'),
 q('Find the line through (2,-1) perpendicular to y=4x+7.','y+1=-(1/4)(x-2).'),
 q('Find the centre and radius of x²+y²+6x-8y=0.','(x+3)²+(y-4)²=25; centre (-3,4), radius 5.'),
 q('How many intersections does y=4 have with x²+y²=9?','None, because substitution gives x²=-7.')
 ],[card('How do perpendicular finite gradients relate?','Their product is -1.'),card('How is a tangent to a circle related to the radius?','It is perpendicular to the radius at the point of contact.'),card('What does the discriminant indicate after line-curve substitution?','Two intersections, tangency or no real intersection according as it is positive, zero or negative.')]),
 unit('p1-circular','AS Paper 1 · 1.4 Circular measure',4,['9709 1.4: radians, arcs, sectors and segment geometry'],`
## Why radians make the formulas simple
A radian is the central angle that subtends an arc equal in length to the radius. Since the circumference is 2πr, a complete turn contains 2π radians. Therefore 180°=π radians. Convert degrees to radians by multiplying by π/180, and convert radians to degrees by multiplying by 180/π. An angle in radians can be larger than 2π or negative when describing repeated turns or orientation, although a particular sector usually has a stated positive central angle.

For a circle of radius r and central angle θ in radians, arc length s=rθ and sector area A=(1/2)r²θ. These formulas depend on radians. If the angle is in degrees, convert it first or use the corresponding fraction of a full circle. Arc length has units of length and area has squared units; this gives a quick dimensional check. An angle is a ratio of arc length to radius and is dimensionless in these equations.

## Worked example 1: sector area and perimeter
A sector has radius 6 cm and central angle 75°. Convert 75° to 75π/180=5π/12 radians. Its curved edge has length s=6(5π/12)=5π/2 cm. Its area is (1/2)(36)(5π/12)=15π/2 cm². Its perimeter is not just the arc: it also contains two radii, giving 12+5π/2 cm. A sketch with both straight sides labelled helps prevent forgetting them. You can check the area by taking 75/360 of π(6²), which again gives 15π/2.

## Chords, triangles and circular segments
A circular segment is bounded by a chord and an arc; it is different from a sector bounded by two radii and an arc. For a minor segment with central angle θ, subtract the isosceles triangle area from the sector area: A_segment=(1/2)r²(θ-sin θ), with θ measured in radians and usually 0<θ<π for the minor-segment formula as interpreted directly. The triangle area is (1/2)r² sin θ. The chord length is 2r sin(θ/2), obtained by bisecting the isosceles triangle into two right triangles.

## Worked example 2: a segment and its boundary
A circle has radius 5 m and the minor segment subtends θ=1.2 radians. The sector area is (1/2)(25)(1.2)=15 m². The triangle area is (25/2)sin(1.2), approximately 11.6505 m². Therefore the segment area is 15-11.6505≈3.35 m² to three significant figures. The arc length is 5(1.2)=6 m. The chord length is 10sin(0.6)≈5.6464 m. The segment perimeter is arc plus chord, approximately 11.6 m, not arc plus two radii. Keep unrounded intermediate values when combining them.

## Constructing an equation from geometry
When radius or angle is unknown, decide which measured quantity supplies the equation. An arc of length 8 with radius r gives θ=8/r. If the sector area is also 20, substitute into A=(1/2)r²θ to obtain 20=(1/2)r²(8/r)=4r, hence r=5 and θ=1.6 radians. Both values should be substituted back into the original arc and area equations. If a perimeter is supplied, identify every part of the boundary: radii, chord, straight sides or multiple arcs.

## Common errors
Do not use 75 directly in rθ when 75 is in degrees. Check the calculator's angular mode before evaluating sin θ. A sector and a segment have different areas and perimeters. The major segment requires the correct remaining region of the circle, not an unchanged minor-segment calculation. Draw a labelled diagram and retain π in exact answers whenever the geometry permits it.`,[
 q('Convert 135° to radians.','3π/4 radians.'),
 q('Find an arc length for r=4 and θ=0.8 radians.','s=rθ=3.2 units.'),
 q('Find sector area for radius 8 and angle π/3.','A=(1/2)(64)(π/3)=32π/3 square units.'),
 q('A sector has area 18 and radius 6. Find its angle in radians.','18=(1/2)(36)θ, so θ=1 radian.')
 ],[card('When does s=rθ apply directly?','When θ is measured in radians.'),card('What is a sector perimeter?','Arc length plus both radii: rθ+2r.'),card('How do you find a minor segment area?','Subtract the isosceles triangle area from the sector area: (r²/2)(θ-sin θ).')])
];
p1.push(
 unit('p1-trigonometry','AS Paper 1 · 1.5 Trigonometry',5,['9709 1.5: graphs, exact values, identities and equations'],`
## Ratios, signs and the unit circle
For an acute angle in a right triangle, sine is opposite divided by hypotenuse, cosine is adjacent divided by hypotenuse and tangent is opposite divided by adjacent. The unit circle extends these definitions beyond acute angles: a point at angle θ has coordinates (cos θ,sin θ). Thus sine is positive in quadrants I and II, cosine in I and IV, and tangent in I and III. Tangent is undefined where cosine is zero. The exact values at 30°, 45° and 60° follow from the equilateral and isosceles right triangles. In particular, sin 30°=1/2, cos 30°=√3/2, sin 45°=cos 45°=√2/2 and tan 60°=√3.

The identity sin²θ+cos²θ=1 follows from the radius of the unit circle. The identity tan θ=sin θ/cos θ requires cos θ≠0. An identity holds for every permitted input; an equation holds only at certain inputs. To prove an identity, transform one side into the other through valid steps. If a denominator is present, state any restriction rather than cancelling an expression that might be zero.

## Graphs and principal values
Sine and cosine have period 360° or 2π radians and range [-1,1]. Tangent has period 180° or π and vertical asymptotes at 90°+180°k. For y=a sin(bx)+c, the amplitude is |a|, period is 360°/|b| in degrees or 2π/|b| in radians, and midline is y=c. A negative a reflects the curve about its midline. Graph sketches should display intercepts, turning values and one complete cycle with labelled axes.

The calculator's inverse sine, cosine or tangent supplies a principal value, not every solution. Use symmetry and periodicity to find the remaining angles. For sin θ=s, one solution is α=sin⁻¹s and a second family is 180°-α, followed by complete turns. For cosine the families are ±α plus complete turns. For tangent use α+180°k. Filter these families against the specified interval, including endpoints only when allowed.

## Worked example 1: a transformed sine equation
Solve 2sin(2x)=1 for 0°≤x≤180°. Divide by 2: sin(2x)=1/2. The transformed angle satisfies 0°≤2x≤360°, so 2x=30° or 150°. Dividing these values by 2 gives x=15° or 75°. Substitution into the original equation confirms both. Searching only 0°≤2x≤180° would happen to give the same answers here, but is invalid reasoning and fails for other right-hand sides. Always transform the interval together with the angle.

## Worked example 2: solving through an identity
Solve 2cos²x+sin x-1=0 for 0≤x≤2π. Replace cos²x with 1-sin²x: 2-2sin²x+sin x-1=0. Rearranging gives 2sin²x-sin x-1=0, so (2sin x+1)(sin x-1)=0. Hence sin x=-1/2 or 1. The solutions are 7π/6, 11π/6 and π/2. No value has been lost by division, because we factored instead of dividing by a trigonometric factor. Notice that sin x=1 gives just one distinct angle in this interval.

## Common errors and method choice
An inverse function is not a reciprocal: sin⁻¹x means an angle, whereas 1/sin x is a different quantity. Match calculator mode to the question. Do not mix degree constants such as 180 with a radian interval. If you square an equation, check candidates in the original because signs may have been lost. If you divide by sin x or cos x, investigate its zero cases first. Use a quick sketch to decide how many solutions are plausible before calculating.`,[
 q('Find cos 150° exactly.','cos(180°-30°)=-cos 30°=-√3/2.'),
 q('Solve cos x=1/2 for 0≤x<2π.','x=π/3 or 5π/3.'),
 q('Give the range and period of y=3sin(2x)-1, with x in radians.','Range [-4,2]; period π; midline y=-1.'),
 q('Solve tan(2x)=1 for 0°≤x<180°.','2x=45° or 225°, giving x=22.5° or 112.5°.')
 ],[card('What is the basic Pythagorean identity?','sin²θ+cos²θ=1.'),card('Why is one inverse-trig value insufficient?','It is a principal value; symmetry and periodicity may give more solutions in the interval.'),card('What is the period of sin(bx) in radians?','2π/|b|, for b≠0.')]),
 unit('p1-series','AS Paper 1 · 1.6 Series',6,['9709 1.6: binomial expansion, arithmetic and geometric progressions'],`
## Terms and sums are different objects
A sequence lists terms in order; a series adds them. In an arithmetic progression (AP), each term increases by the same difference d. With first term a, the nth term is u_n=a+(n-1)d. Adding the first and last terms, then pairing inward, gives S_n=n[2a+(n-1)d]/2=n(a+l)/2. The index of the first term is 1; the first term therefore contains zero increments. When a word problem describes yearly deposits or regularly increasing distances, write the first few terms before selecting the formula.

In a geometric progression (GP), each term is multiplied by a common ratio r. Its nth term is ar^(n-1). If r≠1, its finite sum is S_n=a(1-r^n)/(1-r), equivalently a(r^n-1)/(r-1). If r=1, all terms equal a and the sum is na. An infinite GP has finite sum a/(1-r) only when |r|<1. A negative ratio produces alternating signs; convergence depends on its magnitude, not whether it is merely less than 1. For three successive AP terms a,b,c, equal differences give 2b=a+c. For three nonzero successive GP terms, equal ratios give b²=ac; verify the actual ratio when zeros are present.

## Worked example 1: recovering an AP and its sum
An AP has third term 11 and eighth term 31. These give a+2d=11 and a+7d=31. Subtracting yields 5d=20, so d=4 and a=3. The twentieth term is 3+19(4)=79. The sum of the first twenty terms is 20(3+79)/2=820. Check the original terms: 3,7,11 and the eighth term 3+7(4)=31. This check catches the common error of writing a+nd instead of a+(n-1)d.

## Worked example 2: finite and infinite geometric sums
A GP begins 12,6,3,..., so a=12 and r=1/2. Its first five terms sum to 12(1-(1/2)^5)/(1-1/2)=24(31/32)=93/4=23.25. The infinite sum is 12/(1-1/2)=24. The omitted tail is 24-23.25=0.75. Alternatively, the sixth term is 12(1/2)^5=3/8, and the remaining tail has sum (3/8)/(1-1/2)=3/4. Two methods agreeing is stronger evidence than repeating the same arithmetic.

## Binomial expansion for a non-negative integer power
For an integer n≥0, expand (a+b)^n using coefficients n choose k=n!/[k!(n-k)!]. The general term is (n choose k)a^(n-k)b^k for k=0,...,n. The powers of a decrease while the powers of b increase, and their total is always n. The coefficients can also be generated using Pascal's triangle. Keep the entire second term, including its sign and coefficient, inside brackets before raising it to a power.

For example, (1-2x)^4=1+4(-2x)+6(-2x)²+4(-2x)³+(-2x)^4=1-8x+24x²-32x³+16x⁴. The coefficient of x² is 24, not 6. For the coefficient of x³ in (2+x)^5, use (5 choose 3)2²=40. A requested coefficient is a number; a requested term includes its power of x. Substitution x=0 checks the constant term, and x=1 can check the sum of coefficients against the original expression.

## Common errors and modelling limits
Percentage growth is geometric: a 5% increase means multiplying by 1.05. Adding a fixed amount is arithmetic. Distinguish a term threshold from a cumulative-sum threshold. An AP can become negative if its difference is negative; ask whether such terms remain meaningful in context. An infinite sum is invalid for r=1, r=-1 or |r|>1. For alternating expansions, count signs explicitly instead of guessing. Use exact fractions for ratios until a rounded answer is needed.`,[
 q('Find the 12th term of an AP with a=5 and d=-2.','5+11(-2)=-17.'),
 q('Find the sum of the first 10 terms of 4,7,10,...','S_10=10[8+9(3)]/2=175.'),
 q('Find the infinite sum 9-3+1-1/3+...','a=9,r=-1/3, so S=9/(1+1/3)=27/4.'),
 q('Find the coefficient of x² in (3+2x)^4.','(4 choose 2)3²(2²)=6×9×4=216.')
 ],[card('What is an AP nth term?','a+(n-1)d.'),card('When does an infinite GP converge?','Exactly when |r|<1.'),card('What is the kth-index binomial term?','(n choose k)a^(n-k)b^k, with k starting at 0.')]),
 unit('p1-differentiation','AS Paper 1 · 1.7 Differentiation',7,['9709 1.7: power rule, chain rule, tangent, normal, stationary points and rates'],`
## A derivative measures instantaneous change
The derivative dy/dx describes the gradient of the tangent to a curve at a specified x. It can be understood as the limiting gradient of a secant as two points move together. The derivative is itself a function: substitute a coordinate only after obtaining the correct rule. For y=x^n, the power rule gives dy/dx=nx^(n-1), including fractional and negative powers wherever the original function and derivative are defined. Constants differentiate to zero, and sums can be differentiated term by term.

Rewrite roots and reciprocals as powers first. For y=3√x-2/x², write y=3x^(1/2)-2x^(-2), giving y'=(3/2)x^(-1/2)+4x^(-3). For a composite power y=(ax+b)^n, multiply the outer derivative by the inner derivative: y'=na(ax+b)^(n-1). This factor a is essential. The same rule handles a non-linear inside: y=(x²+1)³ gives y'=3(x²+1)²(2x)=6x(x²+1)². Differentiation does not merely remove brackets; the chain rule accounts for how quickly the inside changes.

## Worked example 1: tangent and normal
For y=x³-3x at x=2, the point is (2,2). Differentiate: y'=3x²-3, so the tangent gradient is 9. Therefore the tangent is y-2=9(x-2), or y=9x-16. The normal is perpendicular to the tangent and has gradient -1/9: y-2=-(x-2)/9. If the tangent gradient is zero, the normal is the vertical line through the point; do not attempt -1/0. Check that both lines pass through the calculated point.

## Stationary points and classification
A stationary point has y'=0. Solve that equation, then find each corresponding y coordinate in the original function. The second derivative y'' distinguishes a local minimum when positive and a local maximum when negative. If y''=0 at the point, the test is inconclusive; inspect the sign of y' on each side. A change from negative to positive gives a minimum; positive to negative gives a maximum. No sign change can give a stationary point of inflection. Stationary does not mean maximum automatically.

## Worked example 2: an optimisation problem
A rectangle has perimeter 40 cm. Let one side be x, so the other is 20-x and 0<x<20. Its area is A=x(20-x)=20x-x². Differentiate: dA/dx=20-2x. Setting this to zero gives x=10, and d²A/dx²=-2 confirms a maximum. Both sides are 10 cm and the maximum area is 100 cm². The physical domain matters: the algebraic parabola exists for all real x, but a rectangle requires positive sides. At the limiting endpoints the area is zero, which agrees with the maximum interpretation.

## Increasing, decreasing and related rates
Where y'>0, the function increases as x increases; where y'<0, it decreases. Use intervals separated by derivative zeros and undefined points. In a related-rate problem, connect the quantities with a formula and apply the chain rule. If a sphere's volume is V=(4π/3)r³, then dV/dt=4πr² dr/dt. For r=2 cm and dr/dt=0.1 cm/s, dV/dt=1.6π cm³/s. State units and signs: a decreasing radius gives a negative volume rate.

## Common errors
An equation y'=0 gives x values, not complete point coordinates. Differentiate the expression before substituting a value, otherwise it becomes a constant. A negative-power derivative often changes sign twice; write the coefficient multiplication visibly. Explain why a stationary value is the requested maximum or minimum, including any physical boundary. When comparing rates, identify the independent variable: dy/dx and dy/dt generally have different meanings and units.`,[
 q('Differentiate 4x³-5x^(-2)+7.','12x²+10x^(-3).'),
 q('Differentiate (3x-1)^5.','15(3x-1)^4 by the chain rule.'),
 q('Find and classify the stationary point of y=x²-6x+8.','y′=2x-6=0 gives x=3,y=-1; y″=2>0, so minimum (3,-1).'),
 q('A circle radius grows at 2 cm/s. Find its area rate at r=3 cm.','A=πr²; dA/dt=2πr dr/dt=12π cm²/s.')
 ],[card('What is the power rule?','d(x^n)/dx=nx^(n-1), where defined.'),card('How do you classify a stationary point with positive y″?','It is a local minimum.'),card('What must be included in a related-rate answer?','The correct independent variable, sign, units and evaluated condition.')]),
 unit('p1-integration','AS Paper 1 · 1.8 Integration',8,['9709 1.8: powers, constants, definite integrals, areas and volumes of revolution'],`
## Integration reverses differentiation
An antiderivative F of f satisfies F'=f. The indefinite integral includes every antiderivative: ∫f(x)dx=F(x)+C. A constant disappears on differentiation, so the original constant cannot be recovered without additional information. For n≠-1, ∫x^n dx=x^(n+1)/(n+1)+C. In this Paper 1 unit we integrate powers and linear-inner-function powers. The exceptional 1/x case is taught in Pure 3. Always rewrite roots or reciprocals into powers before applying the rule.

For ∫(ax+b)^n dx with a≠0 and n≠-1, the result is (ax+b)^(n+1)/[a(n+1)]+C. Differentiating the proposed answer checks the division by a. Integrate sums term by term. A condition such as “the curve passes through (2,7)” lets you substitute x=2 and y=7 to determine C, after integrating. Conditions on gradients belong to the derivative and must not be substituted into an unrelated expression.

## Worked example 1: reconstructing a curve
A curve has dy/dx=6x²-4x+3 and passes through (1,5). Integrate to obtain y=2x³-2x²+3x+C. At x=1, 5=2-2+3+C, so C=2. Thus y=2x³-2x²+3x+2. Differentiating gives the original gradient function, and substituting the point gives 5. These are two separate conditions and both must be checked.

## Definite integrals and signed area
The definite integral from a to b is F(b)-F(a). It is a number; an arbitrary constant cancels. Geometrically it measures signed area: a region below the x-axis contributes negatively. To find total geometric area, split at every relevant root, integrate each part and make each regional contribution positive. For area between curves, integrate upper function minus lower function across intervals on which their order is known. Find intersection values before setting limits.

## Worked example 2: a bounded area
Find the area between y=2x and y=x². Intersections satisfy x²=2x, giving x=0 and x=2. On that interval 2x≥x²; testing x=1 gives 2>1. Hence area=∫₀²(2x-x²)dx=[x²-x³/3]₀²=4-8/3=4/3 square units. Reversing the subtraction would give -4/3, a signed integral but not the requested geometric area. The sketch identifies which function is on top and prevents that error.

## Volumes of revolution
Rotating the region between a curve y=f(x), the x-axis and x=a,b about the x-axis creates circular discs of area π[f(x)]². Integrating gives V=π∫ₐᵇ[f(x)]²dx. For y=x between 0 and 2, V=π∫₀²x²dx=8π/3 cubic units. This agrees with a cone of height 2 and radius 2, whose volume is πr²h/3. If there is an inner radius g(x), subtract squared radii: π∫(f²-g²)dx. Squaring the difference (f-g)² is a different expression and is generally wrong.

A rotation about the y-axis is most easily handled here by expressing x as a function of y and using π∫x²dy. For y=x² between y=0 and y=4 with the y-axis as the other boundary, x²=y and the volume is π∫₀⁴y dy=8π. Identify the axis and the slice radius before choosing a formula.

## Common errors and checks
Do not add C to a evaluated definite integral. Do not leave the upper-minus-lower evaluation implicit when signs are complicated. A zero integral can contain two nonzero areas that cancel. For revolution, square the radius and use the limits of the variable being integrated. Area has squared units; volume has cubed units. Differentiate an indefinite result to test it and compare a definite result with an approximate diagram to detect implausible magnitude.`,[
 q('Integrate 6x²-4x+1.','2x³-2x²+x+C.'),
 q('Evaluate ∫₁³ 2x dx.','[x²]₁³=9-1=8.'),
 q('Find total area between y=x and the x-axis from -1 to 1.','Two triangles each have area 1/2, so total area 1; the signed integral is 0.'),
 q('Rotate y=2, 0≤x≤3, about the x-axis. Find volume.','V=π∫₀³4 dx=12π cubic units.')
 ],[card('Why is +C needed?','Differentiation removes an unknown additive constant.'),card('How is total area different from a definite integral?','Area adds positive regional areas; the integral counts regions below the axis negatively.'),card('What is the disc-method radius contribution?','π times the square of the radius, integrated along the axis.')])
);
const s1=[
 unit('s1-data','AS Paper 5 · 5.1 Representation of data',9,['9709 5.1: stem-and-leaf, box plots, histograms, cumulative frequency and summary statistics'],`
## Choose a display that answers the question
Data are not just numbers to enter into a calculator. A stem-and-leaf diagram retains original values and displays shape; include a key such as “2|7 means 27 minutes” and order leaves. Back-to-back diagrams compare two populations on a shared stem. A box plot displays median, quartiles and extremes, making location and spread easy to compare, but it hides much of the detailed shape. A histogram suits grouped continuous data; its bar area represents frequency. When class widths differ, height must be frequency density, frequency divided by width, rather than raw frequency.

A cumulative-frequency graph records how many observations fall below each upper class boundary. Plot cumulative totals, not individual class frequencies. To estimate the median of N observations, find cumulative frequency N/2 and read the corresponding horizontal value. Quartiles use N/4 and 3N/4. For grouped data these are estimates, based on the distribution within each class. A polygon drawn with straight joins and a smooth cumulative curve can give slightly different interpolations; communicate the precision justified by the grouping.

## Centre and spread
The mean is Σx/N, the median is the central ordered observation or the average of the two central observations, and the mode is the most frequent value. The mean uses every value and can be strongly affected by an extreme observation. The median and interquartile range are more resistant to extremes. The range is maximum minus minimum. For a descriptive population of N values, variance is Σx²/N-(Σx/N)², and standard deviation is its positive square root. Do not silently substitute the sample-estimation divisor N-1 from Statistics 2.

## Worked example 1: totals and standard deviation
For the observations 2,4,4,6, the total is 16 and the sum of squares is 4+16+16+36=72. The mean is 16/4=4. Variance is 72/4-4²=18-16=2, so standard deviation is √2≈1.41. The median is 4 and range is 4. Alternatively, squared deviations from the mean are 4,0,0,4 and their average is 2. The agreement checks the totals method.

## Worked example 2: grouped data and density
A sample has intervals 0≤x<10, 10≤x<20 and 20≤x<40 with frequencies 6,10,8. Widths are 10,10,20, so histogram heights are 0.6,1,0.4. The final bar is lower than the first despite containing more observations, because it spans twice the width. Midpoints 5,15,30 give estimated Σfx=6(5)+10(15)+8(30)=420; the estimated mean is 420/24=17.5. Midpoint calculations are estimates because actual observations inside each class are unknown.

Cumulative frequencies at boundaries 10,20,40 are 6,16,24. The estimated median lies in the second interval because N/2=12. Assuming uniform spread within that interval, it is 10+[(12-6)/10]10=16. Compare this estimate with the mean 17.5: the higher mean is consistent with the larger values in the wider upper interval. A graph can answer questions such as the approximate proportion exceeding a threshold by subtracting its cumulative frequency from N.

## Coding and comparison
If Y=a+bX, its mean is a+b times the mean of X, and its standard deviation is |b| times that of X. Adding a constant shifts location but leaves spread unchanged. Multiplying all values by a factor rescales both. Coding such as u=x-100 makes totals easier; recover the mean by adding 100 and leave the standard deviation unchanged. In a comparison, state both typical value and variability with context: “Group A has a lower median travel time but a larger interquartile range” is meaningful; “A is better” is unsupported.

## Common errors
Sort data before finding a median. Include units, diagram keys and class boundaries. Histogram bars for continuous intervals touch. Never compare histogram heights directly as frequencies when widths differ. Round only the final standard deviation; subtracting two nearly equal rounded quantities can create large error or even an impossible negative variance.`,[
 q('Find mean and population variance for 1,3,5.','Mean 3; variance (1+9+25)/3-9=8/3.'),
 q('A histogram interval 20≤x<35 has frequency 12. Find its density.','Width 15, so density 12/15=0.8.'),
 q('If X has mean 8 and SD 3, find these for Y=10-2X.','Mean 10-16=-6; SD |−2|×3=6.'),
 q('For N=80, which cumulative frequencies locate the quartiles?','Lower quartile 20, median 40, upper quartile 60.')
 ],[card('What represents frequency in a histogram?','Bar area; height is frequency density.'),card('What happens to SD when a constant is added?','It is unchanged.'),card('Why is a grouped mean an estimate?','Each observation is represented by its class midpoint rather than its exact value.')]),
 unit('s1-counting','AS Paper 5 · 5.2 Permutations and combinations',10,['9709 5.2: selections, arrangements, repeated objects and restrictions'],`
## Count outcomes without listing them all
The multiplication principle says that a sequence of choices with a,b,c possibilities has abc outcomes, provided those numbers correctly describe the choices after earlier decisions. The addition principle combines mutually exclusive alternatives. For arrangements of n distinct objects in a line, there are n! possibilities. The factorial n! is n(n-1)...1, and 0!=1. Choosing and arranging r of n distinct objects gives nPr=n!/(n-r)! because there are n choices for the first position, n-1 for the next and so on.

A combination is a selection in which order does not matter. Every r-object selection appears r! times in the ordered count, so nCr=n!/[r!(n-r)!]. Ask whether swapping two chosen objects changes the result. Swapping committee members normally does not; swapping a president and secretary does. Explain which objects or people are distinct and whether repeated selection is permitted before reaching for a formula.

## Worked example 1: selection with a restriction
A committee of four is selected from six women and five men, and must contain exactly two women. Choose the women in 6C2=15 ways and the men in 5C2=10 ways. Independent selections combine to give 150 committees. If the requirement instead says at least two women, split into exactly two, three or four: 6C2×5C2 + 6C3×5C1 + 6C4×5C0 =150+100+15=265. These cases are disjoint and exhaustive. Adding them is valid; adding overlapping descriptions would double-count.

## Repeated objects and blocks
When objects repeat, swapping identical objects does not create a new arrangement. For n total objects with repetition counts a,b,..., distinct linear arrangements number n!/(a!b!...). The denominator removes the duplicate labellings. This formula assumes all positions are available. Restrictions may require a different construction rather than applying the same expression automatically.

To force particular objects together, treat them as one block, arrange the block among the remaining objects, then arrange the objects inside it. To keep them apart, sometimes it is easier to subtract the together case from all arrangements. Alternatively, arrange one type first and place the other type in the gaps. A valid gap count depends on whether more than one object may occupy a gap.

## Worked example 2: adjacent and separated letters
How many arrangements of the distinct letters A,B,C,D,E have A and B together? Treat AB as one block, leaving four objects: the block,C,D,E. They have 4!=24 arrangements, and A,B have two internal orders. Total 48. All arrangements number 5!=120, so arrangements with A and B separated number 120-48=72. The complement is easier than manually listing every possible separated position. If the question required the particular order AB, the internal factor would be 1 instead of 2.

For the word LEVEL, L appears twice, E twice and V once. Distinct unrestricted arrangements number 5!/(2!2!)=30. One way to check is to choose the two L positions in 5C2=10 ways, then choose the two E positions among the remaining three in 3C2=3 ways; the last position is V, giving 30 again.

## Probability from counts
When equally likely selections are made, probability is favourable count divided by total count, using the same ordered or unordered convention on both sides. In the committee example, exactly two women has probability 150/(11C4)=150/330=5/11. A count alone is not a probability and may exceed 1; a probability must be between 0 and 1.

## Common errors and checking
Do not use combinations when positions have different roles. Do not multiply two counts if the second count ignores an earlier restriction. Avoid mixing an ordered numerator with an unordered denominator. Phrase “at least” and “at most” as explicit cases or a complement. Check that the chosen cases cover every valid result exactly once. Small versions of a problem can be listed by hand to verify a method before applying it to larger numbers.`,[
 q('How many ordered captain/vice-captain choices from 8 people?','8P2=8×7=56.'),
 q('How many three-person teams from 8 people?','8C3=56; order within the team is irrelevant.'),
 q('How many distinct arrangements of BANANA?','6!/(3!2!)=60 because A repeats three times and N twice.'),
 q('From 4 red and 3 blue objects, choose 2 with exactly one of each.','4C1×3C1=12 selections; probability 12/7C2=4/7 if all pairs are equally likely.')
 ],[card('What distinguishes a permutation from a combination?','Order matters for a permutation and does not matter for a combination.'),card('How are identical objects handled?','Divide the total factorial by the factorial of each repeated count.'),card('How does the block method work?','Arrange a required adjacent group as one object, then count its internal arrangements.')]),
 unit('s1-probability','AS Paper 5 · 5.3 Probability',11,['9709 5.3: events, complements, unions, conditional probability and independence'],`
## Events and a reliable sample space
A sample space contains the possible outcomes; an event is a set of outcomes. With equally likely elementary outcomes, probability is the number of favourable outcomes divided by the total number. Equally likely is an assumption, not a property of every displayed category. When two fair dice are thrown, their 36 ordered pairs are equally likely, but their possible sums are not. There is one way to obtain 2 and six ways to obtain 7.

The complement A′ means A does not occur and has probability 1-P(A). The union A∪B means at least one occurs; the intersection A∩B means both occur. The addition rule is P(A∪B)=P(A)+P(B)-P(A∩B), subtracting the overlap counted twice. Mutually exclusive events cannot occur together, so their intersection probability is zero. Independence is different: one event does not change the probability of the other. Except for zero-probability cases, mutually exclusive events are not independent.

## Conditional probability and trees
P(A|B)=P(A∩B)/P(B), for P(B)>0, means probability of A within the restricted world where B has occurred. The denominator is the conditioning event. Rearranging gives P(A∩B)=P(B)P(A|B). For independent events, P(A|B)=P(A), so the intersection is P(A)P(B). A probability tree records sequential choices: multiply probabilities along a path and add probabilities of disjoint paths. Every set of branches from one node must sum to 1.

## Worked example 1: draws without replacement
A bag contains four red and three blue balls. Two balls are drawn without replacement. The probability both are red is (4/7)(3/6)=2/7. The probability of one of each colour is (4/7)(3/6)+(3/7)(4/6)=4/7. The remaining possibility, both blue, has probability (3/7)(2/6)=1/7. Their sum is 1. The second probability changes after the first draw because the ball is not replaced. With replacement the two-red probability would instead be (4/7)².

## Worked example 2: reversing a conditional probability
Machine A makes 60% of items and machine B 40%. Their defective rates are 2% and 5%. The total defect probability is 0.6(0.02)+0.4(0.05)=0.032. Given an item is defective, the probability it came from B is P(B∩defective)/P(defective)=0.4(0.05)/0.032=0.625. This is not the original 5% defect rate for B: the condition has been reversed. A tree with factory on the first branch and defect status on the second makes the numerator and denominator visible.

## Using tables and checking independence
A two-way table can show counts for two categories. To find P(A|B), use the overlap count as numerator and the B row or column total as denominator. Convert counts consistently to probabilities if using algebra. Independence can be checked by comparing P(A∩B) with P(A)P(B), or P(A|B) with P(A). State the equality or inequality rather than relying on whether two events “sound unrelated”.

For example, if P(A)=0.4, P(B)=0.5 and P(A∩B)=0.2, the product equals the intersection, so the events are independent. They are not mutually exclusive, because 20% of outcomes belong to both. Their union has probability 0.4+0.5-0.2=0.7, and the probability neither occurs is 0.3. Venn regions are obtained by starting with the overlap, then subtracting it from each event total.

## Common errors
Replacement, order and conditioning change sample spaces. Label every tree branch with its conditional probability. “At least one” often has the simple complement “none”. Do not add path probabilities unless the paths are disjoint. A denominator of 0 makes a conditional probability undefined. After a calculation, check probabilities lie in [0,1] and that exhaustive categories sum to 1.`,[
 q('Two fair dice are thrown. Find P(sum=7).','Six of 36 ordered outcomes give 7, so probability 1/6.'),
 q('Given P(A)=0.6,P(B)=0.5,P(A∩B)=0.3, find the union.','0.6+0.5-0.3=0.8.'),
 q('For the previous values, find P(A|B) and test independence.','0.3/0.5=0.6=P(A), so independent.'),
 q('Three independent trials each succeed with probability 0.2. Find at least one success.','1-(0.8)³=0.488.')
 ],[card('What is conditional probability?','P(A|B)=P(A∩B)/P(B), when P(B)>0.'),card('What is the independence test?','P(A∩B)=P(A)P(B).'),card('How do tree probabilities combine?','Multiply along one path; add disjoint relevant paths.')]),
 unit('s1-discrete','AS Paper 5 · 5.4 Discrete random variables',12,['9709 5.4: probability distributions, expectation, variance and binomial modelling'],`
## A random variable assigns numbers to outcomes
A discrete random variable X takes separate countable values. Its probability distribution lists each value x with P(X=x). Probabilities must be non-negative and their total must be 1. Distinguish the random variable X from a particular realised value x. A distribution can model a score, a count or a payment, but assigning numbers does not make every possible numerical value feasible. State the support explicitly before calculating.

The expectation is E(X)=ΣxP(X=x), a probability-weighted mean. It describes the long-run average, not a guarantee for one trial. E(X²)=Σx²P(X=x), and Var(X)=E(X²)-[E(X)]². Standard deviation is the positive square root of variance. A negative variance signals incorrect probabilities, totals or premature rounding. For a linear transformation Y=aX+b, E(Y)=aE(X)+b and Var(Y)=a²Var(X). Adding a constant shifts the average but does not affect variability.

## Worked example 1: a simple distribution
X takes 0,1,2 with probabilities k,2k,k. Normalisation gives 4k=1, so k=1/4. Then E(X)=0(1/4)+1(1/2)+2(1/4)=1. E(X²)=0+1/2+4(1/4)=3/2. The variance is 3/2-1=1/2, and SD=1/√2. If a game pays Y=3X-2 coins, its expected payment is 3(1)-2=1 coin, while its variance is 9(1/2)=9/2 coins squared. A negative payment is possible at X=0; whether that means a loss or an invalid model depends on the game description.

## The binomial model
X has a binomial distribution B(n,p) when it counts successes in a fixed number n of independent trials, each with the same success probability p and exactly two classified outcomes. Then P(X=r)=nCr p^r(1-p)^(n-r), for integer r from 0 to n. The combination counts success-position patterns and the powers give the probability of each pattern. Mean is np and variance np(1-p).

The phrase “success” means the outcome being counted, not necessarily a desirable outcome. Counting defective items can be binomial if sampling approximately independently with a stable defect probability. Sampling without replacement from a small finite group generally violates independence; do not use the model merely because objects are counted. Explain why each model assumption is reasonable for the specific context.

## Worked example 2: exact and cumulative binomial probabilities
Let X~B(5,0.3). The probability of exactly two successes is 5C2(0.3)²(0.7)³=10(0.09)(0.343)=0.3087. The probability of at least one success is 1-P(X=0)=1-(0.7)^5=0.83193. The mean is 5(0.3)=1.5, and variance is 5(0.3)(0.7)=1.05. Although X only takes integer values, its mean need not be an integer. For P(X≤2), sum the probabilities of 0,1,2; for P(X<2), stop at 1. Write the exact inequality before choosing calculator cumulative functions.

## Waiting for the first success: the geometric distribution
If independent trials continue until the first success, with constant success probability p, the number of trials X has distribution Geo(p). Its support is 1,2,3,..., and P(X=r)=(1-p)^(r-1)p: r-1 failures followed by one success. Its expectation is 1/p. This convention counts the successful trial; a failures-only convention would use a different starting value. With p=0.25, P(X=3)=0.75²(0.25)=0.140625, P(X>3)=0.75³=0.421875 and E(X)=4. The tail describes failure on each of the first three trials. There is no fixed maximum number of trials, unlike the binomial model. If the success probability changes between attempts, this geometric model is invalid.

## Building a distribution from a game
List every score and combine outcomes giving the same score. A fair die with a payment of 4 for a six and 0 otherwise has expected gross payment 4/6=2/3. A fair entry charge would be 2/3 if no other costs or preferences are modelled. An entry fee of 1 gives expected net payment -1/3. Expected value does not describe the risk on one play, so give the distribution or variance when risk matters.

## Common errors
Use x²P(X=x), not [xP(X=x)]², to calculate E(X²). Cumulative probability is a sum, not one binomial term. “More than r” means r+1 through n. Check model assumptions before calculating and keep exact probabilities until the final rounding step.`,[
 q('X=1,3 with probabilities 0.75,0.25. Find E(X) and variance.','E=1.5; E(X²)=3; variance 3-2.25=0.75.'),
 q('For X~B(8,0.25), find mean and variance.','Mean 2; variance 8(0.25)(0.75)=1.5.'),
 q('For X~B(4,0.5), find P(X=2).','4C2(0.5)^4=6/16=3/8.'),
 q('For X~Geo(0.2), find P(X=4),P(X>4) and E(X).','P(X=4)=0.8³(0.2)=0.1024; P(X>4)=0.8⁴=0.4096; E(X)=1/0.2=5 trials.')
 ],[card('What four conditions justify a binomial model?','Fixed n, independent trials, constant p and two classified outcomes per trial.'),card('How is variance calculated from moments?','E(X²)-[E(X)]².'),card('What does Geo(p) count here?','Trials through and including the first success; P(X=r)=(1-p)^(r-1)p and E(X)=1/p.')]),
 unit('s1-normal','AS Paper 5 · 5.5 The normal distribution',13,['9709 5.5: standardisation, tail probabilities, inverse calculations and binomial approximation'],`
## A continuous bell-shaped model
A normal distribution N(μ,σ²) is symmetric about its mean μ, with spread determined by standard deviation σ>0. Its total area is 1, and probabilities are areas under the curve. A single exact value has probability zero; intervals matter. The second parameter is variance, not standard deviation. If X~N(50,16), the SD is 4. About 68% of a normal distribution lies within one SD of its mean, but exact examination calculations require a table or an appropriate cumulative function.

Standardise with Z=(X-μ)/σ, so Z~N(0,1). A positive z lies above the mean and a negative z below it. If Φ(z)=P(Z≤z), then P(Z>z)=1-Φ(z) and P(a<Z<b)=Φ(b)-Φ(a). Symmetry gives Φ(-z)=1-Φ(z). Draw a curve, mark the mean and thresholds, and shade the requested region before calculating. The picture distinguishes a small right tail from the large cumulative area left of the same threshold.

## Worked example 1: an interval probability
An approximately normal measurement has X~N(100,15²). Find P(85<X<130). The limits standardise to -1 and 2. Thus probability is Φ(2)-Φ(-1)≈0.97725-0.15866=0.81859, or approximately 0.819. The interval includes more than half the distribution, which agrees with the sketch. Dividing by 225 would be wrong because standardisation uses SD 15, not variance 225. The endpoints can be strict or inclusive without changing a continuous probability.

## Inverse probabilities
An inverse calculation starts with an area and seeks a value. If the lower-tail probability is q, find z satisfying Φ(z)=q, then solve x=μ+zσ. Convert a stated upper-tail probability to a lower-tail probability first. The 95th percentile has approximately z=1.645, whereas the upper boundary of a central 95% interval is approximately 1.960; these describe different shaded areas. If μ or σ is unknown, two percentile conditions produce two linear equations after standardisation.

## Worked example 2: recovering model parameters
Suppose P(X<40)=0.15866 and P(X<70)=0.97725 for a normal X. These correspond approximately to z=-1 and z=2. Therefore (40-μ)/σ=-1 and (70-μ)/σ=2. The equations are 40=μ-σ and 70=μ+2σ. Subtracting gives 30=3σ, so σ=10 and μ=50. The distribution is N(50,100). Check that 40 is one SD below 50 and 70 is two SDs above it. Reporting N(50,10) would confuse SD with variance.

## Normal approximation to a binomial variable
For a large binomial count B(n,p), a normal approximation with mean np and variance np(1-p) may be useful when both expected successes and failures are sufficiently large. The syllabus screening condition is np>5 and n(1-p)>5; this is an approximation condition rather than a guarantee of accurate extreme tails. Because a continuous curve approximates integer bars, apply a continuity correction. X≤k becomes Y<k+0.5, X≥k becomes Y>k-0.5, and X=k becomes k-0.5<Y<k+0.5.

For X~B(100,0.5), approximating P(X≤55) gives Y~N(50,25), then z=(55.5-50)/5=1.1. The probability is approximately Φ(1.1)=0.8643. Without the half-unit correction the approximation would shade the wrong continuous boundary. Use an exact binomial calculation when practical or requested; state when an answer is approximate.

## Common errors and interpretation
Normal models allow unbounded values. Check whether impossible negative values have negligible probability in the context. Distinguish “above”, “below” and “between” before looking up a table. A probability is not a z-score. Use the correct percentile sign: a low percentile lies below the mean. Keep z values unrounded where possible and report the final probability to sensible precision.`,[
 q('For X~N(20,9), find P(X<23).','SD 3; z=1, so probability approximately 0.8413.'),
 q('For Z~N(0,1), find P(Z>1.96).','1-Φ(1.96)≈0.0250.'),
 q('For X~N(60,8²), find its median and approximate 95th percentile.','Median 60; percentile 60+1.64485(8)≈73.2.'),
 q('State the continuity-corrected interval for 8≤X≤12.','For the approximating continuous Y, use 7.5<Y<12.5.')
 ],[card('How do you standardise a normal variable?','Z=(X-μ)/σ, using standard deviation.'),card('What does N(μ,σ²) store as its second parameter?','Variance.'),card('Why use a continuity correction?','To approximate complete integer probability bars by continuous area boundaries.')])
];
const p3=[
 unit('p3-algebra','A Level Paper 3 · 3.1 Algebra',14,['9709 3.1: modulus, polynomial division, factor theorem, partial fractions and rational binomial series'],`
## Modulus and polynomial structure
The modulus |x| is the non-negative distance from x to zero. The graph y=|ax+b| follows the line ax+b where that line is non-negative and reflects its negative part above the axis. To solve |x-h|<k with k>0, use h-k<x<h+k. An equation |A|=|B| gives A=B or A=-B. If one side is a signed expression rather than a modulus, confirm it is non-negative before squaring. Squaring can otherwise introduce invalid candidates.

Polynomial division expresses f(x)=d(x)q(x)+r(x), with remainder degree smaller than divisor degree. Divide leading terms, multiply back and subtract, repeating until the remaining degree is sufficiently small. For division by x-a, the remainder is f(a); therefore x-a is a factor exactly when f(a)=0. For a divisor ax+b, evaluate f(-b/a), since that value makes the divisor zero. Reconstructing dividend=divisor×quotient+remainder checks the process.

## Worked example 1: factorising a cubic
Let f(x)=x³-2x²-5x+6. Since f(1)=1-2-5+6=0, x-1 is a factor. Division gives f(x)=(x-1)(x²-x-6)=(x-1)(x-3)(x+2). The three roots are 1,3,-2. Expanding the factorisation recovers the cubic, and substituting each root independently checks it. The factor theorem locates a factor; the remaining division is what reveals the other roots.

## Partial fractions
A proper rational function has numerator degree below denominator degree. For distinct linear factors use constants over each factor. For a repeated factor (x-a)², include both A/(x-a) and B/(x-a)². For an irreducible quadratic x²+c with c>0, use a linear numerator (Bx+C)/(x²+c). Multiply the complete decomposition by the original denominator, then solve by convenient substitutions and coefficient comparison. Keep all excluded denominator zeros in the domain.

## Worked example 2: distinct linear factors
Decompose (3x+5)/[(x+1)(x+2)] as A/(x+1)+B/(x+2). Multiplication gives 3x+5=A(x+2)+B(x+1). At x=-1, 2=A, and at x=-2, -1=-B, so B=1. Hence the result is 2/(x+1)+1/(x+2), for x≠-1,-2. The numerator recombines to 2(x+2)+(x+1)=3x+5. For a repeated denominator such as (x+1)(x+2)², the correct form has three terms, including C/(x+2)²; using only two terms generally cannot match every coefficient.

## Rational binomial expansions and validity
For rational n, the expansion (1+u)^n=1+nu+n(n-1)u²/2!+n(n-1)(n-2)u³/3!+... is generally infinite and is valid here for |u|<1. Unlike a positive integer expansion, it does not terminate. Factor a constant out first to create a leading 1. For (4+x)^(1/2), write 2(1+x/4)^(1/2), giving 2+x/4-x²/64+... with |x|<4. The coefficient of x² includes both the outside factor and the squared inside scale.

As another example, (1-2x)^(-1)=1+2x+4x²+8x³+... for |x|<1/2. This is also an infinite GP. Approximating at x=0.1 with the first four terms gives 1.248, close to the exact 1.25. More terms improve the approximation inside the convergence interval; taking many terms does not repair use outside it.

## Common errors
State both branches of a modulus equation and check the original. Polynomial subtraction requires changing every sign. Do not omit repeated-factor partial fractions or use a constant numerator for an irreducible quadratic when a linear one is required. A truncated binomial series is an approximation, not an exact equality; include the validity interval and retain all coefficients needed for a requested power.`,[
 q('Solve |2x-3|=5.','2x-3=5 or -5, so x=4 or -1.'),
 q('Find the remainder when x³+2x+1 is divided by x-2.','f(2)=8+4+1=13.'),
 q('Decompose 1/[x(x+1)].','1/x-1/(x+1), for x≠0,-1.'),
 q('Expand (1+x)^(-1/2) through x² and state validity.','1-x/2+3x²/8+... for |x|<1.')
 ],[card('What is the factor theorem?','x-a is a factor of f exactly when f(a)=0.'),card('What partial terms are needed for a repeated linear factor?','One for each power through the multiplicity, such as A/(x-a)+B/(x-a)².'),card('What restriction accompanies a rational binomial series?','The magnitude of the substituted inner quantity must be less than 1.')]),
 unit('p3-logarithms','A Level Paper 3 · 3.2 Logarithmic and exponential functions',15,['9709 3.2: log laws, exponential equations, inequalities and linearisation'],`
## Logarithms undo exponentiation
For a positive base a≠1, y=log_a x means a^y=x, with x>0. The natural logarithm ln uses base e and reverses the exponential function e^x. Thus ln(e^x)=x for every real x and e^(ln x)=x for x>0. The graph e^x passes through (0,1), increases and remains positive; ln x passes through (1,0), increases and has a vertical asymptote at x=0. The two graphs reflect in y=x. With e^(kx), k>0 produces increasing growth and k<0 decreasing decay.

For positive A,B, ln(AB)=ln A+ln B, ln(A/B)=ln A-ln B and ln(A^r)=r ln A where the real expressions are defined. There is no corresponding law ln(A+B)=ln A+ln B. Before combining logarithms or cancelling them, enforce the domain of every original logarithmic argument. A solution of the combined expression may fail one of the original restrictions.

## Worked example 1: an exponential threshold
An amount is modelled by N(t)=500e^(-0.2t), with t in hours. When is it 100? Divide by 500: e^(-0.2t)=0.2. Take ln: -0.2t=ln 0.2=-ln 5, so t=5ln 5≈8.05 hours. For N(t)<100, the same steps give -0.2t<ln 0.2; dividing by -0.2 reverses the inequality, giving t>5ln 5. The decay graph provides a check: later times must correspond to smaller amounts. The logarithm of the constant coefficient is not multiplied by t.

## Worked example 2: a logarithmic equation with a domain
Solve ln(x-1)+ln(x+2)=ln 10. Original arguments require x>1. Combine to ln[(x-1)(x+2)]=ln 10, so (x-1)(x+2)=10. Expanding yields x²+x-12=0=(x+4)(x-3). The candidates are -4 and 3, but only 3 satisfies x>1. Check: ln2+ln5=ln10. The product is positive at -4, yet both original individual arguments are negative there; checking only the combined product would accept a false solution.

## Linearising a model
Taking logs can turn a curved relationship into a straight line. If y=kx^n for x,y,k>0, then ln y=ln k+n ln x. Plot Y=ln y against X=ln x: the gradient is n and intercept is ln k, so k=e^(intercept). If y=ka^x, then ln y=ln k+x ln a; plotting ln y against x gives gradient ln a. If y=ke^(bx), the gradient is directly b. State the transformed axes; the gradient does not have the same meaning in every plot.

Suppose a plot of ln y against ln x passes through (0,ln3) and (ln2,ln12). Its gradient is (ln12-ln3)/ln2=ln4/ln2=2, and intercept ln3. Thus y=3x². Substitution x=1 gives y=3, and x=2 gives y=12, checking the recovered model. If an intercept is 2, the multiplicative constant is e², not 2. Log axes require positive data; zeros or negative measurements cannot simply be fed into ln.

## Equations with several exponentials
When powers share a base, substitution may turn an equation into a quadratic. For e^(2x)-3e^x+2=0, set u=e^x>0. Then (u-1)(u-2)=0, giving x=0 or ln2. Negative roots for u must be rejected. For different bases, take logarithms after isolating a single exponential or after creating an equality of powers; a logarithm does not distribute over an arbitrary sum.

## Common errors
Keep logarithmic domain conditions visible. Reverse an inequality when dividing by a negative coefficient. Do not treat e as a variable or replace ln with reciprocal notation. Interpret model parameters using the transformed axes and exponentiate the intercept to recover the original constant. Check approximate roots in the original expression and label time or other context units.`,[
 q('Solve e^(3x)=7.','3x=ln7, so x=(ln7)/3.'),
 q('Simplify ln(8)-ln(2).','ln(8/2)=ln4.'),
 q('Solve ln(x)+ln(x-2)=ln3.','Domain x>2; x²-2x-3=0 gives x=3 or -1, so x=3.'),
 q('A plot ln y against x has slope -0.4 and intercept ln5. Find y.','y=5e^(-0.4x).')
 ],[card('What is the domain of ln x?','x>0.'),card('What does the intercept in ln y=ln k+n ln x represent?','ln k, so the original multiplier is e raised to the intercept.'),card('Which log law does not exist?','ln(A+B) is not generally ln A+ln B.')]),
 unit('p3-trigonometry','A Level Paper 3 · 3.3 Trigonometry',16,['9709 3.3: reciprocal functions, compound and double angles and R-form'],`
## Six functions and their restrictions
Define sec x=1/cos x, cosec x=1/sin x and cot x=cos x/sin x. Their domains exclude zeros of their denominators. Reciprocal graphs have vertical asymptotes at these excluded points; sec and cosec take values at least 1 or at most -1. Cot has period π and asymptotes at integer multiples of π. From sin²x+cos²x=1, division by cos²x gives 1+tan²x=sec²x; division by sin²x gives 1+cot²x=cosec²x. The divisions are valid only on the respective domains.

The compound-angle formulas are sin(A±B)=sin A cos B±cos A sin B and cos(A±B)=cos A cos B∓sin A sin B. Tangent is tan(A±B)=(tan A±tan B)/(1∓tan A tan B), where defined. Use the signs carefully: the cosine formula has the opposite sign between products. Setting B=A gives sin2A=2sin A cos A and cos2A=cos²A-sin²A=1-2sin²A=2cos²A-1. Select the version that eliminates the unwanted function in an equation or integral.

## Worked example 1: an exact angle
Find sin75°. Write 75°=45°+30°. Then sin75°=sin45°cos30°+cos45°sin30°=(√2/2)(√3/2)+(√2/2)(1/2)=(√6+√2)/4. This is approximately 0.966 and lies between 0 and 1. The wrong subtraction would produce sin15°, which a sketch would show is much smaller. Exact-value questions require radicals or equivalent exact forms, not just a calculator decimal.

## Combining sine and cosine
An expression a sin x+b cos x can be written R sin(x+α), where R>0. Expanding gives Rcosα=a and Rsinα=b, so R=√(a²+b²), with α chosen in the quadrant matching both coefficients. A cosine form R cos(x-α) is equally useful, but its coefficient equations differ. The amplitude gives the maximum and minimum of the expression immediately. Adding a constant c shifts these to c±R.

## Worked example 2: solving an R-form equation
Solve 3sin x+4cos x=4 for 0°≤x<360°. Use R=5 and choose α with cosα=3/5,sinα=4/5, giving α≈53.130°. The equation becomes sin(x+α)=4/5. Its solution families are x+α=α+360°k and x+α=180°-α+360°k. Hence x=360°k or x=180°-2α+360°k. In the given interval, x=0° or approximately 73.740°. Substituting x=0 gives 4, providing an easy check. The angle interval must be shifted when working directly with x+α.

## Identities and transformed equations
To solve cos2x=sin x on 0≤x<2π, use cos2x=1-2sin²x. Let s=sin x: 2s²+s-1=0, so (2s-1)(s+1)=0. Thus sin x=1/2 or -1, giving x=π/6,5π/6,3π/2. Factoring preserves all possibilities. A division by sin x could remove valid zero cases in a different problem; check before dividing.

For an identity, begin with the side containing more structure and transform it without assuming the equality. For example, (1-cos2x)/sin2x=2sin²x/(2sin x cos x)=tan x where the original denominator is nonzero. The identity shares that original restriction even if the simplified right side is defined at an extra point. Equal formulas on a restricted domain do not automatically extend the original expression's domain.

## Common errors
Choose an auxiliary angle using both sine and cosine signs; inverse tangent alone can choose the wrong quadrant. A maximum of R sin(x+α) is R, but the x location must also be found if requested. Use radians for calculus in subsequent units. Check exact values numerically only as a diagnostic, and show the identity or compound formula that generated the exact answer.`,[
 q('Find cos75° exactly.','cos(45°+30°)=(√6-√2)/4.'),
 q('Write 5cos x+12sin x as Rcos(x-α).','R=13; cosα=5/13,sinα=12/13, so α≈67.380°.'),
 q('Find maximum and minimum of 2+3sin x+4cos x.','Amplitude √(9+16)=5, so maximum 7 and minimum -3.'),
 q('Solve cos2x=0 for 0≤x<2π.','2x=π/2,3π/2,5π/2,7π/2; x=π/4,3π/4,5π/4,7π/4.')
 ],[card('State the two useful squared-function forms for cos2x.','1-2sin²x and 2cos²x-1.'),card('What is R for a sin x+b cos x?','√(a²+b²).'),card('Why must reciprocal-trig domains be checked?','Their denominators can be zero, creating excluded inputs and asymptotes.')]),
 unit('p3-differentiation','A Level Paper 3 · 3.4 Differentiation',17,['9709 3.4: exponential, log, trig derivatives; product, quotient, implicit and parametric methods'],`
## Extend the derivative toolkit
With x measured in radians, derivatives are d(e^x)/dx=e^x, d(ln x)/dx=1/x, d(sin x)/dx=cos x, d(cos x)/dx=-sin x and d(tan x)/dx=sec²x. The inverse tangent derivative is 1/(1+x²). Apply the chain rule to an inner function u(x): d(e^u)/dx=u'e^u, d(ln|u|)/dx=u'/u on intervals with u≠0, and d(sin u)/dx=u'cos u. If a question uses ln u without absolute signs, its real domain still requires u>0.

For a product uv, differentiate as u'v+uv'. For a quotient u/v, use (u'v-uv')/v² with v≠0. The product derivative is not u'v', and the quotient derivative is not u'/v'. Before using a rule, consider simplifying or expanding: the simpler representation may reduce algebra and error. After differentiating, factor when useful for stationary-point equations.

## Worked example 1: product and stationary point
For y=xe^(-x), the derivative is 1·e^(-x)+x(-e^(-x))=e^(-x)(1-x). Since e^(-x)>0, y'=0 only when x=1. The point is (1,e^(-1)). To classify it, y' is positive for x<1 and negative for x>1, so it is a local maximum. Alternatively y''=e^(-x)(x-2), negative at 1. This factorisation makes both solving and sign analysis simple. Replacing the product rule with the product of derivatives would give -e^(-x), incorrectly suggesting there is no stationary point.

## Implicit differentiation
An implicit equation links x and y without isolating y. Treat y as a function of x, so d(y²)/dx=2y y' and d(xy)/dx=y+xy'. Differentiate the entire equation, collect y' terms, then solve. The result can depend on both x and y; substitute the specified point into both. A point must satisfy the original curve before it can have the requested tangent.

## Worked example 2: an implicit tangent
For x²+y²=25, differentiation gives 2x+2y y'=0, so y'=-x/y when y≠0. At (3,4), the gradient is -3/4 and the tangent is y-4=-(3/4)(x-3), or 3x+4y=25. The radius from the origin has gradient 4/3, so the tangent is perpendicular, independently confirming the calculus. At y=0 the formula is undefined; the circle has a vertical tangent there rather than a finite derivative.

## Parametric differentiation
If x=f(t) and y=g(t), then dy/dx=(dy/dt)/(dx/dt), when dx/dt≠0. Calculate both derivatives before dividing. For x=t²+1,y=t³, we obtain dy/dx=3t²/(2t)=3t/2 for t≠0. At t=2 the point is (5,8) and tangent gradient is 3. The tangent equation is y-8=3(x-5). The cancellation has excluded t=0 from the calculation; inspect that parameter separately rather than asserting the cancelled formula proves differentiability there.

The derivative of arctan(2x) is 2/(1+4x²), and the derivative of ln(3x+2) is 3/(3x+2), on 3x+2>0. Combining rules is often necessary: for y=sin(x²)/x, quotient differentiation gives [2x cos(x²)·x-sin(x²)]/x², or 2cos(x²)-sin(x²)/x², with x≠0. Write the unsimplified rule first to make each factor traceable.

## Common errors
Trig derivatives in this form assume radians. Preserve the negative sign for cosine. Implicit y terms need y', while an isolated x term does not. Parametric derivatives must be with respect to the same parameter. For normals use negative reciprocal only when the tangent gradient is finite and nonzero. Retain domain restrictions and check a derivative by estimating nearby numerical gradients if the result seems surprising.`,[
 q('Differentiate ln(1+x²).','2x/(1+x²).'),
 q('Differentiate x²sin x.','2x sin x+x²cos x.'),
 q('For x=2t+1,y=t², find dy/dx at t=3.','(2t)/2=t, so gradient 3; point (7,9).'),
 q('Differentiate x²+xy+y²=7 implicitly.','2x+y+xy′+2yy′=0, so y′=-(2x+y)/(x+2y) where the denominator is nonzero.')
 ],[card('What is the product rule?','(uv)′=u′v+uv′.'),card('How do you differentiate y² implicitly?','2y(dy/dx).'),card('What is a parametric gradient?','(dy/dt)/(dx/dt), when dx/dt is nonzero.')]),
 unit('p3-integration','A Level Paper 3 · 3.5 Integration',18,['9709 3.5: standard forms, trig identities, partial fractions, substitution and parts'],`
## Choose a method by recognising structure
Integration extends reverse differentiation. Standard forms include ∫e^(ax+b)dx=e^(ax+b)/a+C, ∫1/(ax+b)dx=ln|ax+b|/a+C, ∫sin(ax+b)dx=-cos(ax+b)/a+C, ∫cos(ax+b)dx=sin(ax+b)/a+C and ∫sec²(ax+b)dx=tan(ax+b)/a+C, for a≠0. Also ∫1/(x²+a²)dx=(1/a)arctan(x/a)+C for a>0. Differentiate each proposed answer to check the scale factors and signs.

An integrand f'(x)/f(x) has antiderivative ln|f(x)| on an interval where f is nonzero. A numerator proportional to the derivative of the denominator is a strong signal for this method. For 2x/(1+x²), the antiderivative is ln(1+x²)+C. The denominator is always positive, so absolute signs are unnecessary here. If the numerator does not match the derivative, do not force a logarithm; another method may be needed.

## Worked example 1: partial fractions then logarithms
Integrate (3x+5)/[(x+1)(x+2)] on an interval excluding -1 and -2. From the algebra unit, the expression equals 2/(x+1)+1/(x+2). Integrating termwise gives 2ln|x+1|+ln|x+2|+C. To evaluate from 0 to 1, use [2ln(x+1)+ln(x+2)]₀¹=2ln2+ln3-ln2=ln6. No denominator zero occurs within the interval, and the integrand is positive there, so a positive answer is reasonable. A definite integral crossing a denominator zero cannot be evaluated by routine endpoint substitution as though the integrand were continuous.

## Integration by parts
From the product rule, ∫u v' dx=uv-∫u'v dx. Choose u so differentiating it simplifies the remaining integral and choose v' so it can be integrated. A logarithm or polynomial often works as u. In a product x e^x, choose u=x and v'=e^x. In ∫ln x dx, think of the integrand as ln x multiplied by 1. Some products require parts more than once; keep each minus sign explicit.

## Worked example 2: a definite integral by parts
Evaluate ∫₀¹xe^x dx. Let u=x,v'=e^x, so u'=1,v=e^x. The antiderivative is xe^x-∫e^x dx=xe^x-e^x+C. The definite value is [(x-1)e^x]₀¹=0-(-1)=1. Differentiation gives e^x+(x-1)e^x=xe^x, checking the result. Since xe^x is non-negative on [0,1], the value should be non-negative; missing the lower-limit subtraction often gives the false answer 0.

## Substitution and trigonometric identities
A substitution u=g(x) changes both the integrand and dx. For ∫₀¹2x cos(x²)dx, set u=x² and du=2x dx. The bounds become u=0,1, so the integral is ∫₀¹cos u du=sin1. After converting to u, do not retain an unexplained x. For an indefinite result, substitute back into x before writing the final answer.

Squared trig functions often use double angles: sin²x=(1-cos2x)/2, giving ∫sin²x dx=x/2-sin2x/4+C. Similarly cos²x=(1+cos2x)/2. A negative exponent or reciprocal can require a different identity. For ∫tan x dx, write sin x/cos x; because the denominator's derivative is -sin x, the answer is -ln|cos x|+C. Limits must lie in an interval avoiding its poles.

## Common errors and checks
Divide by an inner linear coefficient during reverse-chain integration. In parts, integrate v' to obtain v; do not differentiate both factors. Change bounds when changing the integration variable, or convert the antiderivative back before applying original bounds. Differentiate indefinite answers and inspect the sign and approximate scale of definite answers. State restrictions when singularities divide the domain.`,[
 q('Integrate e^(3x).','e^(3x)/3+C.'),
 q('Integrate 1/(2x+1).','(1/2)ln|2x+1|+C, on intervals excluding x=-1/2.'),
 q('Integrate ln x for x>0.','x ln x-x+C, using parts with u=ln x and v′=1.'),
 q('Evaluate ∫₀^(π/2) cos²x dx.','Use (1+cos2x)/2: [x/2+sin2x/4]₀^(π/2)=π/4.')
 ],[card('What is integration by parts?','∫u v′dx=uv-∫u′v dx.'),card('What structure produces a logarithm?','A numerator proportional to the derivative of a nonzero denominator.'),card('What changes in a definite substitution?','The integration variable, differential, integrand and bounds.')])
];
p3.push(
 unit('p3-numerical','A Level Paper 3 · 3.6 Numerical solution of equations',19,['9709 3.6: graphical location, sign changes, iterative rearrangements and justified accuracy'],`
## A numerical value still needs mathematical justification
Some equations cannot be solved neatly by algebra. A graph can suggest how many roots exist and where they lie, but a sketch is usually insufficient to establish a requested decimal accuracy. Write the equation as f(x)=0 and calculate values at selected points. For a continuous f, opposite signs at a and b imply at least one root between a and b. The continuity condition matters: 1/x changes sign across zero without having a root, because it is undefined there. Equal signs do not prove that no roots lie in the interval; a curve can cross twice or touch the axis.

To narrow a bracket, evaluate at a midpoint or a chosen decimal boundary and retain the subinterval with a sign change. Bisection repeats this midpoint procedure systematically. It is useful for accuracy checking even when a question requests iteration rather than bisection. State actual function values and their signs instead of simply asserting that “a root is between” two numbers.

## Worked example 1: locating a cubic root
Consider f(x)=x³-x-1. We have f(1)=-1 and f(2)=5, so continuity places a root in (1,2). Further, f(1.3)=2.197-1.3-1=-0.103, while f(1.4)=2.744-1.4-1=0.344, giving the bracket (1.3,1.4). Checking 1.32 gives 2.299968-2.32=-0.020032 and 1.33 gives 2.352637-2.33=0.022637, narrowing the bracket. The graph provides context, and the sign checks provide a defensible location.

## Fixed-point iteration
Rearrange f(x)=0 into x=F(x), choose a starting value x₀, and calculate x_(n+1)=F(x_n). The previous approximation is the input to the next step. Store full calculator precision and display a sensible number of digits; repeatedly rounding to the target precision can create false stability. A valid rearrangement does not guarantee convergence. An iteration can diverge, oscillate or approach a different root. The formal derivative criterion is beyond the required syllabus, but recognising failure and trying a suitable given rearrangement is essential.

## Worked example 2: a convergent rearrangement
From x³-x-1=0, rearrange to x=(x+1)^(1/3). Starting x₀=1 gives approximately x₁=1.259921, x₂=1.312294, x₃=1.322354, x₄=1.324269 and x₅=1.324633. Continuing gives approximately 1.324702,1.324715,1.324717 and 1.324718. These values suggest the root is about 1.324718. Record enough terms to show convergence rather than merely displaying the final value. Cubing the final approximation and subtracting it and 1 gives a residual near zero, but the residual alone does not directly establish rounding accuracy.

## Proving the rounded answer
For an answer of 1.325 to three decimal places, test the rounding boundaries 1.3245 and 1.3255. Here f(1.3245)≈-0.000929318875 and f(1.3255)≈0.003337556375. A root between them rounds to 1.325. If uniqueness within the bracket is needed, f'=3x²-1 is positive throughout it, so f is strictly increasing there. More digits appearing unchanged in an iteration table can suggest accuracy, but bracketing the rounding interval is a stronger independent check.

A different rearrangement, x=x³-1, has the same fixed-point equation but can fail: starting at 1 gives 0,-1,-2,-9,... . This does not invalidate the original equation or prove it has no root; it shows that this iteration and start are unsuitable. Compare the graph of y=x with y=F(x) if a visual explanation is helpful.

## Common errors
Use the entire previous approximation in the next step; do not mix x_n and x_(n+1) inconsistently. Retain the initial value and enough intermediate terms for reproducible working. A sign change across an asymptote proves nothing about a root. To justify a rounded value, test its half-unit rounding boundaries rather than neighbouring displayed values with no relation to the requested precision. Report “approximately” and specify the accuracy, then check the original equation.`,[
 q('Locate a root of x³+x-3=0 between consecutive integers.','f(1)=-1,f(2)=7; continuity gives a root between 1 and 2.'),
 q('Rearrange x³+x-3=0 for a cube-root iteration.','x_(n+1)=(3-x_n)^(1/3), using a real cube root.'),
 q('Does a sign change of 1/x between -1 and 1 prove a root?','No; the function is discontinuous and undefined at 0.'),
 q('Which boundaries justify 2.47 to two decimal places by a root bracket?','2.465 and 2.475, provided continuity and appropriate signs establish a root inside that rounding interval.')
 ],[card('When does an opposite-sign bracket imply a root?','When the function is continuous throughout the bracket.'),card('Does every fixed-point rearrangement converge?','No; a valid rearrangement may diverge or oscillate.'),card('How should iterative intermediate values be stored?','At full available precision, rounding only displayed values and the final answer.')]),
 unit('p3-vectors','A Level Paper 3 · 3.7 Vectors',20,['9709 3.7: displacement, magnitude, unit vectors, line equations, intersections and scalar products'],`
## Vectors carry magnitude and direction
A vector can be written as components (x,y,z) or xi+yj+zk. Add and subtract components, and multiply every component by a scalar. A position vector points from the origin to a point. The displacement from A to B is b-a, not a-b. Its magnitude is √(x²+y²+z²). Dividing a nonzero vector by its magnitude gives a unit vector in the same direction. A negative scalar reverses direction; a positive scalar changes length without reversing it.

Parallel nonzero vectors are scalar multiples. To test parallelism, find one common multiplier for all components, handling zeros carefully instead of dividing by zero. The midpoint of A and B has position vector (a+b)/2. For a parallelogram with two adjacent sides u and v from the same vertex, the opposite vertex is reached by u+v. Draw arrow directions before combining displacements; an otherwise correct component calculation can describe the reverse journey.

## Worked example 1: displacement and a line
Let A=(1,2,-1) and B=(3,-1,5). Then AB=(2,-3,6), whose magnitude is √(4+9+36)=7. A unit vector from A toward B is (2/7,-3/7,6/7). The line through A and B has equation r=(1,2,-1)+t(2,-3,6), with real t. At t=0 it gives A and at t=1 B; t between 0 and 1 describes the segment, while all real t describe the entire line. The midpoint corresponds to t=1/2 and is (2,1/2,2).

## Lines in three dimensions
In r=a+tb, a is the position of one known point, b is a nonzero direction vector and t is a scalar parameter. Two line equations need separate parameters, such as t and s. Equate corresponding coordinates and solve two equations, then check the third. Nonparallel lines that fail this third-coordinate test are skew: they do not intersect and are not parallel. Solving only two coordinates can produce an apparent intersection that does not exist in space.

## Worked example 2: finding an intersection
Let L₁: r=(1,0,2)+t(1,2,-1) and L₂: r=(2,2,1)+s(2,-1,1). Coordinate equality gives 1+t=2+2s, 2t=2-s and 2-t=1+s. The first two imply t=1+2s and 2+4s=2-s, so s=0 and t=1. The third then reads 1=1 and confirms intersection at (2,2,1). Checking all three equations is essential. If L₂'s starting z coordinate were 4 instead of 1, the same first two solutions would fail the third, making the lines skew.

## Scalar products and angles
The scalar product u·v=u₁v₁+u₂v₂+u₃v₃ also equals |u||v|cosθ. For nonzero vectors, cosθ=(u·v)/(|u||v|). A zero scalar product means perpendicular vectors. For the acute angle between two unoriented lines, use the absolute value of their direction-vector scalar product; a direction vector can be reversed without changing the line. If the question asks the angle between specified directed vectors, retain the sign and allow an obtuse result.

For u=(1,2,2) and v=(2,-1,2), the scalar product is 2-2+4=4 and both magnitudes are 3. Thus the directed angle is arccos(4/9)≈63.6°. For u=(1,2,0) and w=(2,-1,3), the scalar product is 2-2+0=0, so they are perpendicular. A zero vector has no defined angle or unit direction, even though its scalar product with every vector is zero.

## Common errors
Distinguish points from displacement vectors and use consistent notation. One parameter shared across unrelated line equations wrongly assumes synchronised positions. Check all coordinates of an intersection. A negative cosine is permitted for directed vectors and indicates an obtuse angle. Do not use a cross product or shortest-distance formula as a substitute for required syllabus working; the present lesson stays with component equations and scalar products.`,[
 q('Find the magnitude of (2,-1,2).','√(4+1+4)=3.'),
 q('Find the displacement from (4,1,0) to (1,3,2).','(-3,2,2).'),
 q('Are (1,2,-3) and (-2,-4,6) parallel?','Yes; the second is -2 times the first, so their directions are opposite.'),
 q('Find the angle between (1,0,0) and (1,1,0).','cosθ=1/√2, so θ=45°.')
 ],[card('What is displacement AB in position-vector notation?','b-a.'),card('What must be checked when line coordinates suggest intersection?','All three coordinate equations, using separate parameters.'),card('What does a zero scalar product of nonzero vectors mean?','The vectors are perpendicular.')]),
 unit('p3-differential','A Level Paper 3 · 3.8 Differential equations',21,['9709 3.8: rate models, separation, initial conditions and interpretation'],`
## A rate statement becomes an equation
A differential equation links a quantity to one or more of its rates of change. “The rate of increase is proportional to the current amount” becomes dy/dt=ky with k>0. “The rate of decrease is proportional to the current amount” becomes dy/dt=-ky when k is defined positive. State the meaning and units of the independent variable and the proportionality constant. A rate is not the amount itself, and a negative derivative means decreasing rather than a negative value of y.

In a separable first-order equation dy/dx=f(x)g(y), put y expressions with dy and x expressions with dx: dy/g(y)=f(x)dx. Integrate both sides, collect constants into one arbitrary constant, then use an initial condition for a particular solution. Division by g(y) can exclude constant equilibrium solutions where g(y)=0; investigate them separately. An implicit relation can be a valid solution, but isolate y when required or useful for interpretation.

## Worked example 1: a decay model
Let dy/dt=-0.3y with y(0)=80. Separate dy/y=-0.3dt for y≠0. Integration gives ln|y|=-0.3t+C. Exponentiation gives y=Ae^(-0.3t); the positive initial value selects A=80. Hence y=80e^(-0.3t). At t=5, y=80e^(-1.5)≈17.85. Differentiating the final expression gives -0.3 times itself, and t=0 recovers 80. The omitted equilibrium y=0 is also a solution of the differential equation, but does not meet this initial condition.

The half-life solves 40=80e^(-0.3t), giving t=ln2/0.3≈2.31 time units. This model approaches zero without reaching it at a finite time. A statement that the amount becomes exactly zero after a few half-lives would misinterpret the exponential curve. Whether the model remains physically appropriate for tiny quantities is a separate modelling assumption.

## Worked example 2: a non-linear separated equation
Solve dy/dx=2x(1+y²) with y(0)=0. Divide by 1+y², which never vanishes for real y: dy/(1+y²)=2x dx. Integration gives arctan y=x²+C. At x=0,y=0, C=0, so y=tan(x²). The solution through the initial point is valid on the connected interval around x=0 with x²<π/2, namely |x|<√(π/2). It cannot be continued through a tangent pole as one finite continuous solution. Differentiating gives 2x sec²(x²)=2x[1+tan²(x²)], confirming the equation.

## Recovering an unknown constant
For dy/dt=ky and initial amount y₀, the solution is y=y₀e^(kt). A second measurement y(T)=y₁ gives k=ln(y₁/y₀)/T, provided positive amounts are used. If an amount doubles in 4 hours, k=ln2/4 per hour. The time to triple is ln3/k=4ln3/ln2 hours. Linear extrapolation from the doubling point would incorrectly give a fixed amount per hour, whereas the differential model specifies a changing rate.

For a quantity approaching a limit L, a statement dy/dt=k(L-y), with k>0, gives y=L+Ae^(-kt). For example, y(0)=20,L=100 yields y=100-80e^(-kt). The derivative is positive while y<100 and tends toward zero as y approaches 100. Substitution into both the equation and initial condition checks signs. If k is inferred from another measurement, calculate it only after deriving the correct general form.

## Common errors
Keep every y term on the dy side during separation. Integrate both sides; writing an integral only on one side loses the rate relationship. Avoid two unrelated constants when one can absorb their difference. Exponentiating ln|y| requires a signed multiplicative constant rather than assuming all solutions are positive. Check equilibria excluded by division, and state a physically sensible domain and units. A final formula without verification or contextual interpretation is incomplete modelling.`,[
 q('Solve dy/dx=3x² with y(0)=2.','Integrate: y=x³+C; C=2, so y=x³+2.'),
 q('Solve dy/dx=2y with y(0)=5.','y=5e^(2x); substitution checks y′=2y.'),
 q('For dy/dt=-ky with positive k, what is the half-life?','t=(ln2)/k.'),
 q('Does y=0 solve dy/dx=xy, and can separation by y omit it?','Yes; its derivative and xy are both zero. Dividing by y excludes it, so it must be checked separately.')
 ],[card('What is separation of variables?','Collect y terms with dy and x terms with dx, then integrate both sides.'),card('What selects a particular solution?','An initial or boundary condition determines the integration constant.'),card('What can be lost when dividing by a function of y?','Constant equilibrium solutions at its zeros.')]),
 unit('p3-complex','A Level Paper 3 · 3.9 Complex numbers',22,['9709 3.9: Cartesian and polar arithmetic, conjugates, square roots, Argand diagrams and loci'],`
## Extend the real numbers using i²=-1
A complex number z=x+iy has real part x and imaginary part y, both real numbers. Two complex numbers are equal only if both parts agree. Add or subtract matching parts and multiply using i²=-1. The conjugate z*=x-iy changes the sign of the imaginary part. The product zz*=x²+y² is real and non-negative. To divide by a nonzero complex number, multiply numerator and denominator by the denominator's conjugate.

On an Argand diagram, plot z as the point (x,y), with real and imaginary axes. Its modulus is |z|=√(x²+y²), the distance from the origin. Its argument is a direction angle θ measured from the positive real axis, in a specified interval such as (-π,π]. Use the quadrant, not inverse tangent alone, to select θ. The argument of zero is undefined, although its modulus is zero.

## Worked example 1: complex division
Calculate (3+2i)/(1-i). Multiply by (1+i)/(1+i): the numerator becomes (3+2i)(1+i)=3+3i+2i+2i²=1+5i. The denominator is (1-i)(1+i)=1-i²=2. Thus the result is 1/2+(5/2)i. Multiplying this result by 1-i recovers 3+2i, independently checking the calculation. Do not cancel the i terms as though they were factors of the whole sums.

## Polar form and geometric effects
For z≠0, write z=r(cosθ+i sinθ)=re^(iθ), where r=|z|>0. Multiplication multiplies moduli and adds arguments; division divides moduli and subtracts arguments. Angles differing by 2π represent the same direction. Multiplying by i rotates through π/2 anticlockwise without changing length. Multiplying by a complex number with modulus r and argument θ combines a scale factor r and rotation θ. Conjugation reflects across the real axis, and addition by a fixed complex number translates points.

## Worked example 2: square roots in Cartesian form
Find both square roots of 5+12i. Write a root as a+bi. Squaring gives (a²-b²)+2abi, so a²-b²=5 and 2ab=12. Also |(a+bi)²|=|a+bi|²=|5+12i|=13, so a²+b²=13. Adding equations gives 2a²=18, hence a=±3; then ab=6 selects b=2 when a=3 and b=-2 when a=-3. The roots are 3+2i and -3-2i. Squaring each gives 5+12i. Choosing the two signs independently would incorrectly produce four candidates.

## Polynomial roots and loci
For a polynomial with real coefficients, a non-real root occurs with its conjugate. If 2+i is a root, 2-i is also one, and their quadratic factor is [x-(2+i)][x-(2-i)]=(x-2)²+1=x²-4x+5. The real-coefficient condition matters; a polynomial with complex coefficients need not pair roots this way.

An equation |z-a|=r describes a circle of radius r centred at the Argand point a. The inequality |z-a|<r describes its interior without the boundary. For |z-a|=|z-b|, the locus is the perpendicular bisector of the segment joining a and b. For example, |z-1|=|z+1| gives the imaginary axis because points are equally far from (1,0) and (-1,0). The condition arg(z-a)=α gives a ray starting toward angle α from a, excluding a itself because the argument there is undefined.

## Common errors
The imaginary part of x+iy is y, not iy. In polar answers specify argument units and range. Moduli are always non-negative. A square root problem needs both opposite roots, and a locus answer needs its centre, radius or direction and boundary inclusion. Keep exact radicals or fractions when requested. An Argand sketch is a mathematical diagram: label axes, fixed points and any excluded endpoint.`,[
 q('Find conjugate and modulus of 3-4i.','Conjugate 3+4i; modulus 5.'),
 q('Calculate (1+2i)(3-i).','3-i+6i-2i²=5+5i.'),
 q('Find both square roots of -9.','3i and -3i.'),
 q('Describe |z-(2+i)|≤3.','The closed disc centred at (2,1) with radius 3, including the circle boundary.')
 ],[card('How does complex conjugation appear geometrically?','Reflection in the real axis.'),card('How do arguments behave under multiplication?','They add, modulo a complete turn.'),card('When must a non-real polynomial root have its conjugate partner?','When the polynomial coefficients are real.')])
);
const s2=[
 unit('s2-poisson','A Level Paper 6 · 6.1 The Poisson distribution',23,['9709 6.1: event counts, interval scaling, probabilities and distribution approximations'],`
## Model counts within a fixed interval
A Poisson variable X~Po(λ) counts events over a stated interval or region, with λ>0. It takes values 0,1,2,... and has P(X=r)=e^(-λ)λ^r/r!. Both mean and variance equal λ, so SD is √λ. Define the interval carefully: an average of 3 events per hour does not imply a mean of 3 for a ten-minute interval. If the rate is stable and the interval length is multiplied by c, the mean becomes cλ.

A basic Poisson process assumes events occur independently at a constant average rate, with negligible probability of multiple events in a sufficiently short interval. A context in which events cluster, depend on earlier events or change rate strongly may violate the model. These assumptions justify the calculation; the fact that data are counts is not enough. A traffic flow during a short stable period might be approximately Poisson, while a queue released in batches probably is not.

## Worked example 1: count and tail probabilities
Suppose calls arrive at a mean rate of 3 per hour under a Poisson model. For one hour, P(X=2)=e^(-3)3²/2!=4.5e^(-3)≈0.22404. The probability of at least one is 1-P(X=0)=1-e^(-3)≈0.95021. For more than two, subtract the probabilities 0,1,2 from 1: 1-e^(-3)(1+3+9/2)≈0.57681. A calculator cumulative function through 2 supplies P(X≤2), so it must be complemented for X>2. The strict inequality determines which integer is the last included.

## Worked example 2: changing the interval
At the same rate, a twenty-minute count Y has mean 3(20/60)=1. Thus P(Y=0)=e^(-1)≈0.36788 and P(Y≥2)=1-e^(-1)(1+1)≈0.26424. For two independent one-hour intervals, the total count has mean 6 and distribution Po(6). The sum property requires independent Poisson counts. Doubling one realised random count, 2X, is not the same as adding two independent counts; 2X takes only even values and is not Poisson.

## Estimating or recovering a rate
If P(X=0)=0.2 in a one-hour interval, e^(-λ)=0.2, so λ=-ln0.2=ln5≈1.60944 per hour. If a two-hour interval has mean 8, the corresponding stable hourly mean is 4. Match the parameter to the interval in both the question and final interpretation. Observed mean and variance that differ greatly can warn that a simple Poisson model does not represent the data well, but a small dataset alone may not settle this judgement.

## Approximations
A binomial B(n,p) can be approximated by Po(np) when n is large and p small. The syllabus guidance is approximately n>50 and np<5. For B(200,0.01), λ=2 gives approximate P(X=0)=e^(-2)≈0.13534; exact probability is 0.99^200≈0.13398. Label the approximation rather than treating its number as exact. There is no continuity correction between two discrete distributions.

For a large Poisson mean, a normal approximation N(λ,λ) may be appropriate, with syllabus guidance roughly λ>15. Since the normal is continuous, use a continuity correction. For X~Po(25), P(X≥30) is approximated using Y~N(25,25), so P(Y>29.5), z=(29.5-25)/5=0.9 and probability approximately 0.1841. The second normal parameter 25 is variance; SD is 5. An extreme tail or borderline parameter may require an exact Poisson calculation instead.

## Common errors
Never use the probability density of a normal as a point probability for a Poisson count. λ must correspond to the requested interval. Use r! in the denominator and interpret r as a non-negative integer. A sum of dependent counts need not be Poisson. For cumulative complements, translate wording into an explicit integer inequality first. Check that a tail gets smaller when its threshold increases.`,[
 q('For X~Po(2), find P(X=0) and P(X=1).','e^(-2)≈0.13534 and 2e^(-2)≈0.27067.'),
 q('At 6 events per hour, what is the ten-minute Poisson mean?','6(10/60)=1.'),
 q('For X~Po(4), give mean, variance and SD.','Mean 4, variance 4, SD 2.'),
 q('Approximate B(100,0.02) by a Poisson distribution.','Po(2), since λ=np=2; state that this is an approximation.')
 ],[card('What are the mean and variance of Po(λ)?','Both are λ.'),card('How is a Poisson parameter scaled to a new interval?','Multiply the stable rate by the new interval length.'),card('Which approximation requires a continuity correction?','A continuous normal approximation to a discrete count.')]),
 unit('s2-linear','A Level Paper 6 · 6.2 Linear combinations of random variables',24,['9709 6.2: expectation, variance, independent normal combinations and Poisson sums'],`
## Combine means linearly and variances with care
For Y=aX+b, expectation is aE(X)+b and variance is a²Var(X). The shift b changes location but not spread. The square on a means that a negative multiplier does not produce a negative variance. For any X,Y with finite expectations, E(aX+bY)=aE(X)+bE(Y). When X and Y are independent, Var(aX+bY)=a²Var(X)+b²Var(Y). The same plus sign applies for a difference because the negative coefficient is squared.

Independence is required for this variance formula. In general, covariance would be an additional term, but covariance calculations are outside this unit's required scope. If independence has not been stated or justified, do not quietly apply the formula. The expectation identity remains valid without independence. Distinguish a repeated independent measurement from reusing the same random variable: X+X=2X has variance 4Var(X), whereas two independent copies X₁+X₂ have variance 2Var(X).

## Worked example 1: comparing independent normal measurements
Let X~N(50,4) and Y~N(48,9), independently. The difference D=X-Y is normal with mean 50-48=2 and variance 4+9=13. Thus P(X>Y)=P(D>0). Standardise at zero: z=(0-2)/√13≈-0.55470. The probability is 1-Φ(-0.55470)=Φ(0.55470)≈0.7105. Subtracting variances would have produced a negative value, an immediate warning. The probability is above 1/2 because X has the larger mean, consistent with the sketch.

For the total T=2X+Y, mean is 2(50)+48=148 and variance is 2²(4)+9=25. Therefore T~N(148,25), with SD 5. Doubling X scales its variance by 4, not 2. The units of variance are squared measurement units; the units of the expectation match the original quantity.

## Worked example 2: one variable repeated versus independent copies
A package mass X has mean 100 g and variance 16 g². If a calculation uses W=3X, its mean is 300 and variance is 9(16)=144. If three independently selected package masses are added, T=X₁+X₂+X₃ has the same mean 300 but variance 3(16)=48. Their standard deviations are 12 and √48≈6.93 respectively. The smaller relative spread of the independent sum comes from averaging differing outcomes rather than tripling the same outcome. If package masses have a common batch effect, independence may be inappropriate.

## Distribution preservation
A linear transformation of a normal variable is normal, provided a≠0; a=0 produces a constant, degenerate variable. A linear combination of independent normal variables is normal with mean and variance found above. State the full distribution before standardising a probability. Sums of independent Poisson variables are Poisson: if A~Po(λ₁) and B~Po(λ₂), then A+B~Po(λ₁+λ₂). A difference of Poisson variables is not generally Poisson and can take negative values.

For independent Poisson arrivals A~Po(2) and B~Po(3), total T~Po(5), so P(T=0)=e^(-5). Equivalently, P(A=0 and B=0)=e^(-2)e^(-3)=e^(-5), checking the sum parameter. This property does not extend to 2A+B: multiplying A by 2 produces only even contributions and the resulting count distribution differs.

## A practical modelling sequence
Define the new variable explicitly, including signs and coefficients. Write its mean using linearity. Write its variance only after recording the independence assumption. Identify whether normal or Poisson preservation applies. Take a square root to get SD before standardisation. Finally translate the requested comparison into an inequality for the new variable. For “X exceeds Y by at least 3”, use D=X-Y and D≥3, not D≥0.

## Common errors
Do not add standard deviations; add independent variances and then take the square root. Negative coefficients are squared in variance formulas. The same symbol X always denotes the same random quantity unless independent copies are explicitly introduced. An unchanged mean does not imply an unchanged risk. Explain the source of independence in the context instead of treating every distinct name as independent automatically.`,[
 q('X has mean 5, variance 2. Find these for 3X-4.','Mean 11; variance 9×2=18.'),
 q('Independent X,Y have variances 4,9. Find Var(X-Y).','4+9=13.'),
 q('Independent X~N(10,4),Y~N(6,1). State X+2Y.','N(22,8), because mean 10+12=22 and variance 4+4=8.'),
 q('Independent A~Po(1.5),B~Po(2.5). State A+B.','Po(4).')
 ],[card('Does subtracting independent variables subtract their variances?','No; squared coefficients make variances add.'),card('What is Var(aX+b)?','a²Var(X).'),card('How do independent Poisson sums behave?','They remain Poisson, with parameters added.')]),
 unit('s2-continuous','A Level Paper 6 · 6.3 Continuous random variables',25,['9709 6.3: density normalisation, interval probabilities, moments, median and percentiles'],`
## A density is not a point probability
A continuous variable assigns probabilities to intervals through a probability density f(x). The density must be non-negative and its total integral over the support must be 1. P(a<X<b)=∫ₐᵇf(x)dx, with the interval restricted to the support. The probability at any one exact value is zero, so strict and inclusive endpoints give the same result. A density height may exceed 1; it is area, not height, that is constrained to be a probability.

State where the density is zero as well as where its formula applies. Normalisation determines an unknown coefficient. If the support is unbounded, evaluate the limit of the integral at infinity rather than substituting infinity as if it were an ordinary number. Check existence of moments separately: a density can have finite total area but an infinite expectation or variance. The required models in this lesson use single-interval supports.

## Worked example 1: finding a density constant and a probability
Suppose f(x)=kx for 0≤x≤2 and zero elsewhere. Normalisation gives ∫₀²kx dx=k[x²/2]₀²=2k=1, so k=1/2. Therefore P(1<X<2)=∫₁²x/2 dx=[x²/4]₁²=1-1/4=3/4. This is larger than the probability on [0,1] because the density increases. At x=2 the density height is 1, but P(X=2)=0. A diagram of the triangle confirms total area (1/2)(base2)(height1)=1.

## Mean and variance from integrals
Expectation is E(X)=∫x f(x)dx across the entire support. The second moment is E(X²)=∫x²f(x)dx, and variance is E(X²)-[E(X)]². Do not confuse integrating the density alone with computing the mean. Multiplying by x weights the density by the value at each position. Integrating [x f(x)]² is not the second-moment formula.

## Worked example 2: moments and the median
For the same density f(x)=x/2 on [0,2], E(X)=∫₀²x²/2 dx=[x³/6]₀²=4/3. E(X²)=∫₀²x³/2 dx=[x⁴/8]₀²=2. Variance is 2-(4/3)²=2/9, and SD=√2/3. To find median m, set ∫₀ᵐx/2 dx=1/2. Then m²/4=1/2, giving m=√2 because the median must lie in [0,2]. The mean 1.333 and median 1.414 differ; neither is the density's maximum point 2.

## Percentiles and conditional intervals
The qth proportion percentile x_q satisfies area below it equal to q, with 0<q<1. For the triangular model, x_q²/4=q gives x_q=2√q. The 90th percentile is 2√0.9≈1.897. A conditional probability on a known interval is the probability of the overlap divided by the probability of the conditioning interval. For example, P(X>1.5|X>1)=[1-(1.5²/4)]/[1-(1²/4)]=(7/16)/(3/4)=7/12. The density formula does not change the conditional-probability rule.

For an infinite-support example, f(x)=2/x³ for x≥1 and zero elsewhere is non-negative and integrates to 1. Its mean is ∫₁∞2/x² dx=2. Its second moment is ∫₁∞2/x dx, which diverges, so it has no finite variance. This example is a warning against assuming every valid density has finite moments; it is not a reason to report a negative or invented variance. Write limits explicitly when applying the power or logarithm rules at infinity.

## Common errors and interpretation
Confirm normalisation before calculating moments. Include the support in every integral and reject roots for percentiles lying outside it. Median means half the probability on each side, not the midpoint of the support. The mean need not equal the most likely region's value. A continuous density can exceed 1 on a narrow interval and still be valid. Check interval probabilities lie in [0,1], and compare calculated means with the support's limits when those limits are finite.`,[
 q('Find k for f(x)=k on 2≤x≤6 and zero elsewhere.','4k=1, so k=1/4.'),
 q('For the previous uniform density, find P(3<X<5).','Length 2 times density 1/4 gives 1/2.'),
 q('For uniform X on [2,6], find mean and variance.','Mean 4; variance (6-2)²/12=4/3; this can also be derived by integrating x and x².'),
 q('For f(x)=2x on [0,1], find the median.','∫₀ᵐ2x dx=m²=1/2, so m=1/√2.')
 ],[card('What normalises a probability density?','Non-negative density and total area 1.'),card('What is P(X=c) for a continuous variable?','Zero for an exact single value.'),card('How is a median found from a density?','Set the area below m equal to 1/2 and choose m within the support.')]),
 unit('s2-estimation','A Level Paper 6 · 6.4 Sampling and estimation',26,['9709 6.4: random samples, sampling means, CLT, unbiased estimates and confidence intervals'],`
## A sample estimates a population
A population is the entire group of interest; a sample is the observed subset. A population parameter such as μ is fixed but usually unknown, while a sample statistic varies when the sample changes. Random selection helps avoid systematically favouring one part of the population. Give each population member an identifier and use random numbers or a suitable generator, rejecting out-of-range or duplicate identifiers when sampling without replacement. A volunteer-only online survey can overrepresent motivated respondents; increasing its size does not automatically remove that selection bias.

For independent observations from a population with mean μ and variance σ², the sample mean X̄ has E(X̄)=μ and Var(X̄)=σ²/n. Its standard error is σ/√n. If the population is normal, the sample mean is normal for every n. For a sufficiently large independent sample with finite variance, the central limit theorem gives an approximate normal sampling distribution for the mean, even if individual observations are not normal. It does not make the population observations themselves normal or correct biased sampling.

## Worked example 1: the sampling distribution
A population has mean 80 and SD 12. For n=36 independent observations, the sample mean has mean 80 and variance 144/36=4, so standard error 2. Assuming a normal population or a justified large-sample approximation, P(X̄>83)=P(Z>1.5)≈0.0668. Using SD 12 instead of standard error 2 would calculate a probability about an individual observation, not about the average. Quadrupling sample size halves standard error; merely doubling sample size does not halve it.

## Unbiased sample estimates
The sample mean x̄=Σx/n estimates μ. An unbiased estimate of population variance is s²=[Σx²-(Σx)²/n]/(n-1), for n>1. Dividing by n is the descriptive variance of those observed data, but is not this unbiased population-variance estimator. “Unbiased” means that averaging the estimator over repeated random samples gives the population parameter; it does not mean every realised estimate is exact. Work with unrounded totals to avoid subtractive error.

## Worked example 2: estimating from a small sample
For observations 4,6,8, the total is 18 and the square total is 116. The sample mean is 6. The unbiased variance estimate is [116-18²/3]/2=(116-108)/2=4. The descriptive variance of the three observations would instead be 8/3. These numbers answer different questions. A small sample from an unknown non-normal population does not automatically justify using a normal confidence interval with estimated variance; the large-sample condition must be considered.

## Confidence intervals for a mean
With a normal population and known variance, a 100(1-α)% confidence interval is x̄±z_(1-α/2)σ/√n. For a large sample, replace σ by s for an approximate interval when variance is unknown. A 95% interval uses approximately z=1.960. If x̄=52, known σ=10,n=100, the interval is 52±1.96(1)=[50.04,53.96]. A higher confidence level gives a wider interval; a larger sample gives a narrower one, all else equal.

The frequentist interpretation concerns the method: over repeated random samples, about 95% of intervals constructed this way contain the fixed μ. It is not a statement that 95% of individual observations lie inside this interval. The half-width is a margin of error. To target half-width h with known σ, solve n≥(zσ/h)² and round n upwards to a whole sample size.

## Confidence intervals for a proportion
For a large independent sample with observed success proportion p̂=r/n, an approximate interval is p̂±z√[p̂(1-p̂)/n]. If 120 of 200 observations are successes, p̂=0.6 and a 95% interval is 0.6±1.96√(0.24/200)≈[0.532,0.668]. The approximation is unreliable with very small success or failure counts and can give endpoints outside [0,1]. Report those limitations rather than silently treating every sample as large enough.

## Common errors
Standard error uses √n, not n. State whether variance is known or estimated and whether normality is exact or approximate. A confidence interval is for a parameter, not a prediction interval for one person. Round required sample size upward. Separate random sampling from a random assignment in an experiment; they answer different design questions.`,[
 q('A population has variance 25. What is Var(X̄) for n=100 independent observations?','25/100=0.25; standard error 0.5.'),
 q('For n=5, Σx=20,Σx²=90, find the unbiased variance estimate.','[90-400/5]/4=10/4=2.5.'),
 q('Known σ=4,n=64,x̄=10. Give a 95% mean interval.','10±1.96(4/8)=10±0.98, so [9.02,10.98].'),
 q('How does quadrupling independent sample size affect standard error?','It halves standard error, since it is proportional to 1/√n.')
 ],[card('What is the variance of a sample mean?','σ²/n for independent identically distributed observations.'),card('Why is n-1 used in an unbiased variance estimate?','It corrects the downward average bias from estimating the mean with the same sample.'),card('What does 95% confidence refer to?','The long-run coverage of the interval construction method across repeated random samples.')]),
 unit('s2-tests','A Level Paper 6 · 6.5 Hypothesis tests',27,['9709 6.5: null and alternative hypotheses, binomial/Poisson/mean tests, critical regions and errors'],`
## Test a specified claim against evidence
The null hypothesis H₀ specifies a parameter value; H₁ describes the proposed departure. A one-tailed alternative gives a direction, such as p>0.2, and a two-tailed alternative asks for any difference, p≠0.2. Choose the direction from the question before examining results. The significance level α is the planned upper limit on the probability of rejecting a true H₀. A critical region consists of outcomes sufficiently unlikely under H₀. Calculate probabilities using the null parameter, not a sample estimate that would move the reference model toward the observed result.

An exact discrete test may have actual significance below α because a whole integer outcome must enter the rejection region. For two-tailed discrete classroom tests, allocate α/2 to each specified tail and choose integer boundaries whose probabilities do not exceed the allocation. More advanced exact two-sided conventions exist; state the tail rule being used. A p-value is a probability of results at least as extreme under H₀, not the probability that H₀ is true.

## Worked example 1: a one-tailed binomial test
Ten independent trials give eight successes. Test H₀:p=0.5 against H₁:p>0.5 at 5%. Under H₀, X~B(10,0.5). The upper-tail probability at eight is [10C8+10C9+10C10]/2^10=(45+10+1)/1024=56/1024≈0.05469. This exceeds 0.05, so do not reject H₀. The critical region is X≥9 because its probability is (10+1)/1024≈0.01074≤0.05, while including 8 would exceed the level. There is insufficient evidence that success probability has increased; this is not proof it is unchanged.

## Worked example 2: a Poisson-rate test
An event count normally has mean 2 per interval, but five are observed in one comparable interval. Test H₀:λ=2 against H₁:λ>2 at 5%. Under H₀, P(X≥5)=1-e^(-2)[1+2+2²/2!+2³/3!+2⁴/4!]. The bracket is 7, so the probability is 1-7e^(-2)≈0.05265. Do not reject at 5%. The critical region begins at 6: P(X≥6)=1-e^(-2)[7+2⁵/5!]≈0.01656. Counting more events suggests an increase but the specific significance decision requires the calculated null tail, not intuition.

## Tests for a population mean
With a normal population and known variance, or a justified large-sample approximation, standardise z=(x̄-μ₀)/(σ/√n). If variance is estimated from a large sample, use s in the denominator and label the test approximate. For a two-sided 5% test, reject when |z|>1.960; for a right-sided 5% test, reject when z>1.645. The critical values differ because the same total significance is placed in different tails.

For H₀:μ=50,H₁:μ>50, known σ=10,n=100 and x̄=52, z=(52-50)/1=2. Its right-tail probability is about 0.02275, so reject at 5%. Conclude there is evidence the population mean exceeds 50 in the measurement context. A small unknown-variance sample would normally require methods beyond this syllabus unit's normal/large-sample assumptions; do not apply the same rule indiscriminately.

## Type I and Type II errors
A Type I error rejects a true H₀. Its probability is the test's actual significance. A Type II error does not reject H₀ when a particular alternative parameter is true; its probability depends on that alternative. For the binomial critical region X≥9, if true p=0.8, Type II probability is P(X≤8)=1-[10(0.8)^9(0.2)+(0.8)^10]≈0.62419. Power is 1 minus that probability, about 0.37581. A small test can have low power even when it controls false rejections.

## Common errors and conclusions
Write hypotheses in parameter notation, include the context and specify level and tails. Equality belongs in H₀. Use “do not reject” rather than “accept as proven”. Check that cumulative tails include the observed integer. Distinguish planned 5% from an exact discrete region's smaller actual significance. Calculate Type II error under the stated alternative distribution, not under H₀.`,[
 q('For H₀:p=0.3 versus H₁:p<0.3, which tail is relevant?','The lower tail of the success count under the null binomial model.'),
 q('Known σ=6,n=36,μ₀=20,x̄=22. Find z.','Standard error 1; z=(22-20)/1=2.'),
 q('In a two-sided 5% normal test, does z=1.8 reject H₀?','No; |1.8|<1.960. A one-sided 5% test has a different cutoff.'),
 q('What is a Type II error?','Not rejecting a false H₀; its probability must be evaluated at a specified alternative parameter.')
 ],[card('What parameter is used for null-model probabilities?','The value specified by H₀.'),card('What is a Type I error?','Rejecting H₀ when it is true.'),card('Why may a discrete test have significance below 5%?','Integer critical boundaries may prevent including another outcome without exceeding 5%.')])
];
const igcse=[
 unit('ig-number','IGCSE Domain 1 · Number',1,['0580 C/E1.1–1.18: number systems, sets, arithmetic, indices, accuracy, ratio, rates, percentages, time, money and surds'],`
## Core: numbers, sets and exact arithmetic
Integers include negative whole numbers, zero and positive whole numbers. A prime has exactly two positive factors; 1 is not prime. A rational number is a ratio of integers with nonzero denominator; √2 is irrational. Factor integers into primes to find HCF using the smaller common prime powers and LCM using the larger powers. For 24=2³×3 and 36=2²×3², HCF=12 and LCM=72. A reciprocal of nonzero a is 1/a.

For sets, union means membership in either set and intersection in both. Complement is taken within the stated universal set. Fill a Venn diagram's overlap first, then subtract it from totals. Core uses two sets; Extended also uses three and subset notation. In a three-set diagram, fill the triple overlap before pair-only regions to avoid counting it several times.

Convert fractions to decimals by division and to percentages by multiplying by 100. To add fractions, use a common denominator; to divide, multiply by the divisor's reciprocal. Multiplication/division precede addition/subtraction, with equal-priority operations taken left to right. Brackets around a negative base matter: (-3)²=9 but -3²=-9. For nonzero a, a⁰=1,a^(-n)=1/a^n; multiply same-base powers by adding indices and divide by subtracting them.

## Core: scale, accuracy and practical quantities
Standard form is A×10^n with 1≤A<10 for positive numbers. For multiplication, multiply mantissas and add powers, then renormalise: (3×10⁴)(4×10^-2)=12×10²=1.2×10³. Round using the next digit; significant figures begin at the first nonzero digit. Estimate by simplifying values before calculating. A measurement rounded to the nearest unit u lies from displayed value minus u/2, inclusive, to displayed value plus u/2, exclusive under usual positive-value rounding.

To divide a total in ratio a:b, divide by a+b, then multiply by each part. A rate is quantity per specified unit. Average speed is total distance divided by total time, including any stops required by the context. Convert 2 hours 30 minutes to 2.5 hours, not 2.30. Calculate timetable differences across midnight and adjust time-zone offsets before comparing clocks. For a stated exchange rate, track units: 1 currency-A unit=1.2 currency-B units means multiply A by 1.2 to get B; reverse conversion divides. A percentage change uses the original amount as its base: change/original×100%. Core simple interest adds Prn/100 to principal P; compound interest gives P(1+r/100)^n, with rate and n using matching periods.

## Worked example 1: ratio and percentages
Share 560 in ratio 3:5. Eight parts give 70 per part, so shares are 210 and 350; their sum checks the original total. Now use an Extended reverse-percentage method: a price after a 20% discount is 64. The original is not 64 plus 20% of 64: the discounted value is 0.8 times the original. Therefore original=64/0.8=80. For a later 10% increase, 64×1.1=70.4. Successive percentage changes multiply their factors; +20% followed by -20% gives factor 1.2×0.8=0.96, not no change.

## Worked example 2: bounds on a rate, Extended application
Distance is 120 km rounded to the nearest kilometre and time is 2.0 hours rounded to the nearest tenth. Thus 119.5≤d<120.5 and 1.95≤t<2.05. The lower limiting speed is 119.5/2.05≈58.2927 km/h and upper limiting speed is 120.5/1.95≈61.7949 km/h. A smaller numerator and larger denominator give the lower bound. Core identifies individual bounds; Extended combines them in calculations such as this one.

## Extended: recurring decimals, roots and growth
For x=0.272727..., subtract x from 100x: 99x=27, giving x=3/11. Fractional indices represent roots: a^(m/n)=(n√a)^m where real-defined. Simplify surds by extracting square factors, such as √72=6√2; rationalise 1/√3 as √3/3 and 1/(√3-1) as (√3+1)/2. Extended exponential growth/depreciation generalises the repeated multiplier to P(1±r/100)^n in other models such as population or asset value. These methods extend the Core pathway.

## Common errors
Use exact values during working and round the final answer. Check money formatting, time units, original percentage bases and whether an upper bound is included. Calculator access changes between papers; practise arithmetic and exact roots without relying on a device.`,[
 q('Find HCF and LCM of 18 and 30.','18=2×3²,30=2×3×5; HCF=6,LCM=90.'),
 q('Find an original price if a 15% increase gives 230.','1.15P=230, so P=200.'),
 q('Evaluate 27^(2/3) and simplify √50.','27^(2/3)=3²=9; √50=5√2.'),
 q('A length is 8.4 cm to the nearest 0.1 cm. Give its bounds.','8.35≤length<8.45 cm.')
 ],[card('How do you reverse a percentage change?','Divide the final amount by the multiplier applied to the original.'),card('How do squared and cubed units scale?','Square or cube the linear conversion factor.'),card('What is an upper speed bound for positive distance and time?','Upper distance bound divided by lower time bound.')]),
 unit('ig-algebra','IGCSE Domain 2 · Algebra and graphs',2,['0580 C/E2.1–2.13: expressions, equations, inequalities, sequences, proportion, graph interpretation, differentiation and functions'],`
## Core: manipulate expressions and preserve equality
A letter represents a number; substitute negative values using brackets. Collect like terms only when their variable parts match: 3x+2x=5x, while 3x+2x² cannot be combined. Expand by multiplying every term in one bracket by every term in the other. Factorising reverses expansion; remove the greatest common factor fully. For example, 6x²-9x=3x(2x-3). Index rules apply to like bases, including negative integer powers, with nonzero-base restrictions.

Solve an equation by performing the same reversible operation on both sides. Rearrange a formula by isolating the requested variable before substituting numbers. Linear simultaneous equations can use elimination or substitution. For inequalities, reverse the symbol when multiplying or dividing by a negative number; a strict endpoint is shown with an open circle on a number line. In a two-variable region, draw each boundary and test a point to identify the appropriate half-plane; Extended uses solid inclusive and broken strict boundaries, shading unwanted regions unless directed otherwise.

## Worked example 1: simultaneous equations
Solve 2x+y=7 and x-y=2. Adding eliminates y: 3x=9, so x=3. Substitute into x-y=2 to get y=1. Both original equations check: 6+1=7 and 3-1=2. A correct x without its paired y is incomplete. If a formula is A=πr² and r is a positive length, making r the subject gives r=√(A/π), with the positive root selected by context.

## Core: sequences and practical graphs
A linear sequence with difference d has nth term a+(n-1)d. For 5,8,11,... the term is 3n+2. Test n=1 and another index. A distance-time graph's gradient gives speed; a horizontal section means no change in distance. A speed-time graph's gradient gives acceleration and its area gives distance. For a constant 6 m/s over 10 seconds, area is 60 m; for a linear rise from 0 to 6 over 10 seconds, triangular area is 30 m. Conversion graphs require reading the correct axes and units.

## Extended: equations and algebraic fractions
Factor a quadratic to use the zero-product rule, or complete the square, or apply x=(-b±√(b²-4ac))/(2a). Complete-square form locates a parabola's turning point. Solve one-linear/one-nonlinear simultaneous equations by substitution. For rational expressions, factor before cancelling common factors; do not cancel terms across addition. Thus (x²-4)/(x-2)=x+2 only when x≠2. An equation with denominators needs their zero restrictions checked before and after clearing fractions.

## Worked example 2: a quadratic and a turning point
Solve x²-6x+5=0. Factoring gives (x-1)(x-5)=0, so x=1 or 5. The related curve y=x²-6x+5=(x-3)²-4 has vertex (3,-4), axis x=3 and upward opening. By Extended differentiation, dy/dx=2x-6, zero at x=3; it is negative to the left and positive to the right, confirming a minimum. The derivative power rule here is d(ax^n)/dx=anx^(n-1) for the syllabus's non-negative integer powers and short sums.

## Extended: proportion, functions and graph families
Direct proportion y∝x^n means y=kx^n; inverse proportion means y=k/x^n. Use one known pair to determine k before solving another. A quadratic sequence's constant second difference can identify its n² coefficient; cubic and exponential patterns need corresponding rules, checked against multiple terms. Graphs include lines, quadratics, cubics, reciprocals and exponentials. Mark roots, symmetry, turning points and asymptotes rather than joining a table across an excluded input.

A function gives one output per input. For f(x)=2x+3, solving y=2x+3 gives inverse f⁻¹(x)=(x-3)/2. If g(x)=x², then gf(x)=g(f(x))=(2x+3)²; composition is not multiplication. Distinguish domain from range and inverse notation from reciprocal notation. For reciprocal y=1/x, both axes are asymptotes and x=0 is excluded. For y=2^x, the range is positive and y=0 is a horizontal asymptote.

## Common errors
Verify equations in their original form, write complete coordinate pairs, use the correct inequality sign and identify which operation a graph represents. A graphical root is approximate; an exact algebraic answer should remain exact unless rounding is requested.`,[
 q('Expand (2x-3)(x+4).','2x²+8x-3x-12=2x²+5x-12.'),
 q('Solve 5-2x>11.','-2x>6; dividing by -2 gives x<-3.'),
 q('If y∝x² and y=12 at x=2, find y at x=5.','k=12/4=3, so y=3(25)=75.'),
 q('Find f⁻¹ for f(x)=3x-4.','From y=3x-4, x=(y+4)/3; inverse (x+4)/3.')
 ],[card('What changes when an inequality is divided by a negative value?','The inequality direction reverses.'),card('What does area under a speed-time graph represent?','Distance travelled.'),card('What does gf(x) mean?','g(f(x)): apply f, then g.')]),
 unit('ig-coordinate','IGCSE Domain 3 · Coordinate geometry',3,['0580 C/E3.1–3.7: coordinates, line graphs, gradients, equations, parallelism, distance, midpoint and perpendicularity'],`
## Core: coordinates and straight-line graphs
The Cartesian point (x,y) locates a position x units horizontally from the origin and y units vertically. Negative x means left and negative y means down. Read axes and scale before plotting; a grid square need not represent one unit. Coordinates are ordered, so (2,-3) differs from (-3,2). A point on the x-axis has y=0 and a point on the y-axis has x=0.

In y=mx+c, m is gradient and c is y-intercept. A positive gradient rises from left to right, a negative one falls and zero gradient is horizontal. On a grid, gradient is vertical change divided by horizontal change. Choose two sufficiently separated points on the line to reduce reading error, and use a large right-angled gradient triangle. Keep subtraction directions consistent. A vertical line has equation x=k and no finite gradient; it cannot be represented as y=mx+c with a real finite m.

To draw y=-2x+5, compute at least two points, such as (0,5) and (2,1), plot them accurately and join with a ruler. A third point such as (1,3) checks the line. To obtain an equation from a graph, read c and calculate m; if a known point is available, substitute it to check the intercept. Parallel non-vertical lines share m, while different intercepts keep them distinct.

## Worked example 1: a parallel line
Find the line through (2,-1) parallel to y=3x+7. Parallelism gives m=3. Use y=3x+c and substitute the point: -1=3(2)+c, so c=-7. The equation is y=3x-7. Check the point gives -1 and compare gradients 3 and 3. An intercept does not need to match the given line; matching both gradient and intercept would describe the same line rather than the requested different parallel one.

## Extended: formulas from two given points
For A(x₁,y₁),B(x₂,y₂), calculate gradient (y₂-y₁)/(x₂-x₁) when x₂≠x₁. The midpoint averages each coordinate: ((x₁+x₂)/2,(y₁+y₂)/2). Distance comes from Pythagoras: √[(x₂-x₁)²+(y₂-y₁)²]. Differences must be squared separately before being added. The point-gradient equation y-y₁=m(x-x₁) starts a line directly from a point and gradient, then can be rearranged into the requested fully simplified form.

For a line ax+by=c with b≠0, rearrange to y=-(a/b)x+c/b to identify gradient and y-intercept. If b=0, the line is vertical. Non-vertical perpendicular lines with nonzero gradients satisfy m₁m₂=-1. A horizontal and vertical line are the special perpendicular pair. Do not use the negative reciprocal without checking those cases.

## Worked example 2: distance and perpendicular bisector
Let A=(-2,1),B=(4,9). Differences are 6 and 8, giving distance √(36+64)=10. The midpoint is M=(1,5) and AB's gradient is 8/6=4/3. The perpendicular bisector has gradient -3/4 and passes through M, so y-5=-(3/4)(x-1), or 3x+4y=23. Check M: 3+20=23. To verify its geometric meaning, the point (5,2) lies on it because 15+8=23. Its squared distances from A and B are 7²+1²=50 and 1²+(-7)²=50, so it is equidistant as required.

## Intersections and reading an answer
Two line equations meet where both hold. Graphically, read the common point; algebraically, solve simultaneous equations. For y=2x+1 and y=-x+7, equate 2x+1=-x+7, giving x=2 and y=5. State the point (2,5), not just x=2. Parallel distinct lines have no intersection; identical equations describe infinitely many shared points. A graph drawn at a coarse scale supports only appropriate accuracy, so do not infer many decimal places from a sketch.

## Common errors
Gradient is rise divided by run, not the reverse. Subtract both coordinates in the same order. An intercept is a coordinate value, not the point at which x equals that value. Keep exact fractional gradients to avoid an inaccurate final line. In distance calculations, the sign of a difference disappears after squaring; in gradient calculations it does not. Check every derived equation with its given point and geometric condition.`,[
 q('Find the line gradient through (1,4) and (5,-2).','(-2-4)/(5-1)=-6/4=-3/2.'),
 q('Find midpoint and length between (0,0) and (6,8).','Midpoint (3,4); length 10.'),
 q('Find gradient and y-intercept of 2x+5y=10.','y=-(2/5)x+2; gradient -2/5,y-intercept 2.'),
 q('Find a line through (0,3) perpendicular to y=2x-1.','Gradient -1/2, so y=-x/2+3.')
 ],[card('What is a midpoint?','The coordinate-wise average of the two endpoints.'),card('What do parallel non-vertical lines share?','The same gradient.'),card('What equation describes a vertical line?','x=k, with no finite gradient.')])
];
igcse.push(
 unit('ig-geometry','IGCSE Domain 4 · Geometry',4,['0580 C/E4.1–4.8: language, construction, scale, bearings, similarity, symmetry, angles and circle theorems'],`
## Core: describe a diagram precisely
A vertex is a corner; an edge joins vertices; a face is a surface of a solid. Parallel lines remain the same distance apart and perpendicular lines meet at 90°. An acute angle is below 90°, an obtuse angle between 90° and 180°, and a reflex angle between 180° and 360°. In angle ABC, B is the vertex. Triangles may be equilateral, isosceles, scalene or right-angled. Distinguish a rhombus's equal sides from a rectangle's right angles and a parallelogram's paired parallel sides.

Circle vocabulary matters: a radius joins centre to circumference, a diameter is a chord through the centre, a chord joins circumference points and a tangent touches at one point. A sector is bounded by radii and an arc, whereas a segment is bounded by a chord and an arc. Recognise nets by checking which edges meet when folded; a visually plausible arrangement can overlap or leave a face missing.

For a side-side-side construction, draw one side, then compass arcs centred at its endpoints with radii equal to the other two sides. Their intersection locates the third vertex. Join with a ruler and retain construction arcs as evidence. Check the triangle inequality before constructing: the largest side must be less than the sum of the other two. A scale drawing must use one stated scale consistently, converting all lengths into matching units first.

## Core: angles, bearings and similarity
Angles at a point sum to 360°, on a straight line to 180°, in a triangle to 180° and in a quadrilateral to 360°. Vertically opposite angles are equal. For parallel lines, corresponding and alternate angles are equal and co-interior angles sum to 180°. Give the named reason at each step. A polygon's interior-angle sum is (n-2)180°; a regular polygon has each exterior angle 360°/n and interior angle 180°-360°/n.

Bearings are clockwise from north and written with three digits, such as 065°. Reverse a bearing by adding or subtracting 180° and reduce to a full-turn range. Similar shapes share corresponding angles and proportional lengths; congruent shapes also have equal corresponding lengths. A line of symmetry reflects a shape onto itself. Rotational symmetry order counts matching positions in one full turn; a non-square rectangle has order 2 and two reflection axes.

## Worked example 1: a polygon and a bearing
A regular polygon has exterior angle 24°. The number of sides is 360/24=15, and each interior angle is 180-24=156°. Its interior-angle total is 15(156)=2340°, agreeing with (15-2)180°. If B lies on bearing 065° from A, the bearing of A from B is 245°, because reversing direction adds 180°. Measure from north at the new starting point; subtracting from 360° would describe a different reflection rather than the return direction.

## Worked example 2: similar solids, Extended
Two similar solids have corresponding lengths 4 and 10, so the larger linear scale factor is 10/4=2.5. If the small solid has surface area 48 cm², the large area is 48(2.5)²=300 cm². If small volume is 32 cm³, large volume is 32(2.5)³=500 cm³. Conversely, a volume ratio 27:8 corresponds to a linear ratio 3:2, not 27:8. Establish corresponding dimensions before selecting a ratio and square or cube it according to the measured quantity.

## Core and Extended circle reasoning
Core uses a right angle in a semicircle and a tangent perpendicular to its radius. Extended adds: a centre angle is twice the circumference angle standing on the same arc; angles in the same segment are equal; opposite angles in a cyclic quadrilateral sum to 180°; and the tangent-chord angle equals the angle in the opposite segment. Extended also uses equal chords equidistant from the centre, a chord's perpendicular bisector passing through the centre, and equal tangents from one external point.

For a cyclic quadrilateral ABCD with angle ABC=112°, opposite angle ADC=68°, using supplementary opposite angles. If an angle at the circumference is 37° and the corresponding centre angle stands on the same arc, the centre angle is 74°. The words “same arc” prevent choosing the reflex centre angle or a different chord by mistake.

## Common errors
Do not infer parallelism, equal lengths or a right angle just because a sketch looks that way. Use markings or stated conditions. Match corresponding sides in similar shapes. Separate two-dimensional lines of symmetry from a solid's planes or axes of symmetry. Label each angle calculation with its geometric reason.`,[
 q('Find each interior angle of a regular hexagon.','180°-360°/6=120°.'),
 q('Reverse bearing 230°.','230°-180°=050°.'),
 q('Similar lengths have ratio 2:3. What are area and volume ratios?','Areas 4:9; volumes 8:27.'),
 q('A cyclic quadrilateral has one angle 83°. Find its opposite angle.','180°-83°=97°, because opposite cyclic angles are supplementary.')
 ],[card('How is a bearing measured?','Clockwise from north, using three digits.'),card('How does area scale under similarity?','By the square of the linear scale factor.'),card('What connects opposite angles of a cyclic quadrilateral?','They sum to 180°.')]),
 unit('ig-mensuration','IGCSE Domain 5 · Mensuration',5,['0580 C/E5.1–5.5: units, plane areas, circles, sectors, surfaces, volumes and compound shapes'],`
## Core: choose the quantity and its units
Perimeter is the length of a boundary, area measures a two-dimensional region, surface area measures exposed faces and volume measures three-dimensional space. Their units are respectively length, squared length and cubed length. Convert before combining measurements. Since 1 m=100 cm, 1 m²=10000 cm² and 1 m³=1000000 cm³. Also 1 litre=1000 cm³ and 1 ml=1 cm³. Converting an area by only 100 or a volume by only 10000 applies the wrong dimensional factor.

Rectangle area is lw, triangle area bh/2, parallelogram area bh and trapezium area (a+b)h/2 for parallel sides a,b. The height is perpendicular to the base, not a sloping side. Split compound shapes into non-overlapping parts or subtract a cut-out from a containing shape. Perimeter follows exposed edges only; internal shared edges do not count. Circle circumference is 2πr and area πr²; diameter is 2r. Leave answers in terms of π when requested.

## Worked example 1: a sector and its boundary
A sector has radius 6 cm and angle 120°. Its fraction of a complete circle is 120/360=1/3. Arc length is (1/3)(2π·6)=4π cm, and area is (1/3)(π·36)=12π cm². Its perimeter includes both straight radii, giving 12+4π cm. Core uses sector angles that are factors of 360°; Extended handles general angles and major sectors. For a major sector associated with 120°, use 240°, not an unchanged minor-sector area. A sector is not a circular segment.

## Core: volumes and surface areas
A prism has a uniform cross-section: volume is cross-sectional area times length. A cylinder has volume πr²h and curved surface area 2πrh; a closed cylinder also includes two circular ends. A pyramid has volume base area times perpendicular height divided by 3. A cone has volume πr²h/3 and curved surface area πrl, where l is slant height. A sphere has volume 4πr³/3 and surface area 4πr². A cuboid has volume lwh and total surface area 2(lw+lh+wh).

Distinguish slant height from perpendicular height in a cone: for a right circular cone, l²=r²+h². A pyramid's sloping triangular faces use their own perpendicular face heights in area calculations. A net can make exposed surfaces explicit. A container without a lid omits that top face; an opening is not automatically counted as a solid surface.

## Worked example 2: a cone with a hemisphere
A solid consists of a cone on a hemisphere, sharing a circular base of radius 3 cm. The cone's perpendicular height is 4 cm, so its slant height is √(3²+4²)=5 cm. Total volume is cone  π(3²)(4)/3=12π plus hemisphere (1/2)(4π(3³)/3)=18π, giving 30π cm³. The exposed area is cone curved area π(3)(5)=15π plus hemisphere curved area (1/2)(4π(3²))=18π, giving 33π cm². The shared circular base is internal and contributes no exposed area. Adding a base disc would overcount.

## Extended: frustums and removed regions
A cone frustum can be found by subtracting a small cone from a similar full cone. First use similarity to recover missing heights or slant lengths. Suppose a full cone has radius 6 and height 12, while the removed small cone has radius 2. Its height is 12(2/6)=4, leaving frustum height 8. Volume is (π/3)[6²(12)-2²(4)]=(416π)/3. For surface area, subtract curved cone areas and add the top and bottom discs only if they are exposed. Matching radii alone is insufficient when recovering slant height.

The same subtractive method handles drilled holes: remove the hole's volume, but include its newly exposed inner wall if total surface area is requested. A hemisphere's total area including its flat base is 3πr², whereas its curved area is 2πr². State which interpretation is being used.

## Common errors and checks
Draw or describe every boundary before calculating. Do not use diameter as radius or slant length as vertical height. Preserve π and unrounded square roots through intermediate steps. A volume difference should be positive when removing a smaller solid; if it is not, recheck correspondence and units. Use magnitude estimates to catch a misplaced power or conversion factor.`,[
 q('Convert 0.03 m² to cm².','0.03×10000=300 cm².'),
 q('Find area of a trapezium with parallel sides 5,9 and height 4.','(5+9)4/2=28 square units.'),
 q('Find volume and closed surface area of a cylinder r=2,h=5.','Volume 20π; surface area 2π(2)(5)+2π(2²)=28π.'),
 q('Find total surface area of a hemisphere of radius 4, including its flat base.','Curved area 2π(4²) plus base π(4²)=48π square units.')
 ],[card('What height belongs in a triangle area formula?','The perpendicular height to the chosen base.'),card('What is a prism volume?','Uniform cross-sectional area times length.'),card('Which surfaces count in a compound solid?','Only exposed surfaces; internal shared faces are omitted.')]),
 unit('ig-trigonometry','IGCSE Domain 6 · Trigonometry',6,['0580 C/E6.1–6.6: Pythagoras, right triangles, exact values, graphs, sine/cosine rules and 3D'],`
## Core: identify the right triangle first
In a right triangle, the hypotenuse is opposite the right angle and is the longest side. Pythagoras gives a²+b²=c², where c is the hypotenuse. To find a shorter side, subtract its partner's square from c² before taking the square root. The theorem does not directly apply to an arbitrary non-right triangle. A diagram may contain a useful right triangle after a perpendicular is added.

Relative to an acute angle θ, sinθ=opposite/hypotenuse, cosθ=adjacent/hypotenuse and tanθ=opposite/adjacent. Label sides relative to the requested angle, then choose the ratio containing the known and unknown lengths. To find an angle, use the corresponding inverse function. These inverse functions return an angle, not a reciprocal. Use degrees for this syllabus and round final angles as directed, generally to one decimal place for numerical angles.

## Worked example 1: height from an angle
A point is 20 m horizontally from a vertical building. Its angle of elevation to the roof is 35°, with both ground points at the same level and eye height ignored. The right triangle has opposite height h and adjacent 20, so tan35°=h/20. Therefore h=20tan35°≈14.0042 m, or 14.0 m to three significant figures. If the instrument is 1.5 m above ground, add that height afterwards, giving approximately 15.5 m. The viewing line is the hypotenuse, not the measured horizontal distance. Angles of depression are measured from a horizontal line at the observer.

## Extended: exact values and full-turn graphs
The exact sine/cosine values at 0°,30°,45°,60°,90° follow from standard triangles and the axes of the unit circle. For example, sin30°=1/2, cos30°=√3/2 and sin45°=cos45°=√2/2. Tangent is their ratio, so tan30°=1/√3 and tan60°=√3; tan90° is undefined. Sine and cosine have period 360° and range [-1,1]. Tangent has period 180° and asymptotes at 90° and 270° in a complete turn.

For sinx=1/2 on 0°≤x≤360°, the solutions are 30° and 150°, using positive sine in the first and second quadrants. For cosx=-1/2, they are 120° and 240°. The calculator's principal inverse value must be supplemented using the graph and quadrant signs. Mark endpoints and asymptotes in a sketch instead of drawing a line through an undefined tangent value.

## Extended: non-right triangles
Opposite sides and angles share labels a,A; b,B; c,C. The sine rule a/sinA=b/sinB=c/sinC is useful with an opposite side-angle pair. The cosine rule c²=a²+b²-2ab cosC is useful with two sides and their included angle or all three sides. Triangle area is ab sinC/2 for the included angle C. These formulas require correctly paired labels; an angle somewhere in the triangle is not automatically the included angle.

## Worked example 2: cosine rule and area
Two sides have lengths 7 cm and 9 cm with included angle 60°. The opposite side satisfies c²=49+81-2(7)(9)cos60°=130-63=67, so c=√67≈8.19 cm. The area is (1/2)(7)(9)sin60°=63√3/4≈27.3 cm². The new side lies between 9-7=2 and 9+7=16, passing the triangle-inequality check. Using 7×9×sin60° without the factor 1/2 would double the area.

## Extended: ambiguity and three dimensions
When sine-rule data give sinB=s, both B=sin⁻¹s and 180°-sin⁻¹s are candidates; reject any making the triangle's angle sum exceed 180°. This is the ambiguous side-side-angle case. For a cuboid with perpendicular edges 3,4,12, the base diagonal is √(3²+4²)=5 and space diagonal is √(5²+12²)=13. The angle between the space diagonal and the base plane is the angle with its projection, the base diagonal: tanθ=12/5, so θ≈67.4°. The angle with a vertical edge would be a different angle.

## Common errors
Use the hypotenuse label only in a right triangle. Set calculator mode before calculating. Do not round a base diagonal before using it in a second triangle. For bearings or elevation diagrams, draw the relevant north or horizontal lines. Investigate both sine-rule angle candidates when the geometry permits ambiguity and check the final triangle's angle sum.`,[
 q('A right triangle has hypotenuse 13 and one shorter side 5. Find the other.','√(169-25)=12.'),
 q('Find tan45° and cos60° exactly.','tan45°=1; cos60°=1/2.'),
 q('Solve 2cosx+1=0 for 0°≤x≤360°.','cosx=-1/2, so x=120° or 240°.'),
 q('Find a triangle area for sides 8,10 with included angle 30°.','(1/2)(8)(10)sin30°=20 square units.')
 ],[card('When is the cosine rule especially useful?','With two sides and their included angle, or with all three sides.'),card('What creates the sine-rule ambiguous case?','An angle and its supplement can have the same sine and both may form valid triangles.'),card('What defines a line-plane angle?','The angle between the line and its perpendicular projection onto the plane.')]),
 unit('ig-transformations','IGCSE Domain 7 · Transformations and vectors',7,['0580 C/E7.1–7.4: reflections, rotations, enlargement, translation and vector geometry'],`
## Core: a complete description names every parameter
A reflection needs its mirror line; a rotation needs centre, angle and direction; an enlargement needs centre and scale factor; and a translation needs its vector. Saying only “a rotation” or “twice as big” is incomplete. Reflection, rotation and translation preserve lengths and angles, so their images are congruent. An enlargement preserves angles and scales every length by the magnitude of its factor. Use corresponding vertices and a ruler when constructing or identifying an image.

For a horizontal mirror y=k, a point's x coordinate is unchanged and its new y is 2k-y. For a vertical mirror x=k, new x is 2k-x while y is unchanged. Core uses vertical and horizontal mirror lines. A 90° anticlockwise rotation about the origin maps (x,y) to (-y,x); clockwise maps it to (y,-x), and 180° maps it to (-x,-y). For another centre, subtract the centre coordinates, rotate the displacement and add the centre back.

An enlargement centred at C sends point P to P′ with displacement CP′=k CP. With k>1 the image is larger; with 0<k<1 it is smaller and lies between C and P. Translation by (a,b) sends (x,y) to (x+a,y+b). The upper vector component is horizontal and lower vertical. A negative component moves left or down rather than indicating a negative length.

## Worked example 1: enlargement from a specified centre
Enlarge P=(4,3) by factor 2 about C=(1,1). First find CP=(3,2). Double it to (6,4), then add C: P′=(7,5). Scaling the original coordinates to (8,6) would incorrectly use the origin as centre. To check, P′-C=(6,4)=2(P-C), and C,P,P′ are on the same straight line. For factor 1/2, the same process gives P′=(2.5,2), halfway from C toward P.

## Extended: general reflections and combined transformations
Extended permits reflection in a general straight line, negative enlargement factors and combinations. Reflection in y=x swaps coordinates: (x,y)→(y,x); in y=-x it gives (-y,-x). For a negative enlargement factor, the image lies on the opposite side of the centre. Factor -2 about the origin maps (3,1) to (-6,-2), with length doubled and direction reversed. This is an enlargement with a negative factor, not merely a reflection in one axis.

Transformations act in order. Translating by (1,0) then rotating 90° anticlockwise sends (2,1) first to (3,1), then to (-1,3). Reversing the order sends it first to (-1,2), then to (0,2). The results differ, so write intermediate coordinates. Core questions use individual transformations rather than these combinations.

## Extended: vector arithmetic and geometric reasoning
A vector represents displacement, and its magnitude is √(a²+b²). Add vectors component by component; multiplying by a scalar changes every component. If A,B have position vectors a,b, then AB=b-a. The reversed journey BA=a-b=-AB. Nonzero scalar multiples are parallel. To show three points are collinear, show two connecting vectors are scalar multiples and refer to their shared point, not just two unrelated parallel directions.

## Worked example 2: a vector proof
Let OA=a and OB=b, and let M be the midpoint of AB. Then OM=(a+b)/2. Let P lie on OA with OP=a/2 and Q lie on OB with OQ=b/2. The displacement PQ=OQ-OP=(b-a)/2=(1/2)AB. Thus PQ is parallel to AB and half its length. This explains the triangle's midpoint theorem using vectors. If a=(2,4),b=(8,0), then PQ=(3,-2), magnitude √13, while AB=(6,-4) has magnitude 2√13, checking the proof numerically.

## Ratios and checking a diagram
If AP:PB=m:n, the point P lies m/(m+n) of the way from A to B, so p=a+[m/(m+n)](b-a). For A=(0,0),B=(10,5),AP:PB=2:3 gives P=(4,2). Keep the ratio direction explicit; 2:3 does not mean two-thirds of the whole segment. A drawn image can be checked using preserved lengths for rigid motions or the correct scale ratio for enlargements.

## Common errors
State all transformation parameters, apply changes to displacement from the specified centre and distinguish a vector from its positive magnitude. Negative enlargement factors reverse direction; fractional factors reduce length. Do not combine coordinate subtraction orders inconsistently. A diagram supports intuition, but a vector proof needs the actual equality establishing parallelism or collinearity.`,[
 q('Reflect (3,-2) in y=1.','x stays 3; y′=2(1)-(-2)=4, giving (3,4).'),
 q('Rotate (2,5) by 90° clockwise about the origin.','(5,-2).'),
 q('Enlarge (3,4) by factor -1 about (1,1).','Displacement (2,3) becomes (-2,-3); image (-1,-2).'),
 q('If A=(1,2),B=(7,10), find AB and its magnitude.','AB=(6,8), magnitude 10.')
 ],[card('What specifies a rotation completely?','Centre, angle and clockwise or anticlockwise direction.'),card('What does a negative enlargement factor do?','It places the image on the opposite side of the centre and scales lengths by its magnitude.'),card('How can vectors establish collinearity?','Show connecting vectors from a shared point are nonzero scalar multiples.')]),
 unit('ig-probability','IGCSE Domain 8 · Probability',8,['0580 C/E8.1–8.4: single and combined events, relative frequency, expected frequency and conditioning'],`
## Core: probabilities describe uncertainty
A probability lies between 0 and 1. Zero describes an impossible event and 1 a certain event. For equally likely outcomes, probability is favourable outcomes divided by total outcomes. A fair die has six equally likely faces, so the chance of an even number is 3/6=1/2. Equally likely must be justified; a spinner with unequal sector angles does not make its labelled sectors equally likely. The probability of an event not occurring is 1 minus the event probability.

Probabilities may be fractions, decimals or percentages. If an outcome has probability 0.3, it is not guaranteed to occur exactly three times in every ten trials. Its expected frequency in N comparable trials is Np. Relative frequency is observed count divided by trial count and estimates a probability. More trials often make the estimate more stable when conditions remain the same, but observed results do not make a biased device fair or prove exact probabilities.

## Sample spaces and Venn diagrams
A sample-space diagram lists possibilities systematically. With two dice, use a 6 by 6 grid of ordered face pairs. Its 36 cells are equally likely under independent fair throws, while their sums are not. A Venn diagram separates overlap from event-only regions. Fill the overlap first and subtract from each total. Core uses two-set diagrams. “A or B” includes the overlap; adding event totals without subtracting overlap counts those outcomes twice.

## Worked example 1: expected frequency and two dice
A spinner lands on red 42 times in 120 trials. Its relative-frequency estimate is 42/120=0.35, so an expected 0.35(200)=70 red outcomes in a further 200 comparable spins is an estimate, not a promise. For two fair dice, the sum 8 has the five ordered pairs (2,6),(3,5),(4,4),(5,3),(6,2), giving probability 5/36. Treating sums 2 through 12 as eleven equally likely categories would wrongly give 1/11.

## Core: combined events with replacement
A tree diagram records sequential outcomes. Label probabilities on branches and outcomes at their ends. Multiply along one path and add probabilities of distinct relevant paths. Every set of branches leaving a node totals 1. With replacement, returning the first item keeps the second-draw probabilities unchanged; if successive random choices are independent, the same probabilities apply after either first result. For an “at least one” question, its complement “none” can be easier to calculate.

## Worked example 2: two draws and replacement
A bag has three red and two blue counters. Draw twice, replacing the first counter and mixing again. The probability of two reds is (3/5)(3/5)=9/25. The probability of one of each is (3/5)(2/5)+(2/5)(3/5)=12/25. Two blues has probability 4/25, and all three category probabilities sum to 1. The probability of at least one red is 1-4/25=21/25. The two orders in the one-of-each calculation are distinct paths and both are needed.

## Extended: without replacement and conditional information
Without replacement, later probabilities change. In the same bag, after red the next red probability is 2/4; after blue it is 3/4. Thus two-red probability is (3/5)(2/4)=3/10. The one-of-each probability becomes (3/5)(2/4)+(2/5)(3/4)=3/5. A second-draw denominator of 5 would incorrectly ignore the removed counter. Extended also handles richer event notation and conditional probabilities from tables, trees or Venn diagrams.

Conditional information restricts which outcomes remain possible. Suppose a table contains 12 club members studying music and 8 members not studying music; among non-members there are 6 music students and 14 non-music students. Given a randomly chosen student is a club member, the music probability is 12/(12+8)=3/5, using only the club-member row. Given the student studies music, club-member probability is 12/(12+6)=2/3, a different condition and denominator. For this IGCSE topic, understanding the restricted totals is sufficient; memorising advanced conditional notation is unnecessary.

## Common errors and interpretation
Do not confuse mutually exclusive outcomes with independent successive choices. Read “exactly”, “at least” and “more than” literally. Draw all relevant tree paths and adjust counts after removal. A sample estimate is subject to chance variation, and a larger sample does not repair inconsistent experimental conditions. Check that exhaustive distinct cases sum to 1 and that no final probability lies outside [0,1].`,[
 q('An event has probability 0.27. Find its complement.','1-0.27=0.73.'),
 q('A fair die is rolled 180 times. What is expected number of sixes?','180(1/6)=30; actual count can differ.'),
 q('From 4 green and 6 yellow counters, draw twice without replacement. Find two greens.','(4/10)(3/9)=2/15.'),
 q('A table shows 7 left-handed and 13 right-handed students in a selected class. Given the class, find left-handed probability.','7/(7+13)=7/20, using the conditioning class total.')
 ],[card('What is an expected frequency?','Number of trials multiplied by the relevant probability.'),card('How does replacement affect a second draw?','It restores counts, so the second-draw probabilities remain the same after random mixing.'),card('How is conditional information used in a table?','Restrict to the specified row or column, then divide by that restricted total.')]),
 unit('ig-statistics','IGCSE Domain 9 · Statistics',9,['0580 C/E9.1–9.7: classification, summaries, charts, scatter, grouped data, cumulative frequency and histograms'],`
## Core: classify and tabulate observations
Categorical data describe labels, discrete numerical data count separate values and continuous data measure quantities that can take intermediate values. Use a tally or frequency table to summarise counts, and a two-way table to cross-classify two categories. Include units and totals. Missing values must not be silently recorded as zero. The group represented by the data determines what conclusions are justified; a survey of one class need not describe every student in a country.

The mean is total value divided by total frequency, the median is the central ordered value, the mode the most frequent value and range maximum minus minimum. For a frequency table, use Σfx/Σf for the mean; averaging the listed categories without their frequencies gives each category the wrong weight. Median location depends on cumulative counts. An extreme observation affects mean and range strongly; median may better describe a typical value in a skewed distribution.

## Worked example 1: frequency-weighted summaries
Values 1,2,3 occur with frequencies 2,3,1. There are six observations, total 1(2)+2(3)+3(1)=11 and mean 11/6≈1.83. The ordered data are 1,1,2,2,2,3, so the median is (2+2)/2=2, mode is 2 and range is 3-1=2. The unweighted average (1+2+3)/3=2 is not the mean of these data. Writing the expanded list checks the table method on a small example.

## Core: charts and scatter diagrams
Use separated bars for categories, with heights equal to frequencies. In a pie chart, a category's angle is frequency/total×360°. A pictogram needs a key, including how partial symbols represent counts. A stem-and-leaf diagram preserves individual values: order leaves and include a key. Composite bars show a total split into categories, while paired bars compare groups; labels must make the distinction clear.

A scatter diagram plots paired observations, not independent lists. Positive correlation means larger x tends to accompany larger y; negative correlation means larger x tends to accompany smaller y. Correlation does not prove causation. Draw a straight best-fit line by eye across the data with approximately balanced points on each side; it need not pass through the origin or every point. Predictions within the observed x range are interpolation; predictions outside it are extrapolation and less secure. Do not infer a useful linear relationship when the pattern is strongly curved or absent.

## Extended: grouped estimates and spread
For intervals, use class midpoints to estimate the mean, because exact observations are unavailable. The modal class is the interval with greatest frequency in a frequency table; a histogram's tallest bar instead identifies greatest density when widths differ. Quartiles divide ordered data into quarters; interquartile range is Q₃-Q₁ and describes the middle 50%. A box plot or cumulative curve can compare medians and spread with units and context. Standard deviation is taught later in AS Statistics 1 rather than being required for this IGCSE unit.

## Worked example 2: a histogram and a grouped mean
Intervals 0≤t<10,10≤t<20,20≤t<40 have frequencies 5,9,6. Their widths are 10,10,20, so frequency densities are 0.5,0.9,0.3. Histogram bar areas equal frequencies; the last bar has twice the width but a lower height. Midpoints 5,15,30 give estimated total 5(5)+9(15)+6(30)=340, so estimated mean is 340/20=17 minutes. This is approximate, since the observations inside an interval may not equal its midpoint.

## Extended: cumulative frequency and percentiles
At the upper boundaries 10,20,40, cumulative frequencies are 5,14,20. Plot these with an initial lower-bound total of zero and join with a suitable smooth curve. For N=20, the median is read at cumulative frequency 10, lower quartile at 5 and upper quartile at 15. Linear within-class interpolation gives a median estimate 10+[(10-5)/9]10≈15.6 minutes, while a drawn curve gives a reading to its own graphical precision. To estimate the proportion above a threshold, subtract its cumulative total from N and divide by N.

## Common errors and reporting
Sort before finding a median, show a stem key and label frequency-density axes correctly. Histograms for continuous intervals have touching bars; category bar charts have gaps. Compare both location and spread rather than declaring one group “better” from a mean alone. Explain sampling limits and avoid causal claims from correlation. Round estimates to the precision supported by the grouping or graph, preserving exact arithmetic during calculations.`,[
 q('Find mean, median, mode and range of 2,3,3,8.','Mean 4,median 3,mode 3,range 6.'),
 q('A category has 15 of 60 observations. Find its pie-chart angle.','(15/60)360°=90°.'),
 q('An interval width is 8 and its frequency 20. Find frequency density.','20/8=2.5.'),
 q('For N=120, which cumulative frequencies locate median and quartiles?','Median 60; lower quartile 30; upper quartile 90.')
 ],[card('Why use midpoints for a grouped mean?','Exact observations are unknown, so midpoint weighting produces an estimate.'),card('What does histogram area represent?','Frequency; height is frequency divided by class width.'),card('Does correlation establish causation?','No; association can have confounding or other explanations.')])
);
export const CAMBRIDGE_SUBJECTS = [...CAMBRIDGE_COMPUTER_SCIENCE_SUBJECTS, ...FURTHER_MATH_SUBJECTS,
 {key:'cambridge-9709-as-mathematics',examType:'A-level',name:'Mathematics 9709 · AS Pure 1 + Statistics 1',board:'Cambridge International',code:'9709',years:'2026–2027 (syllabus version 3)',sources:[{title:'Cambridge 9709 official syllabus, version 3',url:maths9709}],scope:'AS statistics pathway: eight ordered Pure 1 topics, followed by five Statistics 1 topics, for Papers 1 and 5. Original teaching, worked examples and answered practice support this named route; they are not official papers or a guarantee of examination readiness. Continue with the separate Pure 3 + Statistics 2 subject for the A Level statistical route. Pure 2 and Mechanics routes have not yet been authored. The pure-only AS combination of Papers 1 and 2 cannot be carried forward to A Level.',units:[...p1,...s1]},
 {key:'cambridge-9709-a2-mathematics',examType:'A-level',name:'Mathematics 9709 · A2 Pure 3 + Statistics 2',board:'Cambridge International',code:'9709',years:'2026–2027 (syllabus version 3)',sources:[{title:'Cambridge 9709 official syllabus, version 3',url:maths9709}],scope:'Continuation after AS Pure 1 + Statistics 1: nine ordered Pure 3 topics and five Statistics 2 topics. Together the two FocusED mathematics sequences teach the numbered topic domains of the Papers 1, 3, 5 and 6 statistical route. Paper 3 assumes Pure 1; Paper 6 assumes Statistics 1 and the Pure 3 calculus techniques. This sequence provides original instructional lessons and solved practice, not a full official past-paper bank or all possible examination applications. Paper 4 Mechanics, the alternative Pure 2 route and other Cambridge subjects remain pending.',units:[...p3,...s2]},
 {key:'cambridge-0580-mathematics',examType:'IGCSE',name:'Mathematics 0580 · Core and Extended',board:'Cambridge International',code:'0580',years:'2025–2027 (syllabus version 3)',sources:[{title:'Cambridge 0580 official syllabus',url:maths0580}],scope:'Nine ordered domain lessons map the Core and Extended mathematics pathways, with Core methods and Extended additions identified in the teaching. Core candidates take Papers 1 (non-calculator) and 3 (calculator); Extended candidates take Papers 2 (non-calculator) and 4 (calculator). Domain lessons teach definitions, methods, worked examples and answered practice; the library does not yet contain a separate full lesson and exam-length exercise bank for every individual syllabus sub-objective. Use the official specification and permitted current papers alongside this original teaching sequence. Other IGCSE subjects remain pending.',units:igcse}
];
