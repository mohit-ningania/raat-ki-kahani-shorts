# Posting schedule

**Since 2026-12-29 the user runs posting from T3 Code.** The scheduled tasks of the Claude cloud session are switched off, and the timer of `.github/workflows/post-instagram.yml` is removed. What is already live is recorded in `schedule.json` and `schedule_en.json`: an entry with an `instagram_media_id` is on Instagram, one with a `youtube_id` is on YouTube. Skip those, and record new posts the same way, to avoid duplicates.

**How it runs now:** a T3 Code scheduled task on the user's Mac runs every 15 minutes and follows [`RUN.md`](RUN.md). `due.py` decides what is due, `rec.py` records it. Each post is claimed (`ig_attempt_at` / `yt_attempt_at`) and pushed before it goes out, so a timeout can never cause a second post. The older routine below is background only; where it differs, `RUN.md` wins.

Two series, two sets of accounts. Never cross them.

| File | Series | Instagram | YouTube |
| --- | --- | --- | --- |
| `schedule.json` | Hinglish (Raat ki Kahani) | @socialshifuu `17841469243232191` | `146370` |
| `schedule_en.json` | English | @storybyshifu `17841480890927520` | `177625` |

Each English entry also carries its own `instagram_account` and `youtube_account`; always use those.

ShifuCut is live on the App Store (iPhone only) since 2026-12-16; every CTA points there, not to the old website waitlist.

Link comment, posted on every Instagram reel right after it goes live (`create_comment`, save `ig_link_comment_id`):

```
📲 Download ShifuCut on the App Store (iPhone): https://apps.apple.com/us/app/shifucut-ai-video-editor/id6845928763
```

Hinglish account comment:

```
📲 ShifuCut App Store pe download karo (iPhone): https://apps.apple.com/us/app/shifucut-ai-video-editor/id6845928763
```

Windsor.ai cannot pin comments, and cannot post a top-level YouTube comment at all, so the user pins the Instagram comment by hand. On YouTube the link goes on the first line of the description instead (`Download ShifuCut on the App Store (iPhone): https://apps.apple.com/us/app/shifucut-ai-video-editor/id6845928763`), added at upload time.

Record each step with `python3 posting/rec.py [en] IDX key=value ...` (it commits and pushes).

`schedule.json` lists every reel in posting order: IST time, YouTube title, caption, tags and public video URL.

Two reels a day: one in the morning (7 AM to noon IST) and one at night (7 PM to midnight IST), each at a random time. Every one-hour window is used two or three times. Afterwards, compare views by `time_window_ist` and weekday to find the best posting times. The 2027 reel stays fixed at 9 PM on 31 December.

Fields filled in as posting happens:
- `youtube_id`: the YouTube Short. `youtube_status` says whether it is unlisted (waiting), public, or not uploaded yet.
- `instagram_media_id`: the reel on Instagram (@socialshifuu).
- `posted_at_utc`: when it actually went live.

## YouTube limit (user decision, 2026-12-10)

Windsor.ai free plan: 1 YouTube upload per day for the whole team (both channels), resetting at 08:00Z (13:30 IST). The user chose to keep the free plan for now: upload ONE video per day, at the first slot after 08:00Z. Take the oldest not-yet-uploaded entry, alternating between Hinglish (`schedule.json`, channel 146370) and English (`schedule_en.json`, channel 177625); `yt_queue_last` below records which series went last. Instagram is unaffected and posts on schedule. Making an already-uploaded video public (`update_video_details`) is not an upload and can be done any time.

yt_queue_last: hinglish (saal-ka-recap, 2026-12-29)

Year-end batch (added 2026-12-27): seasonal videos jump the YouTube queue, because in oldest-first order they would go up weeks late. Until 2027-01-02 the daily upload is: Dec 28 `en-elves`, Dec 29 `saal-ka-recap`, Dec 30 `en-wrapped`, Dec 31 `ikattis-december` (its own task), Jan 1 `en-day-one`. After that, back to alternating oldest-first (next English: `en-loop`, next Hinglish: the oldest entry without a `youtube_id`). A seasonal video whose day is missed goes back into the normal queue.

