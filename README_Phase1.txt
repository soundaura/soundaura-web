SOUNDAURA - PHASE 1 TOOLKIT
===========================

PURPOSE
This Windows toolkit creates artwork-free MP3 copies while saving embedded album
covers FIRST. It does not delete, rename, overwrite, or transcode your original
music files. No files are uploaded to the internet.

PLACE THE TOOLKIT
Extract this ZIP inside:
  E:\SoundAura\
so that these files exist:
  E:\SoundAura\tools\SoundAura_Artwork_Cleaner.bat
  E:\SoundAura\tools\SoundAura_Artwork_Cleaner.ps1

DEFAULT FOLDERS
- Original MP3s      E:\Songs\SoundAura 🎵
- Clean MP3 copies   E:\Songs\SoundAura_NoArtwork
- Extracted covers   E:\SoundAura\assets\thumbnails\embedded
- CSV reports        E:\SoundAura\reports

The source folder is LEFT UNTOUCHED. You need enough free space on E: for an
additional near-complete 8 GB library. The script will not make backups outside
these clean copies; keeping your originals backed up separately is recommended.

REQUIREMENTS
- Windows 10/11, built-in Windows PowerShell 5.1
- ffmpeg.exe and ffprobe.exe installed and accessible in PATH
  Check in Command Prompt:
    ffmpeg -version
    ffprobe -version
- Files in ONE folder (not nested subfolders), as in your screenshots.

HOW TO RUN
1. Open E:\SoundAura\tools\SoundAura_Artwork_Cleaner.bat
2. Choose option 1: Preview (no changes).
3. Check that your source folder and number of files are correct.
4. Choose option 2: Process, then type YES (in capitals) to confirm.
5. Look at the CSV report in E:\SoundAura\reports.
6. The CSV maps each MP3 to its extracted art cover (where available).
7. Review the over-50MiB text report. Those files were NOT compressed.

DETAILS
- Embedded image: export it, then write MP3 copy using '-c:a copy' with artwork
  excluded. Encoded audio is not recompressed; metadata may be normalized.
- No embedded image: copy original MP3 byte-for-byte.
- Preexisting output MP3: skip instead of overwriting it.
- Errors: log and continue, never modify the original.
- Extracted art filenames are short stable-for-this-filename keys; the CSV
  manifest preserves the filename-to-cover mapping for later catalog import.
- Source files with updated names may produce different provisional keys.
- 'No image' cover placeholder will be designed/added to the website later.
- This tool does NOT rename, re-encode or upload any songs.

IMPORTANT
Not all large MP3s have cover art. Removing art may leave files over 50 MiB.
Any lossy recompression (if you choose it for your own files) should be reviewed
separately to avoid unexpectedly damaging audio quality.

For public music websites, use only recordings/artwork you have permission to
publish; hosting limits and copyright permissions are separate issues.
