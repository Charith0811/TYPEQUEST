import { describe, it, expect } from 'vitest';
import { TypingEngine } from '../src/engine';

describe('TypingEngine State Machine', () => {
  it('initializes in idle state with correct character array', () => {
    const engine = new TypingEngine('hello');
    expect(engine.getStatus()).toBe('idle');
    expect(engine.getCurrentIndex()).toBe(0);
    expect(engine.getCharacters().length).toBe(5);
    expect(engine.getCharacters()[0].targetChar).toBe('h');
    expect(engine.getCharacters()[0].status).toBe('pending');
  });

  it('advances cursor on keypress and updates status', () => {
    const engine = new TypingEngine('cat');
    
    // Type correct key 'c'
    const successC = engine.handleKeyPress('c', 1000);
    expect(successC).toBe(true);
    expect(engine.getStatus()).toBe('running');
    expect(engine.getCurrentIndex()).toBe(1);
    expect(engine.getCharacters()[0].status).toBe('correct');

    // Type incorrect key 'x' instead of 'a'
    const successX = engine.handleKeyPress('x', 1300);
    expect(successX).toBe(true);
    expect(engine.getCurrentIndex()).toBe(2);
    expect(engine.getCharacters()[1].status).toBe('incorrect');

    // Type correct key 't' -> reaches end of text -> status finishes
    const successT = engine.handleKeyPress('t', 1600);
    expect(successT).toBe(true);
    expect(engine.getStatus()).toBe('finished');
  });

  it('supports backspace to rectify incorrect characters', () => {
    const engine = new TypingEngine('code');
    engine.handleKeyPress('c', 1000);
    engine.handleKeyPress('z', 1200); // mistype 'o' as 'z'

    expect(engine.getCurrentIndex()).toBe(2);
    expect(engine.getCharacters()[1].status).toBe('incorrect');

    // Hit backspace
    const backspaced = engine.handleBackspace();
    expect(backspaced).toBe(true);
    expect(engine.getCurrentIndex()).toBe(1);
    expect(engine.getCharacters()[1].status).toBe('pending');

    // Now type correct 'o'
    engine.handleKeyPress('o', 1400);
    expect(engine.getCharacters()[1].status).toBe('correct');
  });

  it('tracks weak keys when errors occur', () => {
    const engine = new TypingEngine('apple');
    engine.handleKeyPress('a', 1000);
    engine.handleKeyPress('x', 1200); // mistyped 'p'
    engine.handleBackspace();
    engine.handleKeyPress('x', 1400); // mistyped 'p' again
    engine.handleBackspace();
    engine.handleKeyPress('p', 1600); // correct 'p'

    const result = engine.getResult();
    expect(result.keyStats['p']).toBeDefined();
    expect(result.keyStats['p'].errors).toBe(2);
    expect(result.keyStats['p'].attempts).toBe(3);
  });

  it('respects lesson requirements for completion criteria', () => {
    const engine = new TypingEngine('fast', {
      mode: 'lesson',
      minAccuracyRequirement: 95,
      minWpmRequirement: 10,
    });

    // Make an error: 'f', 'x', backspace, 'a', 's', 't'
    engine.handleKeyPress('f', 1000);
    engine.handleKeyPress('x', 1200);
    engine.handleBackspace();
    engine.handleKeyPress('a', 1400);
    engine.handleKeyPress('s', 1600);
    engine.handleKeyPress('t', 1800);

    const result = engine.getResult();
    expect(result.metrics.accuracy).toBe(80); // 4 correct / 5 keypresses = 80%
    expect(result.passedRequirements).toBe(false); // below 95%
  });

  it('ignores non-printable control keys like Shift, Alt, Backspace in handleKeyPress', () => {
    const engine = new TypingEngine('hi');
    const ignored = engine.handleKeyPress('Shift');
    expect(ignored).toBe(false);
    expect(engine.getCurrentIndex()).toBe(0);
    expect(engine.getStatus()).toBe('idle');
  });
});
