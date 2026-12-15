// International GCSE Mathematics (9-1): the 17 units had practice questions but no lesson at all.
// Each unit gets a full lesson (methods, worked examples, common mistakes), four more worked
// questions and three flashcards. Every number in a worked example was recomputed.
const unit = (id, ord, slug, name, lesson, questions, cards) => ({ id, ord, slug, name, lesson, questions, cards });

export const IGCSE_MATHS_91_LESSONS_PACK = {
    subjectId: 'sub_1772034774341dxvc8y',
    idPrefix: 'focused-igcse-maths91',
    subjectName: 'Mathematics (9-1)',
    summary: 'International GCSE Mathematics (9-1) units had practice questions but no lessons. Add a full lesson, four worked questions and three flashcards to each of the 17 units.',
    units: [
        unit('unit_1772083540331l0fv3u', 1, 'types-of-numbers', 'Types of Numbers, and basic number skills', `# Types of numbers

## Number sets
- Natural numbers: 1, 2, 3, …
- Integers: whole numbers, including zero and negatives: …, −2, −1, 0, 1, 2, …
- Rational numbers: can be written as a/b with integers a and b (b ≠ 0). Every terminating or recurring decimal is rational.
- Irrational numbers: cannot be written as a fraction, for example π, √2, √5. Their decimals never end and never repeat.

## Factors, multiples and primes
- A factor divides a number exactly; a multiple is in its times table.
- A prime number has exactly two factors, 1 and itself. 1 is not prime; 2 is the only even prime.
- Square numbers: 1, 4, 9, 16, 25, …; cube numbers: 1, 8, 27, 64, 125, …

## Recurring decimals to fractions
Multiply by a power of 10 so the repeating part lines up, then subtract.

**Worked example.** x = 0.272727… Then 100x = 27.2727…, so 99x = 27 and x = 27/99 = 3/11.

For one repeating digit multiply by 10; for two, by 100; for three, by 1000.

## Reciprocals
The reciprocal of a number is 1 divided by it. The reciprocal of 4 is 1/4; of 2/3 is 3/2. Zero has no reciprocal.

## Common mistakes
- Calling √9 irrational: √9 = 3, which is an integer.
- Forgetting that negative numbers and zero are integers.`, [
            ['Write 0.272727… as a fraction in its simplest form.', 'x = 0.2727…, 100x = 27.2727…, so 99x = 27 and x = 27/99 = 3/11.'],
            ['Which of these are irrational: √16, √20, 0.75, π, 1/3?', '√20 and π. √16 = 4, 0.75 = 3/4 and 1/3 are rational.'],
            ['Find the square numbers between 50 and 100.', '64 and 81 (8² and 9²).'],
            ['Find the reciprocal of 0.25.', '0.25 = 1/4, so the reciprocal is 4.'],
        ], [
            ['Irrational number', 'A number that cannot be written as a fraction of two integers, such as π or √2.'],
            ['Prime number', 'A number with exactly two factors: 1 and itself. 1 is not prime.'],
            ['Recurring decimal to fraction', 'Multiply by 10ⁿ (n = length of the repeat), subtract, then divide.'],
        ]),
        unit('unit_1772083553371o3wm81', 2, 'operations', 'Operations with Numbers and decimals', `# Operations with numbers and decimals

## Order of operations
Brackets, then indices (powers and roots), then division and multiplication from left to right, then addition and subtraction from left to right.

**Worked example.** 12 − 3 × 2³ + 4: power first, 2³ = 8; then 3 × 8 = 24; then 12 − 24 + 4 = −8.

Watch the difference: −2 × 3² = −2 × 9 = −18, but (−2 × 3)² = (−6)² = 36.

## Negative numbers
- Same signs multiply or divide to a positive; different signs give a negative.
- Subtracting a negative is the same as adding: 5 − (−3) = 8.

## Multiplying decimals
Multiply as whole numbers, then count the total decimal places in the question.

**Worked example.** 0.6 × 0.07: 6 × 7 = 42; three decimal places in total, so 0.042.

## Dividing by a decimal
Multiply both numbers by the same power of 10 so the divisor is a whole number.

**Worked example.** 3.6 ÷ 0.012 = 3600 ÷ 12 = 300.

## Common mistakes
- Working from left to right instead of following the order of operations.
- Losing a decimal place: 0.3 × 0.2 = 0.06, not 0.6.`, [
            ['Work out 12 − 3 × 2³ + 4.', '2³ = 8; 3 × 8 = 24; 12 − 24 + 4 = −8.'],
            ['Work out −2 × 3² and (−2 × 3)².', '−2 × 9 = −18. (−6)² = 36.'],
            ['Calculate 0.6 × 0.07.', '6 × 7 = 42, three decimal places: 0.042.'],
            ['Calculate 3.6 ÷ 0.012.', 'Multiply both by 1000: 3600 ÷ 12 = 300.'],
        ], [
            ['Order of operations', 'Brackets, indices, division and multiplication, addition and subtraction.'],
            ['Subtracting a negative', 'Same as adding: a − (−b) = a + b.'],
            ['Decimal places when multiplying', 'The answer has as many decimal places as the two numbers combined.'],
        ]),
        unit('unit_17720835560544jy59s', 3, 'sets', 'Sets', `# Sets

## Notation
| Symbol | Meaning |
|---|---|
| ξ | the universal set (everything being considered) |
| ∈ | is an element of |
| A ∩ B | intersection: in A and in B |
| A ∪ B | union: in A or B or both |
| A′ | complement: not in A |
| n(A) | number of elements in A |
| ∅ | the empty set |
| A ⊂ B | A is a subset of B |

## Venn diagrams
Draw a rectangle for ξ and a circle for each set. Fill the overlap first, then the rest of each circle, then the region outside the circles.

**Worked example.** In a class of 40, 22 play football, 15 play tennis and 7 play both. Football only = 22 − 7 = 15; tennis only = 15 − 7 = 8. Total in a circle = 15 + 7 + 8 = 30, so 40 − 30 = 10 play neither.

## Using algebra
When the overlap is unknown, call it x, write each region in terms of x and make the total equal n(ξ).

## Common mistakes
- Adding n(A) and n(B) without subtracting the overlap, which counts it twice.
- Forgetting the region outside all circles.`, [
            ['In a class of 40, 22 play football, 15 play tennis and 7 play both. How many play neither?', '22 + 15 − 7 = 30 play at least one, so 40 − 30 = 10 play neither.'],
            ['ξ = {1, …, 12}, A = {factors of 12}. List A′.', 'A = {1, 2, 3, 4, 6, 12}, so A′ = {5, 7, 8, 9, 10, 11}.'],
            ['n(ξ) = 50, n(A) = 30, n(B) = 25, n(A ∪ B)′ = 5. Find n(A ∩ B).', 'n(A ∪ B) = 45. 30 + 25 − x = 45, so x = 10.'],
            ['Describe the shaded region A ∩ B′ in words.', 'Elements that are in A but not in B.'],
        ], [
            ['A ∩ B', 'Intersection: elements in both A and B.'],
            ['A ∪ B', 'Union: elements in A or B or both.'],
            ['n(A ∪ B)', 'n(A) + n(B) − n(A ∩ B).'],
        ]),
        unit('unit_1772083562250f4sai5', 4, 'prime-factors', 'Prime Factors', `# Prime factors, HCF and LCM

## Prime factor decomposition
Divide by primes repeatedly (a factor tree or a ladder) until only primes are left, then write them in index form.

**Worked example.** 360 = 2 × 180 = 2 × 2 × 90 = 2 × 2 × 2 × 45 = 2³ × 3² × 5.

## Highest common factor (HCF) and lowest common multiple (LCM)
Write both numbers as products of primes.
- HCF: multiply the primes they share, using the lower power of each.
- LCM: multiply every prime that appears, using the higher power of each.

**Worked example.** 150 = 2 × 3 × 5² and 210 = 2 × 3 × 5 × 7. HCF = 2 × 3 × 5 = 30. LCM = 2 × 3 × 5² × 7 = 1050.

Check: HCF × LCM = 30 × 1050 = 31 500 = 150 × 210.

## Problems
- "Largest equal groups" or "largest square tile" → HCF.
- "When do they next happen together" → LCM.

## Common mistakes
- Including 1 in a prime factorisation.
- Mixing up HCF and LCM in word problems.`, [
            ['Write 504 as a product of prime factors in index form.', '504 = 2³ × 3² × 7.'],
            ['Find the HCF and LCM of 150 and 210.', '150 = 2 × 3 × 5², 210 = 2 × 3 × 5 × 7. HCF = 30, LCM = 2 × 3 × 5² × 7 = 1050.'],
            ['84 = 2² × 3 × 7. Find the smallest whole number to multiply 84 by to make a square number.', 'For a square, every power must be even: multiply by 3 × 7 = 21 (84 × 21 = 1764 = 42²).'],
            ['Lights flash every 6 s and every 8 s. They flash together now. When do they next flash together?', 'LCM of 6 and 8 = 24, so after 24 seconds.'],
        ], [
            ['HCF from prime factors', 'Shared primes with the lowest powers, multiplied together.'],
            ['LCM from prime factors', 'All primes with the highest powers, multiplied together.'],
            ['Check for HCF and LCM', 'HCF × LCM = the product of the two numbers.'],
        ]),
        unit('unit_1772083571036tr7njh', 5, 'powers-roots', 'Powers, Roots and Standard Form', `# Powers, roots and standard form

## Index laws
- aᵐ × aⁿ = aᵐ⁺ⁿ
- aᵐ ÷ aⁿ = aᵐ⁻ⁿ
- (aᵐ)ⁿ = aᵐⁿ
- a⁰ = 1
- a⁻ⁿ = 1/aⁿ
- a^(1/n) = ⁿ√a and a^(m/n) = (ⁿ√a)ᵐ

**Worked examples.** 5⁻² = 1/25. 27^(2/3) = (∛27)² = 3² = 9. 32^(3/5) = (⁵√32)³ = 2³ = 8.

Take the root first; it keeps the numbers small.

## Standard form
A number is written as A × 10ⁿ with 1 ≤ A < 10 and n an integer. 3 200 000 = 3.2 × 10⁶; 0.000405 = 4.05 × 10⁻⁴.

**Worked example.** (6 × 10⁴) × (5 × 10⁻⁷) = 30 × 10⁻³ = 3 × 10⁻².

**Worked example.** (8.4 × 10⁶) ÷ (2.1 × 10⁻³) = 4 × 10⁹.

## Common mistakes
- Multiplying the powers instead of adding them in aᵐ × aⁿ.
- Leaving an answer as 30 × 10⁻³: A must be between 1 and 10.
- Thinking a negative power makes a negative number: 2⁻³ = 1/8.`, [
            ['Evaluate 27^(2/3).', '∛27 = 3, then 3² = 9.'],
            ['Evaluate 5⁻².', '1/5² = 1/25.'],
            ['Calculate (6 × 10⁴) × (5 × 10⁻⁷) in standard form.', '30 × 10⁻³ = 3 × 10⁻².'],
            ['Calculate (8.4 × 10⁶) ÷ (2.1 × 10⁻³) in standard form.', '8.4 ÷ 2.1 = 4; 10⁶ ÷ 10⁻³ = 10⁹. Answer 4 × 10⁹.'],
        ], [
            ['Negative index', 'a⁻ⁿ = 1/aⁿ.'],
            ['Fractional index', 'a^(m/n) = (ⁿ√a)ᵐ: root first, then power.'],
            ['Standard form', 'A × 10ⁿ with 1 ≤ A < 10.'],
        ]),
        unit('unit_1772083582900w04oz1', 6, 'fractions', 'Fractions and Operations with Fractions', `# Fractions

## Adding and subtracting
Use a common denominator, ideally the lowest common multiple.

**Worked example.** 5/6 + 7/8 = 20/24 + 21/24 = 41/24 = 1 17/24.

For mixed numbers, add the whole numbers and the fractions separately, or convert to improper fractions first.

## Multiplying
Convert mixed numbers to improper fractions, cancel common factors, then multiply tops and bottoms.

**Worked example.** 3/4 × 8/9: cancel 4 and 8 (to 1 and 2) and 3 and 9 (to 1 and 3): 1/1 × 2/3 = 2/3.

## Dividing
Multiply by the reciprocal of the second fraction ("keep, change, flip").

**Worked example.** 5/6 ÷ 10/9 = 5/6 × 9/10 = 45/60 = 3/4.

## Fractions of amounts
Divide by the denominator, multiply by the numerator: 3/8 of 56 = 56 ÷ 8 × 3 = 21.

## Common mistakes
- Adding the denominators: 1/2 + 1/3 is 5/6, not 2/5.
- Leaving mixed numbers in a multiplication.`, [
            ['Work out 5/6 + 7/8.', '20/24 + 21/24 = 41/24 = 1 17/24.'],
            ['Work out 3/4 × 8/9.', 'Cancel to 1/1 × 2/3 = 2/3.'],
            ['Work out 5/6 ÷ 10/9.', '5/6 × 9/10 = 45/60 = 3/4.'],
            ['Work out 7/12 − 1/4.', '7/12 − 3/12 = 4/12 = 1/3.'],
        ], [
            ['Adding fractions', 'Find a common denominator, then add the numerators.'],
            ['Dividing fractions', 'Multiply by the reciprocal of the divisor.'],
            ['Mixed numbers in × and ÷', 'Change them to improper fractions first.'],
        ]),
        unit('unit_1772083586454euwhjv', 7, 'percentages', 'Percentages', `# Percentages

## Multipliers
Turn a percentage change into one multiplier.
- Increase by 15%: × 1.15
- Decrease by 15%: × 0.85

## Percentage change
Percentage change = change ÷ original × 100.

**Worked example.** 30 as a percentage of 120: 30 ÷ 120 × 100 = 25%.

## Reverse percentages
Divide by the multiplier to find the original amount.

**Worked example.** After a 10% discount a coat costs 72. Original = 72 ÷ 0.9 = 80.

**Worked example.** After a 25% increase a price is 400. Original = 400 ÷ 1.25 = 320.

## Repeated percentage change
Multiply by the multiplier once for each change: a value of 2400 falling by 15% twice is 2400 × 0.85² = 1734. That is a 27.75% fall overall, not 30%.

## Common mistakes
- Finding 10% of the sale price to reverse a discount. Always divide by the multiplier.
- Dividing by the new value when calculating percentage change.`, [
            ['After a 10% discount a coat costs 72. Find the original price.', '72 ÷ 0.90 = 80.'],
            ['After a 25% increase a price is 400. Find the original price.', '400 ÷ 1.25 = 320.'],
            ['A value of 2400 falls by 15% in each of two years. Find its value, and the overall percentage fall.', '2400 × 0.85² = 1734. The multiplier 0.7225 is a 27.75% fall.'],
            ['Express 30 as a percentage of 120.', '30 ÷ 120 × 100 = 25%.'],
        ], [
            ['Multiplier for a 15% decrease', '0.85.'],
            ['Reverse percentage', 'Original = new amount ÷ multiplier.'],
            ['Percentage change', 'Change ÷ original × 100.'],
        ]),
        unit('unit_1772083593907zcodzw', 8, 'interest', 'Simple and Compound Interest', `# Simple and compound interest

## Simple interest
Interest is paid on the original amount only: I = P × r × t ÷ 100.

**Worked example.** 5000 at 5% per year simple interest for 3 years: I = 5000 × 5 × 3 ÷ 100 = 750.

## Compound interest
Interest is added each year and earns interest itself: A = P(1 + r/100)ⁿ.

**Worked example.** 5000 at 3% compound interest for 5 years: 5000 × 1.03⁵ = 5796.37. Interest earned = 796.37.

**Worked example.** 250 at 4% compound for 3 years: 250 × 1.04³ = 281.22.

## Depreciation
Value falls by a percentage each year: V = P(1 − r/100)ⁿ. A car worth 12 000 losing 10% a year is worth 12 000 × 0.9³ = 8748 after 3 years.

## Common mistakes
- Using simple interest when the question says compound.
- Giving the total amount when the question asks for the interest only, or the other way round.
- Rounding before the final step.`, [
            ['Find the simple interest on 5000 at 5% per year for 3 years.', '5000 × 0.05 × 3 = 750.'],
            ['Find the value of 5000 after 5 years at 3% compound interest.', '5000 × 1.03⁵ = 5796.37.'],
            ['250 is invested at 4% compound interest. Find the amount after 3 years.', '250 × 1.04³ = 281.22.'],
            ['Which gives more after 5 years on 5000: 3.5% simple or 3% compound?', 'Simple: 5000 + 5000 × 0.035 × 5 = 5875. Compound: 5796.37. The simple interest account gives more over 5 years.'],
        ], [
            ['Simple interest', 'I = Prt/100, on the original amount only.'],
            ['Compound interest', 'A = P(1 + r/100)ⁿ.'],
            ['Depreciation', 'V = P(1 − r/100)ⁿ.'],
        ]),
        unit('unit_1772083600649a94hxi', 9, 'ratio', 'Ratio and Proportion', `# Ratio and proportion

## Sharing in a ratio
Add the parts, find one part, then multiply.

**Worked example.** Share 240 in the ratio 3 : 5. Total parts 8; one part = 30; shares are 90 and 150.

## Simplifying and scales
Divide every part by the highest common factor. Write ratios in the same units first. On a map with scale 1 : 25 000, 8 cm represents 8 × 25 000 = 200 000 cm = 2 km.

## Direct proportion
y = kx: if x doubles, y doubles. Find k from one pair of values. For y ∝ x², y = kx²: with y = 12 when x = 2, k = 3, so when x = 5, y = 75.

## Inverse proportion
y = k/x: if x doubles, y halves. 12 machines take 15 hours; work = 12 × 15 = 180 machine-hours, so 9 machines take 180 ÷ 9 = 20 hours.

## Common mistakes
- Dividing by one part of the ratio instead of the total number of parts.
- Treating an inverse proportion problem as direct.`, [
            ['Share 240 in the ratio 3 : 5.', '8 parts, 1 part = 30: 90 and 150.'],
            ['A map has scale 1 : 25 000. What real distance is 8 cm on the map?', '8 × 25 000 = 200 000 cm = 2 km.'],
            ['y is proportional to x². y = 12 when x = 2. Find y when x = 5.', 'k = 12 ÷ 4 = 3; y = 3 × 25 = 75.'],
            ['12 machines take 15 hours to finish a job. How long would 9 machines take?', '12 × 15 = 180 machine-hours; 180 ÷ 9 = 20 hours.'],
        ], [
            ['Sharing in a ratio', 'Divide by the total parts, then multiply by each part.'],
            ['Direct proportion', 'y = kx; the graph is a straight line through the origin.'],
            ['Inverse proportion', 'y = k/x; the product xy is constant.'],
        ]),
        unit('unit_1772083614128x92tof', 10, 'time-currency', 'Time, Currency Conversions', `# Time and currency conversions

## Time
- 1 hour = 60 minutes; use the 24-hour clock for timetables.
- Work out durations in steps: to the next full hour, then whole hours, then the remaining minutes.

**Worked example.** A flight leaves at 22:50 and lands at 03:15 the next day. 22:50 → 23:00 is 10 min, 23:00 → 03:00 is 4 h, 03:00 → 03:15 is 15 min. Total 4 h 25 min.

Converting decimals of an hour: 2.4 hours = 2 hours + 0.4 × 60 = 2 h 24 min.

## Currency
Multiply when converting from the currency the rate is "per one" of; divide the other way.

**Worked example.** 1 GBP = 1.25 USD. 300 GBP = 300 × 1.25 = 375 USD. 500 USD = 500 ÷ 1.25 = 400 GBP.

To compare prices, convert both into the same currency.

## Common mistakes
- Treating 2.4 hours as 2 h 40 min.
- Multiplying when you should divide; check the answer is sensible (a pound is worth more than a dollar, so the number of dollars should be larger).`, [
            ['A flight leaves at 22:50 and lands at 03:15 the next day. How long is it?', '10 min + 4 h + 15 min = 4 h 25 min.'],
            ['Write 2.4 hours in hours and minutes.', '0.4 × 60 = 24, so 2 h 24 min.'],
            ['Using 1 GBP = 1.25 USD, convert 500 USD to GBP.', '500 ÷ 1.25 = 400 GBP.'],
            ['A watch costs 180 GBP in London and 230 USD in New York (1 GBP = 1.25 USD). Where is it cheaper?', '180 GBP = 225 USD, so London is cheaper by 5 USD.'],
        ], [
            ['Decimal hours to minutes', 'Multiply the decimal part by 60.'],
            ['Converting with a rate 1 A = r B', 'A to B: multiply by r. B to A: divide by r.'],
            ['Duration across midnight', 'Count to midnight, then add the time after midnight.'],
        ]),
        unit('unit_1772083621769ekct0n', 11, 'compound-measures', 'Compound Measures', `# Compound measures

## Speed, density and pressure
| Measure | Formula | Units |
|---|---|---|
| Speed | distance ÷ time | km/h, m/s |
| Density | mass ÷ volume | g/cm³, kg/m³ |
| Pressure | force ÷ area | N/m² (Pa) |

**Worked example.** 150 km in 2 h 30 min: speed = 150 ÷ 2.5 = 60 km/h.

**Worked example.** A metal has density 2.7 g/cm³. A 450 cm³ block has mass 2.7 × 450 = 1215 g.

## Converting units
- km/h to m/s: × 1000 ÷ 3600, so divide by 3.6. 90 km/h = 25 m/s.
- g/cm³ to kg/m³: × 1000. 2.7 g/cm³ = 2700 kg/m³.

## Average speed
Total distance ÷ total time, not the average of the speeds. 60 km at 30 km/h (2 h) then 60 km at 60 km/h (1 h): 120 ÷ 3 = 40 km/h.

## Common mistakes
- Using 2.30 for 2 h 30 min instead of 2.5.
- Averaging two speeds.`, [
            ['A car travels 150 km in 2 h 30 min. Find its average speed.', '150 ÷ 2.5 = 60 km/h.'],
            ['Convert 90 km/h to m/s.', '90 ÷ 3.6 = 25 m/s.'],
            ['A cyclist rides 60 km at 30 km/h then 60 km at 60 km/h. Find the average speed for the whole journey.', 'Time = 2 h + 1 h = 3 h; 120 ÷ 3 = 40 km/h.'],
            ['Find the mass of a 450 cm³ block with density 2.7 g/cm³.', '2.7 × 450 = 1215 g.'],
        ], [
            ['Speed', 'Distance ÷ time.'],
            ['Density', 'Mass ÷ volume.'],
            ['km/h to m/s', 'Divide by 3.6.'],
        ]),
        unit('unit_1772083628731zwyynw', 12, 'rounding', 'Rounding and Estimation', `# Rounding, estimation and bounds

## Decimal places and significant figures
- Decimal places count digits after the decimal point: 2.0453 to 2 d.p. is 2.05.
- Significant figures start at the first non-zero digit: 0.07049 to 3 s.f. is 0.0705; 48 650 to 2 s.f. is 49 000.

## Estimation
Round every number to 1 significant figure, then calculate.

**Worked example.** (48.7 × 3.92) ÷ 0.198 ≈ (50 × 4) ÷ 0.2 = 1000.

## Upper and lower bounds
A measurement rounded to the nearest unit lies within half a unit either side.
- 7 m to the nearest metre: 6.5 ≤ length < 7.5.
- 42 to the nearest whole number has bounds 41.5 and 42.5.

**Worked example.** A rectangle is 7 m by 5 m, each to the nearest metre. Lower bound of the area = 6.5 × 4.5 = 29.25 m²; upper bound = 7.5 × 5.5 = 41.25 m².

For a division a ÷ b, the upper bound uses the largest a and the smallest b.

## Common mistakes
- Writing 0.0705 as 0.070 (3 s.f. keeps the 5).
- Using the upper bound of b for the upper bound of a ÷ b.`, [
            ['Round 0.07049 to 3 significant figures.', '0.0705.'],
            ['Estimate (48.7 × 3.92) ÷ 0.198.', '(50 × 4) ÷ 0.2 = 1000.'],
            ['A rectangle is 7 m by 5 m, each to the nearest metre. Find the bounds of its area.', 'Lower 6.5 × 4.5 = 29.25 m², upper 7.5 × 5.5 = 41.25 m².'],
            ['d = 100 m (nearest 10 m) and t = 12 s (nearest second). Find the upper bound of the speed d ÷ t.', 'Largest d = 105, smallest t = 11.5: 105 ÷ 11.5 = 9.13 m/s.'],
        ], [
            ['Bounds for nearest unit', 'Half a unit below and above.'],
            ['Upper bound of a ÷ b', 'Upper bound of a ÷ lower bound of b.'],
            ['Estimation', 'Round each number to 1 significant figure.'],
        ]),
        unit('unit_1772083633733ag1y94', 13, 'surds', 'Surds', `# Surds

## Simplifying
Find the largest square factor: √50 = √(25 × 2) = 5√2.

Rules: √a × √b = √(ab); √a ÷ √b = √(a/b); √a × √a = a.

## Adding and subtracting
Only like surds combine: √48 + √75 = 4√3 + 5√3 = 9√3.

## Expanding brackets
Expand as usual. (2 + √5)² = 4 + 4√5 + 5 = 9 + 4√5.

(a + √b)(a − √b) = a² − b, which has no surd: the basis of rationalising.

## Rationalising the denominator
- Single surd: multiply top and bottom by it. 10/√5 = 10√5/5 = 2√5.
- Binomial: multiply by the conjugate. 4/(3 − √5) = 4(3 + √5)/(9 − 5) = 3 + √5.

## Common mistakes
- Writing √a + √b = √(a + b).
- Forgetting the middle term when squaring (2 + √5).`, [
            ['Simplify √48 + √75.', '4√3 + 5√3 = 9√3.'],
            ['Expand (2 + √5)².', '4 + 4√5 + 5 = 9 + 4√5.'],
            ['Rationalise 10/√5.', '10√5/5 = 2√5.'],
            ['Rationalise 4/(3 − √5).', 'Multiply by (3 + √5): 4(3 + √5)/(9 − 5) = 3 + √5.'],
        ], [
            ['Simplifying a surd', 'Take out the largest square factor: √50 = 5√2.'],
            ['Conjugate', '(a + √b)(a − √b) = a² − b.'],
            ['Rationalising', 'Remove surds from the denominator by multiplying top and bottom.'],
        ]),
        unit('unit_1772083651894dl50r7', 14, 'inequalities', 'Inequalities', `# Inequalities

## Solving linear inequalities
Solve like an equation, but reverse the sign when multiplying or dividing by a negative number.

**Worked example.** 5 − 2x > 11 → −2x > 6 → x < −3 (sign reversed).

**Worked example.** 2x + 3 ≤ 5x − 9 → 12 ≤ 3x → x ≥ 4.

## Integer solutions
List the integers in the range. −1 ≤ x < 4 gives −1, 0, 1, 2, 3.

## Number lines
Closed circle ● for ≤ or ≥; open circle ○ for < or >.

## Quadratic inequalities
Solve the equation, then decide which side. x² ≥ 9: x ≤ −3 or x ≥ 3. x² < 16: −4 < x < 4.

## Regions on a graph
Draw each boundary line (dashed for < or >, solid for ≤ or ≥) and test a point such as (0, 0) to see which side to shade.

## Common mistakes
- Not reversing the sign when dividing by a negative.
- Giving only x ≥ 3 for x² ≥ 9.`, [
            ['Solve 5 − 2x > 11.', '−2x > 6, so x < −3.'],
            ['Solve 2x + 3 ≤ 5x − 9.', '12 ≤ 3x, so x ≥ 4.'],
            ['List the integers satisfying −1 ≤ x < 4.', '−1, 0, 1, 2, 3.'],
            ['Solve x² ≥ 9.', 'x ≤ −3 or x ≥ 3.'],
        ], [
            ['Dividing an inequality by a negative', 'Reverse the inequality sign.'],
            ['Open and closed circles', 'Open for < and >; closed for ≤ and ≥.'],
            ['x² < a²', '−a < x < a.'],
        ]),
        unit('unit_1772083661989c5x7f5', 15, 'sequences', 'Sequences', `# Sequences

## Linear sequences
The nth term is dn + c, where d is the common difference.

**Worked example.** 7, 11, 15, 19, …: d = 4, and 4 × 1 = 4, so add 3: nth term 4n + 3. The 20th term = 83.

Is 100 a term? 4n + 3 = 100 gives n = 24.25, not a whole number, so no.

## Quadratic sequences
The second differences are constant. The coefficient of n² is half the second difference.

**Worked example.** 3, 8, 15, 24, …: first differences 5, 7, 9; second difference 2, so n². Subtract n² (1, 4, 9, 16) to leave 2, 4, 6, 8 = 2n. nth term n² + 2n.

## Other sequences
- Geometric: multiply by a constant ratio (3, 6, 12, 24, …).
- Fibonacci-type: each term is the sum of the previous two.

## Common mistakes
- Writing n + 4 for a difference of 4 (it should be 4n + …).
- Halving the first difference instead of the second.`, [
            ['Find the nth term of 7, 11, 15, 19, …', 'd = 4; 4n + 3.'],
            ['Is 100 a term of the sequence 4n + 3?', '4n + 3 = 100 gives n = 24.25, not an integer, so no.'],
            ['Find the nth term of 3, 8, 15, 24, …', 'Second difference 2, so n²; remainder 2n. nth term n² + 2n.'],
            ['Find the 20th term of 4n + 3.', '4 × 20 + 3 = 83.'],
        ], [
            ['Linear nth term', 'dn + c, where d is the common difference.'],
            ['Quadratic sequence', 'Constant second differences; n² coefficient = half the second difference.'],
            ['Testing if a value is a term', 'Set the nth term equal to it; a whole number n means yes.'],
        ]),
        unit('unit_1772083686117rhx7e0', 16, 'simultaneous', 'Simultaneous Equations', `# Simultaneous equations

## Elimination
Make the coefficients of one unknown match, then add or subtract.

**Worked example.** 3x + y = 14 and x + y = 6. Subtract: 2x = 8, x = 4, then y = 2.

## Substitution
Rearrange one equation and substitute into the other.

**Worked example.** 4x − 3y = 1 and 2x + y = 13. From the second, y = 13 − 2x. Then 4x − 3(13 − 2x) = 1, so 10x = 40, x = 4 and y = 5.

## One linear and one quadratic
Substitute the linear equation into the quadratic and solve.

**Worked example.** y = 2x + 1 and x² + y² = 13: x² + (2x + 1)² = 13, so 5x² + 4x − 12 = 0, (5x − 6)(x + 2) = 0. x = 1.2, y = 3.4 or x = −2, y = −3.

## Graphical meaning
The solutions are the coordinates of the points where the graphs cross.

## Common mistakes
- Subtracting when signs differ (add instead).
- Finding x and forgetting y.`, [
            ['Solve 3x + y = 14 and x + y = 6.', 'Subtract: 2x = 8, x = 4; y = 2.'],
            ['Solve 4x − 3y = 1 and 2x + y = 13.', 'y = 13 − 2x; 4x − 39 + 6x = 1, so x = 4 and y = 5.'],
            ['Solve y = 2x + 1 and x² + y² = 13.', '5x² + 4x − 12 = 0, (5x − 6)(x + 2) = 0: (1.2, 3.4) and (−2, −3).'],
            ['3 adult and 2 child tickets cost 38; 1 adult and 2 child tickets cost 22. Find each price.', 'Subtract: 2 adults = 16, adult = 8; then 2 children = 14, child = 7.'],
        ], [
            ['Elimination', 'Match coefficients, then add or subtract to remove one unknown.'],
            ['Substitution', 'Rearrange one equation and put it into the other.'],
            ['Graphical solution', 'The intersection points of the two graphs.'],
        ]),
        unit('unit_177208369935360bxyu', 17, 'quadratics', 'Quadratic Equations', `# Quadratic equations

## Factorising
Rearrange to equal zero, factorise, then set each bracket to zero.

**Worked example.** x² − 2x − 8 = 0 → (x − 4)(x + 2) = 0 → x = 4 or x = −2.

**Worked example.** 3x² − 5x − 2 = 0 → (3x + 1)(x − 2) = 0 → x = −1/3 or x = 2.

## The quadratic formula
x = (−b ± √(b² − 4ac)) ÷ 2a, used when it will not factorise.

**Worked example.** x² + 3x − 5 = 0: x = (−3 ± √29) ÷ 2, so x = 1.19 or x = −4.19 (2 d.p.).

## Completing the square
x² + bx + c = (x + b/2)² − (b/2)² + c.

**Worked example.** x² − 8x + 5 = (x − 4)² − 16 + 5 = (x − 4)² − 11. The minimum point of y = x² − 8x + 5 is (4, −11).

## The discriminant
b² − 4ac > 0: two roots; = 0: one repeated root; < 0: no real roots.

## Common mistakes
- Dividing both sides by x and losing the root x = 0.
- Sign errors with −b in the formula.`, [
            ['Solve x² − 2x − 8 = 0.', '(x − 4)(x + 2) = 0, so x = 4 or x = −2.'],
            ['Solve 3x² − 5x − 2 = 0.', '(3x + 1)(x − 2) = 0, so x = −1/3 or x = 2.'],
            ['Solve x² + 3x − 5 = 0, giving answers to 2 decimal places.', 'x = (−3 ± √29) ÷ 2 = 1.19 or −4.19.'],
            ['Write x² − 8x + 5 in the form (x + a)² + b and give the minimum point.', '(x − 4)² − 11; minimum (4, −11).'],
        ], [
            ['Quadratic formula', 'x = (−b ± √(b² − 4ac)) / 2a.'],
            ['Completing the square', 'x² + bx + c = (x + b/2)² − (b/2)² + c.'],
            ['Discriminant', 'b² − 4ac: positive two roots, zero one root, negative none.'],
        ]),
    ],
};
