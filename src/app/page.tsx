"use client";

import { useState } from "react";

type DiagnosticResult = {
  diagnosis: any;
  doctors: any;
  medicines: any;
  disclaimer: any;
};

const renderContent = (content: any) => {
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) {
    return (
      <ul style={{ listStylePosition: "inside", paddingLeft: "1rem" }}>
        {content.map((item, i) => (
          <li key={i} style={{ marginBottom: "0.5rem" }}>
            {typeof item === 'object' && item !== null
              ? Object.entries(item).map(([k, v]) => (
                  <span key={k} style={{ display: "block", marginBottom: "0.25rem" }}>
                    <strong style={{ textTransform: "capitalize" }}>{k}:</strong> {String(v)}
                  </span>
                ))
              : String(item)}
          </li>
        ))}
      </ul>
    );
  }
  if (typeof content === 'object' && content !== null) {
    return Object.entries(content).map(([k, v]) => (
      <div key={k} style={{ marginBottom: "0.5rem" }}>
        <strong style={{ textTransform: "capitalize" }}>{k}:</strong> {String(v)}
      </div>
    ));
  }
  return String(content);
};

export default function Home() {
  const [symptoms, setSymptoms] = useState("");
  const [location, setLocation] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DiagnosticResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"diagnosis" | "doctors" | "medicines">("diagnosis");

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!symptoms.trim() || !location.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symptoms, location }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.error || "Failed to analyze symptoms. Please try again.");
      }

      const data = await response.json();
      setResult(data.result);
      setActiveTab("diagnosis");
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrapper container">
      <header style={{ textAlign: "center", marginBottom: "4rem" }} className="animate-fade-in-up">
        <h1>MedCore AI</h1>
        <p style={{ fontSize: "1.2rem", maxWidth: "600px", margin: "0 auto" }}>
          Universal Health Diagnostic Platform. Describe your symptoms below, and our specialized Medical AI will analyze them.
        </p>
      </header>

      <main>
        <section className="glass-panel animate-fade-in-up" style={{ animationDelay: "0.2s" }}>
          <h2 style={{ marginBottom: "1.5rem" }}>Symptom Analysis</h2>
          <form onSubmit={handleAnalyze} style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "1.5rem" }}>
              <div>
                <label htmlFor="location" style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500, color: "var(--text-primary)" }}>
                  Your Location (City, Country):
                </label>
                <input
                  type="text"
                  id="location"
                  className="input-field"
                  placeholder="E.g., Lahore, Pakistan"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  disabled={loading}
                />
              </div>

              <div>
                <label htmlFor="symptoms" style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500, color: "var(--text-primary)" }}>
                  Describe how you are feeling:
                </label>
                <textarea
                  id="symptoms"
                  className="input-field"
                  rows={5}
                  placeholder="E.g., I have had a severe headache for two days, slight fever, and feel nauseous in the mornings..."
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  disabled={loading}
                ></textarea>
              </div>
            </div>
            <button type="submit" className="btn-primary" disabled={loading || !symptoms.trim() || !location.trim()} style={{ alignSelf: "flex-start" }}>
              {loading ? (
                <>
                  <span className="animate-pulse">●</span> Analyzing with Hugging Face...
                </>
              ) : (
                "Consult Medical AI"
              )}
            </button>
          </form>
        </section>

        {error && (
          <section className="glass-panel animate-fade-in-up" style={{ marginTop: "2rem", borderLeft: "4px solid var(--danger-color)" }}>
            <h3 style={{ color: "var(--danger-color)" }}>Error</h3>
            <p>{error}</p>
          </section>
        )}

        {result && (
          <section className="glass-panel animate-fade-in-up" style={{ marginTop: "2rem", borderLeft: "4px solid var(--success-color)" }}>
            <div className="tabs-header">
              <button 
                className={`tab-btn ${activeTab === "diagnosis" ? "active" : ""}`}
                onClick={() => setActiveTab("diagnosis")}
              >
                Diagnosis
              </button>
              <button 
                className={`tab-btn ${activeTab === "doctors" ? "active" : ""}`}
                onClick={() => setActiveTab("doctors")}
              >
                Recommended Doctors
              </button>
              <button 
                className={`tab-btn ${activeTab === "medicines" ? "active" : ""}`}
                onClick={() => setActiveTab("medicines")}
              >
                Over-the-Counter Medicines
              </button>
            </div>

            <div className="tab-content animate-fade-in-up">
              {activeTab === "diagnosis" && <div>{renderContent(result.diagnosis)}</div>}
              {activeTab === "doctors" && <div>{renderContent(result.doctors)}</div>}
              {activeTab === "medicines" && <div>{renderContent(result.medicines)}</div>}
            </div>

            <div style={{ marginTop: "3rem", padding: "1.5rem", background: "rgba(245, 158, 11, 0.1)", borderLeft: "4px solid var(--warning-color)", borderRadius: "0 8px 8px 0" }}>
              <strong style={{ color: "var(--warning-color)", display: "block", marginBottom: "0.5rem" }}>Disclaimer</strong>
              <span style={{ color: "var(--text-secondary)", fontSize: "0.95rem" }}>{result.disclaimer}</span>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
