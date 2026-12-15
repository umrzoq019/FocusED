// Original FocusED questions mapped to the 2025–2027 Cambridge AS & A Level Physics syllabus.
import { physicalQuantitiesTopic, laterAsTopics } from './physics-9702-as-more.mjs';
import { aLevelTopics } from './physics-9702-a-level.mjs';
import { filterTopics } from '../app/lib/topicals.mjs';

export const PHYSICS_TOPICALS_PATH = '/mock-exams/physics-9702';
export const PHYSICS_SYLLABUS = 'https://www.cambridgeinternational.org/Images/664565-2025-2027-syllabus.pdf';
export const PHYSICS_OFFICIAL_PAPERS = 'https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-international-as-and-a-level-physics-9702/past-papers/';
export const PHYSICS_COURSE = '/exam-prep/a-level?subject=sub_alevel_phys&view=study';

const kinematicsToSolids = [
    {
        "id": "kinematics",
        "title": "Kinematics",
        "keywords": "projectiles horizontal launch velocity acceleration motion graphs",
        "intro": "Resolve horizontal and vertical motion, and distinguish displacement from distance.",
        "mcq": [
            {
                "id": "projectile-speed",
                "prompt": "A ball rolls off a horizontal ledge at 8.0 m s⁻¹ and lands 12 m horizontally from its launch point. Air resistance is negligible. Take g = 9.81 m s⁻². What is its speed just before it lands?",
                "options": [
                    "8.0 m s⁻¹",
                    "14.7 m s⁻¹",
                    "16.7 m s⁻¹",
                    "22.7 m s⁻¹"
                ],
                "answer": 2,
                "explanation": "The time of flight is 12 ÷ 8.0 = 1.5 s. The vertical speed reaches 9.81 × 1.5 = 14.7 m s⁻¹. Combine perpendicular components: √(8.0² + 14.7²) ≈ 16.7 m s⁻¹."
            },
            {
                "id": "signed-velocity",
                "prompt": "A trolley moves in a straight line. Its velocity falls uniformly from +4.0 m s⁻¹ to −2.0 m s⁻¹ in 3.0 s. What total distance does it travel in this time?",
                "options": [
                    "3.0 m",
                    "5.0 m",
                    "6.0 m",
                    "9.0 m"
                ],
                "answer": 1,
                "explanation": "The velocity is zero after 2.0 s. The areas of the two triangles on the velocity–time graph have magnitudes ½ × 2.0 × 4.0 = 4.0 m and ½ × 1.0 × 2.0 = 1.0 m. Add both magnitudes for distance: 5.0 m."
            }
        ],
        "structured": {
            "setup": "A marble is launched horizontally at 7.5 m s⁻¹ from a ledge 1.80 m above the floor. Air resistance is negligible. Take g = 9.81 m s⁻².",
            "parts": [
                {
                    "question": "Calculate the time from launch to impact.",
                    "points": [
                        "Apply vertical motion with zero initial vertical velocity: 1.80 = ½ × 9.81 × t².",
                        "Obtain t = 0.606 s or 0.61 s."
                    ]
                },
                {
                    "question": "Calculate the horizontal distance from the ledge to the landing point.",
                    "points": [
                        "Use the constant horizontal speed: x = 7.5t.",
                        "Obtain x = 4.54 m or 4.5 m. Accept a consistent calculation using the answer to the previous part."
                    ]
                },
                {
                    "question": "Calculate the angle of its velocity below the horizontal immediately before impact.",
                    "points": [
                        "Find vᵧ = 9.81t downward and use tan θ = vᵧ / 7.5.",
                        "Obtain about 38° below the horizontal. Accept a consistent angle using the answer to the first part."
                    ]
                }
            ]
        }
    },
    {
        "id": "dynamics",
        "title": "Dynamics",
        "keywords": "forces free-body diagram friction Newton laws normal reaction lift",
        "intro": "Identify the forces on one body and apply Newton’s second law along a chosen direction.",
        "mcq": [
            {
                "id": "lift-scale",
                "prompt": "A student of mass 60 kg stands on a scale in a lift. The lift is travelling upward and slowing down at 1.5 m s⁻². Take g = 9.81 m s⁻². What upward force does the scale exert on the student?",
                "options": [
                    "90 N",
                    "500 N",
                    "590 N",
                    "680 N"
                ],
                "answer": 1,
                "explanation": "The acceleration is downward even though the velocity is upward. Taking upward as positive, R − mg = −ma. So R = 60(9.81 − 1.5) ≈ 500 N."
            },
            {
                "id": "newton-pair",
                "prompt": "A book rests on a horizontal table. Which force forms a Newton’s third-law pair with the upward contact force that the table exerts on the book?",
                "options": [
                    "The downward gravitational force on the book",
                    "The upward gravitational force on Earth due to the book",
                    "The downward contact force that the book exerts on the table",
                    "The downward gravitational force on the table"
                ],
                "answer": 2,
                "explanation": "The pair acts on different objects and comes from the same interaction. The table pushes the book up and the book pushes the table down."
            }
        ],
        "structured": {
            "setup": "A 2.5 kg box slides along a horizontal floor. A horizontal force of 12 N pulls it in the direction of motion. A constant frictional force of 4.0 N acts on it.",
            "parts": [
                {
                    "question": "State the two vertical forces acting on the box, giving their directions.",
                    "points": [
                        "Weight acts downward.",
                        "The normal contact force from the floor acts upward."
                    ]
                },
                {
                    "question": "Calculate the horizontal acceleration of the box.",
                    "points": [
                        "Calculate the forward resultant force: 12 − 4.0 = 8.0 N.",
                        "Use a = F/m to obtain 8.0 ÷ 2.5 = 3.2 m s⁻² forward."
                    ]
                },
                {
                    "question": "The pulling force is removed while the box is still sliding. Calculate the acceleration immediately afterwards, giving its direction.",
                    "points": [
                        "The only horizontal force is the 4.0 N frictional force, opposing motion.",
                        "Obtain 4.0 ÷ 2.5 = 1.6 m s⁻² opposite the motion."
                    ]
                }
            ]
        }
    },
    {
        "id": "momentum",
        "title": "Momentum and collisions",
        "keywords": "dynamics impulse conservation rebound force-time collision",
        "intro": "Choose a positive direction before adding momenta or calculating impulse.",
        "mcq": [
            {
                "id": "rebound-impulse",
                "prompt": "A 0.20 kg ball moving at 9.0 m s⁻¹ towards a wall rebounds at 6.0 m s⁻¹ along the same line. What is the magnitude of the impulse on the ball?",
                "options": [
                    "0.60 N s",
                    "1.2 N s",
                    "1.8 N s",
                    "3.0 N s"
                ],
                "answer": 3,
                "explanation": "Take motion towards the wall as positive. Δp = 0.20(−6.0 − 9.0) = −3.0 N s. The negative sign gives the direction. The magnitude is 3.0 N s."
            },
            {
                "id": "stick-together",
                "prompt": "A 0.60 kg trolley travelling at 2.5 m s⁻¹ strikes a stationary 0.40 kg trolley. The two stick together. External impulse is negligible. What is their common speed immediately after collision?",
                "options": [
                    "1.0 m s⁻¹",
                    "1.5 m s⁻¹",
                    "2.0 m s⁻¹",
                    "2.5 m s⁻¹"
                ],
                "answer": 1,
                "explanation": "Conserve momentum: 0.60 × 2.5 = (0.60 + 0.40)v. Therefore v = 1.5 m s⁻¹ in the original direction of the moving trolley."
            }
        ],
        "structured": {
            "setup": "Trolley A of mass 0.80 kg moves right at 1.5 m s⁻¹. Trolley B of mass 0.40 kg moves left at 0.50 m s⁻¹. They collide, stick together, and move as one body. The external impulse is negligible.",
            "parts": [
                {
                    "question": "Calculate the total momentum immediately before the collision, giving its direction.",
                    "points": [
                        "Choose a positive direction and use opposite signs for the velocities: taking right as positive gives 0.80(1.5) + 0.40(−0.50).",
                        "Obtain 1.0 kg m s⁻¹ to the right."
                    ]
                },
                {
                    "question": "Calculate their common velocity immediately after the collision.",
                    "points": [
                        "Use conservation of momentum: (0.80 + 0.40)v = 1.0.",
                        "Obtain about 0.83 m s⁻¹ to the right. Accept a consistent result from the preceding part."
                    ]
                },
                {
                    "question": "State whether the collision is elastic. Explain how the given information supports your answer.",
                    "points": [
                        "State that the collision is inelastic.",
                        "Explain that they stick together and lose kinetic energy, or show that total kinetic energy decreases from 0.95 J to about 0.42 J."
                    ]
                }
            ]
        }
    },
    {
        "id": "forces-density-pressure",
        "title": "Forces, density and pressure",
        "keywords": "moments torque equilibrium pressure hydrostatic density upthrust buoyancy pivot",
        "intro": "Use perpendicular moment arms and compare the pressure at different depths.",
        "mcq": [
            {
                "id": "beam-load",
                "prompt": "A light horizontal beam is pivoted 0.30 m from its left end. A 20 N downward force acts at the left end. What downward force must act 0.50 m to the right of the pivot to balance the beam?",
                "options": [
                    "6.0 N",
                    "12 N",
                    "20 N",
                    "33 N"
                ],
                "answer": 1,
                "explanation": "Balance opposing moments about the pivot: 20 × 0.30 = F × 0.50. Therefore F = 12 N."
            },
            {
                "id": "depth-pressure",
                "prompt": "A diver moves from a depth of 2.0 m to a depth of 5.0 m in still water of density 1000 kg m⁻³. Take g = 9.81 m s⁻². By how much does the pressure on the diver increase?",
                "options": [
                    "19.6 kPa",
                    "29.4 kPa",
                    "49.1 kPa",
                    "68.7 kPa"
                ],
                "answer": 1,
                "explanation": "The depth increases by 3.0 m. The pressure change is ρgΔh = 1000 × 9.81 × 3.0 = 29,430 Pa, or 29.4 kPa."
            }
        ],
        "structured": {
            "setup": "A uniform horizontal beam is 2.0 m long and weighs 30 N. It is hinged at its left end. A 20 N load hangs 1.5 m from the hinge. A vertical cable at the right end holds the beam in equilibrium.",
            "parts": [
                {
                    "question": "Calculate the clockwise moment about the hinge due to the weight of the beam alone.",
                    "points": [
                        "The beam’s weight acts at its centre, 1.0 m from the hinge.",
                        "Obtain 30 N m clockwise."
                    ]
                },
                {
                    "question": "Calculate the tension in the cable.",
                    "points": [
                        "Balance moments about the hinge: 2.0T = 30(1.0) + 20(1.5).",
                        "Obtain T = 30 N. Accept a consistent tension using the stated moment from part (a)."
                    ]
                },
                {
                    "question": "Calculate the magnitude and direction of the vertical force exerted by the hinge on the beam.",
                    "points": [
                        "Apply vertical force balance: R + T = 30 + 20.",
                        "Obtain 20 N upward. Accept a consistent result and direction using the tension from part (b)."
                    ]
                }
            ]
        }
    },
    {
        "id": "work-energy-power",
        "title": "Work, energy and power",
        "keywords": "kinetic gravitational potential efficiency power lifting friction energy transfer",
        "intro": "Track energy transfers, and use the force component along the displacement to find work done.",
        "mcq": [
            {
                "id": "angled-work",
                "prompt": "A force of 40 N acts at 60° to a horizontal displacement of 5.0 m. How much work is done by the force?",
                "options": [
                    "0 J",
                    "100 J",
                    "173 J",
                    "200 J"
                ],
                "answer": 1,
                "explanation": "The component along the displacement is 40 cos 60° = 20 N. The work done is 20 × 5.0 = 100 J."
            },
            {
                "id": "power-efficiency",
                "prompt": "A motor takes in 240 W of electrical power and delivers 180 W of useful mechanical power. What is its efficiency?",
                "options": [
                    "25%",
                    "60%",
                    "75%",
                    "133%"
                ],
                "answer": 2,
                "explanation": "Efficiency is useful output power divided by input power: 180 ÷ 240 = 0.75, or 75%."
            }
        ],
        "structured": {
            "setup": "A 30 kg crate is lifted vertically at constant speed through 2.0 m in 5.0 s. The motor draws 160 W of electrical power throughout the lift. Take g = 9.81 m s⁻².",
            "parts": [
                {
                    "question": "Calculate the gain in the crate’s gravitational potential energy.",
                    "points": [
                        "Use ΔE = mgΔh = 30 × 9.81 × 2.0.",
                        "Obtain about 590 J."
                    ]
                },
                {
                    "question": "Calculate the useful output power of the lift.",
                    "points": [
                        "Divide the energy gain by the time taken.",
                        "Obtain about 118 W, or 120 W to two significant figures. Accept a consistent result from part (a)."
                    ]
                },
                {
                    "question": "Calculate the efficiency of the lift.",
                    "points": [
                        "Use efficiency = useful output power ÷ input power.",
                        "Obtain about 74%. Accept a consistent result from part (b)."
                    ]
                }
            ]
        }
    },
    {
        "id": "deformation-of-solids",
        "title": "Deformation of solids",
        "keywords": "springs Hooke elasticity Young modulus stress strain load extension force constant elastic energy",
        "intro": "Connect force and extension to spring stiffness, and distinguish stress from strain.",
        "mcq": [
            {
                "id": "spring-energy",
                "prompt": "A spring obeys Hooke’s law and extends by 0.080 m when a force of 12 N is applied. How much elastic potential energy is stored at this extension?",
                "options": [
                    "0.24 J",
                    "0.48 J",
                    "0.96 J",
                    "1.5 J"
                ],
                "answer": 1,
                "explanation": "The stored energy is the triangular area under the force–extension graph: ½ × 12 × 0.080 = 0.48 J."
            },
            {
                "id": "wire-strain",
                "prompt": "A wire of original length 2.0 m extends by 0.60 mm. What is the tensile strain?",
                "options": [
                    "3.0 × 10⁻⁴",
                    "1.2 × 10⁻³",
                    "3.0 × 10⁻¹",
                    "3.3 × 10³"
                ],
                "answer": 0,
                "explanation": "Strain is extension divided by original length. Convert 0.60 mm to 6.0 × 10⁻⁴ m, then divide by 2.0 m to get 3.0 × 10⁻⁴."
            }
        ],
        "structured": {
            "setup": "A wire of original length 1.20 m and cross-sectional area 8.0 × 10⁻⁷ m² extends by 0.60 mm when a tensile force of 80 N is applied. The wire remains within its limit of proportionality.",
            "parts": [
                {
                    "question": "Calculate the tensile stress in the wire.",
                    "points": [
                        "Use stress = force ÷ cross-sectional area.",
                        "Obtain 1.0 × 10⁸ Pa."
                    ]
                },
                {
                    "question": "Calculate the tensile strain in the wire.",
                    "points": [
                        "Convert 0.60 mm to 6.0 × 10⁻⁴ m and divide by 1.20 m.",
                        "Obtain 5.0 × 10⁻⁴. Strain is dimensionless."
                    ]
                },
                {
                    "question": "Calculate the Young modulus of the wire material.",
                    "points": [
                        "Divide tensile stress by tensile strain.",
                        "Obtain 2.0 × 10¹¹ Pa. Accept a consistent result from parts (a) and (b)."
                    ]
                }
            ]
        }
    }
];

