/**
 * Demonstration projects: illustrative builds assembled from the working service
 * demos. They are not client work and make no outcome claims. Shown until
 * approved case studies exist.
 */
export interface DemoProject { id: string; title: string; sector: string; context: string; built: string[]; demo: string; tryThis: string; solution?: string; tone: string }
export const DEMO_PROJECTS: DemoProject[] = [
  {
    id: 'store', title: 'Multichannel store relaunch', sector: 'ecommerce-retail', tone: 'amber',
    context: 'A homeware retailer selling online and at markets wants one storefront, variant-level stock and a weekly sales view.',
    built: ['shopify-development', 'woocommerce-shopify-migration', 'business-intelligence-dashboards'],
    demo: 'shopify-development', tryThis: 'Pick a variant, add items and watch the free-shipping meter and totals update.', solution: 'sales-inventory-reporting',
  },
  {
    id: 'invoices', title: 'Invoice intake with human review', sector: 'professional-services', tone: 'violet',
    context: 'A finance team re-keys supplier invoices from email. Extraction runs automatically, and anything uncertain goes to a person.',
    built: ['intelligent-document-processing', 'n8n-workflow-automation', 'api-integrations'],
    demo: 'intelligent-document-processing', tryThis: 'Extract the fields, correct the low-confidence one and approve.', solution: 'invoice-processing',
  },
  {
    id: 'dashboard', title: 'Leadership dashboard', sector: 'saas-technology', tone: 'teal',
    context: 'A subscription business has revenue in billing, deals in the CRM and usage in the product. Leadership wants one agreed view.',
    built: ['business-intelligence-dashboards', 'data-integration-pipelines', 'automated-reporting'],
    demo: 'business-intelligence-dashboards', tryThis: 'Filter by region, then click a month to drill into products.', solution: 'crm-system-integration',
  },
  {
    id: 'jobs', title: 'Field job tracker', sector: 'industrial-field-services', tone: 'blue',
    context: 'A maintenance contractor schedules jobs on a whiteboard. Crews need today’s list on their phones, and the office needs status at a glance.',
    built: ['internal-business-tools', 'mobile-applications', 'operational-analytics'],
    demo: 'internal-business-tools', tryThis: 'Change a job\u2019s status or team in the table, or add a job. Counts update live.', solution: 'field-service-operations',
  },
  {
    id: 'portal', title: 'Client portal for a consultancy', sector: 'professional-services', tone: 'deep',
    context: 'A consultancy shares invoices, documents and requests by email. Clients get one place to see project status and act on it.',
    built: ['client-portals', 'web-applications', 'api-integrations'],
    demo: 'client-portals', tryThis: 'Pay an invoice, upload a document or raise a request, and watch the project timeline update.', solution: 'client-onboarding',
  },
  {
    id: 'assistant', title: 'Support knowledge assistant', sector: 'saas-technology', tone: 'violet',
    context: 'Support staff search four tools for answers. An assistant answers from approved documents and cites its sources.',
    built: ['ai-knowledge-assistants', 'ai-agents'],
    demo: 'ai-knowledge-assistants', tryThis: 'Ask a sample question. Answers cite their source, and questions outside the documents go to a person.', solution: 'internal-knowledge-search',
  },
];
