import assert from "node:assert/strict";
import test from "node:test";
import {
  parseWhisperModel,
  transcriptToSrt,
  type CanonicalTranscript,
} from "../../engine/media-tools.js";

test("gera SRT a partir dos segmentos preservando o tempo", () => {
  const segments: CanonicalTranscript["segments"] = [
    {
      id: 0,
      start: 1.25,
      end: 3.5,
      text: "Primeiro trecho.",
      no_speech_probability: null,
      average_log_probability: null,
      words: [],
    },
    {
      id: 1,
      start: 65.001,
      end: 66.25,
      text: "Segundo trecho.",
      no_speech_probability: null,
      average_log_probability: null,
      words: [],
    },
  ];
  assert.equal(
    transcriptToSrt(segments),
    "1\n00:00:01,250 --> 00:00:03,500\nPrimeiro trecho.\n\n2\n00:01:05,001 --> 00:01:06,250\nSegundo trecho.\n",
  );
});

test("rejeita modelo Whisper desconhecido", () => {
  assert.throws(() => parseWhisperModel("gigante"), /Modelo Whisper/);
  assert.equal(parseWhisperModel("base"), "base");
});
