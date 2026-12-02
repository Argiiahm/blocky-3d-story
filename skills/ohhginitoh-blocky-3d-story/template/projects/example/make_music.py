"""Compose a subtle, rhythmic 92 BPM cinematic underscore synced to gravitasi-bohong's acts.
Generates 48 kHz mono 16-bit WAV at projects/gravitasi-bohong/audio/music.wav.
Usage: python make_music.py <words.json> <out_music.wav>
"""
import json
import sys
import wave
import numpy as np

SR = 48000


def lowpass(x: np.ndarray, cutoff_hz: float) -> np.ndarray:
    """Fast 4-pole lowpass via power-of-2 padded rfft."""
    n_fft = 1 << (len(x) - 1).bit_length()
    spec = np.fft.rfft(x, n=n_fft)
    freqs = np.fft.rfftfreq(n_fft, 1.0 / SR)
    gain = 1.0 / (1.0 + (freqs / cutoff_hz) ** 4)
    return np.fft.irfft(spec * gain, n=n_fft)[: len(x)].astype(np.float32)


def synth_pluck(freq: float, dur: float, amp: float = 0.22, brightness: float = 1.0) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    att = np.minimum(1.0, t / 0.012)
    env = att * np.exp(-t * 3.4)
    sig = (
        1.00 * np.sin(2 * np.pi * freq * t)
        + 0.32 * brightness * np.sin(2 * np.pi * 2 * freq * t) * np.exp(-t * 5.0)
        + 0.12 * brightness * np.sin(2 * np.pi * 3 * freq * t) * np.exp(-t * 8.0)
    )
    return (sig * env * amp).astype(np.float32)


def synth_bass(freq: float, dur: float, amp: float = 0.28) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    att = np.minimum(1.0, t / 0.018)
    env = att * np.exp(-t * 2.8)
    sig = np.sin(2 * np.pi * freq * t) + 0.25 * np.sin(2 * np.pi * 2 * freq * t) * np.exp(-t * 4.0)
    return (sig * env * amp).astype(np.float32)


def synth_soft_kick(amp: float = 0.18) -> np.ndarray:
    d = int(0.24 * SR)
    t = np.arange(d, dtype=np.float32) / SR
    f = 42.0 + 48.0 * np.exp(-t / 0.035)
    phase = 2 * np.pi * np.cumsum(f) / SR
    env = np.minimum(1.0, t / 0.008) * np.exp(-t / 0.085)
    return (np.sin(phase) * env * amp).astype(np.float32)


def synth_shaker(amp: float = 0.032, seed: int = 0) -> np.ndarray:
    d = int(0.065 * SR)
    t = np.arange(d, dtype=np.float32) / SR
    rng = np.random.default_rng(seed)
    noise = rng.standard_normal(d).astype(np.float32)
    env = np.minimum(1.0, t / 0.004) * np.exp(-t / 0.022)
    return noise * env * amp


def add_at(buf: np.ndarray, start_s: float, clip: np.ndarray) -> None:
    i0 = int(start_s * SR)
    if i0 >= len(buf) or i0 < 0:
        return
    i1 = min(len(buf), i0 + len(clip))
    buf[i0:i1] += clip[: i1 - i0]