// Syllabus order: units first, then the original six topics, the rest of AS, then A Level 12–25.
export const asPhysicsTopics = [physicalQuantitiesTopic, ...kinematicsToSolids, ...laterAsTopics].map(topic => ({ ...topic, level: 'AS Level' }));
export const physicsTopics = [...asPhysicsTopics, ...aLevelTopics];

export function filterPhysicsTopics(query, topicId) {
    return filterTopics(physicsTopics, query, topicId);
}

// Page settings for app/mock-exams/TopicalPractice.js.
export const PHYSICS_TOPICAL_COURSE = {
    id: 'physics-9702',
    heading: 'Cambridge Physics 9702 topical practice',
    sheetTitle: 'Cambridge AS & A Level Physics 9702',
    summary: `9702 · ${asPhysicsTopics.length} AS and ${aLevelTopics.length} A Level topics. Choose multiple choice for instant feedback, or structured questions to mark your working against the scheme.`,
    searchPlaceholder: 'e.g. projectiles or impulse',
    papers: { 1: { label: 'Multiple choice · Paper 1 style', sheet: 'Paper 1 style' }, 2: { label: 'Structured · Papers 2 and 4 style', sheet: 'Papers 2 and 4 style' } },
    courseHref: PHYSICS_COURSE,
    courseLabel: 'Cambridge Physics 9702 lessons',
    footer: 'Original FocusED questions for every AS and A Level topic, not official Cambridge material. Use Cambridge resources for official papers.',
    syllabus: PHYSICS_SYLLABUS,
    officialPapers: PHYSICS_OFFICIAL_PAPERS,
    topics: physicsTopics,
};
