// --- NAVIGATION ---
function scrollToLevel(id) {
    document.getElementById(id).scrollIntoView({ behavior: 'smooth' });
    // Update active state in sidebar
    document.querySelectorAll('.sidebar li').forEach(li => li.classList.remove('active'));
    event.target.classList.add('active');
}

function toggleCode(id) {
    const el = document.getElementById(id);
    el.classList.toggle('hidden');
}

// --- LEVEL 1: CLEANER ---
function runLevel1() {
    let text = document.getElementById('l1-input').value;

    // 1. Lowercase
    text = text.toLowerCase();

    // 2. Remove Punctuation (Simulated RegEx for visual simplicity)
    // Replace anything that is NOT a letter/number or space
    const clean = text.replace(/[^a-z0-9\s]/g, '');

    const outputDiv = document.getElementById('l1-output');
    outputDiv.innerHTML = ""; // Clear

    // Typewriter effect
    let i = 0;
    function typeWriter() {
        if (i < clean.length) {
            outputDiv.innerHTML += clean.charAt(i);
            i++;
            setTimeout(typeWriter, 50);
        }
    }
    typeWriter();
}

function checkLevel1Challenge() {
    const input = document.getElementById('l1-challenge-input').value;
    const result = document.getElementById('l1-challenge-result');

    if (input === "hello world") {
        result.innerHTML = '<span style="color:green">✅ Correct! You are a master cleaner!</span>';
    } else {
        result.innerHTML = '<span style="color:red">❌ Not quite. Remember: No caps, no punctuation.</span>';
    }
}

// --- LEVEL 2: TOKENIZER ---
let l2Mode = 'split';

function setLevel2Mode(mode) {
    l2Mode = mode;
    document.getElementById('btn-split').className = mode === 'split' ? 'btn-option active' : 'btn-option';
    document.getElementById('btn-bert').className = mode === 'bert' ? 'btn-option active' : 'btn-option';

    // Toggle Info Box
    const infoBox = document.getElementById('l2-info-box');
    if (infoBox) {
        if (mode === 'bert') infoBox.classList.remove('hidden');
        else infoBox.classList.add('hidden');
    }

    runLevel2();
}

function runLevel2() {
    // Get text from Level 1 output or default if empty
    let text = document.getElementById('l1-input').value.toLowerCase().replace(/[^a-z0-9\s]/g, '');
    if (!text) text = "ugh the deliveries were delayed";

    const container = document.getElementById('l2-visual');
    container.innerHTML = "";

    let tokens = [];
    if (l2Mode === 'split') {
        tokens = text.split(/\s+/);
    } else {
        // Mock BERT tokenization for demo
        // Split specific words manually for effect
        const words = text.split(/\s+/);
        words.forEach(w => {
            if (w === 'deliveries') {
                tokens.push('deliver', '##ies');
            } else if (w.length > 7) {
                tokens.push(w.substring(0, 4), '##' + w.substring(4));
            } else {
                tokens.push(w);
            }
        });
    }

    // Animate bubbles
    tokens.forEach((t, index) => {
        setTimeout(() => {
            if (t) {
                const div = document.createElement('div');
                div.className = 'token-bubble';
                div.innerText = t;
                container.appendChild(div);
            }
        }, index * 100);
    });
}

// Initial run
runLevel2();

function checkLevel2Challenge() {
    const input = document.getElementById('l2-challenge-input').value.trim();
    if (!input) {
        document.getElementById('l2-challenge-result').innerText = "Token Count: 0";
        return;
    }
    // Simple split by whitespace
    const tokens = input.split(/\s+/).filter(t => t.length > 0);
    const count = tokens.length;

    const result = document.getElementById('l2-challenge-result');

    if (count === 5) {
        result.innerHTML = `<span style='color:green'>✅ Perfect! "${input}" has exactly 5 tokens.</span>`;
    } else {
        result.innerHTML = `Token Count: <strong>${count}</strong> (Goal: 5)`;
    }
}


