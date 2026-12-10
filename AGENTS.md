# Project architecture rules

- Keep reusable Explore resource-preview presentation in a shared dialog so all resource types render saved details consistently.
- Encrypt new text messages for every current chat participant and fail closed when any recipient key is unavailable, so chat text is never newly stored in plaintext.
- Write user interaction events only through the authenticated tracking RPC, not direct table inserts, so public resource metrics cannot be freely forged.