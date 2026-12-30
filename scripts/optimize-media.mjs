#!/usr/bin/env node
/**
 * Batch-optimize gallery media from `public/New folder` using FFmpeg.
 *
 * Outputs (inside `public/media`, originals are NEVER modified or deleted):
 *   public/media/thumbs/<slug>.webp    — small WebP posters (max 640px wide)
 *   public/media/images/<slug>.webp    — optimized WebP images (max 1600px wide)
 *   public/media/videos/<slug>.mp4     — 720p H.264 + AAC MP4 (+faststart for web streaming)
 *   public/media/manifest.json         — mapping of slugs -> output URLs and dimensions
 *
 * Usage:
 *   npm run optimize:media             # skips outputs that already exist
 *   npm run optimize:media -- --force  # regenerates every output (never touches originals)
 *
 * Notes:
 * - Skips `public/New folder/LOGO/` entirely.
 * - Slugs match the `id` field in `src/data/galleryMedia.js` so outputs map 1:1.
 * - Requires FFmpeg (with libx264 and libwebp, included in standard builds) and ffprobe on PATH.
 */

import { spawn, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const PROJECT_ROOT = path.resolve(path.dirname(__filename), '..')

const args = new Set(process.argv.slice(2))
const FORCE = args.has('--force')

const SOURCE_DIR = path.join(PROJECT_ROOT, 'public', 'New folder')
const OUTPUT_DIR = path.join(PROJECT_ROOT, 'public', 'media')
const THUMBS_DIR = path.join(OUTPUT_DIR, 'thumbs')
const IMAGES_DIR = path.join(OUTPUT_DIR, 'images')
const VIDEOS_DIR = path.join(OUTPUT_DIR, 'videos')

const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp'])
const VIDEO_EXTS = new Set(['.mp4', '.mov', '.m4v', '.webm'])

const PUBLIC_PREFIX = '/' // files in public/ are served from site root

function printInstallInstructions() {
  console.error('\nFFmpeg (and ffprobe) was not found on your PATH.\n')
  console.error('Install it once, then close and reopen your terminal and run: npm run optimize:media\n')
  console.error('Windows (PowerShell — recommended):')
  console.error('  winget install --id Gyan.FFmpeg -e')
  console.error('  (Alternative: winget install ffmpeg   OR   choco install ffmpeg)')
  console.error('  Manual option: download a "release full build" zip from https://www.gyan.dev/ffmpeg/builds/')
  console.error('  extract it (e.g. to C:\\ffmpeg), and add C:\\ffmpeg\\bin to your user PATH environment variable.')
  console.error('  Quick check after reopening terminal:  ffmpeg -version\n')
  console.error('macOS:')
  console.error('  brew install ffmpeg\n')
  console.error('Linux (Debian/Ubuntu):')
  console.error('  sudo apt update && sudo apt install ffmpeg\n')
}

function resolveBinary(name) {
  const candidates = [name]
  // Windows: WinGet installs create shims in Links, sometimes before a fresh terminal reloads PATH.
  if (process.platform === 'win32' && process.env.LOCALAPPDATA) {
    candidates.push(path.join(process.env.LOCALAPPDATA, 'Microsoft', 'WinGet', 'Links', `${name}.exe`))
  }

  for (const candidate of candidates) {
    const check = spawnSync(candidate, ['-version'], { stdio: 'pipe' })
    if (!check.error && check.status === 0) return candidate
  }
  return null
}

function runProcess(command, argv) {
  return new Promise((resolve) => {
    const child = spawn(command, argv, { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true })
    let stderr = ''
    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString()
      if (stderr.length > 12000) stderr = stderr.slice(-12000)
    })
    child.on('error', (error) => resolve({ code: -1, stderr: String(error.message || error) }))
    child.on('close', (code) => resolve({ code: code ?? -1, stderr }))
  })
}

async function runFfmpeg(ffmpegBin, ffArgs) {
  const base = ['-hide_banner', '-loglevel', 'error', '-nostdin', '-y']
  const result = await runProcess(ffmpegBin, [...base, ...ffArgs])
  if (result.code !== 0) {
    const detail = result.stderr.trim().split('\n').slice(-6).join('\n')
    throw new Error(`FFmpeg exited with code ${result.code}${detail ? `:\n${detail}` : ''}`)
  }
}

