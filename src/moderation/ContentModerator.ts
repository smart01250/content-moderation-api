export interface ModerationResult {
  isProblematic: boolean;
  confidence: number;
  reasons: string[];
  severity: 'low' | 'medium' | 'high';
  categories: string[];
}

export interface ContentInput {
  text: string;
  metadata?: {
    platform?: string;
    userId?: string;
    timestamp?: string;
  };
}

export class ContentModerator {
  private profanityWords!: Set<string>;
  private spamPatterns!: RegExp[];
  private toxicPatterns!: RegExp[];
  private hateSpeechKeywords!: Set<string>;

  constructor() {
    this.initializeFilters();
  }

  private initializeFilters(): void {
    // Profanity filter - basic list (would be more comprehensive in production)
    this.profanityWords = new Set([
      'fuck', 'shit', 'damn', 'bitch', 'asshole', 'bastard',
      'crap', 'piss', 'slut', 'whore', 'retard', 'faggot'
    ]);

    // Spam patterns
    this.spamPatterns = [
      /(.)\1{4,}/gi, // Repeated characters (aaaaa)
      /\b(buy now|click here|free money|make money fast|get rich quick)\b/gi,
      /\b(viagra|cialis|pharmacy|pills)\b/gi,
      /\b(lottery|winner|congratulations.*won)\b/gi,
      /https?:\/\/[^\s]+/gi // Multiple URLs might indicate spam
    ];

    // Toxic behavior patterns
    this.toxicPatterns = [
      /\b(kill yourself|kys|die|suicide)\b/gi,
      /\b(hate you|i hate|you suck|go die)\b/gi,
      /\b(stupid|idiot|moron|dumb)\s+(you|u)\b/gi
    ];

    // Hate speech keywords
    this.hateSpeechKeywords = new Set([
      'nazi', 'hitler', 'terrorist', 'jihad', 'supremacist',
      'genocide', 'ethnic cleansing', 'racial slur'
    ]);
  }

  public moderate(content: ContentInput): ModerationResult {
    const text = content.text.toLowerCase();
    const reasons: string[] = [];
    const categories: string[] = [];
    let confidence = 0;
    let severity: 'low' | 'medium' | 'high' = 'low';

    // Check for profanity
    const profanityCheck = this.checkProfanity(text);
    if (profanityCheck.found) {
      reasons.push(`Contains profanity: ${profanityCheck.words.join(', ')}`);
      categories.push('profanity');
      confidence += 0.3;
      severity = 'medium';
    }

    // Check for spam
    const spamCheck = this.checkSpam(text);
    if (spamCheck.found) {
      reasons.push(`Spam detected: ${spamCheck.patterns.join(', ')}`);
      categories.push('spam');
      confidence += 0.4;
      if (severity === 'low') severity = 'medium';
    }

    // Check for toxic content
    const toxicCheck = this.checkToxicity(text);
    if (toxicCheck.found) {
      reasons.push(`Toxic content: ${toxicCheck.patterns.join(', ')}`);
      categories.push('toxicity');
      confidence += 0.6;
      severity = 'high';
    }

    // Check for hate speech
    const hateCheck = this.checkHateSpeech(text);
    if (hateCheck.found) {
      reasons.push(`Hate speech detected: ${hateCheck.keywords.join(', ')}`);
      categories.push('hate_speech');
      confidence += 0.8;
      severity = 'high';
    }

    // Check sentiment and aggressive language
    const sentimentCheck = this.checkSentiment(text);
    if (sentimentCheck.isNegative) {
      reasons.push('Highly negative sentiment detected');
      categories.push('negative_sentiment');
      confidence += 0.2;
    }

    // Check for excessive caps (shouting) - use original text, not lowercase
    const capsCheck = this.checkExcessiveCaps(content.text);
    if (capsCheck.excessive) {
      reasons.push('Excessive use of capital letters');
      categories.push('aggressive_formatting');
      confidence += 0.1;
    }

    // Normalize confidence to 0-1 range
    confidence = Math.min(confidence, 1);

    const isProblematic = confidence > 0.3 || categories.length > 0;

    return {
      isProblematic,
      confidence,
      reasons,
      severity,
      categories
    };
  }

  private checkProfanity(text: string): { found: boolean; words: string[] } {
    const foundWords: string[] = [];
    
    for (const word of this.profanityWords) {
      if (text.includes(word)) {
        foundWords.push(word);
      }
    }

    return { found: foundWords.length > 0, words: foundWords };
  }

  private checkSpam(text: string): { found: boolean; patterns: string[] } {
    const foundPatterns: string[] = [];

    for (const pattern of this.spamPatterns) {
      if (pattern.test(text)) {
        foundPatterns.push(pattern.source);
      }
    }

    return { found: foundPatterns.length > 0, patterns: foundPatterns };
  }

  private checkToxicity(text: string): { found: boolean; patterns: string[] } {
    const foundPatterns: string[] = [];

    for (const pattern of this.toxicPatterns) {
      if (pattern.test(text)) {
        foundPatterns.push(pattern.source);
      }
    }

    return { found: foundPatterns.length > 0, patterns: foundPatterns };
  }

  private checkHateSpeech(text: string): { found: boolean; keywords: string[] } {
    const foundKeywords: string[] = [];

    for (const keyword of this.hateSpeechKeywords) {
      if (text.includes(keyword)) {
        foundKeywords.push(keyword);
      }
    }

    return { found: foundKeywords.length > 0, keywords: foundKeywords };
  }

  private checkSentiment(text: string): { isNegative: boolean; score: number } {
    // Simple sentiment analysis based on negative words
    const negativeWords = [
      'hate', 'angry', 'furious', 'disgusting', 'terrible', 'awful',
      'horrible', 'worst', 'sucks', 'pathetic', 'useless', 'worthless'
    ];

    const positiveWords = [
      'love', 'great', 'awesome', 'amazing', 'wonderful', 'fantastic',
      'excellent', 'perfect', 'beautiful', 'brilliant', 'outstanding'
    ];

    let negativeCount = 0;
    let positiveCount = 0;

    const words = text.split(/\s+/);
    
    for (const word of words) {
      if (negativeWords.includes(word)) negativeCount++;
      if (positiveWords.includes(word)) positiveCount++;
    }

    const score = (positiveCount - negativeCount) / words.length;
    return { isNegative: score < -0.1, score };
  }

  private checkExcessiveCaps(text: string): { excessive: boolean; percentage: number } {
    const totalChars = text.replace(/\s/g, '').length;
    const capsChars = text.replace(/[^A-Z]/g, '').length;
    const percentage = totalChars > 0 ? capsChars / totalChars : 0;

    return { excessive: percentage > 0.6 && totalChars > 10, percentage };
  }
}
