// controllers/ai.controller.js

async function fetchGeminiWithRetry(contents, apiKey, maxRetries = 3) {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    if (attempt > 0) {
      const waitMs = 5000 * attempt;
      console.log(`[Gemini] Retry attempt ${attempt} after ${waitMs}ms`);
      await new Promise(r => setTimeout(r, waitMs));
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents,
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 2048,
          },
        }),
      }
    );

    if (response.status === 429) {
      console.warn(`[Gemini] 429 on attempt ${attempt + 1}`);
      if (attempt === maxRetries - 1) return null;
      continue;
    }

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err?.error?.message ?? `Gemini HTTP ${response.status}`);
    }

    return await response.json();
  }
  return null;
}

export const generateExerciseRecommendation = async (req, res) => {
  try {
    const { patientId, condition, affectedArea, injuryDate, patientName } = req.body;

    if (!condition && !affectedArea) {
      return res.status(400).json({
        message: "Patient profile is incomplete. Please ensure condition and affected area are filled in.",
      });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return res.status(500).json({ message: "Gemini API key not configured" });

    const injuryDateStr = injuryDate
      ? `Injury/Surgery Date: ${new Date(injuryDate).toLocaleDateString("en-IN", {
          year: "numeric", month: "long", day: "numeric",
        })}`
      : "Injury/Surgery Date: Not specified";

    const weeksPostInjury = injuryDate
      ? Math.floor((Date.now() - new Date(injuryDate).getTime()) / (1000 * 60 * 60 * 24 * 7))
      : null;

    const recoveryStage =
      weeksPostInjury === null ? "unknown"
      : weeksPostInjury < 2  ? "acute (0-2 weeks)"
      : weeksPostInjury < 6  ? "sub-acute (2-6 weeks)"
      : weeksPostInjury < 12 ? "early rehabilitation (6-12 weeks)"
      : weeksPostInjury < 24 ? "late rehabilitation (3-6 months)"
      : "maintenance/return to activity (6+ months)";

    const prompt = `You are a senior physiotherapy clinical assistant helping a physiotherapist plan a custom rehabilitation exercise session using a pose-detection and anti-gravity movement analysis system.

Patient Profile:
- Name: ${patientName || "Patient"}
- Primary Condition/Diagnosis: ${condition || "Not specified"}
- Affected Body Area: ${affectedArea || "Not specified"}
- ${injuryDateStr}
- Estimated Recovery Stage: ${recoveryStage}

CLINICAL CONTEXT — ANTI-GRAVITY EXERCISE PRINCIPLES:
Anti-gravity exercises reduce axial loading on joints and the spine by leveraging buoyancy, suspension, or unweighted movement. They are especially appropriate for:
- Acute/sub-acute phases where weight-bearing is painful or contraindicated
- Post-surgical rehabilitation (joint replacements, spinal surgery, ligament repairs)
- Neurological conditions requiring gait re-education with reduced fall risk
- Elderly patients or those with osteoporosis
- Conditions: lower limb fractures, knee/hip OA, lumbar disc herniation, stroke rehab, Parkinson's

Anti-gravity modalities to consider based on the patient's stage and condition:
1. Aquatic therapy / hydrotherapy — buoyancy offloads 50-90% of body weight depending on water depth
2. Anti-gravity treadmill (e.g. AlterG) — precise body-weight support for gait training
3. Suspension training (TRX/sling) — adjustable unloading for upper/lower limb and core
4. Supine/side-lying gravity-eliminated plane exercises — for acute joint inflammation or weakness
5. Overhead pulley-assisted ROM — reduces gravitational load on shoulder/upper limb
6. Seated or recumbent cycling — minimises axial load while maintaining cardiovascular and joint benefit

When selecting exercises, consider:
- Gravity-eliminated plane = movement perpendicular to gravity (e.g. side-lying hip abduction)
- Partial weight-bearing progressions = moving from non-weight-bearing → toe-touch → full weight-bearing
- Hydrodynamic resistance can replace traditional resistance safely in early stages
- Always pair anti-gravity modality with proprioception/balance work once pain allows

Return a JSON object with EXACTLY these fields:
{
  "recommendedExerciseTypes": ["string", "string", "string"],
  "focusJoints": ["string"],
  "avoidJoints": ["string"],
  "recommendedIntensity": "low" | "medium" | "high",
  "recommendedSets": number,
  "recommendedReps": number,
  "recoveryStage": "string",
  "clinicalNotes": "string (2-3 sentences of clinical guidance for the physio, referencing the anti-gravity rationale)",
  "contraindications": ["string"],
  "progressionTips": "string (1-2 sentences: how to progress from anti-gravity/unloaded toward full weight-bearing over time)"
}

Return ONLY a raw JSON object. No markdown, no code fences, no explanation. Start your response with { and end with }.`;

    const contents = [
      { role: "user", parts: [{ text: prompt }] },
      { role: "model", parts: [{ text: "Understood. I will return only a raw JSON object with no markdown or explanation." }] },
      { role: "user", parts: [{ text: "Generate the recommendation now." }] },
    ];

    const data = await fetchGeminiWithRetry(contents, apiKey);

    if (!data) {
      return res.status(429).json({
        message: "AI is rate limited. Please wait 30 seconds and try again.",
        retryAfter: 30,
      });
    }

    const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

    let recommendation;
    try {
      const cleaned = text
        .trim()
        .replace(/^```(?:json)?\s*\n?/i, "")  // handle ```json\n or ```json (with or without newline)
        .replace(/\n?```\s*$/,"")              // handle \n``` at the end
        .trim();

      recommendation = JSON.parse(cleaned);
    } catch {
      console.error("Failed to parse Gemini JSON:", text);
      return res.status(500).json({ message: "AI returned an unexpected format. Please try again." });
    }

    return res.json({ recommendation, patientName: patientName || "Patient" });

  } catch (err) {
    console.error("generateExerciseRecommendation error:", err);
    return res.status(500).json({ message: "Failed to generate recommendation. Please try again." });
  }
};