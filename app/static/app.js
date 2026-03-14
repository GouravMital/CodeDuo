async function postJSON(url, body) {
  const token = localStorage.getItem("auth_token");
  const headers = { "Content-Type": "application/json" };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    throw new Error(await res.text());
  }
  return await res.json();
}

async function getJSON(url) {
  const token = localStorage.getItem("auth_token");
  const headers = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(url, { headers });
  if (!res.ok) {
    throw new Error(await res.text());
  }
  return await res.json();
}

let lastTtsPayload = null;

const prefillTrackBtns = document.querySelectorAll(".prefillTrackBtn");
prefillTrackBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const track = btn.dataset.track;
    if (track === "school") {
      setLearnerProfile({ age: 16, level: "class_11_12", income: 3000, expenses: 2200 });
    } else {
      setLearnerProfile({ age: 21, level: "undergraduate", income: 15000, expenses: 11000 });
    }
  });
});

const registerForm = document.getElementById("registerForm");
const loginForm = document.getElementById("loginForm");
const authStatus = document.getElementById("authStatus");
const dashboardOutput = document.getElementById("dashboardOutput");
const loadDashboardBtn = document.getElementById("loadDashboardBtn");

registerForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = new FormData(registerForm);
  try {
    const data = await postJSON("/api/auth/register", {
      name: f.get("name"),
      email: f.get("email"),
      password: f.get("password"),
      language: f.get("language"),
      level: f.get("level"),
      region: f.get("region"),
    });
    localStorage.setItem("auth_token", data.access_token);
    authStatus.textContent = `Registered as ${data.user.name}`;
  } catch (err) {
    authStatus.textContent = `Register failed: ${err.message}`;
  }
});

loginForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = new FormData(loginForm);
  try {
    const data = await postJSON("/api/auth/login", {
      email: f.get("email"),
      password: f.get("password"),
    });
    localStorage.setItem("auth_token", data.access_token);
    authStatus.textContent = `Logged in as ${data.user.name}`;
  } catch (err) {
    authStatus.textContent = `Login failed: ${err.message}`;
  }
});

loadDashboardBtn?.addEventListener("click", async () => {
  dashboardOutput.textContent = "Loading dashboard...";
  try {
    const data = await getJSON("/api/progress/dashboard");
    dashboardOutput.textContent = JSON.stringify(data, null, 2);
  } catch (err) {
    dashboardOutput.textContent = `Dashboard error: ${err.message}`;
  }
});

const coachForm = document.getElementById("coachForm");
const coachOutput = document.getElementById("coachOutput");
coachForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = new FormData(coachForm);
  const payload = {
    learner: {
      name: f.get("name"),
      age: Number(f.get("age")),
      level: f.get("level"),
      language: f.get("language"),
      region: f.get("region"),
      monthly_income: Number(f.get("income")),
      monthly_expenses: Number(f.get("expenses")),
      risk_appetite: f.get("risk"),
    },
    goal: f.get("goal"),
  };
  coachOutput.textContent = "Running autonomous coach...";
  try {
    const data = await postJSON("/api/coach", payload);
    coachOutput.textContent = JSON.stringify(data, null, 2);
    lastTtsPayload = { text: data.summary, language: payload.learner.language };
    await postJSON("/api/progress/event", {
      event_type: "coach_session",
      module_name: "Personal Coach",
      score: null,
      notes: "coach form",
    });
  } catch (err) {
    coachOutput.textContent = `Error: ${err.message}`;
  }
});

const textAgentForm = document.getElementById("textAgentForm");
const textAgentOutput = document.getElementById("textAgentOutput");
textAgentForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = new FormData(textAgentForm);
  const learner = collectLearnerFromCoachForm();
  textAgentOutput.textContent = "Running text agent...";
  try {
    const data = await postJSON("/api/agent/text", {
      text: f.get("text"),
      language: learner.language,
      learner,
    });
    textAgentOutput.textContent = JSON.stringify(data, null, 2);
    lastTtsPayload = data.tts;
  } catch (err) {
    textAgentOutput.textContent = `Text agent error: ${err.message}`;
  }
});

const schemeForm = document.getElementById("schemeForm");
const schemeOutput = document.getElementById("schemeOutput");
schemeForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = new FormData(schemeForm);
  schemeOutput.textContent = "Searching schemes...";
  try {
    const data = await postJSON("/api/schemes/search", {
      state: f.get("state"),
      district: f.get("district"),
      level: f.get("level"),
    });
    schemeOutput.textContent = JSON.stringify(data, null, 2);
  } catch (err) {
    schemeOutput.textContent = `Scheme error: ${err.message}`;
  }
});

