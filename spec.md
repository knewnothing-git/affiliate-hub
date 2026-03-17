# Specification

## Summary
**Goal:** Fix withdrawal decimal handling by standardizing all wallet/withdrawal amounts to minor units end-to-end, and enforce wallet balance validation and realistic balance impacts during withdrawal create/confirm.

**Planned changes:**
- Standardize amount handling so frontend withdrawal input is converted once into minor units and all backend storage, fee calculations, and transaction amounts operate consistently in minor units (no extra re-scaling).
- Add backend balance checks for withdrawal creation and confirmation to prevent withdrawals that exceed the caller’s available wallet balance for the selected currency.
- On successful withdrawal confirmation, persist confirmed status/amount, deduct the original request amount from the wallet balance for that currency, and record a corresponding withdrawal transaction (all in minor units).
- Update mock wallet credit paths (e.g., manual sync/mock earnings) so credited amounts are produced and applied in minor units consistent with deposits/withdrawals and fee calculations.

**User-visible outcome:** Users can enter withdrawal amounts with decimals correctly (e.g., 10.00), withdrawals cannot be created/confirmed when funds are insufficient for that currency, confirmed withdrawals reduce wallet balances realistically and appear in transactions, and wallet balances remain displayed correctly without any UI/UX changes.
