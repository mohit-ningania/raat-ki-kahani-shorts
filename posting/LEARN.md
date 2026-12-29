# Weekly learning run

Mohit asked for this; no need to ask first. Post nothing. Do not change existing captions, titles or videos.

1. Windsor `get_data`, connector instagram, last 60 days including today (date_from / date_to), fields media_id, media_views, media_reach, media_like_count, media_comments_count, media_shares, media_saved, media_reel_avg_watch_time, media_reel_skip_rate. Save the `data` list to `posting/local/ig.json` in /Users/mohityadav/Developer/faceless.
2. `python3 posting/learn.py`. Check each rule in `posting/local/LEARNINGS.md` against it. Update the file: keep what still holds, change or delete what does not, note sample sizes, never state a link as a cause. Judge whether scripts written with the rules beat the median.
3. If fewer than 4 reels are still waiting in the two schedule files together, check ElevenLabs credits (`account_get_usage`; one video needs about 1,000).
   - Credits left: do not repost. Tell Mohit the queue is running out and give 6 new script ideas (3 Hinglish, 3 English) built from LEARNINGS.md, with opening lines.
   - Fewer than 1,000 left: queue old reels again, best views first, one per account per day for the next 7 days: `python3 posting/requeue.py hi|en SLUG YYYY-MM-DDTHH:MM` (IST). Use 13:00 to 22:00. The posting run does the rest.
4. Report in under 120 words: best and worst reel of the week and why, what changed in the rules, what is queued.
