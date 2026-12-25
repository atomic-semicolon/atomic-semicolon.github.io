/* ==========================================================================
   atomic; | Aman Bhuyan
   Interactive Engineering Notebook Logic
   Zero dependencies · Pure Vanilla JS
   ========================================================================== */

(function () {
    'use strict';

    /* ----------------------------------------------------------------------
       1. THEME (SLATE / PAPER) & MARGIN NOTES TOGGLE
       ---------------------------------------------------------------------- */
    const html = document.documentElement;
    const themeToggle = document.getElementById('themeToggle');
    const themeLabel = document.getElementById('themeLabel');
    const notesToggle = document.getElementById('notesToggle');
    const mobileNotesToggle = document.getElementById('mobileNotesToggle');

    function applyTheme(theme) {
        const next = theme === 'light' ? 'light' : 'dark';
        html.setAttribute('data-theme', next);
        if (themeLabel) {
            themeLabel.textContent = next === 'dark' ? 'Paper' : 'Slate';
        }
        if (themeToggle) {
            themeToggle.setAttribute(
                'aria-label',
                next === 'dark' ? 'Switch to Paper light theme' : 'Switch to Slate dark theme'
            );
        }
        try {
            localStorage.setItem('atomic-theme', next);
        } catch (_) {}
    }

    function applyNotesVisibility(visible) {
        document.body.classList.toggle('notes-hidden', !visible);
        if (notesToggle) {
            notesToggle.setAttribute('aria-pressed', String(visible));
        }
        if (mobileNotesToggle) {
            mobileNotesToggle.textContent = visible ? 'Hide margin notes' : 'Show margin notes';
        }
        try {
            localStorage.setItem('atomic-notes', visible ? 'on' : 'off');
        } catch (_) {}
    }

    // Restore persisted preferences
    let savedTheme = 'dark';
    let savedNotes = true;
    try {
        savedTheme = localStorage.getItem('atomic-theme') || 'dark';
        savedNotes = localStorage.getItem('atomic-notes') !== 'off';
    } catch (_) {}
    applyTheme(savedTheme);
    applyNotesVisibility(savedNotes);

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const current = html.getAttribute('data-theme');
            applyTheme(current === 'dark' ? 'light' : 'dark');
        });
    }

    function toggleNotes() {
        const currentlyVisible = !document.body.classList.contains('notes-hidden');
        applyNotesVisibility(!currentlyVisible);
    }
    if (notesToggle) notesToggle.addEventListener('click', toggleNotes);
    if (mobileNotesToggle) mobileNotesToggle.addEventListener('click', toggleNotes);

    /* ----------------------------------------------------------------------
       2. LIVE SINGAPORE CLOCK
       ---------------------------------------------------------------------- */
    const sgClock = document.getElementById('sgClock');
    function updateClock() {
        if (!sgClock) return;
        try {
            const now = new Date();
            const fmt = new Intl.DateTimeFormat('en-SG', {
                timeZone: 'Asia/Singapore',
                hour: '2-digit',
                minute: '2-digit',
                hour12: false
            });
            sgClock.textContent = `${fmt.format(now)} SGT`;
        } catch (_) {
            sgClock.textContent = 'SGT (+08)';
        }
    }
    updateClock();
    setInterval(updateClock, 30000);

    /* ----------------------------------------------------------------------
       3. SCROLL PROGRESS, NAVBAR & MOBILE DRAWER
       ---------------------------------------------------------------------- */
    const scrollBar = document.getElementById('scrollBar');
    const navbar = document.getElementById('navbar');
    const mobileToggle = document.getElementById('mobileToggle');
    const mobileMenu = document.getElementById('mobileMenu');

    function handleScroll() {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        if (scrollBar && docHeight > 0) {
            scrollBar.style.width = `${Math.min(100, (scrollTop / docHeight) * 100)}%`;
        }
        if (navbar) {
            navbar.classList.toggle('scrolled', scrollTop > 28);
        }
    }
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    function closeMobileMenu() {
        if (!mobileMenu || !mobileToggle) return;
        mobileMenu.classList.remove('open');
        mobileMenu.setAttribute('aria-hidden', 'true');
        mobileToggle.setAttribute('aria-expanded', 'false');
    }

    if (mobileToggle && mobileMenu) {
        mobileToggle.addEventListener('click', () => {
            const isOpen = mobileMenu.classList.toggle('open');
            mobileMenu.setAttribute('aria-hidden', String(!isOpen));
            mobileToggle.setAttribute('aria-expanded', String(isOpen));
        });
        mobileMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', closeMobileMenu);
        });
    }

    /* Active Navigation Section Spy */
    const navLinks = Array.from(document.querySelectorAll('.navbar__link'));
    const sections = navLinks
        .map(link => document.querySelector(link.getAttribute('href')))
        .filter(Boolean);

    if ('IntersectionObserver' in window && sections.length) {
        const spy = new IntersectionObserver(
            (entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const id = `#${entry.target.id}`;
                        navLinks.forEach(link => {
                            link.classList.toggle('active', link.getAttribute('href') === id);
                        });
                    }
                });
            },
            { rootMargin: '-35% 0px -55% 0px' }
        );
        sections.forEach(sec => spy.observe(sec));
    }

    /* ----------------------------------------------------------------------
       4. REVEAL ANIMATIONS & IMPACT COUNTERS
       ---------------------------------------------------------------------- */
    const reveals = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('active');
                        obs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
        );
        reveals.forEach(el => revealObserver.observe(el));
    } else {
        reveals.forEach(el => el.classList.add('active'));
    }

    const ledgerEl = document.querySelector('.ledger');
    let countersStarted = false;
    function runCounters() {
        const counters = document.querySelectorAll('.counter');
        const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        counters.forEach(counter => {
            const target = Number(counter.getAttribute('data-target')) || 0;
            if (prefersReduced) {
                counter.textContent = String(target);
                return;
            }
            const duration = 900;
            const start = performance.now();
            function tick(now) {
                const t = Math.min(1, (now - start) / duration);
                const eased = 1 - Math.pow(1 - t, 3);
                counter.textContent = String(Math.round(target * eased));
                if (t < 1) requestAnimationFrame(tick);
            }
            requestAnimationFrame(tick);
        });
    }

    if (ledgerEl && 'IntersectionObserver' in window) {
        const counterObserver = new IntersectionObserver(
            (entries, obs) => {
                if (entries.some(e => e.isIntersecting) && !countersStarted) {
                    countersStarted = true;
                    runCounters();
                    obs.disconnect();
                }
            },
            { threshold: 0.35 }
        );
        counterObserver.observe(ledgerEl);
    }

    /* ----------------------------------------------------------------------
       5. INTERACTIVE FIELD-NOTE TERMINAL (SAFE DOM RENDERING)
       ---------------------------------------------------------------------- */
    const terminalOutput = document.getElementById('terminalOutput');
    const terminalForm = document.getElementById('terminalForm');
    const terminalInput = document.getElementById('terminalInput');

    const marginNotesPool = [
        '“Most bugs live right between two assumptions nobody wrote down.”',
        '“A boring Tuesday morning deploy is secretly the highest compliment.”',
        '“Four spoken languages, and YAML indentation still humbles me.”',
        '“Event ops taught me: calm voice first, root cause second.”'
    ];
    let noteCursor = 0;

    function getTerminalResponse(cmd) {
        const responses = {
            help: [
                'Notebook commands:',
                '  about       : short intro',
                '  journey     : Assam → Kolkata → Melbourne → Singapore',
                '  langs       : 4 spoken languages',
                '  skills      : core stack summary',
                '  experience  : Mercor & WEHI highlights',
                '  profilarr   : nightly YAML automation notes',
                '  events      : TEDxNTU, PAX AUS, TGX, Oz Comic-Con',
                '  note        : pull a random margin note',
                '  theme       : flip between Slate & Paper',
                '  notes       : toggle handwritten margin notes',
                '  contact     : email, phone & links',
                '  clear       : tidy the sheet'
            ].join('\n'),
            about: 'Aman Bhuyan (he/him): Software Engineer with 5 yrs enterprise experience. Former WEHI dev (Melbourne), AI Code Reasoning Auditor (Mercor), now M.Comp Applied AI at NTU Singapore.',
            journey: 'Assam (roots) → Kolkata, West Bengal (2005–2017: Akshar School Vice-Captain & Birla High School top computing score) → Melbourne (2018–2025: UniMelb Hons & WEHI) → Singapore (2026–present: NTU Applied AI).',
            langs: 'English (Native) · Assamese / অসমীয়া (Native) · Hindi / हिन्दी (Advanced) · Korean / 한국어 (Conversational)',
            skills: 'Languages: Python, C#, Go, JavaScript, SQL\nFrameworks: .NET (Blazor, Razor Pages, EF Core), React, HTMX, AlpineJS\nCloud/AI: Azure, Docker, GitHub Actions, Copilot, JetBrains AI\nData: SQL Server, PostgreSQL, Power BI / DAX, SQLite',
            experience: '• Mercor (Feb–May 2026): AI Code Reasoning Auditor (80% first-pass acceptance)\n• WEHI (Feb 2021–Sep 2025): Grad → Developer → Software Engineer\n  - 12+ hrs/week saved retiring paper workflows (.NET/EF Core)\n  - 10% Azure spend reduced via containerized self-hosting',
            profilarr: 'Personal 2025 project: nightly GitHub Actions + Python sync merging disparate open-source YAML quality profiles with RegEx conflict resolution.',
            events: 'Event Operations & Support (2022–2026):\nTEDxNTU · PAX AUS · TGX · Oz Comic-Con\n(Live floor incident response & crowd flow for thousands of attendees.)',
            contact: 'Email: amanbhuyan20@gmail.com\nPhone: +65 8998 8314\nGitHub: github.com/atomic-semicolon\nLinkedIn: linkedin.com/in/aman-bhuyan',
            hello: 'Nomoskar / Hey there! Glad you stopped by. Try "journey" or click down to § 03 for the interactive decision trees.',
            hi: 'Hey! Pull up a chair. Type "help" to see what this little notebook knows.',
            coffee: 'Brewing pour-over... ☕ Always happy to trade coffee spots in Singapore or Melbourne.',
            whoami: 'A curious human reading Aman\'s engineering notebook. Welcome.',
            'sudo hire': 'Permission granted (with enthusiasm).\nDrop a note to amanbhuyan20@gmail.com; credit-bearing internships & SWE/AI roles welcome!',
            'atomic-semicolon': 'Because every good statement knows when to stop; cleanly.'
        };

        if (cmd === 'note') {
            const pick = marginNotesPool[noteCursor % marginNotesPool.length];
            noteCursor += 1;
            return `Margin note #${noteCursor}: ${pick}`;
        }
        if (cmd === 'theme') {
            const current = html.getAttribute('data-theme');
            const next = current === 'dark' ? 'light' : 'dark';
            applyTheme(next);
            return `Flipped notebook to ${next === 'dark' ? 'Slate (dark)' : 'Paper (light)'} mode.`;
        }
        if (cmd === 'notes') {
            toggleNotes();
            const isShown = !document.body.classList.contains('notes-hidden');
            return `Handwritten margin notes are now ${isShown ? 'visible' : 'hidden'}.`;
        }
        return responses[cmd] || `Unrecognized command: "${cmd}". Try "help" for options.`;
    }

    function runTerminalCmd(raw) {
        if (!terminalOutput) return;
        const clean = raw.trim().toLowerCase();
        if (!clean) return;

        if (clean === 'clear') {
            terminalOutput.textContent = '';
            return;
        }

        const cmdLine = document.createElement('div');
        cmdLine.className = 'terminal__line';
        const promptSpan = document.createElement('span');
        promptSpan.className = 'terminal__prompt';
        promptSpan.textContent = 'aman@sg:~$';
        const cmdSpan = document.createElement('span');
        cmdSpan.className = 'terminal__command';
        cmdSpan.textContent = raw.trim();
        cmdLine.appendChild(promptSpan);
        cmdLine.appendChild(cmdSpan);
        terminalOutput.appendChild(cmdLine);

        const outLine = document.createElement('div');
        outLine.className = 'terminal__output';
        outLine.textContent = getTerminalResponse(clean);
        terminalOutput.appendChild(outLine);

        terminalOutput.scrollTop = terminalOutput.scrollHeight;
    }

    if (terminalForm && terminalInput) {
        terminalForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (terminalInput.value.trim()) {
                runTerminalCmd(terminalInput.value);
                terminalInput.value = '';
            }
        });
    }

    document.querySelectorAll('.cmd-chip[data-cmd]').forEach(chip => {
        chip.addEventListener('click', () => {
            runTerminalCmd(chip.getAttribute('data-cmd'));
        });
    });

    /* ----------------------------------------------------------------------
       6. INTERACTIVE CASE STUDIES & DECISION TREES
       ---------------------------------------------------------------------- */
    const caseTabs = document.querySelectorAll('.case-tab');
    const caseBoards = document.querySelectorAll('.case-board');

    caseTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const targetId = `case-${tab.getAttribute('data-case')}`;
            caseTabs.forEach(t => {
                const active = t === tab;
                t.classList.toggle('active', active);
                t.setAttribute('aria-selected', String(active));
            });
            caseBoards.forEach(board => {
                const show = board.id === targetId;
                board.hidden = !show;
                board.classList.toggle('active', show);
            });
        });
    });

    /* --- Case 1: Profilarr Pipeline & Conflict Simulator --- */
    const profNodesData = {
        sources: {
            step: 'NODE 01 · INGESTION',
            title: 'Upstream YAML Repos',
            text: 'Quality profiles live across separate community repositories that evolve on their own schedules. A nightly GitHub Actions workflow polls each upstream source instead of relying on manual weekend copying.',
            code: `on:\n  schedule:\n    - cron: "0 2 * * *"  # nightly sync\njobs:\n  sync-profiles:\n    runs-on: ubuntu-latest\n    steps:\n      - run: python sync.py --verify-schema`,
            note: '“built because I got tired of waking up to broken quality profiles after an upstream edit.”'
        },
        engine: {
            step: 'NODE 02 · PARSING & DIFF',
            title: 'Python Sync & RegEx Parser',
            text: 'The Python engine compares incoming YAML definitions against the local unified metadata schema. Any naming clash, duplicate regex rule, or changed field triggers the conflict-resolution branch.',
            code: `# Illustrative conflict check\nfor rule in incoming_rules:\n    if has_collision(rule.pattern, local_index):\n        route_to_regex_resolver(rule)\n    else:\n        stage_direct_merge(rule)`,
            note: '“keeping the diff step deterministic makes nightly runs boring, which is exactly what you want.”'
        },
        cleanBranch: {
            step: 'NODE 03A · DIRECT PATH',
            title: 'No Conflict → Direct Merge',
            text: 'When upstream definitions already match the expected metadata schema with no colliding patterns, changes merge straight through without extra rewriting.',
            code: `# Clean upstream update\nstatus: clean_merge\nconflicts: 0\naction: append_normalized_profile`,
            note: '“most nights take this quiet path: zero surprises, clean git history.”'
        },
        regexBranch: {
            step: 'NODE 03B · CONFLICT BRANCH',
            title: 'Conflict → RegEx Resolver',
            text: 'When two upstream repos define overlapping tags or change naming conventions, RegEx-based resolution rules normalize patterns and reconcile duplicates before output is written.',
            code: `# Illustrative RegEx normalization\npattern = re.sub(r"\\b(REPACK|PROPER)\\b",\n                 canonical_token,\n                 incoming_pattern,\n                 flags=re.IGNORECASE)`,
            note: '“this branch is the whole point of the project: protecting the schema from upstream drift.”'
        },
        deploy: {
            step: 'NODE 04 · OUTPUT',
            title: 'Unified Profile Output',
            text: 'Normalized YAML profiles are written out consistently so self-hosted media server stacks consume a single, predictable schema instead of juggling fragile manual overrides.',
            code: `metadata_schema: unified-v1\nsources_synced: upstream_all\nconflicts_resolved: automated\nready_for: self_hosted_stack`,
            note: '“one clean config, ready whenever the media server wakes up.”'
        }
    };

    const profScenarios = {
        clean: {
            tag: 'Clean run',
            activeBranch: 'cleanBranch',
            dimmedBranch: 'regexBranch',
            focusNode: 'cleanBranch'
        },
        duplicate: {
            tag: 'Collision caught',
            activeBranch: 'regexBranch',
            dimmedBranch: 'cleanBranch',
            focusNode: 'regexBranch',
            overrideText: 'Two upstream repositories introduce overlapping quality-pattern tags. The engine detects the collision and diverts into the RegEx resolver so duplicates are merged cleanly instead of shadowing one another.',
            overrideCode: `# Collision scenario (illustrative)\nrepo_a: "WEB[-. ]?DL" (score: 100)\nrepo_b: "WEBDL"       (score: 100)\n# → resolved to single canonical rule`
        },
        drift: {
            tag: 'Drift normalized',
            activeBranch: 'regexBranch',
            dimmedBranch: 'cleanBranch',
            focusNode: 'regexBranch',
            overrideText: 'An upstream repo renames a profile key without notice. The RegEx resolver maps the drifted naming back onto the unified metadata schema before anything breaks downstream.',
            overrideCode: `# Schema drift scenario (illustrative)\nupstream_key: "hdr10_plus_tier"\nlocal_schema: "hdr10plus"\n# → normalized automatically via rule map`
        }
    };

    let currentProfScenario = 'clean';

    const profInspectorStep = document.getElementById('profInspectorStep');
    const profInspectorTag = document.getElementById('profInspectorTag');
    const profInspectorTitle = document.getElementById('profInspectorTitle');
    const profInspectorText = document.getElementById('profInspectorText');
    const profInspectorCode = document.getElementById('profInspectorCode');
    const profInspectorNote = document.getElementById('profInspectorNote');
    const profBranchClean = document.getElementById('profBranchClean');
    const profBranchRegex = document.getElementById('profBranchRegex');
    const profNodeBtns = document.querySelectorAll('[data-prof-node]');

    function renderProfNode(key) {
        const data = profNodesData[key];
        const scenario = profScenarios[currentProfScenario];
        if (!data || !profInspectorStep) return;

        profNodeBtns.forEach(btn => {
            btn.classList.toggle('is-selected', btn.getAttribute('data-prof-node') === key);
        });

        profInspectorStep.textContent = data.step;
        profInspectorTag.textContent = scenario.tag;
        profInspectorTitle.textContent = data.title;
        profInspectorText.textContent = (key === 'regexBranch' && scenario.overrideText)
            ? scenario.overrideText
            : data.text;
        profInspectorCode.textContent = (key === 'regexBranch' && scenario.overrideCode)
            ? scenario.overrideCode
            : data.code;
        profInspectorNote.textContent = data.note;
    }

    function applyProfScenario(name) {
        const scenario = profScenarios[name];
        if (!scenario) return;
        currentProfScenario = name;

        document.querySelectorAll('[data-prof-scenario]').forEach(chip => {
            chip.classList.toggle('active', chip.getAttribute('data-prof-scenario') === name);
        });

        if (profBranchClean && profBranchRegex) {
            profBranchClean.classList.toggle('is-active-path', scenario.activeBranch === 'cleanBranch');
            profBranchClean.classList.toggle('is-dimmed', scenario.dimmedBranch === 'cleanBranch');
            profBranchRegex.classList.toggle('is-active-path', scenario.activeBranch === 'regexBranch');
            profBranchRegex.classList.toggle('is-dimmed', scenario.dimmedBranch === 'regexBranch');
        }

        renderProfNode(scenario.focusNode);
    }

    profNodeBtns.forEach(btn => {
        btn.addEventListener('click', () => renderProfNode(btn.getAttribute('data-prof-node')));
    });
    document.querySelectorAll('[data-prof-scenario]').forEach(chip => {
        chip.addEventListener('click', () => applyProfScenario(chip.getAttribute('data-prof-scenario')));
    });
    applyProfScenario('clean');

    /* --- Case 2: WEHI Paper -> .NET Comparison --- */
    const invModes = {
        before: {
            styleClass: '',
            steps: [
                ['Handwritten manufacturing sheets', 'Physical logs passed between stations with risk of missing entries.'],
                ['Disconnected records & re-entry', 'Staff transcribed numbers later, duplicating effort across teams.'],
                ['Weekly audit crunch', '12+ hours spent chasing discrepancies and verifying paper history.']
            ],
            arrows: ['manual handoff', 'slow reconciliation'],
            meta: 'STATE · LEGACY PROCESS',
            tag: 'Before',
            title: 'Paper created invisible friction',
            text: 'In a medical research manufacturing environment, traceability is non-negotiable. Legacy paper forms meant data lived in filing trays first and software second, forcing double entry and slow manual audits every week.',
            points: [
                ['Bottleneck', 'Manual transcription and cross-checking physical sheets'],
                ['Risk', 'Harder to trace inventory changes reliably at speed'],
                ['Human cost', '12+ hours/week of repetitive audit work']
            ],
            note: '“the happiest day of that project was watching the stack of clipboards disappear from the bench.”'
        },
        after: {
            styleClass: 'is-after',
            steps: [
                ['Direct entry via .NET Razor Pages', 'Structured web forms capture manufacturing & inventory data at the source.'],
                ['Validated persistence with EF Core', 'Entity Framework Core writes strongly typed records into SQL Server.'],
                ['Instant audit-ready records', '12+ weekly hours of manual labour and audit chasing eliminated.']
            ],
            arrows: ['EF Core mapping', 'SQL Server truth'],
            meta: 'STATE · PRODUCTION SYSTEM',
            tag: 'After',
            title: 'One clean digital source of truth',
            text: 'Replacing paper forms with an end-to-end .NET Razor Pages and Entity Framework Core application gave manufacturing and audit teams reliable, searchable records from day one.',
            points: [
                ['Outcome', '12+ manual labor and audit hours saved every single week'],
                ['Stack', '.NET Razor Pages, C#, Entity Framework Core, SQL Server'],
                ['Reliability', 'Clear validation & traceability built into the workflow']
            ],
            note: '“software does not need to be flashy when it gives a team twelve hours of their week back.”'
        },
        decision: {
            styleClass: 'is-decision',
            steps: [
                ['Constraint: fast, maintainable internal tool', 'Small institute team needed predictable upkeep and low cognitive overhead.'],
                ['Chosen: Server-rendered Razor Pages', 'Fits cleanly with existing .NET/C# skills and EF Core domain models.'],
                ['Rejected: Heavy SPA split for forms', 'Avoided extra API duplication & JS build churn where server rendering excelled.']
            ],
            arrows: ['matches team skills', 'lower complexity'],
            meta: 'TRADE-OFF · ARCHITECTURE',
            tag: 'Decision',
            title: 'Why Razor Pages beat a heavy SPA here',
            text: 'An internal inventory and manufacturing system is form- and data-integrity-heavy. Choosing .NET Razor Pages with EF Core let one tight codebase handle UI, validation, and database logic. It was easy to ship and easy for junior engineers to onboard onto.',
            points: [
                ['Speed to value', 'Single project structure instead of decoupled frontend/backend boilerplate'],
                ['Onboarding', 'Aligned with WEHI’s .NET ecosystem and code review guidelines'],
                ['Lesson', 'Pick boring, cohesive tech when stakeholders value stability most']
            ],
            note: '“every layer you do not build is a layer nobody has to debug at 4pm on a Friday.”'
        }
    };

    function renderInvMode(modeKey) {
        const mode = invModes[modeKey];
        if (!mode) return;
        document.querySelectorAll('[data-inv-mode]').forEach(chip => {
            chip.classList.toggle('active', chip.getAttribute('data-inv-mode') === modeKey);
        });
        document.querySelectorAll('.compare-step').forEach((el, idx) => {
            el.classList.remove('is-after', 'is-decision');
            if (mode.styleClass) el.classList.add(mode.styleClass);
            const titleEl = document.getElementById(`invStep${idx + 1}Title`);
            const subEl = document.getElementById(`invStep${idx + 1}Sub`);
            if (titleEl) titleEl.textContent = mode.steps[idx][0];
            if (subEl) subEl.textContent = mode.steps[idx][1];
        });
        const a1 = document.getElementById('invArrow1');
        const a2 = document.getElementById('invArrow2');
        if (a1) a1.textContent = mode.arrows[0];
        if (a2) a2.textContent = mode.arrows[1];

        document.getElementById('invMeta').textContent = mode.meta;
        document.getElementById('invTag').textContent = mode.tag;
        document.getElementById('invTitle').textContent = mode.title;
        document.getElementById('invText').textContent = mode.text;
        document.getElementById('invNote').textContent = mode.note;

        const pts = document.getElementById('invPoints');
        pts.textContent = '';
        mode.points.forEach(([label, desc]) => {
            const row = document.createElement('div');
            row.className = 'tradeoff-item';
            const b = document.createElement('strong');
            b.textContent = `${label}: `;
            row.appendChild(b);
            row.appendChild(document.createTextNode(desc));
            pts.appendChild(row);
        });
    }

    document.querySelectorAll('[data-inv-mode]').forEach(chip => {
        chip.addEventListener('click', () => renderInvMode(chip.getAttribute('data-inv-mode')));
    });

    /* --- Case 3: WEHI Cloud Recovery Decision Tree --- */
    const cloudNodesData = {
        audit: {
            meta: 'DECISION NODE · Q1',
            tag: 'Discovery',
            title: 'Audit Legacy Monoliths & Spend',
            text: 'Cost-cutting works best when you map real usage first. Rather than turning things off blindly, we inspected legacy applications running on Azure to identify services suited for containerized self-hosting.',
            points: [
                ['Constraint', 'Institute-wide deficit recovery initiative'],
                ['Goal', 'Lower recurring cloud spend without breaking internal tools'],
                ['Principle', 'Keep rollback paths clear before any cutover']
            ],
            note: '“moving to self-hosted only saves money if the team can actually maintain it cleanly afterward.”'
        },
        stayCloud: {
            meta: 'OPTION A · REJECTED',
            tag: 'Not chosen',
            title: 'Stay on Managed Azure Services',
            text: 'Keeping legacy workloads untouched on managed cloud services would have preserved convenience, but recurring hosting overhead stayed too high during a deficit-recovery period.',
            points: [
                ['Pro', 'Lowest immediate migration effort'],
                ['Con', 'Ongoing cloud spend stays unchanged'],
                ['Verdict', 'Rejected for workloads that fit cleanly in containers']
            ],
            note: '“convenience is great until you have to justify the invoice during a recovery year.”'
        },
        containerize: {
            meta: 'OPTION B · CHOSEN PATH',
            tag: 'Selected',
            title: 'Containerize with Docker & Self-Host',
            text: 'Packaging legacy applications in Docker gave us reproducible environments and freed us to move suitable workloads onto self-hosted infrastructure, cutting recurring Azure overhead directly.',
            points: [
                ['Pro', 'Consistent runtime across dev, staging, and host'],
                ['Pro', 'Significant reduction in recurring managed Azure costs'],
                ['Trade-off', 'Team takes ownership of container ops & patching']
            ],
            note: '“Docker turned “works on that old VM” into something anyone on the team could rebuild.”'
        },
        cicd: {
            meta: 'DECISION NODE · Q2',
            tag: 'Operations',
            title: 'CI/CD & Safe Cutover',
            text: 'To keep the new setup easy for peers and junior engineers to maintain, deployments were paired with CI/CD pipelines and clear review guidelines.',
            points: [
                ['Focus', 'Repeatable builds and predictable rollouts'],
                ['Culture', 'Standardized code review guidelines for onboarding'],
                ['Outcome', 'Lower operational risk post-migration']
            ],
            note: '“saving 10% on the bill only counts if the humans maintaining it still sleep fine.”'
        },
        outcome: {
            meta: 'MEASURED OUTCOME',
            tag: 'Result',
            title: '10% Azure Overhead Reduced',
            text: 'The migration delivered a concrete 10% reduction in Azure cloud overhead, supporting the institute’s deficit-recovery initiative while modernizing legacy deployments.',
            points: [
                ['Impact', '10% reduction in Azure cloud spend'],
                ['Bonus', 'Modernized legacy apps into reproducible containers'],
                ['Scope', 'Full end-to-end engineering ownership at WEHI']
            ],
            note: '“quietly proud of this one: real budget saved for a medical research institute.”'
        }
    };

    const cloudNodeBtns = document.querySelectorAll('[data-cloud-node]');
    function renderCloudNode(key) {
        const data = cloudNodesData[key];
        if (!data) return;
        cloudNodeBtns.forEach(btn => {
            btn.classList.toggle('is-selected', btn.getAttribute('data-cloud-node') === key);
        });
        document.getElementById('cloudMeta').textContent = data.meta;
        document.getElementById('cloudTag').textContent = data.tag;
        document.getElementById('cloudTitle').textContent = data.title;
        document.getElementById('cloudText').textContent = data.text;
        document.getElementById('cloudNote').textContent = data.note;

        const pts = document.getElementById('cloudPoints');
        pts.textContent = '';
        data.points.forEach(([label, desc]) => {
            const row = document.createElement('div');
            row.className = 'tradeoff-item';
            const b = document.createElement('strong');
            b.textContent = `${label}: `;
            row.appendChild(b);
            row.appendChild(document.createTextNode(desc));
            pts.appendChild(row);
        });
    }

    cloudNodeBtns.forEach(btn => {
        btn.addEventListener('click', () => renderCloudNode(btn.getAttribute('data-cloud-node')));
    });

    /* ----------------------------------------------------------------------
       7. TOOLBOX / SKILLS INDEX (NO EMOJIS, AUTHENTIC CONTEXT)
       ---------------------------------------------------------------------- */
    const skillsData = [
        { name: 'Python', cat: 'languages', glyph: 'Py', tone: '', note: 'Automation pipelines, AI coursework & LLM audits' },
        { name: 'C#', cat: 'languages', glyph: 'C#', tone: '', note: '4.5 yrs enterprise production & code auditing' },
        { name: 'Go', cat: 'languages', glyph: 'Go', tone: '', note: 'LLM code reasoning & bugfix verification' },
        { name: 'JavaScript', cat: 'languages', glyph: 'JS', tone: '', note: 'Interactive UIs & web tooling' },
        { name: 'SQL', cat: 'languages', glyph: 'SQ', tone: '', note: 'Relational modeling, queries & integrity' },

        { name: '.NET / Blazor', cat: 'frameworks', glyph: '.N', tone: 'sage', note: 'Core enterprise application stack at WEHI' },
        { name: 'Razor Pages', cat: 'frameworks', glyph: 'RZ', tone: 'sage', note: 'Built inventory system saving 12+ hrs/wk' },
        { name: 'Entity Framework', cat: 'frameworks', glyph: 'EF', tone: 'sage', note: 'Data access & schema migrations' },
        { name: 'React', cat: 'frameworks', glyph: 'Re', tone: 'sage', note: 'Component-driven frontend interfaces' },
        { name: 'HTMX / AlpineJS', cat: 'frameworks', glyph: 'HX', tone: 'sage', note: 'Lightweight server-first interactivity' },

        { name: 'Azure (App Service)', cat: 'cloud', glyph: 'Az', tone: 'amber', note: 'Cloud hosting, CI/CD & cost optimization' },
        { name: 'Docker', cat: 'cloud', glyph: 'Dk', tone: 'amber', note: 'Containerized self-hosted migrations' },
        { name: 'GitHub Actions', cat: 'cloud', glyph: 'GA', tone: 'amber', note: 'Nightly syncs & automated delivery' },
        { name: 'GitHub Copilot', cat: 'cloud', glyph: 'CP', tone: 'amber', note: 'Integrated into WEHI engineering workflows' },
        { name: 'JetBrains AI', cat: 'cloud', glyph: 'JB', tone: 'amber', note: 'Team velocity & review acceleration' },

        { name: 'SQL Server', cat: 'databases', glyph: 'MS', tone: '', note: 'Enterprise backing store at WEHI' },
        { name: 'PostgreSQL', cat: 'databases', glyph: 'PG', tone: '', note: 'Relational systems & analytics' },
        { name: 'Power BI / DAX', cat: 'databases', glyph: 'BI', tone: '', note: 'Executive reporting & grant dashboards' },
        { name: 'SQLite', cat: 'databases', glyph: 'SL', tone: '', note: 'Lightweight embedded persistence' },

        { name: 'Technical Leadership', cat: 'practice', glyph: 'TL', tone: 'sage', note: 'Onboarding & standardized code reviews' },
        { name: 'Stakeholder Mgmt', cat: 'practice', glyph: 'SM', tone: 'sage', note: 'Bridging research teams & engineering' },
        { name: 'Agile / Scrum', cat: 'practice', glyph: 'Ag', tone: 'sage', note: 'Iterative enterprise delivery' },
        { name: 'Shape Up', cat: 'practice', glyph: 'SU', tone: 'sage', note: 'Fixed-time, variable-scope shaping' }
    ];

    let currentCat = 'all';
    const skillsGrid = document.getElementById('skillsGrid');
    const skillSearch = document.getElementById('skillSearch');
    const skillsEmpty = document.getElementById('skillsEmpty');
    const skillTabs = document.getElementById('skillTabs');

    function renderSkills() {
        if (!skillsGrid) return;
        const query = (skillSearch ? skillSearch.value : '').trim().toLowerCase();
        skillsGrid.textContent = '';

        const filtered = skillsData.filter(s => {
            const matchCat = currentCat === 'all' || s.cat === currentCat;
            const matchQuery = !query
                || s.name.toLowerCase().includes(query)
                || s.note.toLowerCase().includes(query)
                || s.cat.toLowerCase().includes(query);
            return matchCat && matchQuery;
        });

        if (skillsEmpty) skillsEmpty.hidden = filtered.length > 0;

        filtered.forEach(skill => {
            const card = document.createElement('div');
            card.className = 'skill-card';

            const glyph = document.createElement('div');
            glyph.className = skill.tone ? `skill-glyph skill-glyph--${skill.tone}` : 'skill-glyph';
            glyph.setAttribute('aria-hidden', 'true');
            glyph.textContent = skill.glyph;

            const body = document.createElement('div');
            const name = document.createElement('div');
            name.className = 'skill-name';
            name.textContent = skill.name;
            const note = document.createElement('div');
            note.className = 'skill-note';
            note.textContent = skill.note;

            body.appendChild(name);
            body.appendChild(note);
            card.appendChild(glyph);
            card.appendChild(body);
            skillsGrid.appendChild(card);
        });
    }

    if (skillTabs) {
        skillTabs.addEventListener('click', (e) => {
            const btn = e.target.closest('.tab-btn');
            if (!btn) return;
            skillTabs.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentCat = btn.getAttribute('data-cat');
            renderSkills();
        });
    }
    if (skillSearch) {
        skillSearch.addEventListener('input', renderSkills);
    }
    renderSkills();

    /* ----------------------------------------------------------------------
       8. SPOKEN LANGUAGES GREETING BAR
       ---------------------------------------------------------------------- */
    const langGreeting = document.getElementById('langGreeting');
    document.querySelectorAll('.lang-chip').forEach(chip => {
        chip.addEventListener('click', () => {
            document.querySelectorAll('.lang-chip').forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
            if (langGreeting) {
                langGreeting.textContent = chip.getAttribute('data-greeting');
            }
        });
    });

    /* ----------------------------------------------------------------------
       9. CLIPBOARD COPY & TOAST NOTIFICATION
       ---------------------------------------------------------------------- */
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    let toastTimer = null;

    function showToast(msg) {
        if (!toast || !toastMessage) return;
        toastMessage.textContent = msg;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
    }

    function copyText(text, msg) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text)
                .then(() => showToast(msg))
                .catch(() => fallbackCopy(text, msg));
        } else {
            fallbackCopy(text, msg);
        }
    }

    function fallbackCopy(text, msg) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try {
            document.execCommand('copy');
            showToast(msg);
        } catch (_) {
            showToast('Select and copy manually.');
        }
        document.body.removeChild(ta);
    }

    document.querySelectorAll('[data-copy]').forEach(btn => {
        btn.addEventListener('click', () => {
            copyText(btn.getAttribute('data-copy'), btn.getAttribute('data-copy-msg') || 'Copied.');
        });
    });

    /* Footer year */
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
