# 🧭 l9rins-portfolio

![l9rins-portfolio Banner](https://capsule-render.vercel.app/api?type=waving&color=0:0B0F17,100:2DD4BF&height=300&section=header&text=Mark%20Lorenz%20Barangan&fontSize=60&fontColor=ffffff&animation=fadeIn&fontAlignY=38&desc=Application%20Security%20%C2%B7%20Full-Stack%20%C2%B7%20Cebu%2C%20PH&descAlignY=53&descSize=20)

<div align="center">

[![Next.js](https://img.shields.io/badge/Next.js-16-black.svg?logo=nextdotjs)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-149ECA.svg?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6.svg?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4.svg?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-12-E10098.svg?logo=framer&logoColor=white)](https://motion.dev/)
[![Security Headers](https://img.shields.io/badge/Security_Headers-HSTS_·_DENY_·_nosniff-2DD4BF.svg)](#-security)

**[Live Site](https://l9rins-portfolio.vercel.app) • [LinkedIn](https://www.linkedin.com/in/l9rinsishere/) • [GitHub](https://github.com/l9rins)**

</div>

---

## 🚀 Overview

**l9rins-portfolio** is the personal site of **Mark Lorenz Barangan**, an application security and full-stack developer from Cebu, Philippines. It's built with Next.js 16, React 19 and TypeScript, animated with Framer Motion and Lenis smooth scrolling, and navigable entirely from the keyboard through a `⌘K` command palette.

The site practices what it preaches: every response ships with hardened HTTP security headers, and production source maps are turned off.

> "I build it, then I try to break it."

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| ⌨️ **Command Palette** | `⌘K` / `Ctrl+K` jumps to any section, opens profiles, copies the site URL or email |
| 🗺️ **Live Location Map** | Interactive dark map centred on Cebu, PH (Pigeon Maps + OpenStreetMap, no API key) |
| 🎞️ **Motion** | Framer Motion reveals and text-generate effects, with Lenis smooth scrolling |
| 🌗 **Theming** | Dark by default, with a light theme that's remembered between visits |
| 🔒 **Security Headers** | HSTS (preload), X-Frame-Options DENY, nosniff, Referrer-Policy, Permissions-Policy |
| 🔍 **SEO** | Open Graph metadata and a generated `sitemap.xml` |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 20.9+ (required by Next.js 16)
- npm

### Install & Run

```bash
# Clone the repository
git clone https://github.com/l9rins/l9rins-portfolio.git
cd l9rins-portfolio

# Install dependencies
npm install

# Start the dev server at http://localhost:3000
npm run dev
```

### Scripts

| Script | What it does |
|--------|--------------|
| `npm run dev` | Development server with hot reload |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm test` | Jest + Testing Library |

---

## 📖 Sections

| Section | Component | What's there |
|---------|-----------|--------------|
| Hero | `TextGenerateEffect` | Name, role and tagline, generated word by word |
| Stats | `StatsBar` | Headline numbers at a glance |
| Stack | `TechMarquee` | Scrolling marquee of tools and languages |
| Services | `WhatIBuild` | What I build for clients |
| Work | `ProjectsSection` | Selected projects as spotlight cards |
| Journey | `Timeline` | Experience and milestones |
| Gallery | `PhotoCarousel` | Photos from events and work |
| Testimonials | `TestimonialMarquee` | What clients and collaborators say |
| FAQ | `FAQ` | Common questions |
| Location | `LocationMap` | Where I'm based |

---

## 🏗️ Architecture

```text
┌───────────────────────────────────────────────────────────────┐
│                     Next.js 16 (App Router)                   │
├───────────────────────────────────────────────────────────────┤
│  layout.tsx                                                   │
│  ┌──────────────┐   ┌──────────────┐   ┌──────────────────┐   │
│  │ ThemeProvider│──▶│ SmoothScroll │──▶│ Navbar · Command │   │
│  │ (dark/light) │   │   (Lenis)    │   │   Menu (⌘K)      │   │
│  └──────────────┘   └──────────────┘   └────────┬─────────┘   │
│                                                 ▼             │
│  page.tsx  ─▶  Hero · Stats · Stack · Services · Work ·       │
│                Timeline · Gallery · Testimonials · FAQ · Map  │
│                                                               │
│  next.config.ts ─▶ security headers on every route (/(.*))    │
│                    source maps off · remote image allow-list  │
│  sitemap.ts     ─▶ /sitemap.xml                               │
└───────────────────────────────────────────────────────────────┘
```

### Key Components

| Component | Responsibility |
|-----------|----------------|
| `CommandMenu` | `⌘K` palette (cmdk + Radix Dialog): navigation, links, copy actions |
| `LocationMap` | Pigeon Maps with OpenStreetMap dark tiles, centred on Cebu |
| `SmoothScroll` | Lenis smooth scrolling for the whole page |
| `ThemeProvider` | Dark/light theme with a `localStorage` preference |
| `SpotlightCard` / `ProjectCard` | Cursor-tracking spotlight cards for projects |
| `NoiseBackground` | Film-grain texture layer |

---

## 🔒 Security

Set in `next.config.ts` and applied to every route:

| Header | Value | Why |
|--------|-------|-----|
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains; preload` | Forces HTTPS for two years |
| `X-Frame-Options` | `DENY` | Blocks clickjacking via iframes |
| `X-Content-Type-Options` | `nosniff` | Stops MIME-type sniffing |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Limits what leaks in the Referer header |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` | Denies powerful browser APIs |

Production browser source maps are disabled (`productionBrowserSourceMaps: false`), and remote images load only from an explicit allow-list.

**Next up:** a Content Security Policy, deployed first as `Content-Security-Policy-Report-Only`.

---

## 🔧 Configuration

| Setting | Where | Purpose |
|---------|-------|---------|
| Security headers | `next.config.ts` → `headers()` | Hardened response headers for `/(.*)` |
| Image allow-list | `next.config.ts` → `images.remotePatterns` | Only listed hosts may serve remote images |
| Source maps | `next.config.ts` → `productionBrowserSourceMaps` | Off in production |
| Sitemap | `app/sitemap.ts` | Canonical URL for search engines |

---

## 🎓 Learning Highlights

This project demonstrates:

- **Secure-by-default deployment**: HTTP security headers and no shipped source maps
- **Keyboard-first UX**: a full command palette built on cmdk and Radix
- **Motion design**: choreographed reveals with Framer Motion and Lenis
- **App Router patterns**: server metadata, generated sitemap, client components only where needed
- **Map integration without API keys**: Pigeon Maps on OpenStreetMap tiles

---

## 📬 Feedback

Spotted a bug, or a header I should add? [Open an issue](https://github.com/l9rins/l9rins-portfolio/issues) or reach me on [LinkedIn](https://www.linkedin.com/in/l9rinsishere/).

---

<div align="center">

**Built with Next.js 16 | Hardened Headers | Designed in Cebu**

**By [l9rins](https://github.com/l9rins)**

© 2026 Mark Lorenz Barangan. All rights reserved.

</div>
