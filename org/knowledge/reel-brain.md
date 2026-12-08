# Lessons from Reel Brain

## 2026-12-07 | from Forge@reel-brain
What I learned: Instagram serves a reel's video and audio as separate streams. A single-format yt-dlp download can come without sound. Ask for `bv*+ba/b` with `merge_output_format: mp4` (ffmpeg needed).
When to use it: any tool that downloads Instagram (or other DASH) videos.
Evidence: first reel had no audio; after the change the same reel gave 257 words.

## 2026-12-07 | from Forge@reel-brain
What I learned: faster-whisper 1.2.1 crashes with PyAV 19 (`open() got an unexpected keyword argument 'metadata_errors'`). Decode audio with ffmpeg to 16 kHz mono float32 and pass the numpy array to `transcribe`.
When to use it: any project using faster-whisper on a fresh install.
Evidence: reproduced in the sandbox; fixed build transcribed on Railway.

## 2026-12-08 | from Forge@reel-brain
What I learned: an artifact page can't fetch from other servers, and a server can't write to an artifact's database. To feed an artifact from a hosted bot: the bot saves records to a GitHub branch (not the deploy branch, so it doesn't redeploy), and a scheduled Claude routine copies them into the artifact database.
When to use it: any dashboard artifact fed by a bot or server.
Evidence: Reel Brain Lab setup, 2026-12-08.
