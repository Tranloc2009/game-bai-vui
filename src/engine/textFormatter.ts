import {
  MAX_CUSTOM_CARD_LENGTH,
  MAX_PLAYER_NAME_LENGTH,
} from '../types/game';

const TOKEN_PATTERN = /\{([^{}]+)\}/g;
const ALLOWED_TOKENS = new Set(['A', 'B']);

export interface PlaceholderAnalysis {
  usesA: boolean;
  usesB: boolean;
  unknownTokens: string[];
  hasUnbalancedBraces: boolean;
  requiresPlayers: 0 | 1 | 2;
}

/**
 * Inspects placeholders safely without evaluating templates or regex user input.
 */
export function analyzePlaceholders(text: string): PlaceholderAnalysis {
  let depth = 0;
  let hasUnbalancedBraces = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === '{') {
      depth += 1;
      if (depth > 1) {
        hasUnbalancedBraces = true;
      }
    } else if (ch === '}') {
      depth -= 1;
      if (depth < 0) {
        hasUnbalancedBraces = true;
      }
    }
  }
  if (depth !== 0) {
    hasUnbalancedBraces = true;
  }

  const unknownTokens: string[] = [];
  let usesA = false;
  let usesB = false;

  for (const match of text.matchAll(TOKEN_PATTERN)) {
    const token = match[1] ?? '';
    if (!ALLOWED_TOKENS.has(token)) {
      if (!unknownTokens.includes(token)) {
        unknownTokens.push(token);
      }
    } else if (token === 'A') {
      usesA = true;
    } else if (token === 'B') {
      usesB = true;
    }
  }

  let requiresPlayers: 0 | 1 | 2 = 0;
  if (usesB) {
    requiresPlayers = 2;
  } else if (usesA) {
    requiresPlayers = 1;
  }

  return {
    usesA,
    usesB,
    unknownTokens,
    hasUnbalancedBraces,
    requiresPlayers,
  };
}

/**
 * Pure literal token substitution.
 * Player names are treated strictly as plain strings (no regex replacement flags like $&/$1,
 * no HTML evaluation).
 */
export function formatCardText(
  template: string,
  playerAName: string,
  playerBName: string,
): string {
  if (!template) return '';
  let result = '';
  let i = 0;
  while (i < template.length) {
    if (template.startsWith('{A}', i)) {
      result += playerAName;
      i += 3;
    } else if (template.startsWith('{B}', i)) {
      result += playerBName;
      i += 3;
    } else {
      result += template[i];
      i += 1;
    }
  }
  return result;
}

export function normalizePlainInput(raw: string): string {
  return raw.normalize('NFC').replace(/\s+/g, ' ').trim();
}

export interface InputValidationResult {
  ok: boolean;
  value: string;
  error?: string;
}

export function validatePlayerName(
  raw: string,
  existingNames: readonly string[] = [],
): InputValidationResult {
  const cleaned = normalizePlainInput(raw);
  if (!cleaned) {
    return { ok: false, value: '', error: 'Hãy nhập tên người chơi.' };
  }
  if (cleaned.length > MAX_PLAYER_NAME_LENGTH) {
    return {
      ok: false,
      value: cleaned,
      error: `Tên tối đa ${MAX_PLAYER_NAME_LENGTH} ký tự.`,
    };
  }
  const normalizedLower = cleaned.toLocaleLowerCase('vi');
  const isDuplicate = existingNames.some(
    (name) => normalizePlainInput(name).toLocaleLowerCase('vi') === normalizedLower,
  );
  if (isDuplicate) {
    return {
      ok: false,
      value: cleaned,
      error: 'Tên này đã có trong bàn — hãy thêm ký hiệu phân biệt.',
    };
  }
  return { ok: true, value: cleaned };
}

export interface CustomPromptValidationResult extends InputValidationResult {
  requiresPlayers: 0 | 1 | 2;
}

export function validateCustomPrompt(raw: string): CustomPromptValidationResult {
  const cleaned = normalizePlainInput(raw);
  if (!cleaned) {
    return {
      ok: false,
      value: '',
      requiresPlayers: 0,
      error: 'Nội dung câu hỏi không được để trống.',
    };
  }
  if (cleaned.length < 5) {
    return {
      ok: false,
      value: cleaned,
      requiresPlayers: 0,
      error: 'Câu hỏi cần ít nhất 5 ký tự để cả bàn dễ đọc.',
    };
  }
  if (cleaned.length > MAX_CUSTOM_CARD_LENGTH) {
    return {
      ok: false,
      value: cleaned,
      requiresPlayers: 0,
      error: `Câu hỏi tối đa ${MAX_CUSTOM_CARD_LENGTH} ký tự.`,
    };
  }

  const analysis = analyzePlaceholders(cleaned);
  if (analysis.hasUnbalancedBraces) {
    return {
      ok: false,
      value: cleaned,
      requiresPlayers: 0,
      error: 'Dấu ngoặc nhọn { } chưa khép kín. Chỉ dùng {A} hoặc {B}.',
    };
  }
  if (analysis.unknownTokens.length > 0) {
    return {
      ok: false,
      value: cleaned,
      requiresPlayers: 0,
      error: `Placeholder không hợp lệ: {${analysis.unknownTokens.join('}, {')}}. Chỉ hỗ trợ {A} và {B}.`,
    };
  }
  if (analysis.usesB && !analysis.usesA) {
    return {
      ok: false,
      value: cleaned,
      requiresPlayers: 2,
      error: 'Khi dùng {B}, hãy dùng cả {A} để gọi hai người rõ ràng.',
    };
  }

  return {
    ok: true,
    value: cleaned,
    requiresPlayers: analysis.requiresPlayers,
  };
}