def main() -> None:
    words_path, out_path = sys.argv[1:3]
    data = json.load(open(words_path, encoding="utf-8"))
    words = data["words"]
    dur = float(data["speech_end"]) + 1.5
    n = int(dur * SR)

    def find_time(phrase: str, default_frac: float) -> float:
        toks = phrase.lower().split()
        ws = [w["w"].lower().strip(".,!?\"':;") for w in words]
        for i in range(len(ws) - len(toks) + 1):
            if ws[i : i + len(toks)] == toks:
                return float(words[i]["t"])
        return dur * default_frac

    t_turn = find_time("sampai sore itu", 0.39)
    t_twist = find_time("saat itu aku sadar", 0.64)
    t_hening = find_time("hening", 0.90)
    t_coda = find_time("dito mendekat", 0.915)

    bpm = 92.0
    beat = 60.0 / bpm
    eighth = beat / 2.0

    # Act 1 (Curious playful mystery): Dm -> Bb -> F -> C
    chords_act1 = [
        (73.42, [293.66, 349.23, 440.00, 523.25]),
        (58.27, [233.08, 293.66, 349.23, 440.00]),
        (87.31, [261.63, 349.23, 440.00, 523.25]),
        (65.41, [261.63, 329.63, 392.00, 523.25]),
    ]
    # Act 2 (Gravity blackout storm & heroic pull): Dm -> Bb -> Gm -> Asus4
    chords_act2 = [
        (73.42, [293.66, 349.23, 440.00, 587.33]),
        (58.27, [233.08, 293.66, 349.23, 466.16]),
        (98.00, [293.66, 349.23, 392.00, 466.16]),
        (55.00, [220.00, 293.66, 329.63, 440.00]),
    ]
    # Act 3 (Warm hopeful resolution): F -> C -> Bb -> F
    chords_coda = [
        (87.31, [261.63, 349.23, 440.00, 523.25]),
        (65.41, [261.63, 329.63, 392.00, 523.25]),
        (58.27, [233.08, 293.66, 349.23, 523.25]),
        (87.31, [261.63, 349.23, 440.00, 587.33]),
    ]

    melody = np.zeros(n, dtype=np.float32)
    bass_buf = np.zeros(n, dtype=np.float32)
    perc_buf = np.zeros(n, dtype=np.float32)
    pad_buf = np.zeros(n, dtype=np.float32)

    kick = synth_soft_kick(0.24)
    arp_pattern = [0, 1, 2, 1, 3, 2, 1, 2]

    num_eighths = int(dur / eighth) + 1
    for step in range(num_eighths):
        t0 = step * eighth
        bar = step // 8
        in_bar = step % 8

        # Brief dramatic breath of silence on "Hening."
        if t_hening - 0.1 <= t0 < t_coda - 0.15:
            continue

        if t0 < t_turn:
            prog = chords_act1
            energy = 0.72
            brightness = 0.88
            is_tense = False
        elif t0 < t_coda:
            prog = chords_act2
            energy = 1.0 if t0 >= t_twist else 0.88
            brightness = 0.72 if t0 >= t_twist else 0.78
            is_tense = True
        else:
            prog = chords_coda
            energy = 0.80
            brightness = 1.05
            is_tense = False

        bass_hz, notes = prog[bar % len(prog)]
        note_hz = notes[arp_pattern[in_bar]]
        accent = 1.15 if in_bar in (0, 4) else (0.90 if in_bar in (2, 6) else 0.68)
        add_at(melody, t0, synth_pluck(note_hz, eighth * 1.6, amp=0.14 * energy * accent, brightness=brightness))

        if is_tense:
            b_acc = 1.05 if in_bar in (0, 4) else (0.72 if in_bar in (2, 6) else 0.48)
            add_at(bass_buf, t0, synth_bass(bass_hz, eighth * 1.1, amp=0.22 * energy * b_acc))
        else:
            if in_bar in (0, 3, 4, 6):
                b_acc = 1.0 if in_bar in (0, 4) else 0.58
                add_at(bass_buf, t0, synth_bass(bass_hz, beat * 0.9, amp=0.20 * energy * b_acc))

        if in_bar == 0 or (is_tense and in_bar == 4) or (t0 >= t_twist and t0 < t_coda and in_bar == 6):
            add_at(perc_buf, t0, kick * (0.95 if is_tense else 0.55))
        if in_bar in (2, 6) or (is_tense and in_bar % 2 == 1):
            add_at(perc_buf, t0, synth_shaker(amp=0.025 * energy, seed=step))

        if in_bar == 0:
            bar_len = int(beat * 4.2 * SR)
            tb = np.arange(bar_len, dtype=np.float32) / SR
            env = np.sin(np.pi * np.clip(tb / (beat * 4.2), 0.0, 1.0)) ** 1.2
            ch_sig = np.zeros(bar_len, dtype=np.float32)
            for f in notes[:3]:
                ch_sig += np.sin(2 * np.pi * (f * 0.5) * tb)
            add_at(pad_buf, t0, ch_sig * env * (0.045 * energy))

    melody = lowpass(melody, 2600.0)
    bass_buf = lowpass(bass_buf, 420.0)
    perc_buf = lowpass(perc_buf, 1900.0)
    pad_buf = lowpass(pad_buf, 1100.0)

    mix = melody + bass_buf + perc_buf + pad_buf
    fi = int(0.3 * SR)
    mix[:fi] *= np.linspace(0.0, 1.0, fi, dtype=np.float32)

    rms = float(np.sqrt(np.mean(mix ** 2) + 1e-12))
    mix = mix * (0.22 / rms)
    mix = np.tanh(mix * 0.95) * 0.92

    with wave.open(out_path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(mix, -1.0, 1.0) * 32767).astype(np.int16).tobytes())

    print(
        f"Composed {out_path} ({dur:.1f}s @ {bpm:.0f} BPM) | "
        f"turn={t_turn:.1f}s, twist={t_twist:.1f}s, hening={t_hening:.1f}s, coda={t_coda:.1f}s"
    )


if __name__ == "__main__":
    main()
