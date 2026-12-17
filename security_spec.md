# Security Specification & Red Team Audit (`users` & `userEmails`)

## 1. Data Invariants
1. Every `/users/{userId}` document must use a valid ID (`^[a-zA-Z0-9_\-]+$`, max 128 chars) matching its `userId` field.
2. Only the exact 5 fields (`userId`, `fullName`, `email`, `occupation`, `createdAt`) are allowed on `/users/{userId}`; shadow fields are rejected.
3. `createdAt` must strictly equal `request.time` (server timestamp).
4. `/users/{userId}` and `/userEmails/{emailHash}` are immutable after creation (`update` and `delete` are denied).
5. Collection-wide `list` is strictly denied (`allow list: if false`) on both `/users` and `/userEmails` to prevent email harvesting.
6. Duplicate emails are blocked at the database layer via `/userEmails/{emailHash}` where `emailHash` is a 64-char lowercase SHA-256 hex digest of the normalized email and `!exists(...)` + `existsAfter(/users/$(userId))` must hold.

## 2. Adversarial "Dirty Dozen" Payloads (All Rejected by Rules)
1. Shadow field injection (`{ ..., isAdmin: true }`) -> Rejected by `hasOnly(...)`.
2. Forged client timestamp (`createdAt: new Date(0)`) -> Rejected by `createdAt == request.time`.
3. Oversized `fullName` (500 chars) -> Rejected by `fullName.size() <= 100`.
4. Invalid email string (`"not-an-email"`) -> Rejected by `email.matches(...)`.
5. Path/field `userId` mismatch -> Rejected by `data.userId == userId`.
6. Malicious path ID (`../admin` or 1.5KB ID) -> Rejected by `isValidId(userId)`.
7. Overwriting an existing user (`updateDoc`) -> Rejected by `allow update: if false`.
8. Deleting a user record (`deleteDoc`) -> Rejected by `allow delete: if false`.
9. Collection scraping (`getDocs(collection(db, 'users'))`) -> Rejected by `allow list: if false`.
10. Duplicate email overwrite on `/userEmails/{hash}` -> Rejected by `allow update: if false` and `!exists(...)`.
11. Orphaned `/userEmails/{hash}` without corresponding `/users/{userId}` -> Rejected by `existsAfter(...)`.
12. Write to undeclared collection `/admins/me` -> Rejected by global catch-all deny rule.

## 3. Production Hardening Note
This laboratory intentionally uses password-free registration (Full Name, Email ID, Occupation) per specification. While collection-wide listing and overwrites are blocked, full identity verification requires enabling Firebase Authentication (such as Google Sign-In) and gating `allow get` / `allow create` on `request.auth != null && request.auth.uid == userId`.
