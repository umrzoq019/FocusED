// Cambridge 9709 Paper 4 (Mechanics) had five empty units. Each unit gets a short lesson,
// worked questions and flashcards. The 9709 syllabus takes g = 10 m/s², and so does every answer here.
export const MECHANICS_PACK = {
    subjectId: 'sub_1772096226377i45p21',
    subjectName: 'Mathematics 9709 · Mechanics (Paper 4)',
    idPrefix: 'focused-9709m',
    summary: 'Cambridge 9709 Mechanics had five empty units. Put them in syllabus order and add a lesson, worked questions and public flashcards to each. g = 10 m/s² throughout, as the syllabus specifies.',
    units: [
        { id: 'unit_1772096237860beef7y', slug: 'forces-equilibrium', name: 'Forces and equilibrium',
            lesson: `# Forces and equilibrium

Syllabus reference: 9709 4.1.

## Resolving forces
Pick two perpendicular directions and resolve every force into them. On a slope, use "along the plane" and "perpendicular to the plane": the weight mg splits into mg sin α down the slope and mg cos α into the slope.

## Equilibrium
A particle is in equilibrium when the resultant force is zero, so the components in each direction add to zero. Three forces in equilibrium also form a closed triangle, so you can use the sine or cosine rule.

## Friction
Friction opposes the motion, or the motion that would happen without it. It can take any size up to a limit: F ≤ μR. When the particle is moving, or about to move ("limiting equilibrium"), F = μR.

## Worked example
A 4 kg block rests on rough horizontal ground with μ = 0.3. A horizontal force of 10 N acts on it.
R = 4 × 10 = 40 N, so the maximum friction is 0.3 × 40 = 12 N. Because 10 N < 12 N, the block stays at rest and the friction is exactly 10 N.

## Common mistakes
- Writing F = μR when the particle is not on the point of moving.
- Forgetting that a force pulling upwards at an angle reduces the normal reaction.`,
            questions: [
                ['A particle of weight 20 N rests on a smooth plane inclined at 30°, held by a force P acting up the plane. Find P and the normal reaction R.', 'Along the plane: P = 20 sin 30° = 10 N. Perpendicular: R = 20 cos 30° = 10√3 ≈ 17.3 N.'],
                ['A 5 kg box is on rough horizontal ground with μ = 0.4. A horizontal force of 15 N acts on it. Does the box move?', 'R = 50 N, so the maximum friction is 0.4 × 50 = 20 N. Since 15 N < 20 N the box stays at rest, and friction is 15 N.'],
                ['Forces of 6 N due east and 8 N due north act on a particle with a third force F. The particle is in equilibrium. Find F.', 'The resultant of the first two is √(6² + 8²) = 10 N. F = 10 N in the opposite direction, at tan⁻¹(8/6) = 53.1° south of west.'],
                ['A block is about to slip down a rough plane inclined at α, where sin α = 0.6 and cos α = 0.8. Find μ.', 'Limiting: μR = mg sin α and R = mg cos α, so μ = tan α = 0.6 ÷ 0.8 = 0.75.'],
            ],
            cards: [
                ['When does F = μR hold?', 'Only when the object is sliding or on the point of sliding (limiting friction). Otherwise F ≤ μR.'],
                ['Components of weight on a slope at angle α?', 'mg sin α along the slope and mg cos α perpendicular to it.'],
                ['What is the condition for equilibrium of a particle?', 'The resultant force is zero: the components in any two perpendicular directions each add to zero.'],
            ] },
        { id: 'unit_1772096242746a6uwrm', slug: 'kinematics', name: 'Kinematics of motion in a straight line',
            lesson: `# Kinematics of motion in a straight line

Syllabus reference: 9709 4.2.

## Constant acceleration
When the acceleration is constant, use the suvat equations:
- v = u + at
- s = ½(u + v)t
- s = ut + ½at²
- s = vt − ½at²
- v² = u² + 2as
List the five quantities, mark the three you know, and pick the equation that leaves out the one you don't need.

## Graphs
On a velocity–time graph, the gradient is the acceleration and the area under the graph is the displacement. On a displacement–time graph, the gradient is the velocity.

## Variable acceleration
When the motion is given as a function of time, use calculus: v = ds/dt and a = dv/dt. Going the other way, s = ∫v dt and v = ∫a dt; use an initial condition to find the constant.

## Worked example
v = 3t² − 12t + 9. The particle is at rest when 3(t − 1)(t − 3) = 0, so at t = 1 s and t = 3 s. The acceleration is a = 6t − 12.

## Common mistakes
- Using suvat when the acceleration is not constant.
- Confusing distance with displacement when the particle turns round.`,
            questions: [
                ['A car accelerates uniformly from 4 m/s to 20 m/s in 8 s. Find its acceleration and the distance travelled.', 'a = (20 − 4) ÷ 8 = 2 m/s². s = ½(4 + 20) × 8 = 96 m.'],
                ['A ball is thrown vertically upwards at 15 m/s. Find its greatest height and the time until it returns to the point of projection.', 'At the top v = 0: 0 = 225 − 20s, so s = 11.25 m. Time up = 15 ÷ 10 = 1.5 s, so it returns after 3 s.'],
                ['A particle moves with v = 3t² − 12t + 9 m/s. Find when it is at rest, and its acceleration at t = 2.', '3(t − 1)(t − 3) = 0, so t = 1 s or t = 3 s. a = 6t − 12, so at t = 2, a = 0.'],
                ['For the same particle, find its displacement from t = 0 to t = 1.', 's = ∫(3t² − 12t + 9) dt = t³ − 6t² + 9t. At t = 1: 1 − 6 + 9 = 4 m.'],
            ],
            cards: [
                ['When can you use the suvat equations?', 'Only when the acceleration is constant.'],
                ['What does the area under a velocity–time graph give?', 'The displacement.'],
                ['How are s, v and a linked for variable motion?', 'v = ds/dt and a = dv/dt; integrate to go the other way.'],
            ] },
        { id: 'unit_177209624698468fjp7', slug: 'momentum', name: 'Momentum',
            lesson: `# Momentum

Syllabus reference: 9709 4.3.

## Momentum
Momentum = mass × velocity. It is a vector, so choose a positive direction and give every velocity a sign.

## Conservation of momentum
When two particles collide, and no external force acts along the line of motion, the total momentum before equals the total momentum after:
m₁u₁ + m₂u₂ = m₁v₁ + m₂v₂.
If the particles coalesce (join together), they move off as one particle of mass m₁ + m₂.

## Worked example
A 3 kg particle moving at 4 m/s hits a 2 kg particle at rest, and they coalesce.
3 × 4 + 0 = 5v, so v = 2.4 m/s.
Kinetic energy before: ½ × 3 × 4² = 24 J. After: ½ × 5 × 2.4² = 14.4 J. So 9.6 J is lost.

## Common mistakes
- Forgetting the minus sign on a velocity in the opposite direction.
- Assuming kinetic energy is conserved: in most collisions some is lost.`,
            questions: [
                ['A 3 kg particle moving at 4 m/s collides with a 2 kg particle at rest. They coalesce. Find their common speed.', '3 × 4 = 5v, so v = 2.4 m/s.'],
                ['A 2 kg particle moving at 5 m/s meets a 3 kg particle moving at 1 m/s in the opposite direction. Afterwards the 2 kg particle moves back at 1 m/s. Find the velocity of the 3 kg particle.', 'Before: 2(5) + 3(−1) = 7. After: 2(−1) + 3v = 7, so v = 3 m/s in the original direction of the 2 kg particle.'],
                ['A 0.02 kg bullet is fired at 400 m/s from a 4 kg gun that was at rest. Find the recoil speed of the gun.', 'Total momentum stays 0: 0.02 × 400 = 4v, so v = 2 m/s backwards.'],
                ['In the first question, find the kinetic energy lost in the collision.', 'Before: ½ × 3 × 16 = 24 J. After: ½ × 5 × 2.4² = 14.4 J. Loss = 9.6 J.'],
            ],
            cards: [
                ['What is momentum?', 'Mass × velocity, a vector measured in N s (or kg m/s).'],
                ['State the principle of conservation of momentum.', 'With no external impulse, total momentum before a collision equals total momentum after.'],
                ['What does "coalesce" mean in a collision?', 'The particles join and move off together with one common velocity.'],
            ] },
        { id: 'unit_1772096251658m03am7', slug: 'newtons-laws', name: 'Newton’s laws of motion',
            lesson: `# Newton’s laws of motion

Syllabus reference: 9709 4.4.

## Newton’s second law
Resultant force = mass × acceleration (F = ma). Draw a force diagram, choose the direction of acceleration as positive, and write one equation for each direction.

## Newton’s third law
If A pushes on B, B pushes on A with an equal and opposite force. The two forces act on different bodies, so they never cancel in the same equation.

## Connected particles
Two particles joined by a light inextensible string have the same acceleration, and the tension is the same along the string, including over a smooth pulley. Write F = ma for each particle separately, or for the whole system to find the acceleration quickly.

## Worked example
Masses of 3 kg and 2 kg hang over a smooth pulley.
3 kg: 30 − T = 3a. 2 kg: T − 20 = 2a. Adding gives 10 = 5a, so a = 2 m/s² and T = 24 N.

## Common mistakes
- Using the weight instead of the resultant force in F = ma.
- Using mg for the normal reaction when another force has a vertical component.`,
            questions: [
                ['A 4 kg block on a smooth horizontal surface is pulled by a horizontal force of 12 N. Find its acceleration.', 'a = 12 ÷ 4 = 3 m/s².'],
                ['A lift of mass 500 kg accelerates upwards at 2 m/s². Find the tension in the cable.', 'T − 500 × 10 = 500 × 2, so T = 6000 N.'],
                ['Particles of 3 kg and 2 kg hang over a smooth pulley on a light inextensible string. Find the acceleration and the tension.', '3 kg: 30 − T = 3a. 2 kg: T − 20 = 2a. Adding: 10 = 5a, so a = 2 m/s², and T = 24 N.'],
                ['A 6 kg box on a rough horizontal floor (μ = 0.25) is pulled by a horizontal force of 30 N. Find its acceleration.', 'R = 60 N, so friction = 0.25 × 60 = 15 N. a = (30 − 15) ÷ 6 = 2.5 m/s².'],
            ],
            cards: [
                ['State Newton’s second law.', 'Resultant force = mass × acceleration.'],
                ['Why do third-law pairs never cancel?', 'They act on different bodies.'],
                ['What is the same for two particles on a light inextensible string over a smooth pulley?', 'Their acceleration and the tension in the string.'],
            ] },
        { id: 'unit_1772096256010l9ilt3', slug: 'energy-work-power', name: 'Energy, work and power',
            lesson: `# Energy, work and power

Syllabus reference: 9709 4.5.

## Work
Work done by a force = force × distance moved in the direction of the force. If the force is at angle θ to the motion, W = Fd cos θ. Work against friction or resistance is energy lost from the system.

## Energy
Kinetic energy is ½mv². A change of height h changes gravitational potential energy by mgh. The work–energy principle: work done by driving forces − work done against resistances = change in kinetic energy + change in potential energy.

## Power
Power is the rate of doing work. For a vehicle with driving force F at speed v, P = Fv. At maximum (constant) speed the driving force equals the resistance.

## Worked example
A car's engine works at 30 kW. At 15 m/s the driving force is 30 000 ÷ 15 = 2000 N. With resistance 1200 N and mass 1000 kg, a = 800 ÷ 1000 = 0.8 m/s².

## Common mistakes
- Using kilowatts instead of watts in P = Fv.
- Leaving out the potential energy change on a slope.`,
            questions: [
                ['A force of 50 N at 60° to the horizontal pulls a box 8 m along horizontal ground. Find the work done by the force.', 'W = 50 cos 60° × 8 = 25 × 8 = 200 J.'],
                ['A 2 kg particle falls from rest through 5 m with no air resistance. Find its speed.', 'mgh = ½mv², so v² = 2 × 10 × 5 = 100 and v = 10 m/s.'],
                ['A car’s engine works at 30 kW and the car moves at a constant 25 m/s. Find the resistance.', 'Constant speed, so driving force = resistance. F = P ÷ v = 30 000 ÷ 25 = 1200 N.'],
                ['The same car has mass 1000 kg. Find its acceleration at 15 m/s, with the same power and resistance.', 'Driving force = 30 000 ÷ 15 = 2000 N. a = (2000 − 1200) ÷ 1000 = 0.8 m/s².'],
            ],
            cards: [
                ['Work done by a force at angle θ to the motion?', 'W = Fd cos θ.'],
                ['Power formula for a vehicle?', 'P = Fv, where F is the driving force.'],
                ['State the work–energy principle.', 'Work done by driving forces − work done against resistances = gain in KE + gain in PE.'],
            ] },
    ],
};
