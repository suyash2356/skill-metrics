# Roadmap

- [x] Fix all preview typecheck/build errors reported in `/tmp/observability/build-errors.log`.
- [x] Verify the preview build is clean after the fixes.
- [x] Generate month-by-month roadmap steps with explicit what/how/why/where guidance.
- [x] Remove AI and edge-function resource recommendations.
- [x] Match each roadmap step to active admin resources with a two-use cap.
- [x] Verify build and tests.
- [x] Add a saved-description preview dialog to every Explore resource card, including recommended items.
- [x] Verify previews display existing resource details and build cleanly.

## Production content moderation
- [x] Map existing content, admin controls, storage buckets, and encrypted-message boundaries.
- [x] Add additive moderation schema, safe access rules, and quarantine storage.
- [ ] Configure optional automated moderation scoring; waiting on the previously declined provider credential. Manual administrator review is implemented.
- [x] Integrate moderation states into user submissions and admin screens without changing existing content visibility.
- [x] Verify changes, protect private/encrypted content, and document any external setup still required.

## Mobile video navigation, filtering, and security
- [x] Fix the reported moderation queue typecheck error and confirm the preview build is clean.
- [x] Replace Communities with Videos in the compact navigation for phone and tablet sizes.
- [x] Verify and correct profanity filtering and approved-content visibility for posts and resources.
- [ ] Address non-selected security and package findings only if requested; outside the current scope.

## Selected security scan findings
- [x] Apply the requested recommendation, profile, group-role, notification, event, and storage fixes.
- [ ] Get approval before hiding or re-encrypting two legacy plaintext group messages.
