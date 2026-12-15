/**
 * Process simulations for solution pages. Each stage index matches the solution's
 * workflow in src/data/solutions.yaml. All names and values are sample data.
 */
export interface SimItem { name: string; fields: Record<string, string>; exception?: string }
export interface SimStage { set: Record<string, string>; log: string }
export interface Sim {
  item: string;
  doc: string;
  items: SimItem[];
  stages: SimStage[];
  gate: { always: boolean; q: string; approve: string; reject: string; approveLog: string; rejectLog: string; set?: Record<string, string> };
}

export const SIMS: Record<string, Sim> = {
  'lead-intake-routing': {
    item: 'Enquiry', doc: 'Enquiry record',
    items: [
      { name: 'Website form · Ada', fields: { From: 'Ada (sample)', Channel: 'Website form', Message: 'Need a new site with booking' } },
      { name: 'Email · Ben', fields: { From: 'Ben (sample)', Channel: 'Inbound email', Message: 'Quote for invoice automation?' } },
      { name: 'Chat · Cy', fields: { From: 'Cy (sample)', Channel: 'Chat', Message: 'Large multi-site rollout, urgent' }, exception: 'High value and urgent: a person should check before routing.' },
    ],
    stages: [
      { set: { Source: 'Captured with campaign data' }, log: 'Captured and acknowledged automatically' },
      { set: { Contact: 'Matched existing contact' }, log: 'Duplicate check: matched, no new record created' },
      { set: { Service: 'Website', Budget: '£5–10k', Priority: 'Normal' }, log: 'Qualified by rules and text classification' },
      { set: { Owner: 'Web team lead', Due: 'Today 16:00' }, log: 'Assigned and owner notified' },
      { set: {}, log: 'Exception review' },
    ],
    gate: { always: false, q: 'This enquiry was flagged. Route it to the senior team?', approve: 'Route to senior team', reject: 'Keep standard routing', approveLog: 'Reviewer re-routed to senior team', rejectLog: 'Reviewer kept standard routing', set: { Owner: 'Senior team' } },
  },
  'customer-self-service': {
    item: 'Customer visit', doc: 'Session',
    items: [
      { name: 'Where is my order?', fields: { Customer: 'J. (sample)', Question: 'Where is order #1048?' } },
      { name: 'Change address', fields: { Customer: 'K. (sample)', Question: 'Can I change my delivery address?' } },
      { name: 'Damaged item', fields: { Customer: 'L. (sample)', Question: 'My item arrived broken' }, exception: 'Damage claims need a person: refund or replacement decision.' },
    ],
    stages: [
      { set: { Access: 'Signed in with magic link' }, log: 'Customer signed in securely' },
      { set: { Order: 'Shipped yesterday · arrives Thu' }, log: 'Live status pulled from the order system' },
      { set: { Answer: 'Answered from help centre [2]', Resolved: 'Yes' }, log: 'Answer grounded in help article, source shown' },
      { set: {}, log: 'Escalation check' },
    ],
    gate: { always: false, q: 'Customer needs a person. Create a ticket with the full context?', approve: 'Create ticket', reject: 'Offer callback', approveLog: 'Ticket created with conversation and order attached', rejectLog: 'Callback booked for tomorrow 10:00', set: { Resolved: 'Handed to support' } },
  },
  'invoice-processing': {
    item: 'Invoice', doc: 'Supplier invoice',
    items: [
      { name: 'Brightwater · £249.60', fields: { Supplier: 'Brightwater (sample)', Received: 'accounts@ inbox' } },
      { name: 'Parcelco · £88.20', fields: { Supplier: 'Parcelco (sample)', Received: 'accounts@ inbox' } },
      { name: 'Unknown supplier · £1,920', fields: { Supplier: 'New supplier', Received: 'accounts@ inbox' }, exception: 'Supplier not on file and amount over approval limit.' },
    ],
    stages: [
      { set: { File: 'PDF attached', Status: 'Received' }, log: 'Invoice picked up from inbox' },
      { set: { 'Invoice no.': 'Extracted · 98% confidence', Total: 'Extracted · 99% confidence', VAT: 'Extracted · 97% confidence' }, log: 'Fields extracted with confidence scores' },
      { set: { PO: 'Matched', Duplicate: 'No' }, log: 'Checked against purchase orders and past invoices' },
      { set: {}, log: 'Approval' },
      { set: { Status: 'Posted to accounting', Payment: 'Scheduled' }, log: 'Posted with a link to the original PDF' },
    ],
    gate: { always: true, q: 'Approve this invoice for payment?', approve: 'Approve', reject: 'Query supplier', approveLog: 'Approved by budget holder', rejectLog: 'Held and query sent to supplier', set: { Approval: 'Approved' } },
  },
  'approval-workflows': {
    item: 'Request', doc: 'Purchase request',
    items: [
      { name: 'Laptop · £1,150', fields: { Requester: 'Design team (sample)', Item: 'Laptop', Amount: '£1,150' } },
      { name: 'Software seat · £24/mo', fields: { Requester: 'Sales team (sample)', Item: 'CRM seat', Amount: '£24 per month' } },
      { name: 'Event stand · £6,400', fields: { Requester: 'Marketing (sample)', Item: 'Trade show stand', Amount: '£6,400' } },
    ],
    stages: [
      { set: { Status: 'Submitted', Form: 'Complete' }, log: 'Request submitted through the form' },
      { set: { Approver: 'Budget holder', SLA: '2 working days' }, log: 'Routed by amount and department' },
      { set: {}, log: 'Decision' },
      { set: { Order: 'Raised with supplier' }, log: 'Follow-up actions run automatically' },
      { set: { Audit: 'Decision, approver and time stored' }, log: 'Recorded in the audit log' },
    ],
    gate: { always: true, q: 'Approve this request?', approve: 'Approve', reject: 'Decline with reason', approveLog: 'Approved in one click from email', rejectLog: 'Declined: requester notified with the reason', set: { Status: 'Decided' } },
  },
  'internal-knowledge-search': {
    item: 'Question', doc: 'Search session',
    items: [
      { name: 'Expenses deadline', fields: { Asked: 'When are expenses due?' } },
      { name: 'Holiday carry-over', fields: { Asked: 'Can I carry over leave?' } },
      { name: 'New client process', fields: { Asked: 'How do we onboard a new client in Germany?' }, exception: 'No source covers this. The gap should be flagged to an owner.' },
    ],
    stages: [
      { set: { Sources: 'Handbook, policies, wiki (synced 02:00)' }, log: 'Sources synced with permissions' },
      { set: { User: 'Staff member (sample)' }, log: 'Question received' },
      { set: { Answer: 'Found in policy [1]', Citation: 'Expenses policy §3' }, log: 'Answer written only from retrieved passages' },
      { set: {}, log: 'Gap check' },
    ],
    gate: { always: false, q: 'No answer found. Flag this gap to the content owner?', approve: 'Flag to owner', reject: 'Dismiss', approveLog: 'Gap logged for the operations owner', rejectLog: 'Dismissed by reviewer', set: { Answer: 'Not in sources, no guess made' } },
  },
  'crm-system-integration': {
    item: 'Record', doc: 'Contact sync',
    items: [
      { name: 'New customer', fields: { Contact: 'Riverside Clinic (sample)', Origin: 'Accounting system' } },
      { name: 'Updated address', fields: { Contact: 'Oak & Co (sample)', Origin: 'CRM' } },
      { name: 'Conflicting edit', fields: { Contact: 'Fieldline (sample)', Origin: 'Both systems' }, exception: 'Phone number edited in both systems within the same hour.' },
    ],
    stages: [
      { set: { Mapping: 'Fields mapped, IDs linked' }, log: 'Matched on company ID' },
      { set: { CRM: 'Updated' }, log: 'Changes flowed into the CRM' },
      { set: { Accounting: 'Updated' }, log: 'Changes flowed back out' },
      { set: {}, log: 'Reconciliation' },
    ],
    gate: { always: false, q: 'Two edits conflict. Which value should win?', approve: 'Keep CRM value', reject: 'Keep accounting value', approveLog: 'CRM value kept, other system updated', rejectLog: 'Accounting value kept, CRM updated', set: { Conflict: 'Resolved by a person' } },
  },
  'sales-inventory-reporting': {
    item: 'Daily run', doc: 'Stock report',
    items: [
      { name: 'Monday run', fields: { Date: 'Mon (sample)' } },
      { name: 'Wednesday run', fields: { Date: 'Wed (sample)' } },
      { name: 'Friday run', fields: { Date: 'Fri (sample)' }, exception: '3 bestsellers projected to sell out within 5 days.' },
    ],
    stages: [
      { set: { Sources: 'Store, marketplace, warehouse' }, log: 'Sales and stock collected' },
      { set: { Rows: '4,812 combined' }, log: 'Combined by SKU' },
      { set: { 'Sell-through': '62%', 'Weeks of cover': '3.4' }, log: 'Metrics calculated with one agreed definition' },
      { set: { Report: 'Sent 07:00' }, log: 'Report emailed, alerts checked' },
      { set: {}, log: 'Buying review' },
    ],
    gate: { always: false, q: 'Low stock alert. Raise the suggested purchase order?', approve: 'Raise order', reject: 'Wait a week', approveLog: 'Purchase order drafted for the buyer', rejectLog: 'Buyer chose to wait, reminder set', set: { Reorder: 'Reviewed' } },
  },
  'client-onboarding': {
    item: 'New client', doc: 'Onboarding checklist',
    items: [
      { name: 'Riverside Clinic', fields: { Client: 'Riverside Clinic (sample)', Package: 'Website care' } },
      { name: 'Oak & Co', fields: { Client: 'Oak & Co (sample)', Package: 'Bookkeeping' } },
      { name: 'Fieldline', fields: { Client: 'Fieldline (sample)', Package: 'Analytics' } },
    ],
    stages: [
      { set: { Trigger: 'Proposal signed' }, log: 'Signature started onboarding' },
      { set: { Documents: '4 of 4 received', Forms: 'Complete' }, log: 'Client uploaded documents through the portal' },
      { set: { Accounts: 'Created', Folder: 'Created', Billing: 'Set up' }, log: 'Accounts and folders set up automatically' },
      { set: {}, log: 'Quality check' },
      { set: { Welcome: 'Sent with kickoff date' }, log: 'Welcome pack sent' },
    ],
    gate: { always: true, q: 'Everything set up correctly? Approve before the welcome email goes out.', approve: 'Approve', reject: 'Fix and recheck', approveLog: 'Account manager approved setup', rejectLog: 'Returned for a fix, client not contacted yet', set: { Check: 'Passed' } },
  },
  'field-service-operations': {
    item: 'Job', doc: 'Job sheet',
    items: [
      { name: 'Boiler service', fields: { Customer: 'Elm Road (sample)', Job: 'Annual boiler service' } },
      { name: 'Leak repair', fields: { Customer: 'Mill Lane (sample)', Job: 'Leak under sink' } },
      { name: 'Radiator fit', fields: { Customer: 'High St (sample)', Job: 'Fit 2 radiators' } },
    ],
    stages: [
      { set: { Booked: 'Online, Thu AM slot' }, log: 'Customer booked online' },
      { set: { Engineer: 'Team A', Route: 'Optimised, 3 jobs' }, log: 'Scheduled by skills and location' },
      { set: { Photos: '3 attached', Parts: '1 valve', Signature: 'Captured' }, log: 'Completed on the mobile app' },
      { set: {}, log: 'Office review' },
      { set: { Invoice: 'Sent', Status: 'Closed' }, log: 'Invoice sent from the job sheet' },
    ],
    gate: { always: true, q: 'Job sheet complete. Approve for invoicing?', approve: 'Approve', reject: 'Return to engineer', approveLog: 'Office approved the job sheet', rejectLog: 'Returned: parts list needs checking', set: { Review: 'Approved' } },
  },
};
