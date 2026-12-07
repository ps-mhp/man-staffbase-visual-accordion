# FAQ

## Why doesn't the video play automatically?

Videos start only when you hover over them with the mouse. On touch devices, they do not
play automatically; if the "Reduce Motion" setting is enabled,
hover playback is also disabled.

## Why isn’t the first video frame visible yet?

The widget preloads the video to display its first frame and does not use
a separate media library preview. Browsers may delay preloading on mobile devices
or when data-saving settings are enabled; until the video data is loaded,
the banner may therefore appear without a video frame.

## Why isn’t the widget in the main widget list?

`widgets.json` requires an existing GitHub repository and is used for
syncing and publishing. This widget is currently exclusively
local and is therefore not listed there as a remote widget.