function probeDimensions(ffprobeBin, filePath) {
  if (!ffprobeBin) return null
  const res = spawnSync(
    ffprobeBin,
    ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', filePath],
    { encoding: 'utf8' },
  )
  if (res.error || res.status !== 0 || !res.stdout) return null
  const line = res.stdout.trim().split(/\r?\n/)[0]
  const parts = line.split(',').map(Number)
  if (parts.length >= 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
    return { width: parts[0], height: parts[1] }
  }
  return null
}

function slugify(filename) {
  return filename
    .replace(/(\.(jpe?g|png|webp|mp4|mov|m4v|webm))+$/i, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function collectMediaFiles(dir) {
  const found = []
  const entries = fs.readdirSync(dir, { withFileTypes: true })

  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      // Never include brand logo assets.
      if (entry.name.toUpperCase() === 'LOGO') continue
      found.push(...collectMediaFiles(fullPath))
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase()
      const isImage = IMAGE_EXTS.has(ext)
      const isVideo = VIDEO_EXTS.has(ext)
      if (isImage || isVideo) {
        found.push({
          fullPath,
          name: entry.name,
          type: isVideo ? 'video' : 'image',
          size: fs.statSync(fullPath).size,
        })
      }
    }
  }

  // Same ordering + slug rule used when generating src/data/galleryMedia.js ids.
  found.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))

  const seen = new Map()
  for (const item of found) {
    const base = slugify(item.name) || 'media'
    const count = seen.get(base) || 0
    seen.set(base, count + 1)
    item.slug = count > 0 ? `${base}-${count + 1}` : base
  }

  return found
}

