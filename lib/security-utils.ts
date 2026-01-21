/**
 * Security utilities for input validation and sanitization
 */

export const SecurityUtils = {
  /**
   * Validate email format
   */
  isValidEmail: (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  /**
   * Validate password strength
   * - Minimum 8 characters
   * - At least one uppercase letter
   * - At least one lowercase letter
   * - At least one number
   */
  isStrongPassword: (password: string): boolean => {
    const strongRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/;
    return strongRegex.test(password);
  },

  /**
   * Sanitize input string - remove dangerous characters
   */
  sanitizeInput: (input: string): string => {
    return input
      .trim()
      .replace(/[<>\"']/g, "") // Remove HTML special chars
      .substring(0, 500); // Limit length
  },

  /**
   * Validate URL safety
   */
  isValidUrl: (url: string): boolean => {
    try {
      const urlObj = new URL(url);
      return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
    } catch {
      return false;
    }
  },

  /**
   * Check for XSS vulnerabilities in string
   */
  hasXSSVulnerability: (str: string): boolean => {
    const xssPatterns = /<script|javascript:|onerror=|onload=/gi;
    return xssPatterns.test(str);
  },

  /**
   * Rate limiting helper - returns true if action is allowed
   */
  rateLimitCheck: (key: string, maxAttempts: number = 5, windowMs: number = 60000): boolean => {
    const now = Date.now();
    const attemptKey = `ratelimit_${key}`;
    
    // In production, use Redis or similar
    if (typeof window === 'undefined') return true; // Server-side - implement proper rate limiting
    
    const stored = localStorage.getItem(attemptKey);
    if (!stored) {
      localStorage.setItem(attemptKey, JSON.stringify({ count: 1, timestamp: now }));
      return true;
    }

    const { count, timestamp } = JSON.parse(stored);
    if (now - timestamp > windowMs) {
      localStorage.setItem(attemptKey, JSON.stringify({ count: 1, timestamp: now }));
      return true;
    }

    if (count >= maxAttempts) {
      return false;
    }

    localStorage.setItem(attemptKey, JSON.stringify({ count: count + 1, timestamp }));
    return true;
  },
};
