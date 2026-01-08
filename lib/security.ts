
/**
 * Simulated hashing function for the National Trust demo.
 * In a real-world scenario, this would use Argon2 or bcrypt on a secure server.
 */
export const hashPassword = (password: string): string => {
  // Simple deterministic XOR-based hashing for demo visualization
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return "FAYDA-SHA-" + Math.abs(hash).toString(16).toUpperCase();
};

export const verifyPassword = (password: string, storedHash: string): boolean => {
  return hashPassword(password) === storedHash;
};
