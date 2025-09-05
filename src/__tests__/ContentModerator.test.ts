import { ContentModerator, ContentInput } from '../moderation/ContentModerator';

describe('ContentModerator', () => {
  let moderator: ContentModerator;

  beforeEach(() => {
    moderator = new ContentModerator();
  });

  describe('Clean content', () => {
    it('should not flag clean content', () => {
      const input: ContentInput = {
        text: 'This is a nice post about my vacation. Had a great time!'
      };

      const result = moderator.moderate(input);

      expect(result.isProblematic).toBe(false);
      expect(result.confidence).toBeLessThan(0.3);
      expect(result.reasons).toHaveLength(0);
      expect(result.severity).toBe('low');
    });
  });

  describe('Profanity detection', () => {
    it('should flag content with profanity', () => {
      const input: ContentInput = {
        text: 'This is fucking terrible!'
      };

      const result = moderator.moderate(input);

      expect(result.isProblematic).toBe(true);
      expect(result.categories).toContain('profanity');
      expect(result.reasons[0]).toContain('profanity');
      expect(result.severity).toBe('medium');
    });
  });

  describe('Spam detection', () => {
    it('should flag spam content', () => {
      const input: ContentInput = {
        text: 'BUY NOW! Get rich quick with this amazing offer! Click here!'
      };

      const result = moderator.moderate(input);

      expect(result.isProblematic).toBe(true);
      expect(result.categories).toContain('spam');
      expect(result.reasons[0]).toContain('Spam detected');
    });

    it('should flag repeated characters as spam', () => {
      const input: ContentInput = {
        text: 'Hellooooooo everyone!'
      };

      const result = moderator.moderate(input);

      expect(result.isProblematic).toBe(true);
      expect(result.categories).toContain('spam');
    });
  });

  describe('Toxicity detection', () => {
    it('should flag toxic content', () => {
      const input: ContentInput = {
        text: 'You should kill yourself, you are so stupid'
      };

      const result = moderator.moderate(input);

      expect(result.isProblematic).toBe(true);
      expect(result.categories).toContain('toxicity');
      expect(result.severity).toBe('high');
    });
  });

  describe('Hate speech detection', () => {
    it('should flag hate speech', () => {
      const input: ContentInput = {
        text: 'Those nazis were right about everything'
      };

      const result = moderator.moderate(input);

      expect(result.isProblematic).toBe(true);
      expect(result.categories).toContain('hate_speech');
      expect(result.severity).toBe('high');
    });
  });

  describe('Excessive caps detection', () => {
    it('should flag excessive capital letters', () => {
      const input: ContentInput = {
        text: 'THIS IS REALLY ANNOYING WHEN PEOPLE TYPE LIKE THIS ALL THE TIME'
      };

      const result = moderator.moderate(input);

      expect(result.isProblematic).toBe(true);
      expect(result.categories).toContain('aggressive_formatting');
    });
  });

  describe('Negative sentiment detection', () => {
    it('should flag highly negative sentiment', () => {
      const input: ContentInput = {
        text: 'I hate this terrible awful horrible disgusting pathetic useless thing'
      };

      const result = moderator.moderate(input);

      expect(result.isProblematic).toBe(true);
      expect(result.categories).toContain('negative_sentiment');
    });
  });

  describe('Multiple violations', () => {
    it('should detect multiple types of problematic content', () => {
      const input: ContentInput = {
        text: 'THIS FUCKING SHIT IS TERRIBLE! YOU SHOULD KILL YOURSELF!'
      };

      const result = moderator.moderate(input);

      expect(result.isProblematic).toBe(true);
      expect(result.categories.length).toBeGreaterThan(1);
      expect(result.severity).toBe('high');
      expect(result.confidence).toBeGreaterThan(0.5);
    });
  });
});
