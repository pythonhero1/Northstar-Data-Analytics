---
title: Workflow Automation Readiness
description: How to tell whether a process is ready to automate, what to document first, and where AI and human review fit.
published: 2026-12-01
topic: Automation
audience: [Businesses, Individuals]
readingMinutes: 8
relatedServices: [n8n-workflow-automation, ai-agents, intelligent-document-processing, api-integrations]
relatedSolutions: [lead-intake-routing, approval-workflows, invoice-processing]
---

Automation works best on a process that is already understood. Automating a process nobody can describe usually produces a faster version of the confusion. Before building anything, it is worth checking whether a workflow is ready and what needs to be settled first.

## Signs a process is a good candidate

A process is usually a good first candidate when most of the following are true:

- **It happens often.** Daily or weekly tasks repay the setup effort faster than quarterly ones.
- **The steps are mostly the same each time.** Exceptions exist, but the typical path is clear.
- **The inputs are digital.** Forms, emails, spreadsheets or system records rather than conversations.
- **Mistakes are visible and recoverable.** A misrouted enquiry can be reassigned. A payment sent twice is harder to undo.
- **Someone owns it.** A named person can answer questions about the rules and will look after it afterwards.

If a process fails most of these, start by simplifying or documenting it. That alone often saves time.

## Write down the current process

Describe the process as it actually happens, not as it should happen. For each step note:

1. What triggers it.
2. What information is used and where it comes from.
3. Who does it and what they decide.
4. Where the result goes.
5. What goes wrong, and how often.

Include the workarounds. "If the client is overseas, the finance lead checks the tax field manually" is exactly the kind of rule that breaks automations when it is missing.

## Separate rules from judgement

Mark each decision in the process as either a **rule** ("enquiries mentioning Shopify go to the e-commerce queue") or **judgement** ("decide whether this request is worth a proposal").

Rules are straightforward to automate. Judgement can sometimes be supported by AI, for example by classifying an email or extracting fields from a document, but it should usually include a review step until the results have been measured on real examples.

## Decide where people stay in the loop

Human review is a design choice, not a failure of automation. Common patterns:

- **Review before action.** An AI drafts a reply or extracts invoice data, and a person approves it before it is sent or posted.
- **Review by exception.** Items above a value threshold, below a confidence threshold, or matching a risk rule go to a person. The rest proceed.
- **Review after the fact.** Low-risk actions proceed, and a sample is checked regularly.

Start with more review than you think you need. Reduce it as evidence builds up.

## Check your tools and data access

Each system in the workflow needs a way to read or write data: an API, webhooks, an integration platform connector or, at worst, a reliable export. Check early whether:

- Your plan level includes API access.
- Credentials can be created for a service account rather than a person.
- Rate limits will cope with your volumes.
- Data can leave the tool, and under what terms.

Personal accounts used for automation are a common point of failure when someone leaves or changes their password.

## Plan for failure

Every automation will eventually meet an input it did not expect. Decide in advance:

- Who is alerted when a run fails, and how.
- Whether failed items can be replayed once fixed.
- Where run history is logged, and for how long.

## Measure the before

Record how long the process takes today, how many items go through it and how often something goes wrong. Without a baseline, it is hard to tell whether the automation helped or where to improve it next.

## A readiness checklist

- [ ] The process runs at least weekly.
- [ ] The current steps are written down, including exceptions.
- [ ] Rules and judgement calls are marked.
- [ ] Review points are agreed.
- [ ] Each tool has API or connector access on your plan.
- [ ] A named owner will maintain it.
- [ ] Failure alerts have a destination.
- [ ] Current time and error rates are recorded.

---

Northstar builds workflows in [n8n](/services/ai-automation/n8n-workflow-automation) and through [custom API integrations](/services/custom-software/api-integrations), and adds AI steps such as [document processing](/services/ai-automation/intelligent-document-processing) where language or documents are involved. See [Lead Intake & Routing](/solutions/lead-intake-routing) for a worked example.
