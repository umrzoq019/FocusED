import os

out_path = r"l:\FocusED(One and Only)\supabase\seed_alevel_physics_part1.sql"
os.makedirs(os.path.dirname(out_path), exist_ok=True)

with open(out_path, "w", encoding="utf-8") as f:
    f.write("-- Seed file for A-Level Physics Part 1\n\n")
    
    # Subject
    f.write("INSERT INTO public.prep_subjects (id, exam_type, name) VALUES \n")
    f.write("('sub_alevel_phys', 'A-level', 'Physics')\n")
    f.write("ON CONFLICT (id) DO NOTHING;\n\n")
    
    # Units
    f.write("INSERT INTO public.prep_units (id, subject_id, name) VALUES \n")
    f.write("('unit_alp_quantities', 'sub_alevel_phys', 'Physical Quantities & Units'),\n")
    f.write("('unit_alp_kinematics', 'sub_alevel_phys', 'Kinematics'),\n")
    f.write("('unit_alp_dynamics', 'sub_alevel_phys', 'Dynamics'),\n")
    f.write("('unit_alp_forces', 'sub_alevel_phys', 'Forces, Density & Pressure')\n")
    f.write("ON CONFLICT (id) DO NOTHING;\n\n")
    
    # Flashcards
    flashcards = []
    
    # Topic 1 Flashcards
    t1_fcs = [
        ("What are the six SI base units commonly used in A-Level Physics?", "Kilogram (kg), Metre (m), Second (s), Ampere (A), Kelvin (K), Mole (mol)."),
        ("What is meant by an equation being homogeneous?", "Every term on both sides of the equation has the same SI base units."),
        ("What are the SI base units of Force?", "kg m s⁻²"),
        ("What is the prefix and multiplier for ''nano''?", "Prefix: n, Multiplier: 10⁻⁹"),
        ("What is the prefix and multiplier for ''micro''?", "Prefix: μ, Multiplier: 10⁻⁶"),
        ("Define a scalar quantity.", "A quantity that has magnitude only, with no direction."),
        ("Define a vector quantity.", "A quantity that has both magnitude and direction."),
        ("Give three examples of vector quantities.", "Velocity, Acceleration, Force (or displacement, momentum, etc.)."),
        ("What is a reasonable estimate for the mass of an adult human?", "70 kg (accept 50 to 100 kg)."),
        ("What is a reasonable estimate for the speed of sound in air?", "330 m s⁻¹ (accept 300 to 350 m s⁻¹).")
    ]
    for i, (front, back) in enumerate(t1_fcs):
        flashcards.append(f"('fc_alp_quant_{i+1:02d}', 'unit_alp_quantities', 'sub_alevel_phys', '{front}', '{back}')")
        
    # Topic 2 Flashcards
    t2_fcs = [
        ("Define displacement.", "The straight-line distance and direction from a reference point (a vector quantity)."),
        ("Define velocity.", "The rate of change of displacement."),
        ("Define acceleration.", "The rate of change of velocity."),
        ("State the four SUVAT equations for uniform acceleration.", "v = u + at\ns = ut + ½at²\nv² = u² + 2as\ns = ½(u+v)t"),
        ("What does the gradient of a displacement-time graph represent?", "Velocity."),
        ("What does the gradient of a velocity-time graph represent?", "Acceleration."),
        ("What does the area under a velocity-time graph represent?", "Displacement."),
        ("What is the value of acceleration of free fall (g) on Earth?", "9.81 m s⁻²"),
        ("In projectile motion, what is the horizontal acceleration (ignoring air resistance)?", "Zero. Horizontal velocity is constant."),
        ("In projectile motion, what is the vertical acceleration?", "g (9.81 m s⁻² downwards).")
    ]
    for i, (front, back) in enumerate(t2_fcs):
        flashcards.append(f"('fc_alp_kin_{i+1:02d}', 'unit_alp_kinematics', 'sub_alevel_phys', '{front}', '{back}')")
        
    # Topic 3 Flashcards
    t3_fcs = [
        ("State Newton''s First Law of Motion.", "A body will remain at rest or continue to move with constant velocity unless acted upon by a resultant external force."),
        ("State Newton''s Second Law of Motion.", "The rate of change of momentum of a body is directly proportional to the resultant force acting on it, and occurs in the direction of the force (F = Δp/Δt)."),
        ("State Newton''s Third Law of Motion.", "If body A exerts a force on body B, then body B exerts a force of the same type that is equal in magnitude and opposite in direction on body A."),
        ("Define linear momentum.", "The product of an object''s mass and its velocity (p = mv)."),
        ("State the Principle of Conservation of Momentum.", "The total momentum of a closed system remains constant, provided no resultant external force acts on the system."),
        ("What is an elastic collision?", "A collision in which both total momentum and total kinetic energy are conserved."),
        ("What is an inelastic collision?", "A collision in which total momentum is conserved, but total kinetic energy is not conserved (some is dissipated as heat/sound)."),
        ("Define impulse.", "The product of a force and the time during which it acts (Impulse = FΔt). It is also equal to the change in momentum."),
        ("What does the area under a force-time graph represent?", "Impulse (or change in momentum)."),
        ("How does a rocket accelerate in a vacuum?", "It ejects mass (exhaust gases) backwards at high velocity, creating a backward momentum. By conservation of momentum, the rocket gains an equal forward momentum, leading to a forward force (thrust).")
    ]
    for i, (front, back) in enumerate(t3_fcs):
        flashcards.append(f"('fc_alp_dyn_{i+1:02d}', 'unit_alp_dynamics', 'sub_alevel_phys', '{front}', '{back}')")

    # Topic 4 Flashcards
    t4_fcs = [
        ("Define the moment of a force.", "The product of the force and the perpendicular distance from the pivot to the line of action of the force."),
        ("State the Principle of Moments.", "For a system in equilibrium, the sum of the clockwise moments about any point equals the sum of the anticlockwise moments about that same point."),
        ("Define centre of gravity.", "The point through which the entire weight of an object is considered to act."),
        ("What are the two conditions for an object to be in equilibrium?", "1. The resultant force in any direction is zero.\n2. The resultant moment about any point is zero."),
        ("Define density.", "Mass per unit volume (ρ = m/V)."),
        ("Define pressure.", "Normal force applied per unit area (p = F/A)."),
        ("State the equation for hydrostatic pressure at a depth h.", "p = ρgh"),
        ("Define upthrust.", "The upward force exerted by a fluid on an object submerged or floating in it, due to the difference in pressure between the top and bottom of the object."),
        ("State Archimedes'' principle.", "The upthrust on an object in a fluid is equal to the weight of the fluid displaced by the object."),
        ("What causes hydrostatic pressure in a fluid?", "The weight of the fluid column above the point in question.")
    ]
    for i, (front, back) in enumerate(t4_fcs):
        flashcards.append(f"('fc_alp_force_{i+1:02d}', 'unit_alp_forces', 'sub_alevel_phys', '{front}', '{back}')")

    f.write("INSERT INTO public.prep_flashcards (id, unit_id, subject_id, front, back) VALUES \n")
    f.write(",\n".join(flashcards))
    f.write("\nON CONFLICT (id) DO NOTHING;\n\n")
    
    
    # Questions
    questions = []
    
    # Topic 1: Quantities (20 questions)
    for i in range(1, 21):
        if i <= 5:
            q = f"Check the homogeneity of the equation $v^2 = u^2 + 2as$. [3 marks]"
            a = "• Left hand side units for v^2 are (m s^-1)^2 = m^2 s^-2 [1 mark]\n• Right hand side term 1 (u^2) units are (m s^-1)^2 = m^2 s^-2 [1 mark]\n• Right hand side term 2 (2as) units are (m s^-2)(m) = m^2 s^-2. Since all terms have identical base units, the equation is homogeneous [1 mark]"
        elif i <= 10:
            q = f"Convert {i*15} \u03bcm to km, expressing your answer in standard form. [2 marks]"
            val = (i*15) * 1e-6 / 1e3
            a = f"• Multiply by 10^-6 to get metres: {i*15} x 10^-6 m [1 mark]\n• Divide by 10^3 to get km: {val:.2e} km [1 mark]"
        elif i <= 15:
            q = f"A student states that kinetic energy and momentum are both vectors because they involve velocity. Evaluate this statement. [2 marks]"
            a = "• Momentum is a vector because it is the product of mass (scalar) and velocity (vector) [1 mark]\n• Kinetic energy is a scalar quantity, as it involves the square of velocity (speed squared) and energy has no direction [1 mark]"
        else:
            q = f"Estimate the kinetic energy of a sprinting athlete. Show your working. [3 marks]"
            a = "• Estimate mass of athlete approx 70 kg [1 mark]\n• Estimate sprinting speed approx 8-10 m s^-1 [1 mark]\n• KE = 1/2 m v^2 = 0.5 * 70 * 9^2 = approx 2800 J [1 mark]"
        questions.append(f"('q_alp_quant_{i:02d}', 'unit_alp_quantities', '{q}', '{a}')")

    # Topic 2: Kinematics (20 questions)
    for i in range(1, 21):
        if i <= 6:
            v = 10 + i
            q = f"A car accelerates uniformly from rest to a speed of {v} m s⁻¹ in {i+2} seconds. Calculate its acceleration. [2 marks]"
            acc = v / (i+2)
            a = f"• Uses a = (v-u)/t [1 mark]\n• a = ({v} - 0) / {i+2} = {acc:.2f} m s⁻² [1 mark]"
        elif i <= 12:
            q = f"A stone is dropped from a cliff of height {20+i*5} m. Assuming g = 9.81 m s⁻² and ignoring air resistance, calculate the time taken to hit the ground. [3 marks]"
            t = ((20+i*5)*2 / 9.81)**0.5
            a = f"• Uses s = ut + 1/2at^2 with u=0 [1 mark]\n• {20+i*5} = 0.5 * 9.81 * t^2 [1 mark]\n• t = {t:.2f} s [1 mark]"
        elif i <= 16:
            q = f"A projectile is launched horizontally at {15+i} m s⁻¹ from a height of 45 m. Calculate its horizontal range. [4 marks]"
            t = (45 * 2 / 9.81)**0.5
            r = (15+i) * t
            a = f"• Vertical motion: finds time using s = 1/2gt^2 [1 mark]\n• 45 = 0.5 * 9.81 * t^2 -> t = 3.03 s [1 mark]\n• Horizontal motion: Range = vx * t [1 mark]\n• Range = {15+i} * 3.03 = {r:.1f} m [1 mark]"
        else:
            q = f"Describe how the velocity and acceleration of a skydiver change from the moment they jump until they reach terminal velocity. [4 marks]"
            a = "• Initially, velocity is zero and acceleration is g (9.81 m s^-2) [1 mark]\n• As velocity increases, air resistance increases [1 mark]\n• Resultant downward force decreases, so acceleration decreases [1 mark]\n• Eventually air resistance equals weight, resultant force is zero, acceleration is zero, reaching terminal velocity [1 mark]"
        questions.append(f"('q_alp_kin_{i:02d}', 'unit_alp_kinematics', '{q}', '{a}')")

    # Topic 3: Dynamics (20 questions)
    for i in range(1, 21):
        if i <= 8:
            m1, u1 = 2.0, 5.0
            m2, u2 = 3.0, 0.0
            v = (m1*u1 + m2*u2)/(m1+m2)
            q = f"A trolley A of mass {m1} kg moving at {u1} m s⁻¹ collides with a stationary trolley B of mass {m2} kg. They stick together. Calculate their common velocity after collision. [3 marks]"
            a = f"• Total momentum before = m1*u1 = {m1} * {u1} = {m1*u1} kg m s^-1 [1 mark]\n• Equates momentum before to momentum after: {m1*u1} = (m1 + m2)v = {m1+m2}v [1 mark]\n• v = {v:.2f} m s^-1 [1 mark]"
        elif i <= 14:
            f = i * 10
            t = 0.5
            q = f"A force of {f} N acts on a mass of 4.0 kg for {t} s. Calculate the change in velocity of the mass. [3 marks]"
            dv = (f * t) / 4.0
            a = f"• Calculates impulse: F * t = {f} * {t} = {f*t} N s [1 mark]\n• Impulse = change in momentum = m * dv [1 mark]\n• dv = {f*t} / 4.0 = {dv:.2f} m s^-1 [1 mark]"
        else:
            q = f"Explain, using Newton''s laws of motion, why a passenger in a car is thrown forward when the car abruptly stops. [3 marks]"
            a = "• Passenger is initially moving at the same velocity as the car [1 mark]\n• By Newton''s First Law, the passenger will continue in uniform motion unless acted upon by a resultant force [1 mark]\n• When the car stops abruptly, if no sufficient backward force (like a seatbelt) acts on the passenger, they continue moving forward relative to the car [1 mark]"
        questions.append(f"('q_alp_dyn_{i:02d}', 'unit_alp_dynamics', '{q}', '{a}')")

    # Topic 4: Forces (20 questions)
    for i in range(1, 21):
        if i <= 7:
            m = 50 + i*5
            d1 = 2.0
            d2 = 1.5
            f = (m * 9.81 * d1) / d2
            q = f"A uniform beam is pivoted at one end. A mass of {m} kg hangs {d1} m from the pivot. An upward force F is applied {d2} m from the pivot to keep the beam horizontal. Calculate F. (Ignore the weight of the beam). [3 marks]"
            a = f"• Identifies clockwise moment = W * d1 = ({m} * 9.81) * {d1} = {m*9.81*d1:.1f} N m [1 mark]\n• Uses principle of moments: clockwise moments = anticlockwise moments [1 mark]\n• F * {d2} = {m*9.81*d1:.1f} -> F = {f:.1f} N [1 mark]"
        elif i <= 14:
            rho = 1000
            h = 10 + i
            p = rho * 9.81 * h
            q = f"Calculate the hydrostatic pressure exerted by water of density {rho} kg m⁻³ at a depth of {h} m. (g = 9.81 m s⁻²). [2 marks]"
            a = f"• Uses p = rho * g * h [1 mark]\n• p = {rho} * 9.81 * {h} = {p:.1f} Pa [1 mark]"
        else:
            v = i * 0.05
            u = 1000 * 9.81 * v
            q = f"An object of volume {v:.2f} m³ is fully submerged in water (density 1000 kg m⁻³). Calculate the upthrust acting on the object. [3 marks]"
            a = f"• States Archimedes principle or upthrust formula U = rho * V * g [1 mark]\n• Substitutes values: U = 1000 * {v:.2f} * 9.81 [1 mark]\n• U = {u:.1f} N [1 mark]"
        questions.append(f"('q_alp_force_{i:02d}', 'unit_alp_forces', '{q}', '{a}')")

    f.write("INSERT INTO public.prep_questions (id, unit_id, question, answer) VALUES \n")
    f.write(",\n".join(questions))
    f.write("\nON CONFLICT (id) DO NOTHING;\n\n")

print("SQL file generated.")
