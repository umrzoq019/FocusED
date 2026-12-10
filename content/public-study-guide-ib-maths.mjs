export const ibQuadraticGuide = {
  "slug": "ib-aa-quadratic-graphs",
  "title": "Read and sketch quadratic graphs",
  "shortTitle": "Quadratic graphs and vertex form",
  "subject": "IB DP Mathematics: Analysis and Approaches",
  "category": "Mathematics",
  "minutes": 18,
  "updatedAt": "2026-12-10",
  "summary": "Use vertex, factored and expanded forms to sketch parabolas and solve quadratic equations.",
  "prerequisites": "Expand brackets, solve simple equations, and plot coordinates.",
  "outcomes": [
    "Read a vertex, axis of symmetry and range from vertex form.",
    "Use intercepts and symmetry to produce a labelled sketch.",
    "Choose a convenient form and show the reasoning in a written response."
  ],
  "introduction": "The graph of a quadratic connects three tasks you may be asked to do together: sketch the curve, solve an equation and interpret the result. Each algebraic form highlights different information. Start with the feature the question asks for, then choose a form that reveals it.",
  "sections": [
    {
      "id": "vertex-form",
      "title": "Read vertex form",
      "paragraphs": [
        "In f(x) = a(x − h)² + k, the squared term is zero at x = h. The vertex is (h, k), and the axis of symmetry is x = h. Inputs equally far from h have the same output.",
        "When a > 0, multiplying a square by a gives a nonnegative value, so k is the minimum and the range is y ≥ k for real x. When a < 0, k is the maximum and the range is y ≤ k. Read x + 3 as x − (−3), which places the axis at x = −3."
      ],
      "takeaway": "The sign of a sets the opening direction. The expression inside the brackets is zero at the vertex."
    },
    {
      "id": "intercepts",
      "title": "Use the intercepts to sketch",
      "paragraphs": [
        "For f(x) = a(x − r₁)(x − r₂), the roots r₁ and r₂ give the x-intercepts. Their midpoint is the axis of symmetry. Find the y-intercept by substituting x = 0.",
        "On a sketch, label the axes, vertex and known intercepts. If the vertex lies on the x-axis, the curve touches that axis at one point. If an upward-opening parabola has a positive minimum, it stays above the x-axis and has no real roots."
      ],
      "takeaway": "Roots give points on the horizontal axis. Evaluating f(0) gives a point on the vertical axis."
    },
    {
      "id": "choose-a-form",
      "title": "Choose a form and show your method",
      "paragraphs": [
        "If the question asks for a turning point and you have an expanded expression, try completing the square. For x² − 6x + 11, half the x coefficient is −3. Expand (x − 3)² to see it equals x² − 6x + 9, then add 2 to restore the constant.",
        "If the question asks where the graph meets y = c, solve f(x) = c. In vertex form, isolate the square first. A positive result gives a positive and negative square root, zero gives one root, and a negative result gives no real roots."
      ],
      "takeaway": "Write the equation you are solving and show how it gives the labelled points or final values."
    }
  ],
  "figure": {
    "alt": "The graph of y = (x − 2)² − 1 opens upward. Its vertex is (2, −1), roots are 1 and 3, and y-intercept is 3.",
    "caption": "The dashed line x = 2 passes through the vertex. The two roots are equally far from it."
  },
  "examples": [
    {
      "title": "Sketch a parabola from vertex form",
      "prompt": "Sketch f(x) = (x − 2)² − 1 and label the vertex and three intercepts.",
      "steps": [
        "The square is zero at x = 2, so the vertex is (2, −1) and the axis is x = 2.",
        "Set f(x) = 0. Then (x − 2)² = 1, so x − 2 = ±1 and the roots are x = 1 and x = 3.",
        "Evaluate f(0) = (−2)² − 1 = 3 for the y-intercept. Draw an upward-opening curve through the labelled points."
      ],
      "answer": "Vertex (2, −1), x-intercepts (1, 0) and (3, 0), y-intercept (0, 3).",
      "reflection": "Check that the roots are symmetric about x = 2."
    },
    {
      "title": "Solve an intersection in a written response",
      "prompt": "Write g(x) = −x² + 6x − 5 in vertex form, then solve g(x) = 3.",
      "steps": [
        "Factor −1 from the x terms: g(x) = −(x² − 6x) − 5.",
        "Substitute x² − 6x = (x − 3)² − 9 to get g(x) = −(x − 3)² + 4.",
        "Set −(x − 3)² + 4 = 3. Then (x − 3)² = 1, so x = 3 ± 1."
      ],
      "answer": "g(x) = −(x − 3)² + 4. The intersections are (2, 3) and (4, 3).",
      "reflection": "A complete written answer shows the completed square, the equation at height 3, and both solutions."
    }
  ],
  "misconception": {
    "claim": "“The x-coordinate of the vertex in (x + 4)² − 2 is 4.”",
    "correction": "Set the bracket equal to zero. x + 4 = 0 gives x = −4, so the vertex is (−4, −2)."
  },
  "questions": [
    {
      "id": "vertex",
      "prompt": "What is the vertex of f(x) = 2(x + 3)² − 5?",
      "hint": "Find the input that makes the square zero.",
      "answer": "b",
      "choices": [
        {
          "id": "a",
          "text": "(3, −5)",
          "feedback": "At x = 3 the bracket is 6. The bracket is zero at x = −3."
        },
        {
          "id": "b",
          "text": "(−3, −5)",
          "feedback": "At x = −3 the square vanishes, leaving the minimum value −5."
        },
        {
          "id": "c",
          "text": "(−3, 5)",
          "feedback": "The vertical shift is −5, so the vertex lies below the x-axis."
        }
      ]
    },
    {
      "id": "axis",
      "prompt": "What is the axis of symmetry of f(x) = (x − 2)(x − 8)?",
      "hint": "Find the midpoint of the two roots.",
      "answer": "c",
      "choices": [
        {
          "id": "a",
          "text": "x = 3",
          "feedback": "Three is the distance from either root to their midpoint. Add it to 2 to get 5."
        },
        {
          "id": "b",
          "text": "x = 6",
          "feedback": "Six is the distance between the intercepts. The axis divides this distance in half."
        },
        {
          "id": "c",
          "text": "x = 5",
          "feedback": "The roots are 2 and 8, and their midpoint is (2 + 8)/2 = 5."
        }
      ]
    },
    {
      "id": "range",
      "prompt": "What is the range of f(x) = 7 − (x − 1)² over the real numbers?",
      "hint": "A square is nonnegative, and here it is subtracted from 7.",
      "answer": "a",
      "choices": [
        {
          "id": "a",
          "text": "y ≤ 7",
          "feedback": "The greatest possible value is 7, attained at x = 1. Outputs can decrease without bound."
        },
        {
          "id": "b",
          "text": "y ≥ 7",
          "feedback": "The parabola opens down because the squared term has coefficient −1. Seven is its maximum."
        },
        {
          "id": "c",
          "text": "y ≤ 1",
          "feedback": "One is an input. The largest output occurs at that input and equals 7."
        }
      ]
    },
    {
      "id": "intersection",
      "prompt": "At which inputs does (x − 4)² − 2 equal 7?",
      "hint": "Isolate the square, then use both signs of the square root.",
      "answer": "b",
      "choices": [
        {
          "id": "a",
          "text": "x = 7 only",
          "feedback": "Seven works. The other sign gives x − 4 = −3, so x = 1 also works."
        },
        {
          "id": "b",
          "text": "x = 1 and x = 7",
          "feedback": "The square equals 9. Hence x − 4 = ±3 and both inputs give output 7."
        },
        {
          "id": "c",
          "text": "x = −5 and x = 13",
          "feedback": "These inputs make x − 4 equal ±9. Square roots of 9 are ±3."
        }
      ]
    }
  ],
  "next": {
    "label": "Check the official IB mathematics scope for your exam session",
    "href": "https://www.ibo.org/programmes/diploma-programme/curriculum/mathematics/"
  },
  "standalone": true
};
