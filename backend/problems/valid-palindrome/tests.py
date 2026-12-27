import random
import string

ALNUM = string.ascii_letters + string.digits
NOISE = " ,.:;!?'\"-_()[]{}@#$%^&*/\\|<>`~+="


def noisy(rng, core, p_noise):
    """Randomise letter case and sprinkle non-alphanumeric characters into core."""
    out = []
    for ch in core:
        while rng.random() < p_noise:
            out.append(rng.choice(NOISE))
        out.append(ch.upper() if ch.isalpha() and rng.random() < 0.5 else ch)
    return "".join(out)


def generate():
    rng = random.Random(37)
    tests = [
        ["a"],
        ["ab"],
        ["0P"],
        ["Aa"],
        ["\"\\\"'"],
        ["1a2"],
        ["Was it a car or a cat I saw?"],
        ["No 'x' in Nixon"],
    ]
    half = "".join(rng.choice(string.ascii_lowercase + string.digits) for _ in range(60000))
    tests.append([noisy(rng, half + "q" + half[::-1], 0.15)])
    # Large and almost a palindrome: the only mismatch sits in the middle.
    bad = half + "xy" + half[::-1]
    tests.append([noisy(rng, bad, 0.1)])
    # Large, mostly noise.
    core = "".join(rng.choice(ALNUM.lower()) for _ in range(3000))
    tests.append([noisy(rng, core + core[::-1], 0.95)])
    for (s,) in tests:
        assert 1 <= len(s) <= 200000 and all(32 <= ord(c) < 127 for c in s)
    return tests
