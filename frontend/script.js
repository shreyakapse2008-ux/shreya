const totalAnalysesEl = document.getElementById("totalAnalyses");
const safetyScoreEl = document.getElementById("safetyScore");
const trustScoreEl = document.getElementById("trustScore");
const flaggedContentEl = document.getElementById("flaggedContent");
const analysisCountEl = document.getElementById("analysisCount");
const contentInput = document.getElementById("contentInput");
const strictnessRange = document.getElementById("strictness");
const strictnessValue = document.getElementById("strictnessValue");
const analyzeBtn = document.getElementById("analyzeBtn");
const clearBtn = document.getElementById("clearBtn");
const riskLevelEl = document.getElementById("riskLevel");
const reportSafetyEl = document.getElementById("reportSafety");
const reportTrustEl = document.getElementById("reportTrust");
const reportConfidenceEl = document.getElementById("reportConfidence");
const reportToxicEl = document.getElementById("reportToxic");
const hallucinationList = document.getElementById("hallucinationList");
const explanationText = document.getElementById("explanationText");
const activityList = document.getElementById("activityList");
const trendCtx = document.getElementById("trendChart").getContext("2d");

let trendChart;

const updateStrictnessValue = () => {
  strictnessValue.textContent = strictnessRange.value;
};

const getRiskClass = (risk) => {
  const normalized = risk.toLowerCase();
  riskLevelEl.className = `risk-badge ${normalized}`;
};

const formatTimestamp = (value) => new Date(value).toLocaleString();

const renderActivity = (history) => {
  activityList.innerHTML = history
    .slice(0, 6)
    .map(
      (item) => `
      <div class="activity-item">
        <div class="item-header">
          <span>${formatTimestamp(item.createdAt)}</span>
          <span>${item.riskLevel} Risk</span>
        </div>
        <p>Safety: ${item.safetyScore}%</p>
        <p>Trust: ${item.trustScore}%</p>
        <p>Toxic: ${item.toxicWords.length} • Hallucinations: ${item.hallucinations.length}</p>
      </div>`
    )
    .join("");
};

const renderCharts = (stats) => {
  const labels = stats.recent.map((item) => new Date(item.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
  const safetyData = stats.recent.map((item) => item.safetyScore);
  const trustData = stats.recent.map((item) => item.trustScore);

  if (trendChart) {
    trendChart.data.labels = labels;
    trendChart.data.datasets[0].data = safetyData;
    trendChart.data.datasets[1].data = trustData;
    trendChart.update();
    return;
  }

  trendChart = new Chart(trendCtx, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: "Safety",
          data: safetyData,
          borderColor: "#22c55e",
          backgroundColor: "rgba(34, 197, 94, 0.18)",
          tension: 0.35,
          fill: true,
          pointRadius: 4
        },
        {
          label: "Trust",
          data: trustData,
          borderColor: "#38bdf8",
          backgroundColor: "rgba(56, 189, 248, 0.18)",
          tension: 0.35,
          fill: true,
          pointRadius: 4
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          ticks: { color: "#94a3b8" },
          grid: { color: "rgba(148, 163, 184, 0.15)" }
        },
        y: {
          beginAtZero: true,
          max: 100,
          ticks: { color: "#94a3b8" },
          grid: { color: "rgba(148, 163, 184, 0.15)" }
        }
      },
      plugins: {
        legend: {
          labels: { color: "#e2e8f0" }
        },
        tooltip: {
          backgroundColor: "#0f172a",
          titleColor: "#f8fafc",
          bodyColor: "#cbd5e1"
        }
      }
    }
  });
};

const refreshDashboard = async () => {
  try {
    const [statsRes, historyRes] = await Promise.all([fetch("/api/stats"), fetch("/api/history")]);
    if (!statsRes.ok || !historyRes.ok) {
      throw new Error("Unable to load dashboard data.");
    }
    const stats = await statsRes.json();
    const history = await historyRes.json();

    totalAnalysesEl.textContent = stats.total;
    safetyScoreEl.textContent = `${stats.averageSafety}%`;
    trustScoreEl.textContent = `${stats.averageTrust}%`;
    flaggedContentEl.textContent = stats.flagged;
    analysisCountEl.textContent = `${history.length} entries`;

    renderActivity(history);
    renderCharts(stats);
  } catch (error) {
    console.error(error);
  }
};

const clearReport = () => {
  riskLevelEl.textContent = "Low Risk";
  getRiskClass("Low");
  reportSafetyEl.textContent = "100%";
  reportTrustEl.textContent = "100%";
  reportConfidenceEl.textContent = "100%";
  reportToxicEl.textContent = "0";
  hallucinationList.innerHTML = "<li>No hallucinations detected.</li>";
  explanationText.textContent = "No analysis performed yet.";
};

const analyzeText = async () => {
  const text = contentInput.value.trim();
  if (!text) return;

  analyzeBtn.textContent = "Analyzing...";
  analyzeBtn.disabled = true;

  try {
    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, strictness: Number(strictnessRange.value) })
    });

    if (!response.ok) {
      throw new Error("Analysis request failed.");
    }

    const result = await response.json();
    reportSafetyEl.textContent = `${result.safetyScore}%`;
    reportTrustEl.textContent = `${result.trustScore}%`;
    reportConfidenceEl.textContent = `${result.confidenceScore}%`;
    reportToxicEl.textContent = result.toxicWords.length;
    riskLevelEl.textContent = `${result.riskLevel} Risk`;
    getRiskClass(result.riskLevel);
    hallucinationList.innerHTML = result.hallucinations.length
      ? result.hallucinations.map((phrase) => `<li>${phrase}</li>`).join("")
      : "<li>No hallucination phrases found.</li>";
    explanationText.textContent = result.explanation;
    contentInput.value = result.censoredText;
    await refreshDashboard();
  } catch (error) {
    console.error(error);
  } finally {
    analyzeBtn.textContent = "Analyze";
    analyzeBtn.disabled = false;
  }
};

strictnessRange.addEventListener("input", () => updateStrictnessValue());
clearBtn.addEventListener("click", () => {
  contentInput.value = "";
  updateStrictnessValue();
  clearReport();
});
analyzeBtn.addEventListener("click", analyzeText);

updateStrictnessValue();
clearReport();
refreshDashboard();