// --- LEVEL 3: STOP WORDS ---
const stopWords = ['the', 'is', 'at', 'which', 'on', 'were', 'i'];
// Intentionally including "not" for the trap, but typically it is a stop word in NLTK
// We will treat it special for the trap logic.

function initLevel3() {
    const text = document.getElementById('l1-input').value; // Use raw input to show 'NOT' if typed
    // Simple tokenize
    const tokens = text.toLowerCase().split(/\s+/).map(w => w.replace(/[^a-z0-9]/g, ''));

    const container = document.getElementById('l3-container');
    container.innerHTML = "";

    tokens.forEach(t => {
        if (t) {
            const span = document.createElement('span');
            span.className = 'word-item';
            span.innerText = t;

            if (stopWords.includes(t)) {
                span.classList.add('stop-word');
            }
            if (t === 'not') {
                // Trap logic
                span.dataset.trap = "true";
                span.classList.add('stop-word'); // Pretend it's a stop word
            }

            container.appendChild(span);
        }
    });
}
// Run on load
initLevel3();

function runLevel3() {
    const items = document.querySelectorAll('.word-item.stop-word');
    let trapTriggered = false;

    items.forEach((item, idx) => {
        setTimeout(() => {
            if (item.dataset.trap === "true") {
                trapTriggered = true;
                document.getElementById('l3-trap-alert').classList.remove('hidden');
            } else {
                item.classList.add('filtered');
            }
        }, idx * 100);
    });
}

function resetLevel3() {
    document.getElementById('l3-trap-alert').classList.add('hidden');
    initLevel3();
}


// --- LEVEL 4: CHOPPER VS LINGUIST ---
function setL4Input(val) {
    document.getElementById('l4-input').value = val;
    runLevel4();
}

function runLevel4() {
    const word = document.getElementById('l4-input').value.trim().toLowerCase();

    // 1. The Chopper (Stemmer) Logic - Crude Suffix Chopping
    let stem = word;
    let method = "No chop needed";

    // Simple rules for demonstration
    if (stem.endsWith("ing")) { stem = stem.slice(0, -3); method = "-ing chopped"; }
    else if (stem.endsWith("ies")) { stem = stem.slice(0, -3) + "i"; method = "-ies -> i"; }
    else if (stem.endsWith("es")) { stem = stem.slice(0, -2); method = "-es chopped"; }
    else if (stem.endsWith("s") && !stem.endsWith("ss")) { stem = stem.slice(0, -1); method = "-s chopped"; }
    else if (stem.endsWith("ed")) { stem = stem.slice(0, -2); method = "-ed chopped"; }

    // 2. The Linguist (Lemmatizer) Logic - Smart Dictionary High-Value Lookups
    // We can't carry the whole Oxford dictionary, so we use a mini-lookup for the demo + fallback
    const lemmaDict = {
        "better": "good",
        "worse": "bad",
        "running": "run",
        "caring": "care",
        "mice": "mouse",
        "oxen": "ox",
        "feet": "foot",
        "people": "person",
        "wolves": "wolf",
        "amole": "amole (Chemistry)", // Tricky one
        "stripes": "stripe"
    };

    // Heuristic fallback for linguist if not in dictionary:
    // It tries to be smart about restoring 'e' or 'y'
    let lemma = lemmaDict[word];
    let lMethod = "Dictionary Lookup 📖";

    if (!lemma) {
        // Fallback simulation (Smart Guessing)
        lMethod = "Morphological Analysis 🧠";
        if (word.endsWith("ing")) lemma = word.slice(0, -3);
        else if (word.endsWith("lies")) lemma = word.slice(0, -3) + "y";
        else if (word.endsWith("ies")) lemma = word.slice(0, -3) + "y";
        else if (word.endsWith("es")) lemma = word.slice(0, -2);
        else if (word.endsWith("s") && !word.endsWith("ss")) lemma = word.slice(0, -1);
        else lemma = word;

        // Correction for "Caring" -> "Car" problem in stemmer, Linguist knows "Care"
        if (word === "caring") lemma = "care";
        if (word === "stripes") lemma = "stripe";
    }

    // UPDATE UI
    document.getElementById('l4-stem-anim').innerText = "Chopping...";
    document.getElementById('l4-lemma-anim').innerText = "Searching...";

    setTimeout(() => {
        document.getElementById('l4-stem-anim').innerText = method;
        document.getElementById('l4-stem-result').innerText = stem;

        document.getElementById('l4-lemma-anim').innerText = lMethod;
        document.getElementById('l4-lemma-result').innerText = lemma;
    }, 500);
}

