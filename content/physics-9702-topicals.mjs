// Original FocusED questions mapped to the 2025–2027 Cambridge AS Physics syllabus.
export const PHYSICS_TOPICALS_PATH = '/mock-exams/physics-9702';
export const PHYSICS_SYLLABUS = 'https://www.cambridgeinternational.org/Images/664565-2025-2027-syllabus.pdf';
export const PHYSICS_OFFICIAL_PAPERS = 'https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-international-as-and-a-level-physics-9702/past-papers/';
export const PHYSICS_COURSE = '/exam-prep/a-level?subject=sub_alevel_phys&view=study';

export const physicsTopics = [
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
    }
];

export function filterPhysicsTopics(query, topicId) {
    const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
    return physicsTopics.filter(topic => {
        const searchText = (topic.title + ' ' + topic.keywords).toLowerCase();
        return (!topicId || topic.id === topicId) && terms.every(term => searchText.includes(term));
    });
}
