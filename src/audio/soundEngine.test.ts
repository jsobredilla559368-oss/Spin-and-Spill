import { describe, expect, it } from "vitest";
import { cycleSoundLevel, SOUND_LEVEL_GAIN, SoundEngine } from "./soundEngine";

describe("SoundEngine volume controls", () => {
  it("defaults to loud volume and cycles Loud -> Soft -> Off -> Loud", () => {
    const engine = new SoundEngine();
    expect(engine.getLevel()).toBe("loud");
    expect(engine.getVolume()).toBe(SOUND_LEVEL_GAIN.loud);
    expect(engine.isEnabled()).toBe(true);

    expect(cycleSoundLevel("loud")).toBe("soft");
    expect(cycleSoundLevel("soft")).toBe("off");
    expect(cycleSoundLevel("off")).toBe("loud");
  });

  it("updates gain levels cleanly and clamps arbitrary volumes", () => {
    const engine = new SoundEngine();

    engine.setLevel("soft");
    expect(engine.getVolume()).toBe(SOUND_LEVEL_GAIN.soft);
    expect(engine.isEnabled()).toBe(true);

    engine.setLevel("off");
    expect(engine.getVolume()).toBe(0);
    expect(engine.isEnabled()).toBe(false);

    engine.setEnabled(true);
    expect(engine.getLevel()).toBe("loud");
    expect(engine.getVolume()).toBe(1);

    engine.setVolume(1.8);
    expect(engine.getVolume()).toBe(1);
    expect(engine.getLevel()).toBe("loud");

    engine.setVolume(0.35);
    expect(engine.getVolume()).toBe(0.35);
    expect(engine.getLevel()).toBe("soft");

    engine.setVolume(-0.4);
    expect(engine.getVolume()).toBe(0);
    expect(engine.getLevel()).toBe("off");
    expect(engine.isEnabled()).toBe(false);
  });

  it("safely invokes casino, wildcard, jackpot, doom, and shield SFX without AudioContext", () => {
    const engine = new SoundEngine();
    expect(() => engine.playCasinoDeal()).not.toThrow();
    expect(() => engine.playCasinoJackpot()).not.toThrow();
    expect(() => engine.playJackpotFanfare()).not.toThrow();
    expect(() => engine.playWildcardReveal()).not.toThrow();
    expect(() => engine.playDoomSting()).not.toThrow();
    expect(() => engine.playShieldDeflect()).not.toThrow();
  });
});
