/**
 * Money utility functions for consistent minor-unit (cents) handling
 * 
 * All amounts are stored in the backend as minor units (e.g., 1000 = $10.00)
 * These helpers ensure proper conversion without floating-point errors or double-scaling
 */

/**
 * Parse a user-entered decimal currency string into minor units (cents)
 * Uses string-based parsing to avoid floating-point rounding errors
 * 
 * @param input - User input string (e.g., "10.00", "10", "10.5")
 * @returns Minor units as bigint (e.g., 1000n for $10.00), or 0n if invalid
 * 
 * @example
 * parseToMinorUnits("10.00") // 1000n
 * parseToMinorUnits("10") // 1000n
 * parseToMinorUnits("10.5") // 1050n
 * parseToMinorUnits("0.01") // 1n
 */
export function parseToMinorUnits(input: string): bigint {
  const trimmed = input.trim();
  if (!trimmed || trimmed === '') return 0n;

  // Parse as float first to validate
  const parsed = parseFloat(trimmed);
  if (isNaN(parsed) || parsed <= 0) return 0n;

  // Use string manipulation to avoid floating-point errors
  const parts = trimmed.split('.');
  const wholePart = parts[0] || '0';
  const decimalPart = (parts[1] || '').padEnd(2, '0').slice(0, 2); // Ensure exactly 2 decimal places

  const minorUnits = parseInt(wholePart) * 100 + parseInt(decimalPart);
  return BigInt(minorUnits);
}

/**
 * Format minor units (cents) into a fixed 2-decimal display string
 * 
 * @param minorUnits - Amount in minor units as bigint (e.g., 1000n)
 * @returns Formatted string with 2 decimals (e.g., "10.00")
 * 
 * @example
 * formatFromMinorUnits(1000n) // "10.00"
 * formatFromMinorUnits(1050n) // "10.50"
 * formatFromMinorUnits(1n) // "0.01"
 */
export function formatFromMinorUnits(minorUnits: bigint): string {
  const num = Number(minorUnits);
  return (num / 100).toFixed(2);
}

/**
 * Calculate total balance from an array of wallet balances
 * Uses bigint arithmetic to avoid precision loss
 * 
 * @param balances - Array of wallet balance objects with amount as bigint
 * @returns Total in minor units as bigint
 */
export function calculateTotalBalance(balances: Array<{ amount: bigint }>): bigint {
  return balances.reduce((sum, balance) => sum + balance.amount, 0n);
}
