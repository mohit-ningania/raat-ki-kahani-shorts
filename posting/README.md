# Posting schedule

`schedule.json` lists every reel in posting order: IST time, YouTube title, caption, tags and public video URL.

Two reels a day at random times between 8 AM and midnight IST (seeded, two-hour windows each used three or four times, the two posts of a day at least two hours apart). Afterwards, compare views by `time_window_ist` and weekday to find the best posting times. The 2027 reel stays fixed at 9 PM on 31 December.

Fields filled in as posting happens:
- `youtube_id`: the YouTube Short. `youtube_status` says whether it is unlisted (waiting), public, or not uploaded yet.
- `instagram_media_id`: the reel on Instagram (@socialshifuu).
- `posted_at_utc`: when it actually went live.

## Routine run at each slot (by a scheduled Claude task)

1. `git pull`. Take every entry whose `post_at_utc` is now or earlier and whose `posted_at_utc` is null.
2. Instagram (account 17841469243232191): Windsor.ai `instagram` `create_video_post` with `video_url`, `caption`, `share_to_feed: true`. Save `instagram_media_id`.
3. YouTube (account 146370):
   - `youtube_id` set and status unlisted: `update_video_details` with `privacy_status: public`.
   - `youtube_id` null: `upload_video` with title, description = caption, tags, `made_for_kids: false`, `category_id: "22"`, `privacy_status: public`.
   - Already public: nothing to do.
   - Set `youtube_status` to `public`. On the daily upload limit error, note it, and retry on the next slot.
4. Set `posted_at_utc`, commit and push, and tell the user in one or two lines what went live.
5. Schedule the next slot: a one-time scheduled task (send_later) at the next entry's `post_at_utc`, with the same short prompt. Skip this if the next entry is the 2027 one, which has its own task.

If a post fails, report the error, retry once at most, and still schedule the next slot.
