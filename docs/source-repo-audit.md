# Source Repo Audit

> This repository began as a fork of **TinderBotz** (`frederikme/TinderBotz`), a
> Python + Selenium browser-automation tool for Tinder. That code is retained in
> this repo **only as a historical reference artifact**. It is **not** used,
> imported, modernized, or extended by MatchPilot AI, the clean-room dating
> assistant that now lives in [`/matchpilot`](../matchpilot).
>
> Nothing in MatchPilot touches an external dating platform.

## 1. What the original repo did

TinderBotz is structured as a **facade**: a single `Session` object
(`tinderbotz/session.py`) wires up a browser and delegates to one helper module
per concern. From reading the source, its capabilities were:

| Area | Original mechanism | Source |
| --- | --- | --- |
| Login | Automated Google / Facebook / SMS sign-in, iframe switching | `helpers/login_helper.py` |
| Anti-detection | `undetected-chromedriver`, persistent Chrome profile, proxy extension | `session.py`, `addproxy.py` |
| Location | Spoofing GPS coordinates (a paid feature, used for free) | `session.set_custom_location` |
| Preferences | Setting distance / age range / sexuality / global | `helpers/preferences_helper.py` |
| Profile edits | Setting bio, uploading photos | `helpers/profile_helper.py` |
| Swiping | Automated like / dislike / superlike with ratios and randomized sleeps | `helpers/geomatch_helper.py` |
| Scraping | Harvesting **other people's** name, age, bio, passions, lifestyle, anthem, and **photos**, plus extracting Instagram/Snap/phone handles | `helpers/geomatch_helper.py`, `helpers/match_helper.py` |
| Messaging | Auto-sending messages, GIFs, songs, social cards to matches | `helpers/match_helper.py` |
| Storage | Saving scraped images and match data to disk | `helpers/storage_helper.py` |

The genuinely reusable idea here is **the domain model** — the structured shape
of a dating profile (bio, passions, lifestyle, basics, prompts) and the
match/conversation lifecycle. The liability is **the mechanism** (operating a
real account, evading detection, and collecting non-consenting third parties'
personal data).

## 2. Features intentionally excluded

These are **not** carried forward in any form. MatchPilot contains no code that:

- Logs into Tinder or any dating platform
- Automates swiping (like / dislike / superlike)
- Automates messaging (text, GIFs, songs, social cards)
- Scrapes, harvests, or stores other people's profiles, photos, or contact handles
- Spoofs or fakes location / GPS
- Uses proxies, session rotation, or any ban-evasion technique
- Uses `undetected-chromedriver`, stealth browsers, or detection-bypass logic
- Calls unofficial Tinder APIs

There is deliberately **no browser automation of any kind** in MatchPilot.

## 3. Replacement features in MatchPilot AI

Every excluded automation behavior is replaced by a **manual, user-driven,
consent-respecting** assistant feature. The user provides their own content;
the app never reaches out to a platform.

| Old automation behavior | MatchPilot replacement (manual) |
| --- | --- |
| Scraping a match's profile | **Manual entry** — the user types in details about a match they already talked to (Match CRM) |
| Auto-messaging | **Conversation Assistant** — drafts reply options the user reads, edits, and sends themselves |
| Auto-swiping at scale | *(removed entirely — no replacement; this provides no user value)* |
| Profile scraping for "openers" | **Opener Generator** *(planned)* from the user's own context |
| Editing your own profile via bot | **Profile Optimizer / Bio Generator** *(planned)* — suggestions the user applies themselves |
| Storing scraped photos | **Photo Review** *(planned)* — the user uploads **their own** photos for private feedback |

### Guiding rule

> The user manually enters match info, manually pastes messages, manually uploads
> their own screenshots/photos, and manually copies any generated replies.
> MatchPilot is an assistant, not an agent that acts on a platform.

## 4. Status of the legacy Python code

The original `tinderbotz/` package and the root-level `*.py` scripts remain in
this repository as the audited reference. They are:

- **Deprecated** — not maintained, not modernized, not extended.
- **Unused** — no MatchPilot code imports or invokes them.
- **Quarantined by intent** — kept only so this audit can point at concrete
  source.

If you would prefer the legacy automation code physically removed from the repo
(rather than retained as a reference artifact), that is a one-line request — it
was kept deliberately because the original task framed the fork as
"inspect it as a reference point."
