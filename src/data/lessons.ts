export type Lesson = { id: string; category: string; title: string; summary: string; minutes: number; level: string; objectives: string[]; prerequisiteIds: string[]; relatedLessonIds: string[]; nextLessonId?: string; sections: Array<{ heading: string; body: string; example?: string; takeaway?: string }>; sources?: Array<{ label: string; url: string }>; /** Date the lesson text and sources were last reviewed. */ lastReviewed: string; /** Date the next review is due; core principles are reviewed at least annually. */ reviewDue: string };

/** Shared review window for the foundation lessons (annual cadence for core principles). */
const REVIEWED = "2026-10-24";
const REVIEW_DUE = "2027-10-24";

export const lessons: Lesson[] = [
 { id: "anatomy", lastReviewed: REVIEWED, reviewDue: REVIEW_DUE, category: "Foundations", title: "Anatomy of a useful prompt", summary: "Separate task, context, input, constraints, and desired output.", minutes: 6, level: "Foundation", sources: [{"label":"OpenAI — Prompt engineering","url":"https://developers.openai.com/api/docs/guides/prompt-engineering"},{"label":"Anthropic — Prompt engineering overview","url":"https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview"}], objectives: ["Identify the task, context, input, constraints, and expected output.","Rewrite vague instructions as observable requirements.","Explain how a prompt specification makes review easier."], prerequisiteIds: [], relatedLessonIds: ["zero-shot","context"], nextLessonId: "zero-shot", sections: [
  { heading: "Start with the task", body: "Lead with the concrete action: classify, summarize, extract, explain, transform, or compare. Vague verbs and hidden requirements make output harder to evaluate.", example: "Task: Summarize the report for a technical reader in five bullets." },
  { heading: "Add relevant context", body: "Explain who the output is for, what the input represents, and which facts matter. More context is not automatically better; irrelevant material can distract from the task." },
  { heading: "Make constraints observable", body: "Replace 'make it good' with checkable constraints: word limits, required fields, allowed labels, source requirements, or a clear audience." },
  { heading: "Specify the output", body: "Define the structure and include a schema or example when exact formatting matters. Validate machine-readable output in code.", takeaway: "A prompt is a specification. Good specifications make success easier to recognize." }
 ]},
 { id: "zero-shot", lastReviewed: REVIEWED, reviewDue: REVIEW_DUE, category: "Core techniques", title: "Zero-shot prompting", summary: "Give a clear instruction without examples, then evaluate the result.", minutes: 4, level: "Foundation", sources: [{"label":"OpenAI — Prompt engineering","url":"https://developers.openai.com/api/docs/guides/prompt-engineering"},{"label":"Anthropic — Prompting best practices","url":"https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/prompt-templates-and-variables"}], objectives: ["Explain what makes a prompt zero-shot.","Write a clear first attempt for a well-defined task.","Recognize when a deterministic tool or better context is more appropriate than prompt complexity."], prerequisiteIds: ["anatomy"], relatedLessonIds: ["few-shot","context"], nextLessonId: "context", sections: [
  { heading: "When it fits", body: "Use zero-shot prompting for clear tasks with a relatively simple output space." },
  { heading: "Keep the first attempt simple", body: "State the task, provide input, define important constraints, and request an explicit format.", example: "Classify the review as positive, neutral, or negative. Return only the label. Review: 'Shipping was late, but the product works.'" },
  { heading: "Measure before adding complexity", body: "Test representative cases. For systematic failures, determine whether examples, context, clearer labels, or deterministic code would help." }
 ]},
 { id: "context", lastReviewed: REVIEWED, reviewDue: REVIEW_DUE, category: "Beyond prompting", title: "Context engineering", summary: "Curate the information available to a model, not just the instruction.", minutes: 8, level: "Advanced", sources: [{"label":"Lewis et al. — Retrieval-Augmented Generation (2020)","url":"https://arxiv.org/abs/2005.11401"},{"label":"Anthropic — Prompt engineering overview","url":"https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview"}], objectives: ["Choose relevant context while respecting the token budget.","Keep source facts distinct from generated interpretations.","Evaluate retrieval quality separately from answer quality."], prerequisiteIds: ["anatomy","zero-shot"], relatedLessonIds: ["security","anatomy"], nextLessonId: "structured-output", sections: [
  { heading: "Choose context deliberately", body: "Documents, history, tool output, and memory compete for token budget. Select relevant sources and remove stale or duplicate material." },
  { heading: "Preserve provenance", body: "Distinguish source facts, generated interpretations, and open questions. Keep source identifiers for important claims." },
  { heading: "Measure context quality", body: "Evaluate retrieval relevance separately from answer correctness. A good prompt cannot fix missing or incorrect source material." }
 ]},
 { id: "structured-output", lastReviewed: REVIEWED, reviewDue: REVIEW_DUE, category: "Reliability", title: "Request structured output", summary: "Define fields, types, allowed values, and missing-value behavior.", minutes: 6, level: "Intermediate", sources: [{"label":"OpenAI — Structured Outputs guide","url":"https://developers.openai.com/api/docs/guides/structured-outputs"},{"label":"OpenAI — Prompt engineering","url":"https://developers.openai.com/api/docs/guides/prompt-engineering"}], objectives: ["Define required fields, types, and allowed values.","Specify how missing or uncertain values should be represented.","Explain why generated output must still be validated in code."], prerequisiteIds: ["anatomy","context"], relatedLessonIds: ["evaluation","few-shot"], nextLessonId: "few-shot", sections: [
  { heading: "Write a small schema", body: "Specify field names, types, required properties, allowed labels, and null behavior. Avoid ambiguous requests such as 'return some JSON'." },
  { heading: "Validate separately", body: "Well-written prompts can still produce malformed output. Parse and validate output in application code; do not treat a prompt as a security boundary.", example: "Return JSON with sentiment (positive|neutral|negative), evidence (array of strings), and confidence (number from 0 to 1)." }
 ]},
 { id: "few-shot", lastReviewed: REVIEWED, reviewDue: REVIEW_DUE, category: "Core techniques", title: "Few-shot prompting", summary: "Use examples to communicate a desired pattern or output.", minutes: 5, level: "Intermediate", sources: [{"label":"Brown et al. — Language Models are Few-Shot Learners (2020)","url":"https://arxiv.org/abs/2005.14165"},{"label":"Anthropic — Prompting best practices","url":"https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/prompt-templates-and-variables"}], objectives: ["Choose representative examples and meaningful edge cases.","Keep demonstrations consistent with the expected output format.","Recognize how examples can introduce accidental bias."], prerequisiteIds: ["anatomy","zero-shot"], relatedLessonIds: ["zero-shot","structured-output"], nextLessonId: "decomposition", sections: [
  { heading: "Choose informative examples", body: "Represent normal cases and meaningful edge cases. Near-identical examples can consume context without clarifying a useful distinction." },
  { heading: "Keep formats consistent", body: "Examples should use the same labels, delimiters, and output shape expected for new input.", example: "Review: 'Arrived early and works well.' -> positive\nReview: 'Stopped after one day.' -> negative\nReview: 'Works, but shipping was slow.' -> mixed" },
  { heading: "Watch for accidental bias", body: "Models may imitate incidental wording or infer the wrong pattern. Test alternate phrasings and examples." }
 ]},
 { id: "decomposition", lastReviewed: REVIEWED, reviewDue: REVIEW_DUE, category: "Core practice", title: "Improve a prompt methodically", summary: "Diagnose a weak output, make one justified change, and compare against a fixed baseline.", minutes: 7, level: "Foundation", sources: [{"label":"OpenAI — Prompt engineering","url":"https://developers.openai.com/api/docs/guides/prompt-engineering"},{"label":"Anthropic — Prompt engineering overview","url":"https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview"}], objectives: ["Diagnose an output failure against explicit success criteria.","Change one relevant prompt component at a time.","Compare revisions against the same representative test cases."], prerequisiteIds: ["anatomy","zero-shot","few-shot"], relatedLessonIds: ["few-shot","evaluation"], nextLessonId: "evaluation", sections: [
  { heading: "Diagnose the failure", body: "Compare the result with the task and success criteria before editing the prompt. Identify the specific failure: missing context, an ambiguous instruction, an ignored constraint, unsupported facts, or an unsuitable output format.", example: "Instead of saying 'The answer is bad', record a concrete failure such as 'The summary has eight bullets, but the brief requires exactly five and one caveat.'" },
  { heading: "Make one justified change", body: "Change the part most likely to address the diagnosed failure. Add a missing source, clarify one requirement, provide an example, or split a brittle task into checkable stages. Avoid changing the task, examples, constraints, and format all at once because the effect will be hard to interpret." },
  { heading: "Compare against the same cases", body: "Keep a small representative test set fixed while comparing revisions. Record what improved, what regressed, and the cost of any added complexity. A single appealing output is not evidence that the prompt works reliably.", takeaway: "Diagnose first, change one relevant thing, then compare against the same criteria." }
 ]},
 { id: "evaluation", lastReviewed: REVIEWED, reviewDue: REVIEW_DUE, category: "Evaluation", title: "Evaluate prompts empirically", summary: "Use representative test cases and explicit scoring, not intuition alone.", minutes: 7, level: "Intermediate", sources: [{"label":"OpenAI — Prompt engineering and evaluations","url":"https://developers.openai.com/api/docs/guides/prompt-engineering"},{"label":"Anthropic — Prompt engineering overview","url":"https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview"}], objectives: ["Create a representative set of test cases.","Choose scoring methods that fit the task.","Record the configuration and scoring method needed for reproducible comparisons."], prerequisiteIds: ["anatomy","structured-output","decomposition"], relatedLessonIds: ["structured-output","security"], nextLessonId: "security", sections: [
  { heading: "Create a small test set", body: "Include typical examples, boundary cases, ambiguity, malformed input, and adversarial attempts. Hold cases fixed when comparing prompt versions." },
  { heading: "Choose task-specific metrics", body: "Classification might use precision and recall; extraction might use exact match or field correctness. Human review can assess nuanced qualities." },
  { heading: "Track reproducibility", body: "Record prompt version, model/runtime, configuration, dataset, and scoring method.", takeaway: "One impressive example does not prove a prompt is effective." }
 ]},
 { id: "security", lastReviewed: REVIEWED, reviewDue: REVIEW_DUE, category: "Safety and security", title: "Prompt injection and trust boundaries", summary: "Treat user input and retrieved content as untrusted data.", minutes: 6, level: "Advanced", sources: [{"label":"OWASP GenAI Security Project — LLM01: Prompt Injection","url":"https://genai.owasp.org/llmrisk/llm01-prompt-injection/"},{"label":"OWASP — Prompt Injection glossary","url":"https://genai.owasp.org/glossaries/prompt-injection/"}], objectives: ["Identify untrusted instructions in user-supplied or retrieved content.","Separate prompt guidance from enforcement of permissions and policy.","Reduce exposure of secrets and sensitive data."], prerequisiteIds: ["anatomy","context","evaluation"], relatedLessonIds: ["context","evaluation"], sections: [
  { heading: "Instructions and data can conflict", body: "Documents may contain malicious instructions. Delimit untrusted content, but never assume delimiters prevent attacks." },
  { heading: "Enforce policy outside the prompt", body: "Use authorization checks, scoped tools, allowlists, output validation, and human approval for high-impact actions." },
  { heading: "Minimize exposure", body: "Do not put secrets in prompts, logs, URLs, or browser bundles. Make network behavior visible to users." }
 ]},
];
export const categories = ["All", ...Array.from(new Set(lessons.map((lesson) => lesson.category)))];

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** True when a lesson's review window has closed on or before the given date. */
export function isLessonReviewDue(lesson: Lesson, today: string): boolean {
  return lesson.reviewDue <= today;
}

/** Content-operations checks for lesson metadata. Returns an empty list when valid. */
export function validateLessons(): string[] {
  const errors: string[] = [];
  const seen = new Set<string>();
  const ids = new Set(lessons.map((lesson) => lesson.id));
  for (const lesson of lessons) {
    if (!lesson.id.trim() || seen.has(lesson.id)) errors.push("Lesson IDs must be non-empty and unique: " + lesson.id);
    seen.add(lesson.id);
    if (!DATE_PATTERN.test(lesson.lastReviewed) || !DATE_PATTERN.test(lesson.reviewDue)) {
      errors.push("Lesson " + lesson.id + " needs ISO last-reviewed and review-due dates.");
    } else if (lesson.reviewDue <= lesson.lastReviewed) {
      errors.push("Lesson " + lesson.id + " review-due date must be later than its last-reviewed date.");
    }
    if (!lesson.sources?.length) errors.push("Lesson " + lesson.id + " must list at least one source.");
    for (const id of [...lesson.prerequisiteIds, ...lesson.relatedLessonIds]) {
      if (!ids.has(id)) errors.push("Lesson " + lesson.id + " references unknown lesson " + id);
    }
  }
  return errors;
}