function checkLevel4Challenge() {
    const word = document.getElementById('l4-challenge-input').value.trim().toLowerCase();

    // Quick Re-run logic to get Stem/Lemma without UI delay
    // Reuse the same logic for consistency
    let stem = word;
    if (stem.endsWith("ing")) { stem = stem.slice(0, -3); }
    else if (stem.endsWith("ies")) { stem = stem.slice(0, -3) + "i"; }
    else if (stem.endsWith("es")) { stem = stem.slice(0, -2); }
    else if (stem.endsWith("s") && !stem.endsWith("ss")) { stem = stem.slice(0, -1); }
    else if (stem.endsWith("ed")) { stem = stem.slice(0, -2); }

    const lemmaDict = {
        "better": "good", "worse": "bad", "running": "run", "caring": "care",
        "mice": "mouse", "oxen": "ox", "feet": "foot", "people": "person",
        "wolves": "wolf", "amole": "amole (Chemistry)", "stripes": "stripe"
    };
    let lemma = lemmaDict[word];
    if (!lemma) {
        if (word.endsWith("ing")) lemma = word.slice(0, -3);
        else if (word.endsWith("lies")) lemma = word.slice(0, -3) + "y";
        else if (word.endsWith("ies")) lemma = word.slice(0, -3) + "y";
        else if (word.endsWith("es")) lemma = word.slice(0, -2);
        else if (word.endsWith("s") && !word.endsWith("ss")) lemma = word.slice(0, -1);
        else lemma = word;
        if (word === "caring") lemma = "care";
    }

    const result = document.getElementById('l4-challenge-result');
    if (!word) {
        result.innerText = "Status: Waiting...";
        return;
    }

    if (stem !== lemma) {
        result.innerHTML = `<span style='color:green'>✅ Found one! Stem: "${stem}", Lemma: "${lemma}"</span>`;
    } else {
        result.innerHTML = `Status: Same Result (${stem}). Keep hunting!`;
    }
}
// Init
// runLevel4();

const vocab = ["win", "free", "money", "ugh", "deliveries", "delayed", "seriously", "hate", "waiting", "annoyed"];


function initLevel5() {
    const vocabRow = document.getElementById('l5-vocab-row');
    const vectorRow = document.getElementById('l5-vector-row');

    // Safety check if elements exist (in case of partial HTML updates)
    if (!vocabRow || !vectorRow) return;

    vocabRow.innerHTML = "";
    vectorRow.innerHTML = "";

    vocab.forEach(w => {
        // Header Cell
        const vCell = document.createElement('div');
        vCell.className = 'v-cell-header';
        vCell.innerText = w;
        vCell.id = `v-head-${w}`;
        vocabRow.appendChild(vCell);

        // Count Cell
        const cCell = document.createElement('div');
        cCell.className = 'v-cell-count';
        cCell.id = `v-count-${w}`;
        cCell.innerText = "0";
        vectorRow.appendChild(cCell);
    });

    // Initial Run
    updateLevel5();
}
// initLevel5(); // Called at bottom

