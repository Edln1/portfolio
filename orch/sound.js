(() => {
  const button = document.getElementById('sound-toggle');
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  if (!button) return;
  if (!AudioEngine) {
    button.hidden = true;
    return;
  }

  const palettes = {
    arrival: {
      notes: [45, 52, 59, 64], cutoff: 680, distance: .79,
      motif: [12, 19, 26], wave: 'sine', air: [220, 890], decay: .67,
    },
    ivanta: {
      notes: [50, 57, 64, 66], cutoff: 930, distance: .89,
      motif: [19, 24, 31], wave: 'triangle', air: [180, 1080], decay: .76,
    },
    synapses: {
      notes: [42, 49, 56, 57], cutoff: 535, distance: .36,
      motif: [24, 30, 33], wave: 'sine', air: [460, 2300], decay: .36,
    },
    stride: {
      notes: [36, 43, 48, 62], cutoff: 440, distance: .22,
      motif: [12, 7, 0], wave: 'triangle', air: [110, 560], decay: .31,
    },
    offlist: {
      notes: [51, 58, 67, 72], cutoff: 1030, distance: .48,
      motif: [24, 28, 31], wave: 'triangle', air: [700, 3100], decay: .29,
    },
    vr: {
      notes: [43, 50, 59, 69], cutoff: 790, distance: .61,
      motif: [12, 19, 26], wave: 'sine', air: [190, 1310], decay: .88,
    },
  };

  const label = button.querySelector('[data-sound-label]') || button;
  const places = Object.keys(palettes);
  const voiceLevels = [.15, .081, .061, .034];
  const panPositions = [0, -.36, .31, .16];
  const pitchOffsets = [0, -2, 2.5, -3.5];
  const playbackVolume = .13;
  const cues = new Map();

  let enabled = false;
  let audio;
  let master;
  let bed;
  let bedWet;
  let room;
  let noise;
  let pad;
  let departingPad;
  let traveling = false;
  let projectionOpen = false;
  let lastInspection = -Infinity;
  let suspension;
  let playbackRevision = 0;
  let buttonRevision = 0;

  function updateButton() {
    button.setAttribute('aria-pressed', String(enabled));
    label.textContent = enabled ? 'Sound on' : 'Sound off';
  }

  function approach(param, value, time, duration) {
    if (param.cancelAndHoldAtTime) param.cancelAndHoldAtTime(time);
    else param.cancelScheduledValues(time);
    param.setTargetAtTime(value, time, duration);
  }

  function frequency(note) {
    return 440 * 2 ** ((note - 69) / 12);
  }

  function knownWorld(id) {
    return Object.hasOwn(palettes, id) ? id : 'arrival';
  }

  function mayPlay() {
    return enabled && !document.hidden && audio?.state === 'running';
  }

  function noiseBuffer(channels, duration, reverb = false) {
    const length = Math.ceil(audio.sampleRate * duration);
    const buffer = audio.createBuffer(channels, length, audio.sampleRate);
    let seed = reverb ? 21971 : 718357;

    for (let channel = 0; channel < channels; channel += 1) {
      const samples = buffer.getChannelData(channel);
      let softened = 0;
      for (let index = 0; index < length; index += 1) {
        seed = (seed * 16807) % 2147483647;
        const white = seed / 1073741823.5 - 1;
        softened += (white - softened) * .27;
        if (reverb) {
          const progress = index / length;
          const contour = Math.min(progress * 45, 1) * (1 - progress) ** 4;
          samples[index] = softened * contour * .35;
        } else {
          samples[index] = (white + softened) * .46;
        }
      }
    }
    return buffer;
  }

  function prepareAudio() {
    audio = new AudioEngine();
    master = audio.createGain();
    master.gain.value = 0;
    master.connect(audio.destination);

    room = audio.createConvolver();
    room.buffer = noiseBuffer(2, 1.6, true);
    room.connect(master);
    bed = audio.createGain();
    bed.connect(master);
    bedWet = audio.createGain();
    bedWet.connect(room);
    noise = noiseBuffer(1, 1.35);
  }

  function updateBed() {
    if (!audio) return;
    const level = projectionOpen ? .14 : traveling ? .52 : 1;
    const speed = projectionOpen || traveling ? .10 : .25;
    approach(bed.gain, level, audio.currentTime, speed);
    approach(bedWet.gain, level, audio.currentTime, speed);
  }

  function createPad(world, { notes, cutoff, distance }) {
    const now = audio.currentTime;
    const envelope = audio.createGain();
    envelope.gain.value = 0;

    const filter = audio.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = cutoff;
    filter.Q.value = .24;
    filter.connect(envelope);

    const direct = audio.createGain();
    direct.gain.value = 1 - distance * .46;
    envelope.connect(direct).connect(bed);

    const reflections = audio.createGain();
    reflections.gain.value = .11 + distance * .39;
    envelope.connect(reflections).connect(bedWet);

    const drift = audio.createOscillator();
    drift.frequency.value = .075 + (1 - distance) * .061;
    const pitchDepth = audio.createGain();
    pitchDepth.gain.value = 1.5 + distance * 2.1;
    drift.connect(pitchDepth);

    const tones = notes.map((note, index) => {
      const oscillator = audio.createOscillator();
      const level = audio.createGain();
      oscillator.type = index === 1 ? 'triangle' : 'sine';
      oscillator.frequency.value = frequency(note);
      oscillator.detune.value = pitchOffsets[index];
      level.gain.value = voiceLevels[index];
      pitchDepth.connect(oscillator.detune);
      oscillator.connect(level);

      if (audio.createStereoPanner) {
        const panner = audio.createStereoPanner();
        panner.pan.value = panPositions[index] * (1 + distance * .25);
        level.connect(panner).connect(filter);
      } else {
        level.connect(filter);
      }
      oscillator.start(now);
      return oscillator;
    });
    drift.start(now);
    envelope.gain.setTargetAtTime(1, now, .50 + distance * .39);

    let endTime = Infinity;
    let ended = false;
    return {
      world,
      release(fade = .42 + distance * .36) {
        const time = audio.currentTime;
        const stop = time + fade * 5;
        if (ended || stop >= endTime) return;
        endTime = stop;
        approach(envelope.gain, 0, time, fade);
        for (const oscillator of tones) oscillator.stop(stop);
        drift.onended = () => {
          ended = true;
          direct.disconnect();
          reflections.disconnect();
        };
        drift.stop(stop);
      },
    };
  }

  function updateWorld() {
    if (!mayPlay()) return;
    const world = knownWorld(document.documentElement.dataset.world);
    if (pad?.world === world) return;
    departingPad?.release(.11);
    departingPad = pad;
    pad?.release();
    pad = createPad(world, palettes[world]);
  }

  function cueBus(group, position, distance) {
    cues.get(group)?.quiet();
    const now = audio.currentTime;
    const output = audio.createGain();
    const reflections = audio.createGain();
    const panner = audio.createStereoPanner?.();

    if (panner) {
      panner.pan.value = position;
      panner.pan.setTargetAtTime(0, now, .23);
      output.connect(panner).connect(master);
    } else {
      output.connect(master);
    }
    reflections.gain.value = .16 + distance * .33;
    output.connect(reflections).connect(room);

    let remaining = 0;
    const cue = {
      connect(source, envelope, start, end) {
        remaining += 1;
        envelope.connect(output);
        source.onended = () => {
          if (--remaining) return;
          output.disconnect();
          reflections.disconnect();
          panner?.disconnect();
          if (cues.get(group) === cue) cues.delete(group);
        };
        source.start(start);
        source.stop(end + .018);
      },
      quiet() {
        approach(output.gain, 0, audio.currentTime, .029);
      },
    };
    cues.set(group, cue);
    return cue;
  }

  function envelopeAt(start, attack, duration, level) {
    const envelope = audio.createGain();
    envelope.gain.value = 0;
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(level, start + attack);
    envelope.gain.exponentialRampToValueAtTime(.0003, start + duration);
    return envelope;
  }

  function tone(cue, start, note, wave, level, duration, endNote = note, attack = .034) {
    const oscillator = audio.createOscillator();
    oscillator.type = wave;
    oscillator.frequency.setValueAtTime(frequency(note), start);
    if (note !== endNote) oscillator.frequency.exponentialRampToValueAtTime(frequency(endNote), start + duration);
    const envelope = envelopeAt(start, attack, duration, level);
    oscillator.connect(envelope);
    cue.connect(oscillator, envelope, start, start + duration);
  }

  function air(cue, start, low, high, duration, level) {
    const source = audio.createBufferSource();
    source.buffer = noise;
    const filter = audio.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = .82;
    filter.frequency.setValueAtTime(low, start);
    filter.frequency.exponentialRampToValueAtTime(high, start + duration * .82);
    const envelope = envelopeAt(start, duration * .27, duration, level);
    source.connect(filter).connect(envelope);
    cue.connect(source, envelope, start, start + duration);
  }

  function travelCue({ phase, from, to }) {
    if (phase !== 'start' && phase !== 'arrive') return;
    traveling = phase === 'start';
    updateBed();
    if (!mayPlay() || projectionOpen) return;
    const origin = knownWorld(from);
    const destination = knownWorld(to);
    const palette = palettes[traveling ? origin : destination];
    const direction = Math.sign(places.indexOf(destination) - places.indexOf(origin));
    const [low, high] = palettes[destination].air;
    const now = audio.currentTime;

    if (traveling) {
      cues.get('inspect')?.quiet();
      const cue = cueBus('travel', -direction * .55, palette.distance);
      air(cue, now, low, high, .57, .39);
      tone(cue, now, palette.notes[0] + 14, 'sine', .25, .47, palette.notes[0] + 3, .065);
      return;
    }

    const cue = cueBus('travel', direction * .55, palette.distance);
    air(cue, now, high, low, .58, .20);
    palette.motif.forEach((offset, index) => {
      tone(cue, now + index * .095, palette.notes[0] + offset, palette.wave,
        .26 / (1 + index * .36), palette.decay, palette.notes[0] + offset, index ? .023 : .065);
    });
  }

  function inspectCue(index = 0) {
    if (!mayPlay() || traveling || projectionOpen || audio.currentTime - lastInspection < .23) return;
    const now = audio.currentTime;
    lastInspection = now;
    const palette = palettes[knownWorld(document.documentElement.dataset.world)];
    const step = Number.isInteger(index) ? Math.abs(index) : 0;
    const cue = cueBus('inspect', panPositions[step % panPositions.length] * .72, palette.distance);
    const note = palette.notes[0] + palette.motif[step % palette.motif.length];
    tone(cue, now, note, 'sine', .087, .26, note, .018);
  }

  async function updatePlayback() {
    const revision = ++playbackRevision;
    clearTimeout(suspension);
    if (!audio) return;

    if (document.hidden) {
      for (const cue of cues.values()) cue.quiet();
      master.gain.cancelScheduledValues(audio.currentTime);
      master.gain.setValueAtTime(0, audio.currentTime);
      await audio.suspend();
      return;
    }

    if (!enabled) {
      for (const cue of cues.values()) cue.quiet();
      approach(master.gain, 0, audio.currentTime, .085);
      suspension = setTimeout(() => {
        if (revision === playbackRevision) audio.suspend().catch(() => {});
      }, 470);
      return;
    }

    await audio.resume();
    if (revision !== playbackRevision) return;
    updateWorld();
    updateBed();
    approach(master.gain, playbackVolume, audio.currentTime, .30);
  }

  button.addEventListener('click', async () => {
    const revision = ++buttonRevision;
    enabled = !enabled;
    updateButton();
    try {
      if (enabled && !audio) prepareAudio();
      await updatePlayback();
    } catch {
      if (revision !== buttonRevision) return;
      enabled = false;
      updateButton();
    }
  });

  document.addEventListener('visibilitychange', () => updatePlayback().catch(() => {}));
  document.addEventListener('museum:worldchange', updateWorld);
  document.addEventListener('museum:travel', event => travelCue(event.detail || {}));
  document.addEventListener('museum:projection', event => {
    projectionOpen = event.detail?.open === true;
    if (projectionOpen) for (const cue of cues.values()) cue.quiet();
    updateBed();
  });
  document.addEventListener('museum:inspecting', event => inspectCue(event.detail?.index));
  document.addEventListener('museum:framechange', () => inspectCue());
  if (!button.hasAttribute('aria-label')) button.setAttribute('aria-label', 'Ambient sound');
  updateButton();
})();