function collectLearnerFromCoachForm() {
  const f = new FormData(coachForm);
  return {
    name: f.get("name"),
    age: Number(f.get("age")),
    level: f.get("level"),
    language: f.get("language"),
    region: "Hyderabad, Telangana",
    monthly_income: Number(f.get("income")),
    monthly_expenses: Number(f.get("expenses")),
    risk_appetite: f.get("risk"),
  };
}

function setLearnerProfile({ age, level, income, expenses }) {
  const ageInput = coachForm.querySelector('input[name="age"]');
  const levelSelect = coachForm.querySelector('select[name="level"]');
  const incomeInput = coachForm.querySelector('input[name="income"]');
  const expensesInput = coachForm.querySelector('input[name="expenses"]');
  const regionInput = coachForm.querySelector('input[name="region"]');
  if (ageInput) {
    ageInput.value = String(age);
  }
  if (levelSelect) {
    levelSelect.value = level;
  }
  if (incomeInput) {
    incomeInput.value = String(income);
  }
  if (expensesInput) {
    expensesInput.value = String(expenses);
  }
  if (regionInput) {
    regionInput.value = "Hyderabad, Telangana";
  }
}

const voiceTranscript = document.getElementById("voiceTranscript");
const voiceAgentOutput = document.getElementById("voiceAgentOutput");
const runVoiceBtn = document.getElementById("runVoiceBtn");
const startVoiceBtn = document.getElementById("startVoiceBtn");
const stopVoiceBtn = document.getElementById("stopVoiceBtn");
const speakLastBtn = document.getElementById("speakLastBtn");

let recognition = null;
if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  recognition = new SR();
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.onresult = (event) => {
    let finalText = "";
    for (let i = 0; i < event.results.length; i += 1) {
      finalText += `${event.results[i][0].transcript} `;
    }
    voiceTranscript.value = finalText.trim();
  };
}

startVoiceBtn?.addEventListener("click", () => {
  if (!recognition) {
    voiceAgentOutput.textContent = "Speech recognition is not supported in this browser.";
    return;
  }
  const learner = collectLearnerFromCoachForm();
  recognition.lang = `${learner.language}-IN`;
  recognition.start();
});

stopVoiceBtn?.addEventListener("click", () => {
  if (recognition) {
    recognition.stop();
  }
});

runVoiceBtn?.addEventListener("click", async () => {
  voiceAgentOutput.textContent = "Running voice agent...";
  const learner = collectLearnerFromCoachForm();
  try {
    const data = await postJSON("/api/agent/voice", {
      transcript: voiceTranscript.value,
      language: learner.language,
      learner,
    });
    voiceAgentOutput.textContent = JSON.stringify(data, null, 2);
    lastTtsPayload = data.tts;
  } catch (err) {
    voiceAgentOutput.textContent = `Voice agent error: ${err.message}`;
  }
});

function speakText(text, langCode) {
  if (!("speechSynthesis" in window)) {
    return;
  }
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = langCode || "en-IN";
  speechSynthesis.cancel();
  speechSynthesis.speak(utterance);
}

speakLastBtn?.addEventListener("click", () => {
  if (!lastTtsPayload) {
    voiceAgentOutput.textContent = "No response available yet to speak.";
    return;
  }
  speakText(lastTtsPayload.text, lastTtsPayload.voice_code || `${lastTtsPayload.language}-IN`);
});

const marketForm = document.getElementById("marketForm");
const marketOutput = document.getElementById("marketOutput");
marketForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const ticker = new FormData(marketForm).get("ticker");
  marketOutput.textContent = "Loading market data...";
  try {
    const data = await getJSON(`/api/market/${encodeURIComponent(ticker)}`);
    marketOutput.textContent = JSON.stringify(data, null, 2);
  } catch (err) {
    marketOutput.textContent = `Error: ${err.message}`;
  }
});

const simForm = document.getElementById("simForm");
const simOutput = document.getElementById("simOutput");
simForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = new FormData(simForm);
  const payload = {
    ticker: f.get("ticker"),
    amount_inr: Number(f.get("amount")),
    horizon_years: Number(f.get("years")),
    expected_cagr: Number(f.get("cagr")),
  };
  simOutput.textContent = "Simulating...";
  try {
    const data = await postJSON("/api/simulate", payload);
    simOutput.textContent = JSON.stringify(data, null, 2);
  } catch (err) {
    simOutput.textContent = `Error: ${err.message}`;
  }
});