function updateLevel5() {
    const input = document.getElementById('l5-input').value.toLowerCase();
    // Simple tokenize, remove punctuation, split by whitespace, filter empty
    const rawWords = input.replace(/[^a-z\s]/g, '').split(/\s+/).filter(w => w.length > 0);

    // Reset counts & styles
    vocab.forEach(w => {
        const countCell = document.getElementById(`v-count-${w}`);
        const headCell = document.getElementById(`v-head-${w}`);
        if (countCell) {
            countCell.innerText = "0";
            countCell.classList.remove('active');
        }
        if (headCell) headCell.classList.remove('active');
    });

    let vector = [];
    let ignored = [];

    // Analyze Words
    // 1. Calculate Vector (Frequency Count)
    vocab.forEach(vWord => {
        const count = rawWords.filter(w => w === vWord).length;

        const countCell = document.getElementById(`v-count-${vWord}`);
        const headCell = document.getElementById(`v-head-${vWord}`);

        if (countCell) countCell.innerText = count;
        vector.push(count);

        if (count > 0) {
            if (countCell) countCell.classList.add('active');
            if (headCell) headCell.classList.add('active');
        }
    });

    // 2. Find Ignored (OOV)
    rawWords.forEach(w => {
        if (!vocab.includes(w)) {
            ignored.push(w);
        }
    });

    // Update UI
    const vecDisplay = document.getElementById('l5-vector-final');
    if (vecDisplay) vecDisplay.innerText = `[${vector.join(', ')}]`;

    const ignoredDiv = document.getElementById('l5-ignored');
    const ignoredList = document.getElementById('l5-ignored-list');

    if (ignoredDiv && ignoredList) {
        if (ignored.length > 0) {
            ignoredDiv.classList.remove('hidden');
            // Unique ignored words
            const unique = [...new Set(ignored)];
            ignoredList.innerHTML = unique.map(w => `<span class="ignored-word">${w}</span>`).join(' ');
        } else {
            ignoredDiv.classList.add('hidden');
        }
    }

    // 3. Challenge Logic
    const onesCount = vector.filter(x => x === 1).length;
    const challengeResult = document.getElementById('l5-challenge-result');
    if (challengeResult) {
        if (onesCount === 3 && vector.filter(x => x > 1).length === 0) {
            challengeResult.innerHTML = `<span style='color:green'>✅ Mission Complete! (Three 1s)</span>`;
        } else {
            challengeResult.innerHTML = `Current Ones: <strong>${onesCount}</strong> (Goal: 3, and no duplicates)`;
        }
    }
}


// --- LEVEL 6: EMBEDDINGS (TensorFlow.js) ---
let myChart = null;
let aiModel = null;

async function initAI() {
    console.log("Loading AI Model...");
    const scoreEl = document.getElementById('l6-score');
    if (scoreEl) scoreEl.innerText = "Loading AI Brain... (This takes a moment)";

    // Load Universal Sentence Encoder
    aiModel = await use.load();
    console.log("Model Loaded");
    if (scoreEl) scoreEl.innerText = "AI Ready! Type words to compare.";
    updateEmbedding(); // Initial check
}

function initChart() {
    const ctx = document.getElementById('embeddingChart').getContext('2d');

    // Initial placeholders
    const data = {
        datasets: [{
            label: 'Reference Strings',
            data: [],
            backgroundColor: 'rgb(37, 99, 235)'
        }]
    };

    myChart = new Chart(ctx, {
        type: 'bubble',
        data: data,
        options: {
            scales: {
                x: { min: -1, max: 1 }, // Cosine Similarity range
                y: { min: -1, max: 1 }
            },
            plugins: {
                tooltip: {
                    callbacks: {
                        label: function (context) {
                            return context.raw.label;
                        }
                    }
                }
            }
        }
    });
}