function formatMb(bytes) {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

async function main() {
  console.log('Erupt gallery media optimizer (FFmpeg)\n')

  const ffmpegBin = resolveBinary('ffmpeg')
  const ffprobeBin = resolveBinary('ffprobe')

  if (!ffmpegBin) {
    printInstallInstructions()
    process.exitCode = 1
    return
  }

  if (!fs.existsSync(SOURCE_DIR) || !fs.statSync(SOURCE_DIR).isDirectory()) {
    console.error(`Source folder not found: ${SOURCE_DIR}`)
    process.exitCode = 1
    return
  }

  // Safety guard: output folder can never be inside the source folder.
  const relOut = path.relative(SOURCE_DIR, OUTPUT_DIR)
  if (relOut === '' || (!relOut.startsWith('..') && !path.isAbsolute(relOut))) {
    console.error(`Refusing to write inside the source folder (${SOURCE_DIR}).`)
    process.exitCode = 1
    return
  }

  fs.mkdirSync(THUMBS_DIR, { recursive: true })
  fs.mkdirSync(IMAGES_DIR, { recursive: true })
  fs.mkdirSync(VIDEOS_DIR, { recursive: true })

  const media = collectMediaFiles(SOURCE_DIR)
  console.log(`FFmpeg:   ${ffmpegBin}`)
  console.log(`Source:   ${SOURCE_DIR} (LOGO/ excluded)`)
  console.log(`Output:   ${OUTPUT_DIR} (originals are never touched)`)
  console.log(`Mode:     ${FORCE ? '--force (regenerate all)' : 'skip existing outputs'}`)
  console.log(`Found ${media.length} files (${media.filter((m) => m.type === 'video').length} videos, ${media.filter((m) => m.type === 'image').length} images).\n`)

  const manifest = []
  let failed = 0

  for (let i = 0; i < media.length; i++) {
    const item = media[i]
    const thumbPath = path.join(THUMBS_DIR, `${item.slug}.webp`)
    const publicThumb = `${PUBLIC_PREFIX}media/thumbs/${item.slug}.webp`
    const publicOriginal = PUBLIC_PREFIX + path
      .relative(path.join(PROJECT_ROOT, 'public'), item.fullPath)
      .split(path.sep)
      .map(encodeURIComponent)
      .join('/')

    console.log(`[${i + 1}/${media.length}] ${item.type.toUpperCase()} ${item.name} (${formatMb(item.size)})`)
    const startedAt = Date.now()

    try {
      const meta = probeDimensions(ffprobeBin, item.fullPath)

      // 1) Thumbnail poster (WebP, max 640px wide)
      if (FORCE || !fs.existsSync(thumbPath)) {
        const thumbCommon = [
          '-i', item.fullPath,
          '-map', '0:v:0',
          '-frames:v', '1',
          '-vf', "scale='min(640,iw)':-2:flags=lanczos",
          '-c:v', 'libwebp',
          '-quality', '80',
          thumbPath,
        ]
        if (item.type === 'video') {
          // Grab a representative frame ~1s in; fall back to frame 0 for short clips.
          const seekResult = await runProcess(ffmpegBin, ['-hide_banner', '-loglevel', 'error', '-nostdin', '-y', '-ss', '1', ...thumbCommon])
          if (seekResult.code !== 0 || !fs.existsSync(thumbPath) || fs.statSync(thumbPath).size === 0) {
            if (fs.existsSync(thumbPath)) fs.unlinkSync(thumbPath)
            await runFfmpeg(ffmpegBin, thumbCommon)
          }
        } else {
          await runFfmpeg(ffmpegBin, thumbCommon)
        }
      } else {
        console.log(`  thumb skipped (already exists)`)
      }

      // 2) Full-size media
      let optimizedSrc = item.src || publicOriginal
      let outBytes = item.size

      if (item.type === 'image') {
        const imagePath = path.join(IMAGES_DIR, `${item.slug}.webp`)
        if (FORCE || !fs.existsSync(imagePath)) {
          await runFfmpeg(ffmpegBin, [
            '-i', item.fullPath,
            '-map', '0:v:0',
            '-frames:v', '1',
            '-vf', "scale='min(1600,iw)':-2:flags=lanczos",
            '-c:v', 'libwebp',
            '-quality', '82',
            '-compression_level', '6',
            imagePath,
          ])
        }
        optimizedSrc = `${PUBLIC_PREFIX}media/images/${item.slug}.webp`
        outBytes = fs.statSync(imagePath).size
      } else {
        const videoPath = path.join(VIDEOS_DIR, `${item.slug}.mp4`)
        if (FORCE || !fs.existsSync(videoPath)) {
          await runFfmpeg(ffmpegBin, [
            '-i', item.fullPath,
            '-map', '0:v:0',
            '-map', '0:a?',
            '-vf', "scale='if(gt(iw,ih),1280,720)':'if(gt(iw,ih),720,1280)':force_original_aspect_ratio=decrease:force_divisible_by=2,setsar=1",
            '-c:v', 'libx264',
            '-preset', 'slow',
            '-crf', '23',
            '-pix_fmt', 'yuv420p',
            '-profile:v', 'high',
            '-c:a', 'aac',
            '-b:a', '128k',
            '-sn',
            '-dn',
            '-movflags', '+faststart',
            videoPath,
          ])
        }
        optimizedSrc = `${PUBLIC_PREFIX}media/videos/${item.slug}.mp4`
        outBytes = fs.statSync(videoPath).size
      }

      const secs = ((Date.now() - startedAt) / 1000).toFixed(1)
      const savings = item.size > 0 ? Math.max(0, Math.round((1 - outBytes / item.size) * 100)) : 0
      console.log(`  done in ${secs}s -> ${optimizedSrc} (${formatMb(outBytes)}, ${savings}% smaller)`)

      manifest.push({
        id: item.slug,
        type: item.type,
        original: publicOriginal,
        src: optimizedSrc,
        thumbnail: publicThumb,
        width: meta?.width ?? null,
        height: meta?.height ?? null,
      })
    } catch (error) {
      failed += 1
      console.error(`  FAILED: ${error.message}`)
    }
  }

  fs.writeFileSync(path.join(OUTPUT_DIR, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8')

  console.log(`\nFinished. Manifest written to ${path.join(OUTPUT_DIR, 'manifest.json')}`)
  if (failed > 0) {
    console.error(`${failed} item(s) failed — see messages above.`)
    process.exitCode = 1
    return
  }

  console.log(`
To serve these optimized local files in the gallery (optional), in src/data/galleryMedia.js
rename the exported array to rawGalleryMedia and add:

  export const galleryMedia = rawGalleryMedia.map((item) => ({
    ...item,
    src: item.type === 'video'
      ? '/media/videos/' + item.id + '.mp4'
      : '/media/images/' + item.id + '.webp',
  }))

Or paste your Cloudinary URLs into each item's src / thumbnail instead.
`)
}

main().catch((err) => {
  console.error('Unexpected error:', err)
  process.exitCode = 1
})
