import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

async function navigateQuick(page: Page, label: string) {
  const quickNav = page.locator('nav[aria-label="Quick page navigation"]')
  await quickNav.getByRole('button', { name: new RegExp(`^${label}$`, 'i') }).click()
}

test.describe('ThesisHub UI Edge Cases & Stability', () => {
  test.beforeEach(async ({ page }) => {
    const pageErrors: string[] = []
    page.on('pageerror', (err) => pageErrors.push(err.message))
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    expect(pageErrors).toEqual([])
  })

  test('has zero horizontal overflow, valid mobile input sizing, clickable Home logo, and dark mode toggle', async ({ page, viewport }) => {
    const checkOverflow = async () => {
      const dims = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }))
      expect(dims.scrollWidth).toBeLessThanOrEqual(dims.innerWidth + 1)
    }

    await checkOverflow()

    if (viewport && viewport.width <= 420) {
      const fontSize = await page.locator('#nl-thesis-query').evaluate((el) =>
        parseFloat(window.getComputedStyle(el).fontSize),
      )
      expect(fontSize).toBeGreaterThanOrEqual(16)
    }

    // Toggle Dark Mode -> verifies data-theme="dark" and persists zero overflow
    await page.getByRole('button', { name: /switch to dark mode/i }).click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    await checkOverflow()

    // Walk every section via 1-click quick nav strip
    for (const label of [
      'Research Labs',
      'Open Topics',
      'Shortlist',
      'Outreach',
      'Timeline',
      'Rules',
      'Peers',
    ]) {
      await navigateQuick(page, label)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await checkOverflow()
      const text = await page.locator('body').innerText()
      expect(text).not.toContain('—')
    }

    // Clicking ThesisHub brand logo/title returns straight to Home (Ask & Match)
    const desktopBrand = page.locator('aside[aria-label="Workspace sidebar"]').getByRole('button', {
      name: /go to thesishub home/i,
    })
    if (await desktopBrand.isVisible()) {
      await desktopBrand.click()
    } else {
      await page.locator('nav[aria-label="Breadcrumb"]').getByRole('button', { name: /thesishub/i }).click()
    }
    await expect(page.getByRole('heading', { name: /what do you want to research\?/i })).toBeVisible()

    // Desktop sidebar smooth collapse & expand toggle
    if (viewport && viewport.width >= 1024) {
      const desktopSidebar = page.locator('aside[aria-label="Workspace sidebar"]')
      await expect(desktopSidebar).toHaveAttribute('data-open', 'true')
      await page.getByRole('button', { name: /collapse sidebar/i }).click()
      await expect(desktopSidebar).toHaveAttribute('data-open', 'false')
      await expect(desktopSidebar).toHaveAttribute('aria-hidden', 'true')
      await checkOverflow()
      await page.getByRole('button', { name: /expand sidebar/i }).click()
      await expect(desktopSidebar).toHaveAttribute('data-open', 'true')
      await expect(desktopSidebar).toHaveAttribute('aria-hidden', 'false')
    }

    // Switch back to Light Mode cleanly
    await page.getByRole('button', { name: /switch to light mode/i }).click()
    await expect(page.locator('html')).not.toHaveAttribute('data-theme', 'dark')
  })

  test('handles NL matcher progressive flow and edge cases: calm start, gibberish, ultra-long text, and Italian', async ({ page }) => {
    const input = page.locator('#nl-thesis-query')

    // 0. Calm arrival: onboarding 3-step guide visible, no card dump yet
    await expect(page.getByText(/1\. Ask or drop a PDF/i)).toBeVisible()
    await expect(page.getByRole('heading', { name: /best-fit labs & contacts/i })).toHaveCount(0)

    // 1. Whitespace-only submit -> stays safely in calm arrival state
    await input.fill('     ')
    await page.getByRole('button', { name: /match labs/i }).click()
    await expect(page.getByText(/1\. Ask or drop a PDF/i)).toBeVisible()

    // 2. Nonsense zero-match query -> honest zero-match state
    await input.fill('quantum banana underwater basket weaving xyz123')
    await page.getByRole('button', { name: /match labs/i }).click()
    await expect(page.getByText(/no labs matched/i)).toBeVisible()

    // 3. Ultra-long pasted paragraph + HTML-like characters -> reveals Stage 1 Labs, keeps Stage 2/3 progressive
    const longQuery =
      '<script>alert(1)</script> ' +
      'I am exploring large language models and medical clinical notes evaluation '.repeat(8)
    await input.fill(longQuery)
    await page.getByRole('button', { name: /match labs/i }).click()
    await expect(page.getByRole('heading', { name: /best-fit labs & contacts/i })).toBeVisible()
    await expect(page.locator('main').getByText(/med-ai-theses@idsia\.ch/i).first()).toBeVisible()

    // Progressive Stage 2 & Stage 3 reveal on demand
    await expect(page.getByRole('heading', { name: /1-semester question ideas/i })).toHaveCount(0)
    await page.getByRole('button', { name: /draft 1-semester questions/i }).click()
    await expect(page.getByRole('heading', { name: /1-semester question ideas/i })).toBeVisible()
    await page.getByRole('button', { name: /show matching topics/i }).click()
    await expect(page.getByRole('heading', { name: /matching topics/i })).toBeVisible()

    // 4. Italian query -> matches sustainability & communication teams
    await input.fill('sostenibilità e comunicazione digitale')
    await page.getByRole('button', { name: /match labs/i }).click()
    await expect(page.locator('main').getByText(/Institute of Management & Organisation|ITDxC/i).first()).toBeVisible()
  })

  test('PDF dropzone rejects non-PDFs safely, accepts PDFs, matches labs, and attaches to outreach', async ({ page }) => {
    await page.getByRole('button', { name: /drop cv or paper pdf/i }).click()
    const fileInput = page.locator('input[type="file"][aria-label="Upload PDF file"]').first()

    // Edge case: non-PDF file -> inline error alert, does not crash
    await fileInput.setInputFiles({
      name: 'notes.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('plain text file'),
    })
    await expect(page.getByRole('alert')).toContainText(/not a pdf/i)

    // Valid PDF upload -> displays chip, allows 1-click Match from PDF
    await fileInput.setInputFiles({
      name: 'Sustainability_ESG_Thesis_Idea.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('%PDF-1.4 sustainability esg digital business ai'),
    })
    await expect(page.getByText('Sustainability_ESG_Thesis_Idea.pdf', { exact: true })).toBeVisible()

    // Click Match on the PDF chip -> updates matcher query to sustainability labs
    await page.getByRole('button', { name: /^match$/i }).click()
    await expect(page.locator('main').getByText(/Institute of Management & Organisation/i).first()).toBeVisible()

    // Draft outreach -> attached PDF shows in Outreach Tracker after submit
    await page.getByRole('button', { name: /draft outreach/i }).first().click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await dialog.getByRole('button', { name: /send request/i }).click()
    await expect(page.getByRole('heading', { name: /outreach tracker/i })).toBeVisible()
    await expect(page.getByText('Sustainability_ESG_Thesis_Idea.pdf', { exact: true })).toBeVisible()
  })

  test('validates structured outreach form errors without wiping input and restores focus on Escape', async ({ page }) => {
    // Trigger a quick query chip to reveal Stage 1 labs first
    await page.getByRole('button', { name: /llms and medical data/i }).click()
    const draftBtn = page.getByRole('button', { name: /draft outreach/i }).first()
    await draftBtn.click()

    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()

    const ideaBox = dialog.locator('#outreach-idea')
    await ideaBox.fill('Too short')
    await dialog.getByRole('button', { name: /send request/i }).click()
    await expect(ideaBox).toHaveAttribute('aria-invalid', 'true')
    await expect(ideaBox).toHaveValue('Too short')

    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)

    await draftBtn.click()
    await dialog.getByRole('button', { name: /send request/i }).click()
    await expect(page.getByRole('heading', { name: /outreach tracker/i })).toBeVisible()

    const qqInput = page.locator('input[placeholder*="quick scope"]').first()
    await qqInput.fill('Can we meet for 10 minutes after Tuesday lecture?')
    await page.getByRole('button', { name: /send quick note/i }).first().click()
    await expect(page.getByText(/Can we meet for 10 minutes after Tuesday lecture\?/i)).toBeVisible()
  })

  test('Research Labs directory filters by university logo, hides full labs, and copies lab email', async ({ page }) => {
    await navigateQuick(page, 'Research Labs')
    await expect(page.getByRole('heading', { name: /research labs & contacts/i })).toBeVisible()

    // Filter bar stays clean text-only (no redundant logos inside filter pills)
    await expect(
      page.locator('[aria-label="Filter labs by university"] img'),
    ).toHaveCount(0)

    // Verify all official university logo images on cards loaded cleanly
    const brokenLogos = await page.locator('main img').evaluateAll((imgs) =>
      imgs
        .map((img) => ({ src: (img as HTMLImageElement).src, w: (img as HTMLImageElement).naturalWidth }))
        .filter((i) => i.w === 0),
    )
    expect(brokenLogos).toEqual([])

    // Full lab (Euler Institute) is visible initially with "Full" badge
    await expect(page.getByText(/Euler Institute/i).first()).toBeVisible()

    // Filter Open slots only -> hides Euler Institute
    await page.getByLabel(/open slots only/i).check()
    await expect(page.getByText(/Euler Institute/i)).toHaveCount(0)

    // Filter by ETH Zurich logo button -> shows ETH Biomedical Data Science Lab + email
    await page.getByRole('button', { name: /ETH Zurich/i }).click()
    await expect(page.getByText(/mds-theses@inf\.ethz\.ch/i)).toBeVisible()

    // Copy email shows inline "Copied" confirmation
    await page.getByRole('button', { name: /copy email for ETH Med-NLP/i }).click()
    await expect(page.getByText(/^Copied$/i)).toBeVisible()
  })

  test('Open Topics DB filters, zero-result reset, table/cards switch, peek drawer, and rapid shortlist toggles', async ({ page }) => {
    await navigateQuick(page, 'Open Topics')
    await expect(page.getByRole('heading', { name: /open topics & labs/i })).toBeVisible()

    await page.locator('#db-search').fill('nonexistent-quantum-topic-999')
    await expect(page.getByText(/no topics match these filters/i)).toBeVisible()
    await page.getByRole('button', { name: /reset filters/i }).first().click()
    await expect(page.getByText(/showing 8 of 8 topics/i)).toBeVisible()

    await page.getByRole('button', { name: /^cards$/i }).click()
    await expect(page.getByRole('button', { name: /inspect/i }).first()).toBeVisible()
    await page.getByRole('button', { name: /^table$/i }).click()

    await page.getByLabel(/open slots only/i).check()
    await expect(page.getByText(/showing 7 of 8 topics/i)).toBeVisible()

    const firstSaveBtn = page.locator('tbody tr').first().getByRole('button', { name: /shortlist/i })
    const initialPressed = await firstSaveBtn.getAttribute('aria-pressed')
    for (let i = 0; i < 4; i++) {
      await firstSaveBtn.click()
    }
    await expect(firstSaveBtn).toHaveAttribute('aria-pressed', initialPressed ?? 'false')

    await page.locator('tbody tr').first().locator('button').first().click()
    const drawer = page.getByRole('dialog')
    await expect(drawer).toBeVisible()
    await expect(drawer.getByText(/feasibility & scope signal/i)).toBeVisible()
    await expect(drawer.getByText(/med-ai-theses@idsia\.ch/i)).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(drawer).toHaveCount(0)
  })

  test('Mock university scraper sync is idempotent and empty shortlist recovers cleanly', async ({ page }) => {
    const topSync = page.getByRole('button', { name: /sync pages/i })
    if (await topSync.isVisible()) {
      await topSync.click()
    } else {
      await page.getByRole('button', { name: /open navigation menu/i }).click()
      await page.locator('aside[aria-label="Mobile workspace navigation"]').getByRole('button', { name: /sync university pages/i }).click()
    }

    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await dialog.getByRole('button', { name: /run university sync/i }).click()
    await expect(dialog.getByText(/Dates synced/i)).toBeVisible({ timeout: 5000 })
    await dialog.getByRole('button', { name: /re-run sync/i }).click()
    await expect(dialog.getByText(/Dates synced/i)).toBeVisible({ timeout: 5000 })
    await dialog.getByRole('button', { name: /^close$/i }).click()

    await navigateQuick(page, 'Open Topics')
    await expect(page.getByText(/showing 10 of 10 topics/i)).toBeVisible()

    await navigateQuick(page, 'Shortlist')
    const removeButtons = page.getByRole('button', { name: /remove .* from shortlist/i })
    while ((await removeButtons.count()) > 0) {
      await removeButtons.first().click()
    }
    await expect(page.getByText(/shortlist is empty/i)).toBeVisible()
    await page.getByRole('button', { name: /browse open topics/i }).click()
    await expect(page.getByRole('heading', { name: /open topics & labs/i })).toBeVisible()
  })

  test('MCP Hub modal connects personal AIs and tools and runs mock MCP flow cleanly', async ({ page }) => {
    await page.getByRole('button', { name: /MCP:/i }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog.getByText(/powered by mcp/i)).toBeVisible()

    // Toggle ChatGPT on
    const chatgptBtn = dialog.getByRole('button', { name: /chatgpt/i })
    await expect(chatgptBtn).toHaveAttribute('aria-pressed', 'false')
    await chatgptBtn.click()
    await expect(chatgptBtn).toHaveAttribute('aria-pressed', 'true')

    // Copy MCP endpoint -> inline Copied confirmation
    await dialog.getByRole('button', { name: /copy url/i }).click()
    await expect(dialog.getByText(/^Copied$/i)).toBeVisible()

    // Run mock MCP test flow -> shows calendar & lab sync checks
    await dialog.getByRole('button', { name: /test mcp flow/i }).click()
    await expect(dialog.getByText(/synced 5 thesis deadlines/i)).toBeVisible({ timeout: 5000 })

    // Verify zero em dashes inside modal
    const modalText = await dialog.innerText()
    expect(modalText).not.toContain('—')

    await dialog.getByRole('button', { name: /^done$/i }).click()
    await expect(dialog).toHaveCount(0)
  })
})
