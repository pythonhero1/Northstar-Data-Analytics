---
title: Planning a Business Dashboard
description: Start with decisions, define your metrics, check your data and design for the people who will use it every week.
published: 2026-12-01
topic: Analytics
audience: [Businesses, Individuals]
readingMinutes: 8
relatedServices: [business-intelligence-dashboards, data-integration-pipelines, automated-reporting, sales-marketing-analytics]
relatedSolutions: [sales-inventory-reporting]
---

A dashboard is useful when someone looks at it and does something differently. Many dashboards fail that test. They show every available chart, nobody agrees with the numbers, and after a few weeks people go back to their spreadsheets. Most of those problems can be avoided at the planning stage.

## Start with decisions, not data

List the decisions the dashboard should support and who makes them. For example:

- The sales lead decides each Monday which deals need attention.
- The owner decides each month whether to increase advertising spend.
- The operations manager decides each morning which jobs to reschedule.

For each decision, ask what information would change it. That information is what the dashboard should show. Everything else is optional.

## Define each metric in writing

"Revenue" can mean invoiced, collected, booked or recognized. "Leads" can mean form fills, qualified enquiries or new CRM contacts. Write a short definition for each metric:

| Metric | Definition | Source | Owner |
|---|---|---|---|
| New qualified enquiries | Enquiries marked qualified in the CRM, by created date | CRM | Sales lead |
| Revenue (collected) | Payments received, excluding refunds, by payment date | Accounting | Finance |
| Jobs overdue | Scheduled jobs past their due date and not completed | Job system | Operations |

This table prevents most arguments about numbers. When a figure differs from another report, the definition shows why.

## Check the data before designing

For each metric, confirm the data exists, is reasonably complete and can be accessed. Common findings:

- A field that should identify lead source is blank for most records.
- Two systems use different product codes for the same item.
- Historic data was entered differently before a process change.

Some gaps can be fixed with cleaning. Others need a process change, such as making a field required. It is better to know now than after the dashboard launches.

## Choose where the data lives

If the dashboard draws from one or two tools, it can often connect to them directly. If it combines several sources, needs history or has to match finance figures precisely, a small data pipeline and a central database or warehouse usually pays off. The pipeline also gives you one place to apply definitions consistently.

## Design for the weekly glance

Good dashboards are designed around the moment they are used:

- **Lead with the key numbers**, each with a comparison such as last week or target.
- **Show trends** over a sensible period, not single points.
- **Include exception lists**, such as overdue items or stalled deals, so people can act immediately.
- **Keep filters few** and obvious.
- **Use consistent colors** for the same meaning across views.

If the dashboard is reviewed in a meeting, design for a shared screen. If it is checked on a phone, design for that.

## Decide how people will receive it

Not everyone will open a dashboard. Some people prefer a scheduled summary in their inbox or team chat, with a link to the detail. Automated reports and alerts often increase adoption more than additional charts do.

## Review after a few cycles

After the first few weeks, ask users what they looked at, what they ignored and what they still calculate elsewhere. Remove unused views and add what is missing. A dashboard that changes in response to use is more likely to stay in use.

## For individual businesses and creators

The same approach works at a smaller scale. A freelancer or creator might track income by platform, monthly costs, audience growth and conversion from content to sales. A single page with four or five well-defined numbers, updated automatically, is often more useful than a complex tool.

---

Northstar plans and builds [business intelligence dashboards](/services/data-analytics/business-intelligence-dashboards), the [data pipelines](/services/data-analytics/data-integration-pipelines) underneath them and [automated reports](/services/data-analytics/automated-reporting) that deliver key numbers on schedule. See [Sales & Inventory Reporting](/solutions/sales-inventory-reporting) for an example workflow.
