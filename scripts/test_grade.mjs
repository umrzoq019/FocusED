const payload = {
    examTitle: "A-level Chemistry - Atomic Structure",
    questions: [
        { id: 1, text: "State the trend in atomic radius across Period 3 and explain it. [2 marks]", marks: 2, topic: "Periodicity" }
    ],
    studentAnswers: [
        { questionId: 1, answer: "Atomic radius decreases because nuclear charge increases while shielding remains similar." }
    ]
};

fetch("http://localhost:3000/api/grade-paper", {
    method: "POST",
    headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer user_demo_student"
    },
    body: JSON.stringify(payload)
})
.then(async res => {
    console.log("Status:", res.status);
    const text = await res.text();
    console.log("Body:", text);
})
.catch(err => {
    console.error("Fetch Error:", err);
});
