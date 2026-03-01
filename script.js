// --- 1. SUPABASE SETUP ---
// ⚠️ REPLACE THESE TWO LINES WITH YOUR ACTUAL SUPABASE URL AND KEY
const SUPABASE_URL = 'https://ulvvodlzgzinabdiwhqu.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVsdnZvZGx6Z3ppbmFiZGl3aHF1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIzMzc0ODksImV4cCI6MjA4NzkxMzQ4OX0.2waN5PvWeZXv9hICj4j8UjV3T1Fn8ldaNk28upbnd5s';

const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// --- 2. QUESTION DATA ---
const questions = [
    // Multiple Choice
    { q: "Which part of the plant is an 'herb' typically derived from?", a: ["Bark or roots", "The green, leafy parts", "Seeds and berries", "The flower buds"], correct: 1 },
    { q: "What is the recommended ratio when substituting fresh herbs for dried herbs?", a: ["1:1", "2:1", "3:1", "4:1"], correct: 2 },
    { q: "Which of these is considered a 'spice' rather than an herb?", a: ["Basil", "Cilantro", "Cinnamon", "Parsley"], correct: 2 },
    { q: "According to the slides, what is one of the 'Four Enemies' of spice storage?", a: ["Glass", "Opaque metal", "Oxygen", "Cold temperatures"], correct: 2 },
    { q: "Which herb is described as a 'staple ingredient in Mexican salsas and Indian curries'?", a: ["Sweet Basil", "Cilantro", "Parsley", "Mint"], correct: 1 },
    { q: "'Blooming' spices refers to which culinary technique?", a: ["Grinding whole seeds into a powder", "Heating ground spices in warm oil or butter", "Letting fresh herbs sit in water", "Toasting whole spices in a dry skillet"], correct: 1 },
    { q: "If a recipe calls for 1 Tablespoon of fresh herbs, how much dried herbs should you use?", a: ["1 Tablespoon", "2 Teaspoons", "1 Teaspoon", "1/2 Teaspoon"], correct: 2 },
    { q: "Which spice is known as the 'universal spice' and provides a sharp, earthy heat?", a: ["Cumin", "Paprika", "Black Pepper", "Ginger"], correct: 2 },
    { q: "Why should you avoid shaking spices directly over a steaming, boiling pot?", a: ["It causes the spices to burn", "Moisture from the steam damages the spices", "It releases too much aroma at once", "It changes the color of the spice"], correct: 1 },
    { q: "Which herb is an absolute essential for Italian cuisine, pesto, and tomato-based sauces?", a: ["Parsley", "Cilantro", "Sweet Basil", "Rosemary"], correct: 2 },
    { q: "Whole spices typically have a shelf life of how long?", a: ["6-12 months", "1-2 years", "3-5 years", "Indefinitely"], correct: 1 },
    { q: "Which of the following is a benefit of seasoning mentioned in the presentation?", a: ["Adding healthy fats", "Increasing calorie count", "Drawing out natural flavors without adding sodium", "Preserving food for longer periods"], correct: 2 },
    { q: "Which spice adds a 'gorgeous crimson color' and roasted bell pepper notes?", a: ["Ground Cumin", "Black Pepper", "Paprika", "Turmeric"], correct: 2 },
    { q: "In terms of 'flavor notes,' what do spices generally provide?", a: ["Bright, fresh top notes", "Deep, warm, and complex foundational flavors", "Slightly bitter finishing notes", "Citrusy and pungent notes"], correct: 1 },
    { q: "What is the best way to determine if a spice is still good to use?", a: ["Check the expiration date only", "Look at the color intensity", "Trust your nose; if it doesn't smell like anything, toss it", "Taste a large spoonful of it"], correct: 2 },
    
    // True or False
    { q: "True or False: Herbs are typically grown in tropical climates, while spices are grown in temperate climates.", a: ["True", "False"], correct: 1 },
    { q: "True or False: Dried herbs should be added at the very end of the cooking process to preserve their color.", a: ["True", "False"], correct: 1 },
    { q: "True or False: Our sense of smell accounts for a massive part of how we perceive taste.", a: ["True", "False"], correct: 0 },
    { q: "True or False: Ground spices last longer than whole spices.", a: ["True", "False"], correct: 1 },
    { q: "True or False: Parsley is used as a flavor base in classic French mirepoix.", a: ["True", "False"], correct: 0 },
    { q: "True or False: Spices can be derived from the bark, roots, seeds, buds, or berries of a plant.", a: ["True", "False"], correct: 0 },
    { q: "True or False: You should store your spices directly above the stove for easy access while cooking.", a: ["True", "False"], correct: 1 },
    { q: "True or False: Toasting whole spices in a dry skillet releases their volatile oils.", a: ["True", "False"], correct: 0 },
    { q: "True or False: Dried herbs are less concentrated than fresh herbs because their water has been removed.", a: ["True", "False"], correct: 1 },
    { q: "True or False: Using vibrant ingredients like red paprika or golden turmeric enhances a dish's visual appeal.", a: ["True", "False"], correct: 0 }
];

