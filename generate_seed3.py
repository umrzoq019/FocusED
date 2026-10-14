import os

def escape_sql(text):
    return text.replace("'", "''")

units = [
    ("unit_alp_electricity", "sub_alevel_phys", "Electricity"),
    ("unit_alp_circuits", "sub_alevel_phys", "D.C. Circuits"),
    ("unit_alp_particles", "sub_alevel_phys", "Particle Physics")
]

flashcards = []
questions = []

# ----------------- Topic 9: Electricity -----------------
fc_elec = [
    ("Define electric current.", "The rate of flow of electric charge (I = Q/t)."),
    ("Define potential difference.", "Energy transferred from electrical to other forms per unit charge (V = W/Q)."),
    ("Define electromotive force (EMF).", "Energy transferred from other forms to electrical energy per unit charge."),
    ("Define resistance.", "The ratio of potential difference to current (R = V/I)."),
    ("State Ohm's law.", "Current is directly proportional to potential difference, provided temperature is constant."),
    ("What is resistivity?", "ρ = RA/L, a property of a material measuring how strongly it resists electric current."),
    ("Describe the I-V graph of a filament lamp.", "Curve passing through origin; gradient decreases as V increases (resistance increases with temperature)."),
    ("Describe the I-V graph of a semiconductor diode.", "Zero current in reverse bias and up to ~0.6V in forward bias, then current rises sharply."),
    ("What is an NTC thermistor?", "A Negative Temperature Coefficient thermistor; its resistance decreases as temperature increases."),
    ("What is an LDR?", "Light-Dependent Resistor; its resistance decreases as light intensity increases.")
]
for i, (f, b) in enumerate(fc_elec):
    flashcards.append((f"fc_alp_elec_{i+1:02d}", "unit_alp_electricity", "sub_alevel_phys", f, b))

for i in range(1, 21):
    questions.append((
        f"q_alp_elec_{i:02d}", 
        "unit_alp_electricity", 
        f"A copper wire of length {1.5 + i*0.1:.2f} m and cross-sectional area {2.0 + i*0.1:.2f} × 10^-7 m² has a current of {3.0 + i*0.2:.1f} A. The resistivity of copper is 1.7 × 10^-8 Ωm. Calculate the resistance of the wire. [3 marks]", 
        f"• R = ρL/A [1 mark]\n• R = (1.7 × 10^-8 × {1.5 + i*0.1:.2f}) / ({2.0 + i*0.1:.2f} × 10^-7) [1 mark]\n• R = { (1.7e-8 * (1.5 + i*0.1)) / ((2.0 + i*0.1) * 1e-7):.3f} Ω [1 mark]"
    ))

# ----------------- Topic 10: D.C. Circuits -----------------
fc_circ = [
    ("State Kirchhoff's first law.", "The sum of currents entering a junction equals the sum of currents leaving the junction."),
    ("What conservation principle does Kirchhoff's first law rely on?", "Conservation of charge."),
    ("State Kirchhoff's second law.", "In any closed loop, the sum of e.m.f.s is equal to the sum of p.d.s."),
    ("What conservation principle does Kirchhoff's second law rely on?", "Conservation of energy."),
    ("Formula for total resistance in series?", "R = R1 + R2 + R3 + ..."),
    ("Formula for total resistance in parallel?", "1/R = 1/R1 + 1/R2 + 1/R3 + ..."),
    ("What is a potential divider?", "A circuit that uses two or more resistors in series to divide an input voltage into a smaller output voltage."),
    ("What is internal resistance (r)?", "The resistance within a power source that causes a drop in terminal p.d. when current flows."),
    ("Equation relating e.m.f., terminal p.d. and internal resistance?", "E = V + Ir (or E = I(R + r))"),
    ("How do you find internal resistance from a V-I graph?", "The gradient of the V-I graph is negative internal resistance (-r).")
]
for i, (f, b) in enumerate(fc_circ):
    flashcards.append((f"fc_alp_circ_{i+1:02d}", "unit_alp_circuits", "sub_alevel_phys", f, b))

for i in range(1, 21):
    questions.append((
        f"q_alp_circ_{i:02d}", 
        "unit_alp_circuits", 
        f"A battery of e.m.f. {9.0 + i*0.5:.1f} V and internal resistance {0.5 + i*0.1:.1f} Ω is connected in series with a resistor of resistance {4.0 + i*0.5:.1f} Ω. Calculate the current in the circuit and the terminal p.d. [4 marks]", 
        f"• I = E / (R + r) [1 mark]\n• I = {9.0 + i*0.5:.1f} / ({4.0 + i*0.5:.1f} + {0.5 + i*0.1:.1f}) = {(9.0 + i*0.5) / (4.5 + i*0.6):.2f} A [1 mark]\n• V = IR [1 mark]\n• V = {(9.0 + i*0.5) / (4.5 + i*0.6):.2f} × {4.0 + i*0.5:.1f} = {((9.0 + i*0.5) / (4.5 + i*0.6)) * (4.0 + i*0.5):.2f} V [1 mark]"
    ))

