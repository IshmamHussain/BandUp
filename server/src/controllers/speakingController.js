import * as speakingModel from '../models/speakingModel.js';
import * as progressModel from '../models/progressModel.js';
import * as userModel from '../models/userModel.js';
import * as aiService from '../services/aiService.js';
import * as storage from '../services/storageService.js';
import { ok, fail, asyncHandler } from '../utils/helpers.js';
import { isPositiveInt } from '../utils/validate.js';
import { getOrSet } from '../utils/contentCache.js';

const CONTENT_TTL_MS = 10 * 60 * 1000;

/** The full question text for a three-part speaking test. */
function buildSpeakingPrompt(test) {
  if (!test.part1_prompt) return test.title || 'IELTS Speaking test';
  return `Part 1:
${test.part1_prompt}

Part 2:
${test.part2_prompt}

Part 3:
${test.part3_prompt}`;
}

export const getPrompts = asyncHandler(async (req, res) => {
  const prompts = await getOrSet('speaking:prompts', CONTENT_TTL_MS, () =>
    speakingModel.getPrompts()
  );
  return ok(res, prompts);
});

export const submitAudio = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { testId, durationSec } = req.body;

  if (!req.file) {
    return fail(res, 'No audio file uploaded.', 400);
  }

  // The questions the AI judges against come from the database, never from
  // the request body (a modified request could otherwise swap the prompt).
  if (!isPositiveInt(testId)) return fail(res, 'Invalid speaking test.', 400);
  const test = await speakingModel.getTest(Number(testId));
  if (!test) return fail(res, 'Speaking test not found.', 404);
  const promptText = buildSpeakingPrompt(test);

  // The upload filter already rejected non-audio files; use the validated
  // type from the file itself, never the client-supplied "mimeType" field.
  const mimeType = storage.normalizeAudioMime(req.file.mimetype);
  const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
  const filename = `audio-${uniqueSuffix}${storage.extensionForMime(mimeType)}`;

  // Upload to Supabase Storage (private bucket)
  const storagePath = await storage.uploadAudio(req.file.buffer, filename, mimeType, userId);

  // Store the Supabase storage path (e.g. "4/audio-17000…-12345.webm").
  // If the row can't be saved, remove the upload so no orphaned recording
  // is left in storage.
  let submissionId;
  try {
    submissionId = await speakingModel.createSubmission(userId, test.id, storagePath, durationSec || 0);
  } catch (err) {
    await storage.deleteAudio(storagePath);
    throw err;
  }

  // Run AI Evaluation in the background using the buffer we already have
  evaluateBackground(userId, submissionId, req.file.buffer, mimeType, promptText, durationSec || 0)
    .catch(console.error);

  return ok(res, { message: 'Audio submitted successfully. Evaluating...', submissionId });
});

/**
 * Run AI evaluation in the background.
 * Accepts a Buffer directly so we don't need to touch the filesystem.
 */
async function evaluateBackground(userId, submissionId, audioBuffer, mimeType, promptText, durationSec) {
  try {
    const { evaluation } = await aiService.evaluateSpeakingFromBuffer({ promptText, audioBuffer, mimeType });
    const minutes = Math.max(1, Math.round((durationSec || 0) / 60));
    // evaluation is validated in aiService (band_overall recomputed from criteria).
    await speakingModel.updateSubmissionEvaluation(submissionId, evaluation.band_overall, evaluation);
    await Promise.all([
      progressModel.recordActivity(userId, 'speaking', { minutes, attempted: 1, correct: 1 }),
      userModel.touchStreak(userId),
    ]);
    await userModel.recalculateBandEstimate(userId);
  } catch (error) {
    console.error('Failed to evaluate speaking submission:', error);
    await speakingModel.markSubmissionFailed(submissionId, error.message);
  }
}

export const getHistory = asyncHandler(async (req, res) => {
  const history = await speakingModel.getUserHistory(req.user.id);
  return ok(res, history);
});

export const getSubmission = asyncHandler(async (req, res) => {
  const submission = await speakingModel.getSubmission(req.params.id, req.user.id);
  if (!submission) return fail(res, 'Submission not found', 404);

  // Never expose the raw storage path. The browser always plays audio via
  // the owner-checked endpoint below (which answers 410 for legacy rows
  // whose files lived on the old, now-wiped local disk).
  submission.audio_url = submission.audio_url ? `/api/speaking/${submission.id}/audio` : null;

  return ok(res, submission);
});

/**
 * GET /api/speaking/:id/audio
 * Generates a short-lived signed URL and redirects the browser to it.
 * The <audio> element follows the redirect transparently.
 */
export const getAudioUrl = asyncHandler(async (req, res) => {
  const submission = await speakingModel.getSubmission(req.params.id, req.user.id);
  if (!submission) return fail(res, 'Submission not found', 404);

  const audioPath = submission.audio_url;

  // Legacy local files (old /media/... paths) — not in Supabase
  if (!audioPath || audioPath.startsWith('/media/')) {
    return fail(res, 'Audio file is no longer available (legacy local storage).', 410);
  }

  const signedUrl = await storage.getSignedUrl(audioPath, 300); // 5-minute URL
  // The redirect carries a bearer-style signed URL: don't let browsers or
  // proxies cache it beyond this request.
  res.set('Cache-Control', 'no-store');
  return res.redirect(signedUrl);
});

export const getStats = asyncHandler(async (req, res) => {
  const stats = await speakingModel.getSpeakingStats(req.user.id);
  return ok(res, stats);
});

export const retryEvaluation = asyncHandler(async (req, res) => {
  const submission = await speakingModel.getSubmission(req.params.id, req.user.id);
  if (!submission) return fail(res, 'Submission not found', 404);

  const audioPath = submission.audio_url;

  // Check the audio still exists BEFORE resetting the row; otherwise a
  // legacy submission would be left 'submitted' (polled forever).
  if (!audioPath || audioPath.startsWith('/media/')) {
    return fail(res, 'Audio file is no longer available for re-evaluation.', 410);
  }

  await speakingModel.resetSubmissionEvaluation(submission.id);

  // Download from Supabase Storage to get the buffer for Gemini
  const audioBuffer = await storage.downloadAudio(audioPath);
  // getSubmission joins speaking_tests: prompt_text is the title, partN_prompt the questions.
  const combinedPrompt = buildSpeakingPrompt({ title: submission.prompt_text, ...submission });

  evaluateBackground(req.user.id, submission.id, audioBuffer, storage.mimeForPath(audioPath), combinedPrompt, submission.duration_sec)
    .catch(console.error);

  return ok(res, { message: 'Re-evaluation started' });
});

export const deleteSubmission = asyncHandler(async (req, res) => {
  const submission = await speakingModel.getSubmission(req.params.id, req.user.id);
  if (submission && submission.audio_url) {
    // Clean up the file from Supabase Storage
    await storage.deleteAudio(submission.audio_url);
  }
  await speakingModel.deleteSubmission(req.params.id, req.user.id);
  await userModel.recalculateBandEstimate(req.user.id);
  return ok(res, { message: 'Submission deleted' });
});