Before posting any entry, check that its `video_url` returns HTTP 200 (`curl -sI`). If it does not, the render is not in the repo yet: skip it and leave it for the next slot.

## Who posts to Instagram: read `posting/ig_mode.json` first

Per series it is either Windsor.ai (file missing, or `poster` is not `github`) or the direct poster (`"poster": "github"`). Never both: that makes duplicates.

- **github**: `.github/workflows/post-instagram.yml` runs `posting/ig_direct.py` every 15 minutes (GitHub can start it late). It posts each due entry through Meta's official API, adds the link comment and records everything. A Claude slot then does NOT call Windsor for that series' Instagram posts or comments; it only does YouTube, and checks that due entries got an `instagram_media_id`. If one is more than 2 hours late, tell the user what the workflow says; do not post it through Windsor while `ig_container_id` is set.
- **windsor**: the routine below.

The direct poster switches a series to `github` by itself on its first run with a working token, and leaves everything already due at that moment to the old route. To go back to Windsor, disable the workflow in GitHub first, then set `poster` to `windsor`.

Repository secrets: `IG_TOKEN_HINGLISH` (@socialshifuu) and `IG_TOKEN_ENGLISH` (@storybyshifu), made in the Meta app dashboard under Instagram > API setup with Instagram business login > Generate token. They are renewed automatically; `posting/ig_tokens.json` holds the renewed tokens encrypted with the original secret. It does not cover YouTube.

## Routine run at each slot (by a scheduled Claude task)

1. `git pull`. In BOTH files, take every entry whose `post_at_utc` is now or earlier and whose `posted_at_utc` is null, plus any already-posted entry whose `youtube_status` is not `public` (YouTube still pending).
2. Instagram (only if `instagram_media_id` is null). If the call times out, it often still completes much later (MARKET timed out, then published 3h40m later, and was re-posted = duplicate on 2026-12-16). So after a timeout: check `get_action_history` for that account AND `get_data` immediately before any retry, and if the earlier attempt is not there yet, wait for the next slot and check again instead of re-posting. Windsor cannot delete Instagram media; a duplicate has to be deleted by the user in the Instagram app.
   Instagram (account 17841469243232191): Windsor.ai `instagram` `create_video_post` with `video_url`, `caption`, `share_to_feed: true`. Save `instagram_media_id`. Then post the link comment and save `ig_link_comment_id`.
3. YouTube (account 146370):
   - `youtube_id` set and status unlisted: `update_video_details` with `privacy_status: public`.
   - `youtube_id` null: only if today's single upload (see YouTube limit) is still unused and this entry is next in the alternating queue: `upload_video` with title, description = the link line + blank line + caption, tags, `made_for_kids: false`, `category_id: "22"`, `privacy_status: public`.
   - Already public: nothing to do.
   - Set `youtube_status` to `public`. On a daily upload limit or Windsor.ai quota error, note it in `youtube_status` and retry on the next slot (Windsor's YouTube quota resets at 13:30 IST).
4. Set `posted_at_utc`, commit and push, and tell the user in one or two lines what went live.
5. Year-end batch: its Instagram slots (Dec 28 to Jan 2) already have their own scheduled tasks, so those runs schedule nothing. Only the daily 08:23Z run schedules the next daily 08:23Z run. Otherwise, schedule the next slot: a one-time scheduled task (send_later) at the earliest future `post_at_utc` among unposted entries of BOTH files (entries are not always in time order after rescheduling), with the same short prompt. Skip this if the next entry is the 2027 one, which has its own task.

If a post fails, report the error, retry once at most, and still schedule the next slot.

Results are compared every week by a second scheduled task: see [`LEARN.md`](LEARN.md).