async function updateEmbedding() {
    if (!aiModel) return;

    const w1 = document.getElementById('l6-w1').value;
    const w2 = document.getElementById('l6-w2').value;

    document.getElementById('l6-score').innerText = "Thinking...";

    // 1. Get Vectors from AI
    const embeddings = await aiModel.embed([w1, w2]);
    const values = await embeddings.array();

    const vecA = values[0];
    const vecB = values[1];

    // 2. Calculate Cosine Similarity
    const score = cosineSimilarity(vecA, vecB);
    const percent = Math.round(score * 100);

    document.getElementById('l6-score').innerText = `Similarity: ${percent}%`;

    // 3. Update Chart (Visualizing similarity as distance on one axis vs random on other for demo)
    // To properly visualize 512-dimensions in 2D we'd need PCA/t-SNE. 
    // For this simple demo, we will map:
    // P1 at (0,0) coverage. 
    // P2 at (distance, 0).
    // This shows "How far apart" they are.

    // Distance derived from similarity: if Sim=1, Dist=0. If Sim=0, Dist=1.
    const dist = 1 - score;

    myChart.data.datasets[0].data = [
        { x: 0, y: 0, r: 15, label: w1 },
        { x: dist, y: 0, r: 15, label: w2 }
    ];
    myChart.update();

    // 4. Challenge Logic
    const challengeResult = document.getElementById('l6-challenge-result');
    if (challengeResult) {
        if (percent > 80) {
            challengeResult.innerHTML = `<span style='color:green'>✅ Amazing! ${percent}% Similarity Found.</span>`;
        } else {
            challengeResult.innerHTML = `Current Best: <strong>${percent}%</strong> (Goal: >80%)`;
        }
    }
}

