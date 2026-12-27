# Kings Mobile Welding

Private development source for a static build. Only `dist/` is a public website artifact. Do not publish the repository root.

Use Node 24 or 25 and `npm ci`, then `npm run dev`. The preview listens at [127.0.0.1:4173](http://127.0.0.1:4173/). In Windows PowerShell, `npm.cmd` also works. Save changes under src to rebuild, then refresh the browser. Use `npm test` for the complete regression suite.

- [Editing guide](MAINTENANCE_GUIDE.md)
- [Architecture and release steps](ARCHITECTURE.md)
- [Review checklist and limitations](PROGRESS.md)
- [Baseline audit](WEBSITE_AUDIT.md) and [code review](CODEBASE_AUDIT.md)
- [Search findings](SEO_REPORT.md) and [90-day plan](SEO_90_DAY_PLAN.md)
- [Visual system](DESIGN_SYSTEM.md), [performance](PERFORMANCE_REPORT.md), [video](VIDEO_OPTIMIZATION_REPORT.md) and [accessibility](ACCESSIBILITY_REPORT.md)
- [Market research](RESEARCH.md) and [expansion priorities](INDUSTRY_EXPANSION_REPORT.md)

No deployment is configured by the review workflow. Keep the existing host and original Git tags intact pending separate release approval.
