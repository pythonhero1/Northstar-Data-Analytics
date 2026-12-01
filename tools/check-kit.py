"""Validate the agent kit, independent of the Astro implementation."""
import csv
import re
from collections import Counter
from pathlib import Path

root = Path(__file__).resolve().parents[1]
entry = (root / 'CLAUDE.md').read_text(encoding='utf-8')
paths = [
    'AGENTS.md', 'SETUP.md', 'BOOTSTRAP-PROMPT.md', 'ANALYSIS-PROMPT.md',
    '.claude/rules/workflow.md', '.claude/rules/public-content.md',
    'docs/GITHUB-PREFLIGHT.md', 'docs/PROJECT-BRIEF.md', 'docs/DESIGN-MOTION.md', 'docs/IMPLEMENTATION.md',
    'docs/VERIFICATION.md', 'docs/HOMEPAGE-SPEC.md', 'docs/WEBFX-DESIGN-SYSTEM.md', 'docs/PAGE-BLUEPRINTS.md', 'docs/analysis/README.md', 'docs/analysis/WEBFX-REFERENCE.md', 'plans/README.md',
    'handoff/README.md', 'memory/corrections.md', 'memory/decisions.md',
    'memory/patterns.md', 'memory/archive.md',
]
missing = [path for path in paths if not (root / path).is_file()]
if missing or not re.search(r'^@AGENTS\.md$', entry, re.MULTILINE):
    raise SystemExit(f'Check the root import and required files. Missing: {missing}')

with (root / 'docs/ROUTES.tsv').open(encoding='utf-8', newline='') as file:
    rows = list(csv.DictReader(file, delimiter='\t'))
seen = set()
for row in rows:
    path = row['path']
    if (path in seen or not re.fullmatch(r'/(?:[a-z0-9-]+(?:/[a-z0-9-]+)*)?', path)
            or row['status'] not in {'required', 'review'}
            or not row['template'] or not row['working_title']):
        raise SystemExit(f'Invalid or duplicate route: {row}')
    seen.add(path)

required = {row['path'] for row in rows if row['status'] == 'required'}
hubs = {'/', '/services', '/solutions', '/industries', '/case-studies',
        '/resources', '/company', '/contact', '/404',
        '/services/web-ecommerce/wix-to-wordpress-migration',
        '/services/web-ecommerce/woocommerce-shopify-migration'}
if not hubs <= required:
    raise SystemExit(f'Missing required entry routes: {sorted(hubs - required)}')
counts = Counter(row['status'] for row in rows)
print(f"Kit verified: {counts['required']} required routes, {counts['review']} review routes.")
