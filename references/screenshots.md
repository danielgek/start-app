# Store pictures in all languages

If `personal.md` names an example project, look at it first. Copy the idea and the scripts, never its IDs or keys.

## Steps

1. **Story.** Pick 5 to 8 pictures. The first two must show why the app is good. One short caption for each. Use `screenshot-optimization`.
2. **Design.** Make a few options, in English. The user picks one.
3. **Captions.** Translate them, one file for each language. Write them again when they get too long; do not only make the letters smaller.
4. **Real screens.** Show the real app in each language, with made-up data in that language, on a local server. Never use production or real people. Set the time to 9:41, with full battery.
5. **Make the pictures.** Use the design tool, or HTML to PNG with Playwright. One command must make all languages again.
6. **Check** sizes, text that is cut off, and the right language in each picture. Look at each one.
7. **Show the user** all pictures on one page. Upload only after a yes.

Keep it in the repo:

```
store/
  copy/<language>/       name, subtitle, description, keywords, release notes
  captions/<language>.json
  README.md              the commands
```

## Sizes

| Picture | Pixels |
| --- | --- |
| iPhone 6.9" (needed) | 1320 x 2868 |
| iPad 13" (needed when the app runs on iPad) | 2064 x 2752 |
| Android phone | 1080 x 1920 |
| Android tablet | 1440 x 2560 |
| Play feature graphic | 1024 x 500 |
| Play icon | 512 x 512 |

PNG with no transparency (the Play icon can have it). Apple takes 1 to 10 for each size, Google 2 to 8: make at least 4. Check Apple's current list, because sizes change.

## Take care

- No prices, awards or names of other stores in the pictures.
- Take pictures on one simulator at a time. Two at once mix up the screens.
- fastlane's `--overwrite_screenshots` deletes all sets of a language first. Always send iPhone and iPad together.