let currentIdx = 0;
let score = 0;
let violations = 0;
let quizActive = false;

// --- Lockout Check ---
window.onload = function() {
    if (localStorage.getItem("quizCompleted") === "true") {
        document.getElementById('setup-container').style.display = 'none';
        document.getElementById('lockout-container').style.display = 'block';
        document.getElementById('lockout-score').innerText = localStorage.getItem("finalScore") || "N/A";
    }
};

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

// --- Anti-Cheat Tab Monitor ---
window.addEventListener('blur', () => {
    if (quizActive) {
        violations++;
        alert(`Warning! You switched tabs or left the window. Violation ${violations} of 3.`);
        
        const violationTracker = document.getElementById('violation-count');
        if (violationTracker) {
            violationTracker.innerText = `Violations: ${violations}/3`;
        }
        
        if (violations >= 3) {
            endQuiz("Disqualified: Tab-switching limit reached.");
        }
    }
});

function startQuiz() {
    const name = document.getElementById('student-name').value.trim();
    const course = document.getElementById('student-course').value.trim();
    
    if (!name || !course) {
        alert("Please fill in both your Name and Course/Section before starting.");
        return;
    }
    
    shuffleArray(questions);
    
    quizActive = true;
    document.getElementById('setup-container').style.display = 'none';
    document.getElementById('quiz-container').style.display = 'block';
    document.getElementById('violation-count').innerText = `Violations: 0/3`;
    
    showQuestion();
}

function showQuestion() {
    const q = questions[currentIdx];
    
    document.getElementById('progress').innerText = `Question ${currentIdx + 1} of ${questions.length}`;
    
    const progressPercent = ((currentIdx) / questions.length) * 100;
    document.getElementById('progress-bar').style.width = `${progressPercent}%`;

    document.getElementById('question-text').innerText = q.q;
    
    const container = document.getElementById('options-container');
    container.innerHTML = '';
    
    q.a.forEach((opt, index) => {
        const btn = document.createElement('button');
        btn.innerText = opt;
        btn.className = 'option-btn';
        btn.onclick = () => selectAnswer(index);
        container.appendChild(btn);
    });
}

function selectAnswer(selectedIndex) {
    if (selectedIndex === questions[currentIdx].correct) {
        score++;
    }
    
    if (currentIdx < questions.length - 1) {
        currentIdx++;
        showQuestion();
    } else {
        document.getElementById('progress-bar').style.width = `100%`;
        setTimeout(() => endQuiz("Completed Successfully."), 300);
    }
}

// --- Finish and Submit to Supabase ---
async function endQuiz(remark) {
    quizActive = false; 
    
    const studentName = document.getElementById('student-name').value;
    const course = document.getElementById('student-course').value;

    // Save locally to prevent immediate refresh-retakes
    localStorage.setItem("quizCompleted", "true");
    localStorage.setItem("finalScore", `${score} / ${questions.length}`);
    
    // Switch to results view
    document.getElementById('quiz-container').style.display = 'none';
    document.getElementById('result-container').style.display = 'block';
    
    document.getElementById('res-name').innerText = studentName;
    document.getElementById('res-course').innerText = course;
    document.getElementById('res-score').innerText = `${score} out of ${questions.length}`;
    
    const remarkElement = document.getElementById('res-remark');
    remarkElement.innerText = remark;
    
    if (violations >= 3) {
        remarkElement.style.color = "#dc2626"; // Red for disqualified
    } else {
        remarkElement.style.color = "#16a34a"; // Green for success
    }

    const statusElement = document.getElementById('saving-status');
    statusElement.innerText = "Saving your score to the database...";
    statusElement.style.color = "#6b7280";

    // --- SEND TO SUPABASE ---
    try {
        // CHANGE THIS LINE: Use 'supabaseClient' instead of 'supabase'
        const { error } = await supabaseClient
            .from('quiz_results')
            .insert([
                { 
                    student_name: studentName, 
                    course: course, 
                    score: score, 
                    total_questions: questions.length,
                    violations: violations,
                    remark: remark
                }
            ]);

        if (error) throw error;
        
        statusElement.innerText = "✅ Result securely saved! You may now close this page.";
        statusElement.style.color = "#16a34a";
    } catch (error) {
        console.error('Error saving to Supabase:', error);
        statusElement.innerText = "⚠️ Failed to save. Please take a screenshot of your score and show your instructor.";
        statusElement.style.color = "#dc2626";
    }
}