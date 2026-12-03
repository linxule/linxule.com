/**
 * Single source of truth for selected working papers & prize research.
 *
 * Rendered by:
 * - `src/papers/index.njk` (/papers HTML index)
 * - `src/md-outputs/papers-index.md.njk` (/papers.md Markdown twin)
 * - `src/llms.txt.njk` (/llms.txt selected publications summary)
 */
export default [
  {
    kicker: "Academy of Management Journal · 2nd-round R&R",
    title: "Curating Entrepreneurial Possibilities",
    ref: "Weiss, T., Rindova, V., McClellan, B., & Lin, X., with Corley, K. G. Quantitative-to-qualitative AI-augmented grounded theory study (title paraphrased for blind review).",
    mdLine: "**Curating Entrepreneurial Possibilities** (with Tim Weiss, Violina Rindova, B. McClellan, and Kevin G. Corley) — *Academy of Management Journal*, second-round revise and resubmit.",
    llmsSummary: "*Curating Entrepreneurial Possibilities* (Weiss, Rindova, McClellan & Lin, with Corley — AMJ, 2nd-round R&R)",
  },
  {
    kicker: "2024 SMS Annual Conference · PhD Paper Prize Winner",
    title: "Tokens' Dual Role in DAOs: Enabling Collective Governance and Shaping Outcomes",
    ref: "Lin, X., Hsieh, Y.-Y., & Autio, E. Longitudinal trace analysis of 24.9M governance words across MakerDAO, Synthetix, and Compound.",
    mdLine: "**Tokens' Dual Role in DAOs: Enabling Collective Governance and Shaping Outcomes** (with Ying-Ying Hsieh and Erkko Autio) — Winner, 2024 Strategic Management Society (SMS) Annual Conference PhD Paper Prize.",
    llmsSummary: "*Tokens' Dual Role in DAOs* (Lin, Hsieh & Autio — SMS 2024 PhD Paper Prize)",
  },
  {
    kicker: "Imperial Business School · 2026 Professor Mike Wright Memorial Prize",
    title: "Rethinking Organizational Design: Token-Enabled Coordination and Governance Adaptation in DAOs",
    ref: "Lin, X. (2025 doctoral dissertation, Imperial College London).",
    mdLine: "**Rethinking Organizational Design: Token-Enabled Coordination and Governance Adaptation in DAOs** (2025 doctoral dissertation, Imperial College London) — Winner, 2026 Professor Mike Wright Memorial Prize for Best Doctoral Thesis.",
    llmsSummary: "*Rethinking Organizational Design: Token-Enabled Coordination and Governance Adaptation in DAOs* (Lin, 2025 dissertation — Imperial 2026 Professor Mike Wright Memorial Prize)",
  },
  {
    kicker: "Working manuscript · 2025 ERA:AI Fellowship Finalist",
    title: "AI Organizational Preferences",
    ref: "Lin, X. Evaluating how language models reason about authority and organizational structure via AISI Inspect.",
    mdLine: "**AI Organizational Preferences** (working manuscript) — ERA:AI Fellowship Finalist, 2025.",
    llmsSummary: "*AI Organizational Preferences* (Lin — 2025 ERA:AI Fellowship Finalist)",
  },
];
