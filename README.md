# TeamPulse — Team Performance Monitoring SaaS

A full-featured Angular SaaS application for monitoring team performance, logging tasks, visualizing metrics with charts, and resolving performance scenarios with interactive solutions.

## Features

- **Authentication** — Login, register, role-based access (admin, manager, member)
- **Dashboard** — KPI cards, velocity trends, task distribution, alerts, top performers
- **Task Management** — Create, edit, delete tasks; log time; filter by status; priority tracking
- **Team Performance** — Member scorecards, utilization, quality & collaboration bars; admins can add/remove members
- **Analytics** — 8 chart types: line, bar, pie, doughnut, radar (velocity, radar, comparison, utilization, trends, priority, hours logged)
- **Performance Scenarios** — 10 real-world scenarios with interactive solutions you can apply
- **Reports** — Executive summary, task breakdown, rankings, action log, JSON export
- **Settings** — Profile, organization, notifications, demo data reset

## Demo Accounts

| Role    | Email                   | Password   |
|---------|-------------------------|------------|
| Admin   | admin@teampulse.com     | admin123   |
| Manager | manager@teampulse.com   | manager123 |
| Member  | member@teampulse.com    | member123  |

## Getting Started

```bash
npm install
npm start
```

Open http://localhost:4200 and sign in with a demo account.

## Build

```bash
npm run build
```

## Deploy to AWS S3

Automated CI/CD deploys to **s3://saas-dashboard-bucket** on push to `main`.

See **[DEPLOYMENT.md](DEPLOYMENT.md)** for AWS setup, GitHub secrets, and CloudFront notes.

```bash
# Manual deploy (requires AWS CLI)
npm run deploy:s3
```

## Tech Stack

- Angular 21 (standalone components, signals)
- Chart.js + ng2-charts
- SCSS with CSS custom properties
- LocalStorage for demo persistence

## Scenarios Covered

1. Declining team velocity
2. Missed deadlines spike
3. Burnout risk detection
4. Low task completion rate
5. Uneven workload distribution
6. Blocked tasks accumulating
7. Quality score declining
8. New member onboarding lag
9. Sprint scope creep
10. Communication gaps

Each scenario includes multiple interactive solutions with steps, effort level, category, and expected impact.
