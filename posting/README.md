# Posting schedule

`schedule.json` lists every reel in posting order with its IST time, YouTube title, caption, tags and public video URL.

- `youtube_id`: set once the Short is uploaded to YouTube (scheduled as private, YouTube makes it public at `post_at_utc`).
- `instagram_media_id`: set once the reel is published on Instagram (@socialshifuu).

Slots: 9:00 AM, 12:01 PM and 9:00 PM IST. A scheduled Claude task fires at each slot, posts the due reel to Instagram, and uploads any YouTube Shorts still missing (YouTube limits how many videos a new channel can upload per day).
