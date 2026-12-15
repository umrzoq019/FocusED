// Cambridge 9709 Mechanics (Paper 4): the 5 units had 4 practice questions each. Add eight exam-style
// questions per unit with worked answers, g = 10 m s⁻². Every numerical answer was recomputed.
const unit = (id, ord, slug, name, questions) => ({ id, ord, slug, name, questions, cards: [] });

export const MATHS_9709_MECHANICS_QUESTION_BANK_PACK = {
    subjectId: 'sub_1772096226377i45p21',
    idPrefix: 'focused-9709m-bank',
    questionsOnly: true,
    summary: 'Cambridge 9709 Mechanics units had four practice questions each. Add eight exam-style questions with worked answers to every unit (g = 10 m s⁻²).',
    units: [
        unit('unit_1772096237860beef7y', 1, 'forces-equilibrium', 'Forces and equilibrium', [
            ['Find the resultant of 5 N along the x-axis, 7 N along the y-axis and 4 N at 225° to the x-axis.', 'x: 5 + 4cos 225° = 2.17; y: 7 + 4sin 225° = 4.17. Magnitude ≈ 4.70 N at 62.5° to the x-axis.'],
            ['A 2 kg particle hangs from two strings making 40° and 50° with the horizontal. Find the tensions (g = 10).', 'Horizontal: T₁ cos 40° = T₂ cos 50°. Vertical: T₁ sin 40° + T₂ sin 50° = 20. T₁ ≈ 12.9 N (40° string), T₂ ≈ 15.3 N (50° string).'],
            ['A 4 kg block on rough horizontal ground (μ = 0.5) is pulled by P at 30° above the horizontal and is about to move. Find P.', 'R = 40 − P sin 30°. Limiting: P cos 30° = 0.5(40 − 0.5P), so P(0.866 + 0.25) = 20, P ≈ 17.9 N.'],
            ['A 2 kg particle rests on a smooth plane at 25°, held by a horizontal force P. Find P and the normal reaction.', 'Along the plane: P cos 25° = 20 sin 25°, P = 20 tan 25° ≈ 9.33 N. Perpendicular: R = 20 cos 25° + P sin 25° = 20/cos 25° ≈ 22.1 N.'],
            ['A 3 kg particle is placed on a rough plane at 30° with μ = 0.4. Show that it slides.', 'Down-slope weight component 30 sin 30° = 15 N. Maximum friction μR = 0.4 × 30 cos 30° ≈ 10.4 N < 15 N, so it slides.'],
            ['A particle is about to slip on a rough plane inclined at 35°. Find μ.', 'Limiting: mg sin α = μmg cos α, so μ = tan 35° ≈ 0.700.'],
            ['A 10 kg box is on a rough plane at 20° with μ = 0.6. What force up the slope is needed to stop it sliding down?', 'Weight component 100 sin 20° ≈ 34.2 N; maximum friction 0.6 × 100 cos 20° ≈ 56.4 N. Friction alone holds it, so no extra force is needed.'],
            ['What does "limiting friction" mean?', 'Friction F satisfies F ≤ μR. It equals μR only when the body is on the point of moving or is moving. Otherwise F is just enough to prevent motion.'],
        ]),
        unit('unit_1772096242746a6uwrm', 2, 'kinematics', 'Kinematics of motion in a straight line', [
            ['A car decelerates uniformly from 30 m s⁻¹ to rest in 75 m. Find the deceleration and time.', 'v² = u² + 2as: 0 = 900 + 150a, a = −6 m s⁻². t = 30/6 = 5 s.'],
            ['A stone is dropped from 45 m. Find the time to reach the ground and its speed there.', '45 = 5t², t = 3 s; v = 30 m s⁻¹.'],
            ['A ball is thrown up at 15 m s⁻¹ from a cliff 20 m above the sea. When does it hit the sea?', '−20 = 15t − 5t², t² − 3t − 4 = 0, t = 4 s.'],
            ['A train accelerates from rest to 12 m s⁻¹ in 4 s, runs at 12 m s⁻¹ for 10 s, then stops uniformly in 6 s. Find the total distance.', 'Area under the v–t graph: 24 + 120 + 36 = 180 m.'],
            ['v = 4t − t² for 0 ≤ t ≤ 6. Find the greatest velocity, the displacement after 6 s and the total distance.', 'Max at t = 2: v = 4 m s⁻¹. s = 2t² − t³/3; s(6) = 0. v ≥ 0 until t = 4, s(4) = 32/3, so distance = 2 × 32/3 = 64/3 ≈ 21.3 m.'],
            ['A starts from rest with acceleration 2 m s⁻² just as B passes at a constant 8 m s⁻¹. When and where does A catch B?', 't² = 8t, so t = 8 s; distance 64 m.'],
            ['a = 6 − 2t and the particle starts from rest. Find its greatest velocity.', 'v = 6t − t²; dv/dt = 0 at t = 3; v = 9 m s⁻¹.'],
            ['Distinguish average speed from average velocity.', 'Average speed = total distance ÷ time. Average velocity = displacement ÷ time, so a return journey has average velocity zero but non-zero average speed.'],
        ]),
        unit('unit_177209624698468fjp7', 3, 'momentum', 'Momentum', [
            ['A 4 kg particle at 6 m s⁻¹ meets a 2 kg particle moving at 3 m s⁻¹ in the opposite direction and they coalesce. Find the common velocity.', '24 − 6 = 6v, v = 3 m s⁻¹ in the original direction of the 4 kg particle.'],
            ['A (0.5 kg, 8 m s⁻¹) hits stationary B (1.5 kg) and rebounds at 1 m s⁻¹. Find B\'s velocity.', '4 = 0.5(−1) + 1.5vB, vB = 3 m s⁻¹.'],
            ['A 0.15 kg ball at 20 m s⁻¹ is hit straight back at 30 m s⁻¹. Find the impulse.', '0.15 × (30 − (−20)) = 7.5 N s, in the direction of the return.'],
            ['A 2000 kg truck at 3 m s⁻¹ couples with a stationary 1000 kg truck. Find the common speed and KE lost.', '6000 = 3000v, v = 2 m s⁻¹. KE 9000 J → 6000 J, so 3000 J lost.'],
            ['A (1 kg, 6 m s⁻¹) hits B (2 kg, at rest) and stops. B then hits C (1 kg, at rest) and they coalesce. Find the final speed.', 'B: 6 = 2vB, vB = 3. B + C: 6 = 3v, v = 2 m s⁻¹.'],
            ['A body at rest explodes into 2 kg and 3 kg parts. The 2 kg part moves at 9 m s⁻¹. Find the other velocity.', 'Total momentum zero: 3v = −18, so 6 m s⁻¹ in the opposite direction.'],
            ['When is momentum conserved in a collision?', 'When no external impulse acts in the direction considered (e.g. smooth horizontal surface for horizontal motion).'],
            ['A 0.2 kg ball falls 5 m onto the ground and rebounds to 1.25 m. Find the impulse from the ground.', 'Impact 10 m s⁻¹ down; rebound √25 = 5 m s⁻¹ up. Impulse = 0.2 × 15 = 3 N s upwards.'],
        ]),
        unit('unit_1772096251658m03am7', 4, 'newtons-laws', 'Newton’s laws of motion', [
            ['A 3 kg particle slides down a rough plane at 30° with μ = 0.4. Find its acceleration.', 'a = g sin 30° − μg cos 30° = 5 − 3.46 ≈ 1.54 m s⁻².'],
            ['A 4 kg block on a smooth table is joined by a string over a smooth pulley to a hanging 1 kg mass. Find a and T.', 'Whole system: 10 = 5a, a = 2 m s⁻². Block: T = 4 × 2 = 8 N.'],
            ['An 800 kg lift moving upwards decelerates at 1.5 m s⁻². Find the cable tension.', 'T − 8000 = 800(−1.5), T = 6800 N.'],
            ['A 1200 kg car tows a 400 kg trailer. Driving force 2400 N; resistances 400 N (car) and 200 N (trailer). Find a and the tow-bar tension.', 'Whole: 2400 − 600 = 1600a, a = 1.125 m s⁻². Trailer: T − 200 = 400 × 1.125, T = 650 N.'],
            ['A 60 kg person stands in a lift accelerating downwards at 2 m s⁻². Find the reaction from the floor.', '600 − R = 60 × 2, R = 480 N.'],
            ['A particle is projected up a smooth 20° slope at 8 m s⁻¹. How far does it travel before stopping?', 'Deceleration 10 sin 20° ≈ 3.42 m s⁻². s = 64/(2 × 3.42) ≈ 9.36 m.'],
            ['Masses of 5 kg and 3 kg hang over a smooth pulley and are released from rest. Find the speed after each has moved 1 m.', 'a = (50 − 30)/8 = 2.5 m s⁻². v² = 2 × 2.5 × 1 = 5, v ≈ 2.24 m s⁻¹.'],
            ['State Newton\'s third law and give one pair of forces.', 'If A exerts a force on B, B exerts an equal and opposite force on A, of the same type. Example: a book pushes down on a table with R, and the table pushes up on the book with R.'],
        ]),
        unit('unit_1772096256010l9ilt3', 5, 'energy-work-power', 'Energy, work and power', [
            ['Find the work done lifting 25 kg vertically through 3 m at constant speed.', 'W = mgh = 25 × 10 × 3 = 750 J.'],
            ['A 0.5 kg particle slides from rest down a smooth slope of vertical height 3.2 m. Find its speed at the bottom.', '½v² = 10 × 3.2, v = 8 m s⁻¹ (mass cancels).'],
            ['A 2 kg block slides from rest 10 m down a rough 30° slope with μ = 0.2. Find its speed.', 'PE lost 100 J; work against friction 0.2 × 20 cos 30° × 10 ≈ 34.6 J. KE ≈ 65.4 J, v ≈ 8.08 m s⁻¹.'],
            ['An 800 kg car climbs a hill (sin θ = 0.05) at a constant 20 m s⁻¹ against resistance 300 N. Find the power.', 'Driving force = 300 + 8000 × 0.05 = 700 N. P = 700 × 20 = 14 kW.'],
            ['A car\'s maximum power is 40 kW and the resistance is 1600 N on level ground. Find its maximum speed.', 'At top speed driving force = resistance: v = 40 000/1600 = 25 m s⁻¹.'],
            ['A 1000 kg car slows from 20 to 10 m s⁻¹ over 100 m. Find the constant braking force.', 'KE lost = ½ × 1000 × (400 − 100) = 150 000 J. F = 150 000/100 = 1500 N.'],
            ['A pump lifts 200 kg of water per minute through 6 m and delivers it at 5 m s⁻¹. Find its power.', 'Per second: PE 200 × 10 × 6/60 = 200 W; KE ½ × 200 × 25/60 ≈ 41.7 W. Power ≈ 242 W.'],
            ['Why is P = Fv used for vehicles rather than work ÷ time?', 'P = Fv gives the instantaneous power from the driving force and current speed, which is what changes during motion. Work ÷ time gives only an average.'],
        ]),
    ],
};
