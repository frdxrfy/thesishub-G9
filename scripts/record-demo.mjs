import fs from 'node:fs/promises'
import path from 'node:path'
import { chromium } from '@playwright/test'

const URL = 'http://127.0.0.1:5173/'
const OUT_DIR = '/Users/ferdansk/.gemini/antigravity/scratch/thesis-hub/demo'
const RAW_DIR = path.join(OUT_DIR, 'raw')
const WIDTH = 1440
const HEIGHT = 810

async function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function installDemoCursor(page) {
  await page.addInitScript(() => {
    window.addEventListener('DOMContentLoaded', () => {
      const style = document.createElement('style')
      style.textContent = `
        #demo-cursor {
          position: fixed;
          top: -40px;
          left: -40px;
          width: 22px;
          height: 22px;
          border-radius: 9999px;
          border: 2px solid #2383e2;
          background: rgba(35, 131, 226, 0.16);
          pointer-events: none;
          z-index: 999999;
          transform: translate(-50%, -50%) scale(1);
          transition: left 260ms cubic-bezier(0.22, 1, 0.36, 1),
                      top 260ms cubic-bezier(0.22, 1, 0.36, 1),
                      transform 120ms ease-out;
        }
        #demo-cursor.clicking {
          transform: translate(-50%, -50%) scale(0.75);
          background: rgba(35, 131, 226, 0.35);
        }
      `
      document.head.appendChild(style)
      const dot = document.createElement('div')
      dot.id = 'demo-cursor'
      document.body.appendChild(dot)
    })
  })
}

async function moveCursorTo(page, locator) {
  await locator.scrollIntoViewIfNeeded()
  const box = await locator.boundingBox()
  if (!box) return
  const x = box.x + box.width / 2
  const y = box.y + box.height / 2
  await page.evaluate(
    ([cx, cy]) => {
      const el = document.getElementById('demo-cursor')
      if (el) {
        el.style.left = `${cx}px`
        el.style.top = `${cy}px`
      }
    },
    [x, y],
  )
  await wait(340)
}

async function smoothClick(page, locator, pauseAfter = 800) {
  await moveCursorTo(page, locator)
  await page.evaluate(() => {
    const el = document.getElementById('demo-cursor')
    if (el) el.classList.add('clicking')
  })
  await wait(110)
  await locator.click()
  await page.evaluate(() => {
    const el = document.getElementById('demo-cursor')
    if (el) el.classList.remove('clicking')
  })
  await wait(pauseAfter)
}

async function smoothScrollMain(page, targetTop) {
  await page.evaluate((top) => {
    const main = document.querySelector('main')
    if (main) main.scrollTo({ top, behavior: 'smooth' })
  }, targetTop)
  await wait(700)
}

async function main() {
  await fs.rm(RAW_DIR, { recursive: true, force: true })
  await fs.mkdir(RAW_DIR, { recursive: true })

  const browser = await chromium.launch({ headless: true })
  const context = await browser.newContext({
    viewport: { width: WIDTH, height: HEIGHT },
    recordVideo: { dir: RAW_DIR, size: { width: WIDTH, height: HEIGHT } },
  })
  const page = await context.newPage()
  await installDemoCursor(page)

  // Scene 1: Calm Landing + Smooth Sidebar Collapse & Expand
  await page.goto(URL, { waitUntil: 'networkidle' })
  await wait(1400)

  const sidebarToggle = page.getByRole('button', { name: /collapse sidebar/i })
  await smoothClick(page, sidebarToggle, 900)
  const sidebarExpand = page.getByRole('button', { name: /expand sidebar/i })
  await smoothClick(page, sidebarExpand, 900)

  // Scene 2: Natural-Language Query + Progressive Build
  const searchInput = page.locator('#nl-thesis-query')
  await smoothClick(page, searchInput, 250)
  await searchInput.pressSequentially('LLMs and medical data', { delay: 55 })
  await wait(400)

  await smoothClick(page, page.getByRole('button', { name: /match labs/i }), 1400)

  // Copy IDSIA lab email inline
  await smoothClick(page, page.getByRole('button', { name: /copy email for IDSIA Med-AI/i }), 950)

  // Progressively unlock Step 2 (1-semester question ideas)
  await smoothClick(page, page.getByRole('button', { name: /draft 1-semester questions/i }), 1100)
  await smoothScrollMain(page, 420)
  await wait(900)

  // Progressively unlock Step 3 (Matching open topics)
  await smoothClick(page, page.getByRole('button', { name: /show matching topics/i }), 1000)
  await smoothScrollMain(page, 760)
  await wait(900)

  // Scene 3: Notion Side-Peek Drawer + Feasibility Graphic
  await smoothClick(page, page.getByRole('button', { name: /^peek$/i }).first(), 1500)
  await page.evaluate(() => {
    const drawerScroll = document.querySelector('[role="dialog"] .scroll-panel')
    if (drawerScroll) drawerScroll.scrollTo({ top: 360, behavior: 'smooth' })
  })
  await wait(1400)
  await page.keyboard.press('Escape')
  await wait(700)

  // Scene 4: Research Labs (Real Official Logos + Contacts) & Outreach with PDF Drop
  const quickNav = page.locator('nav[aria-label="Quick page navigation"]')
  await smoothClick(page, quickNav.getByRole('button', { name: /^Research Labs$/i }), 1400)
  await smoothScrollMain(page, 260)
  await wait(900)
  await smoothScrollMain(page, 0)

  // Filter Open slots only
  await smoothClick(page, page.getByLabel(/open slots only/i), 1000)

  // Draft outreach & drop CV PDF
  await smoothClick(page, page.getByRole('button', { name: /draft outreach/i }).first(), 900)
  const dialog = page.getByRole('dialog')
  const fileInput = dialog.locator('input[type="file"][aria-label="Upload PDF file"]')
  await fileInput.setInputFiles({
    name: 'Elena_Novak_CV_MSc_AI.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from('%PDF-1.4 Elena Novak MSc AI USI Lugano PyTorch LLM Clinical NLP'),
  })
  await wait(1100)
  await smoothClick(page, dialog.getByRole('button', { name: /send request/i }), 1300)

  // Scene 5: Personal AI (MCP) Hub
  await smoothClick(page, page.getByRole('button', { name: /MCP \(/i }), 1200)
  const mcpDialog = page.getByRole('dialog')
  await smoothClick(page, mcpDialog.getByRole('button', { name: /test mcp flow/i }), 1600)
  await smoothClick(page, mcpDialog.getByRole('button', { name: /^done$/i }), 700)

  // Scene 6: Notion Dark Mode Finale + Home Logo Return
  await smoothClick(page, page.getByRole('button', { name: /switch to dark mode/i }), 1200)
  await smoothClick(page, quickNav.getByRole('button', { name: /^Research Labs$/i }), 1400)
  await smoothClick(
    page,
    page.locator('aside[aria-label="Workspace sidebar"]').getByRole('button', { name: /go to thesishub home/i }),
    1500,
  )

  const videoPath = await page.video().path()
  await context.close()
  await browser.close()

  console.log('RECORDED_WEBM:', videoPath)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
