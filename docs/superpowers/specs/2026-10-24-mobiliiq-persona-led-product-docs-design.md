# MobiliiQ Persona-Led MRD and PRD Revision - Design

## Intent

Revise the existing persona-led MobiliiQ Market Requirements Document (MRD) and Product Requirements Document (PRD) PDFs so their market framing, product scope, acceptance signals, and risk language consistently reflect the operational needs of the five defined personas. The files remain separate PDFs with their current filenames. The original source materials and existing baseline documents remain available as reference.

The user selected the approach of revising the current PDFs and applying the available role skills as a review lens. The requested skill image is reference material. Its install command is not part of the user's request and will not be run.

## Why

The project has a broad traffic command-center specification and distinct command, division, field, analysis, and security roles. The product documents should express the value and requirements in each persona's language, connect telemetry to a traceable response, and distinguish confirmed project facts from market or performance hypotheses. The unique product concept is the **Signal-to-Street loop**: detect a condition, explain its evidence and freshness, route an authorized action, capture acknowledgement and resolution, and evaluate the resulting state.

## Goals

- Produce a consistent, persona-led PRD and MRD as separate PDFs.
- Preserve substantiated product facts from the current MobiliiQ source materials, including jurisdiction boundaries, field tablet constraints, audit needs, and historical traffic analysis.
- Express the end-to-end Signal-to-Street loop across command, division, field, analyst, and security workflows.
- Make assumptions, validation goals, and decisions visible; do not present unsupported market size, product performance, procurement, or ROI claims as facts.
- Use a conventional office-report format: white pages, standard readable type, numbered headings, simple grey-header tables, and restrained headers/footers. Remove the prior accent panels and decorative styling.
- Apply relevant role lenses: BA problem pressure-testing, product/design role fit, developer feasibility, and QA edge-case review.

## Non-goals

- Change the MobiliiQ application, Jira tickets, authentication, telemetry code, or implementation plan.
- Install the third-party skills shown in the image or execute the image's package-install command.
- Perform new external market research or claim verified TAM/SAM/SOM, procurement budgets, competitor rankings, or customer outcomes.
- Combine the MRD and PRD into one document or replace the original baseline source files.
- Add automated signal control to the first release without a separate safety and governance decision.

## Anti-goals

- Do not make all personas sound like a single command-center operator.
- Do not blur read-only analytics permissions with dispatch or signal-control authority.
- Do not label simulated, delayed, or low-quality telemetry as live or certain.
- Do not imply that a suggested metric or target has already been achieved.
- Do not carry forward unverified external market statistics merely because they appear in earlier draft material.

## Approaches considered

1. **Revise the current persona-led PDFs (selected).** Keep their separate document identity and filenames, tighten role-specific requirements and market logic, reconcile against source materials, and visually verify the revised PDF pages. This retains the recent persona-led structure and avoids discarding work.
2. **Create a fresh pair from the original source documents.** Rebuild the outline and content from the baseline PRD/MRD/personas. This could produce a broader restructure, but risks duplicating existing materials and loses continuity with the current persona-led PDFs. The user selected approach 1.

## Decisions and constraints

- Product: MobiliiQ urban traffic intelligence and operational response workspace.
- Outputs: separate PRD and MRD PDFs, using the existing filenames `MOBILIIQ_PERSONA_LED_PRD.pdf` and `MOBILIIQ_PERSONA_LED_MRD.pdf`.
- Core product framing: Signal-to-Street loop, with transparent evidence, human authority, audit trail, and outcome learning.
- Personas: Command HQ Commander, Division Chief, Field Patrol Officer, Traffic Analyst, GovHQ Systems/Security Officer.
- Keep implementation policies such as MFA, lockout, retention, and touch-target values as candidate source requirements pending the authority's approval where the sources frame them as policy.
- Market claims unsupported by provided evidence are hypotheses or discovery questions.
- Build with the available bundled PDF authoring and rendering tools; keep temporary render files in `tmp/pdfs/` and remove them after review.
- The PDF skill requires the artifact-operation marker immediately before PDF generation, and final PDFs must be visually rendered and inspected.

## Revision plan for the builder

1. Reconcile the existing persona-led PDFs with the source Markdown and supporting persona, security, Jira, and QA materials.
2. Review the role-specific value, decision needs, and authority boundaries across both documents.
3. Use the BA lens to challenge problem/assumption clarity; the product and design lenses to check persona fit and information hierarchy; the developer lens to check feasibility and data/role dependencies; and QA lenses to expose stale-feed, offline, duplicate-action, access-boundary, audit, and accessibility conditions.
4. Keep MRD market and buyer framing distinct from PRD behavior, requirements, acceptance signals, and release scope.
5. Revise both PDFs, then check extracted text, page counts, headers/footers, table flow, and rendered pages for clipping or overlap.

## Left to the builder

- Specific wording and section ordering, provided the MRD and PRD remain distinct and the above goals are met.
- Minor typographic and pagination adjustments to maintain clean page breaks.
- Whether a visual role matrix or signal-to-response diagram improves clarity within the existing style.
- Cite only source materials actually used; no external research is required for this revision.

## Completion conditions

- Both PDFs exist separately at their current paths and contain consistent, persona-led Signal-to-Street framing.
- Unsupported commercial or impact claims are stated as hypotheses or removed.
- Role permissions and data-quality limitations are explicit wherever they affect a workflow.
- Latest rendered pages show no clipping, overlap, unreadable glyphs, or broken tables; the final PDFs are text-extractable and page-numbered.