function cosineSimilarity(a, b) {
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;
    for (let i = 0; i < a.length; i++) {
        dotProduct += a[i] * b[i];
        normA += a[i] * a[i];
        normB += b[i] * b[i];
    }
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

// Init
setTimeout(() => {
    initChart();
    initAI();
    initLevel5();
}, 500);


// --- LEVEL 7: PADDING ---
function runLevel7Padding() {
    const text = document.getElementById('l7-pad-input').value;
    const targetLen = parseInt(document.getElementById('l7-target-len').value) || 9;
    const idContainer = document.getElementById('l7-id-container');
    const boxContainer = document.getElementById('l7-box-container');

    idContainer.innerHTML = '';
    boxContainer.innerHTML = '';

    let words = text.trim().split(/\s+/);
    if (!text.trim()) words = [];

    // Mock Dictionary
    const vocab = {
        "I": 90, "love": 400, "learning": 22, "about": 10, "AI": 5,
        "The": 50, "quick": 12, "brown": 88, "fox": 76, "jumps": 45,
        "over": 11, "the": 23, "lazy": 90, "dog": 100
    };

    let wordIDs = [];

    // 1. Convert to IDs
    words.forEach(w => {
        // Remove punctuation for lookup
        const cleanW = w.replace(/[^a-zA-Z]/g, "");
        // Lookup or generate deterministic pseudo-ID
        let id = vocab[cleanW] || vocab[cleanW.toLowerCase()] || (w.length * 11);
        wordIDs.push(id);

        // Display in ID Container
        const span = document.createElement('span');
        span.className = 'v-item';
        span.style.background = "#fffbeb";
        span.style.borderColor = "#fcd34d";
        span.innerText = id;
        span.title = `Word: ${w}`; // Tooltip
        idContainer.appendChild(span);
    });

    // 2. Pad to Target
    let paddedIDs = [...wordIDs];
    while (paddedIDs.length < targetLen) {
        paddedIDs.push(0);
    }
    // Truncate if needed
    if (paddedIDs.length > targetLen) {
        paddedIDs = paddedIDs.slice(0, targetLen);
    }

    // 3. Render Padded Output
    paddedIDs.forEach((id, index) => {
        const span = document.createElement('span');
        span.className = 'v-item';

        if (index < wordIDs.length) {
            span.classList.add('highlight');
            span.innerText = id;
        } else {
            span.classList.add('pad-token');
            span.innerText = "0";
        }
        boxContainer.appendChild(span);
    });
}
// Init
// --- LEVEL 7 ACTIVITY QUIZ ---
function checkLevel7Quiz() {
    const q1 = document.getElementById('q7-1').value;
    const q2 = document.getElementById('q7-2').value;
    const q3 = document.getElementById('q7-3').value;
    const q4 = document.getElementById('q7-4').value;
    const q5 = document.getElementById('q7-5').value;
    const resultDiv = document.getElementById('q7-result');

    // Expected: 5, 7, 9, 0, 0
    // We compare strings directly to avoid "0" == "" issues
    if (q1 === "5" && q2 === "7" && q3 === "9" && q4 === "0" && q5 === "0") {
        resultDiv.innerHTML = '<span style="color:green;">✅ Correct! You are a fluent Tokenizer!</span>';
    } else {
        resultDiv.innerHTML = '<span style="color:red;">❌ Not quite. Remember: AI=5, is=7, fun=9. Then pad with Zeros.</span>';
    }
}


// --- LEVEL 8: RNN ANIMATION ---
async function runRNN() {
    const words = document.getElementById('l8-input').value.split(' ');
    const log = document.getElementById('l8-log');
    log.innerHTML = "";

    // Reset visual
    document.querySelectorAll('.rnn-node').forEach(n => n.classList.remove('active'));
    document.querySelectorAll('.rnn-conn').forEach(n => n.classList.remove('active'));

    // Step sequence
    const delay = ms => new Promise(res => setTimeout(res, ms));

    for (let i = 0; i < words.length; i++) {
        const word = words[i];

        // Pick a node to light up (cycling t-1, t, t+1 for demo)
        const nodeIdx = (i % 3) + 1;
        const node = document.getElementById(`node-t${nodeIdx}`);
        const text = document.getElementById(`input-t${nodeIdx}`);

        // Log
        const entry = document.createElement('div');
        entry.className = 'log-entry';
        entry.innerText = `Step ${i + 1}: Processing "${word}"... Updating MemoryState.`;
        log.prepend(entry); // Newest on top

        // Animate Input text
        text.style.fill = "#2563eb";
        text.style.fontWeight = "bold";
        await delay(300);

        // Light up Node
        node.classList.add('active');
        await delay(500);

        // Light up connection to next
        if (nodeIdx < 3) {
            document.getElementById(`conn-${nodeIdx}`).classList.add('active');
        }

        await delay(500);

        // Dim previous for effect (optional)
        text.style.fill = "#333";
        text.style.fontWeight = "normal";
    }

    // Simple keyword-based sentiment for demo transparency
    const negativeWords = ["bad", "terrible", "worst", "hate", "awful", "horrible", "sad", "useless", "broken"];
    const inputLower = document.getElementById('l8-input').value.toLowerCase();
    const isNegative = negativeWords.some(w => inputLower.includes(w));

    let finalSentiment = "POSITIVE";
    let color = "green";

    if (isNegative) {
        finalSentiment = "NEGATIVE";
        color = "red";
    }

    const finish = document.createElement('div');
    finish.style.color = color;
    finish.style.fontWeight = "bold";
    finish.innerText = `Sequence Complete. Final Sentiment: ${finalSentiment}`;
    log.prepend(finish);

    // Challenge Logic
    const challengeResult = document.getElementById('l8-challenge-result');
    if (challengeResult) {
        if (finalSentiment === "NEGATIVE") {
            challengeResult.innerHTML = `<span style='color:green'>✅ Trap Sprung! You found a negative sentence.</span>`;
        } else {
            challengeResult.innerHTML = `Current Sentiment: <strong>${finalSentiment}</strong> (Try words like 'terrible', 'hate'...)`;
        }
    }
}
