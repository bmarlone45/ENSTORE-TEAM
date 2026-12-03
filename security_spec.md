# Security Specification — EN-STORE TEAM

## 1. Data Invariants
1. **Authenticated Store Scope**: All reads and writes to `employees`, `products`, `sales`, `returns`, and `expenses` require an active Firebase Auth session (`request.auth != null`) and scoped `storeId == 'enstore_main'`.
2. **Hashed Passcodes**: Employee login codes are stored strictly as 64-char SHA-256 hex hashes (`codeHash`), never plaintext passcodes.
3. **Immutable Provenance**: `storeId` and `createdAt` can never be changed after creation. `createdAt` and `updatedAt` must equal `request.time`.
4. **Referential Integrity on Returns**: A `ReturnRecord` creation requires that `productId` exists in `/products/{productId}` and belongs to `enstore_main`.
5. **Strict Payload Boundaries**: Every string has bounded `.size()`, every number is validated (`costPrice >= 0`, `sellPrice >= 0`, `stock >= 0`, `amount > 0`), and `items` on `Sale` is strictly bounded (`1 <= items.size() <= 50`).
6. **Action-Based Updates**: `products` updates are split into stock adjustments and full product edits; `employees` updates are limited to `name`, `codeHash`, `active`, and `updatedAt`.

## 2. Dirty Dozen Attack Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated read or list on `/products` or `/employees`.
2. Creating an employee with a non-64-char hex `codeHash` or plaintext field.
3. Writing a document with `storeId` other than `'enstore_main'`.
4. Shadow field injection: creating a product or employee with an extra key `isAdmin: true`.
5. Path ID poisoning: creating `/employees/bad$id!` with invalid characters or length > 128.
6. Image payload exhaustion: `imageUrl` exceeding 200,000 characters.
7. Negative financial values: `costPrice: -10` or `sellPrice: -5` or `stock: -1`.
8. Forged server timestamp: `createdAt` set to a client-chosen past date instead of `request.time`.
9. Cross-store query scraping: querying `/sales` without `where('storeId', '==', 'enstore_main')`.
10. Unbounded sale array: creating a `/sales/{id}` with 0 items or > 50 items.
11. Orphaned return: creating a `/returns/{id}` referencing a non-existent `productId`.
12. Mutating immutable `storeId` or `createdAt` during an update.
