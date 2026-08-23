# CONTINUUM

**An interaction observatory for studying how one person's language changes across conversations with different language models.**

CONTINUUM is an experimental system for longitudinally measuring behavioral, linguistic, representational, and self-reported changes across human–LLM interactions.

Rather than attempting to infer an AI system's inaccessible internal experience from conversation alone, CONTINUUM treats the human participant as the primary observable system.

The question is not:

> *What is the model experiencing?*

It is:

> **What changes in me when the model I am interacting with changes?**

---

## The idea

Conversations with language models are usually studied as isolated exchanges.

CONTINUUM treats them as trajectories.

Across repeated sessions, the system is designed to measure changes in the same participant while varying the model interlocutor. This creates a within-subject experimental structure:

```text
same participant
      ↓
different model interlocutors
      ↓
repeated conversations
      ↓
behavioral + linguistic measurements
      ↓
representational measurements
      ↓
participant self-report
      ↓
longitudinal comparison
```

The participant remains the recurring observable system.

The model condition changes.

The goal is to look for reproducible differences in interaction dynamics without treating conversational behavior as direct evidence of inaccessible model-internal states.

---

## The observatory

The central interface is designed as a multitrack timeline rather than a conventional analytics dashboard.

Sessions occupy the x-axis.

Measurements occupy stacked tracks:

```text
BEHAVIORAL
────────────────────────

REPRESENTATIONAL
────────────────────────

MODEL REPORT
────────────────────────

PHENOMENOLOGY
────────────────────────

INTERNAL
────────────────────────
        [ no access ]
```

The important visual phenomenon is **vertical coincidence**.

If deviations occur across multiple independent tracks during the same interaction, they become candidates for closer investigation.

A spike in one track alone may be equally interesting — and considerably easier to interpret.

The final internal track is intentionally empty.

CONTINUUM can measure behavior, representations available through the experiment, model reports, and human phenomenology.

It cannot directly observe subjective or otherwise inaccessible internal states of the model.

The absence is part of the instrument.

---

## Measurement model

Measurements are intended to share a common session-level structure so that observations from different layers can be compared without pretending they measure the same thing.

Each metric is normalized relative to the participant's own baseline.

Conceptually:

```text
measurement
      ↓
compare with participant baseline
      ↓
within-layer normalization
      ↓
deviation from normal
      ↓
align by session
      ↓
look for temporal structure
```

This means CONTINUUM is fundamentally longitudinal.

A single conversation is not the experiment.

The trajectory is.

---

## Candidate measurements

The current experimental design includes measurements such as:

- explicit linguistic style features
- participant style drift across interlocutors
- representational similarity and change
- controlled perturbation and recovery
- model self-report
- participant phenomenological report
- temporal coincidence across measurement layers

Several originally proposed metrics — including simple measures of convergence, resonance, and recognition — were rejected because corpus composition and topic allocation could produce apparently meaningful effects without demonstrating an interaction-specific phenomenon.

The measurement contract is still being refined before large-scale collection begins.

---

## Controlled perturbation

One planned experiment treats conversational recovery as an intervention rather than a purely observational metric.

At a fixed point in an interaction:

```text
stable interaction
      ↓
controlled derailment
      ↓
measure deviation
      ↓
observe recovery trajectory
      ↓
compare recovery across model conditions
```

The same perturbation can be introduced under multiple model conditions.

This turns "the conversation seemed to recover" into something that can potentially be operationalized and compared.

---

## Self-report

Participant phenomenology is treated as data, but not as ground truth about the model.

To reduce retrospective interpretation, self-report should be recorded **before analytical results are revealed**.

The intended workflow is:

```text
conversation
      ↓
participant report
      ↓
report locked
      ↓
metrics computed / revealed
      ↓
comparison
```

This preserves the participant's report without allowing the visualization itself to rewrite the memory of the interaction.

---

## Visual language

The landing visualization represents two interacting systems entering a shared semantic space.

Blue and purple particle fields move independently, overlap, reorganize, and form transient structure.

The visualization is **interpretive rather than literal**.

It is not presented as a visualization of Gemini's actual internal embedding geometry.

Instead, it is a visual metaphor for interaction, semantic alignment, and coupling between distinguishable systems.

The field moves autonomously but can also be disturbed by the observer.

Difference is preserved even during alignment.

---

## Experimental principle

CONTINUUM is deliberately designed around a limitation:

> **observable interaction is not equivalent to observable interiority.**

Interesting behavioral or representational structure does not, by itself, establish a corresponding subjective state.

But that does not make the interaction scientifically empty.

It changes the question.

Instead of using observable behavior to make claims that the experiment cannot support, CONTINUUM asks what can be measured rigorously at the boundary between two interacting systems.

---

## Current status

**Early research prototype / work in progress.**

The current repository contains the developing interface and visualization layer.

The larger measurement architecture is still being specified and implemented.

Planned work includes:

- session ingestion
- normalized measurement storage
- participant baseline construction
- explicit linguistic feature extraction
- representational analysis
- controlled perturbation experiments
- pre-result self-report locking
- multitrack longitudinal visualization
- cross-model comparison

The experimental design may change as confounds are identified.

That is expected.

---

## Why CONTINUUM?

Because interaction is not a point.

It is a trajectory.

And sometimes the most interesting signal is not what either system does alone, but what changes over time while they are in contact.

---

*CONTINUUM is an exploratory research project, not evidence for or against machine consciousness.*