# ----------------- Topic 11: Particle Physics -----------------
fc_part = [
    ("What is a nucleon?", "A particle found in the nucleus (a proton or a neutron)."),
    ("Define isotopes.", "Nuclei of the same element with the same number of protons but a different number of neutrons."),
    ("What are fundamental particles?", "Particles that cannot be broken down into smaller components (e.g., quarks, leptons)."),
    ("What is a hadron?", "A particle made of quarks that experiences the strong nuclear force (e.g., protons, neutrons)."),
    ("What is a baryon?", "A hadron made of three quarks (e.g., proton = uud)."),
    ("What is a meson?", "A hadron made of a quark and an anti-quark pair."),
    ("What are leptons?", "Fundamental particles that do not experience the strong nuclear force (e.g., electrons, neutrinos)."),
    ("Describe alpha decay.", "Emission of a helium nucleus (2 protons, 2 neutrons); nucleon number decreases by 4, proton number by 2."),
    ("Describe beta-minus decay.", "A neutron turns into a proton, emitting an electron and an electron antineutrino."),
    ("Describe beta-plus decay.", "A proton turns into a neutron, emitting a positron and an electron neutrino."),
    ("Quark composition of a proton?", "Up, up, down (uud)."),
    ("Quark composition of a neutron?", "Up, down, down (udd)."),
    ("What is mass defect?", "The difference between the total mass of the individual nucleons and the mass of the nucleus."),
    ("What is binding energy?", "The minimum energy required to completely separate all nucleons in a nucleus to infinity."),
    ("Equation for mass-energy equivalence?", "E = mc^2")
]
for i, (f, b) in enumerate(fc_part):
    flashcards.append((f"fc_alp_part_{i+1:02d}", "unit_alp_particles", "sub_alevel_phys", f, b))

for i in range(1, 21):
    questions.append((
        f"q_alp_part_{i:02d}", 
        "unit_alp_particles", 
        f"In a nuclear reaction, the mass defect is {0.050 + i*0.005:.3f} u. (1 u = 1.66 × 10^-27 kg, c = 3.0 × 10^8 m/s). Calculate the binding energy released in Joules. [3 marks]", 
        f"• Mass defect in kg = {0.050 + i*0.005:.3f} × 1.66 × 10^-27 [1 mark]\n• E = mc^2 [1 mark]\n• E = ({0.050 + i*0.005:.3f} × 1.66 × 10^-27) × (3.0 × 10^8)^2 = {((0.050 + i*0.005) * 1.66e-27) * (3e8)**2:.2e} J [1 mark]"
    ))

# Generate SQL
sql_parts = []

# Units
sql_parts.append("INSERT INTO prep_units (id, subject_id, name) VALUES")
unit_vals = [f"('{escape_sql(u[0])}', '{escape_sql(u[1])}', '{escape_sql(u[2])}')" for u in units]
sql_parts.append(",\n".join(unit_vals))
sql_parts.append("ON CONFLICT (id) DO NOTHING;\n")

# Flashcards
sql_parts.append("INSERT INTO prep_flashcards (id, unit_id, subject_id, front, back) VALUES")
fc_vals = [f"('{escape_sql(fc[0])}', '{escape_sql(fc[1])}', '{escape_sql(fc[2])}', '{escape_sql(fc[3])}', '{escape_sql(fc[4])}')" for fc in flashcards]
sql_parts.append(",\n".join(fc_vals))
sql_parts.append("ON CONFLICT (id) DO NOTHING;\n")

# Questions
sql_parts.append("INSERT INTO prep_questions (id, unit_id, question, answer) VALUES")
q_vals = [f"('{escape_sql(q[0])}', '{escape_sql(q[1])}', '{escape_sql(q[2])}', '{escape_sql(q[3])}')" for q in questions]
sql_parts.append(",\n".join(q_vals))
sql_parts.append("ON CONFLICT (id) DO NOTHING;\n")

with open(r"l:\FocusED(One and Only)\supabase\seed_alevel_physics_part3.sql", "w", encoding="utf-8") as f:
    f.write("\n".join(sql_parts))

print("Seed file generated successfully!")
