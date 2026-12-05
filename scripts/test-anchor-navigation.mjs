import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

const root = process.cwd()
const baseUrl = process.env.REVIEW_BASE_URL || 'http://127.0.0.1:4173'
const reviewDir = path.join(root, 'review', 'd10-01')
const validationPath = path.join(reviewDir, 'navigation-validation.json')

const routes = [
  ['#contents', 'contents'],
  ['#featured-works', 'featured-works'],
  ['#key-visual-01', 'key-visual-01'],
  ['#key-visual-02', 'key-visual-02'],
  ['#page-02', 'key-visual-02'],
  ['#key-visual-03', 'key-visual-03'],
  ['#process-workflow', 'process-workflow'],
  ['#character-sheets', 'character-sheets'],
  ['#costume-detail', 'process-workflow'],
  ['#portrait-studies', 'portrait-studies'],
  ['#selected-works', 'selected-works'],
  ['#additional-designs', 'additional-designs'],
  ['#professional-profile', 'professional-profile'],
  ['#resume-contact-resume', 'professional-profile'],
  ['#about-the-creator', 'about-the-creator'],
  ['#end', 'about-the-creator'],
  ['#resume-contact-contact', 'about-the-creator'],
]

const directoryDestinations = [
  '#featured-works',
  '#character-sheets',
  '#selected-works',
  '#portrait-studies',
  '#additional-designs',
  '#professional-profile',
  '#about-the-creator',
]

const forbiddenIdentity = [
  '黄国泰',
  ['HUANG', 'GUOTAI'].join(' '),
  ['1310764448', 'qq.com'].join('@'),
  ['131', '0764', '4448'].join(' '),
  ['Vekko', '9029'].join('_'),
  ['GH', 'TAI', '1995'].join('_'),
  ['HUANG', 'GUO', 'TAI'].join(' '),
]

const forbiddenProfileData = [
  ['Wacom', 'Intuos', 'Pro'].join(' '),
  ['数位', '屏'].join(''),
  ['Pro', 'create'].join(''),
  ['Blend', 'er'].join(''),
  ['Pure', 'Ref'].join(''),
  ['Not', 'ion'].join(''),
]

await mkdir(reviewDir, { recursive: true })

const results = []
const record = (name, pass, detail = {}) => results.push({ name, pass, ...detail })

async function waitForRoute(page, canonicalId) {
  await page.waitForFunction((id) => {
    const section = document.getElementById(id)
    return section && !section.classList.contains('performance-section-placeholder')
  }, canonicalId)
  await page.waitForTimeout(180)
}

async function inspectRoute(page, hash, canonicalId) {
  await page.goto(`${baseUrl}/${hash}`, { waitUntil: 'networkidle' })
  await waitForRoute(page, canonicalId)
  return page.evaluate(({ hashValue, id }) => {
    const section = document.getElementById(id)
    const rect = section.getBoundingClientRect()
    const page02 = document.getElementById('key-visual-02')?.getBoundingClientRect()
    return {
      hash: location.hash,
      canonicalId: id,
      className: section.className,
      top: rect.top,
      height: rect.height,
      textLength: section.textContent.trim().length,
      page02AtTop: id !== 'key-visual-02' && page02 ? Math.abs(page02.top) < 3 : false,
      placeholder: section.classList.contains('performance-section-placeholder'),
      requestedHashPresent: Boolean(document.getElementById(hashValue.slice(1))),
    }
  }, { hashValue: hash, id: canonicalId })
}

const browser = await chromium.launch({ headless: true })
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await context.newPage()
  for (const [hash, canonicalId] of routes) {
    const state = await inspectRoute(page, hash, canonicalId)
    const pass = state.hash === hash
      && state.requestedHashPresent
      && !state.placeholder
      && Math.abs(state.top) < 3
      && state.height > 0
      && (canonicalId === 'featured-works' || state.height >= 700)
      && state.textLength > 20
      && !state.page02AtTop
    record(`direct refresh ${hash}`, pass, state)
  }
  await context.close()

  const directoryContext = await browser.newContext({ viewport: { width: 1672, height: 941 } })
  const directoryPage = await directoryContext.newPage()
  await directoryPage.goto(`${baseUrl}/#contents`, { waitUntil: 'networkidle' })
  await waitForRoute(directoryPage, 'contents')
  const directoryLinks = directoryPage.getByRole('navigation', { name: '作品集章节' }).getByRole('link')
  const hrefs = await directoryLinks.evaluateAll((links) => links.map((link) => link.getAttribute('href')))
  record('directory link destinations', JSON.stringify(hrefs) === JSON.stringify(directoryDestinations), { hrefs })
  record('directory displays current portfolio period', await directoryPage.getByText('2019 — 至今', { exact: true }).isVisible())

  for (let index = 0; index < directoryDestinations.length; index += 1) {
    await directoryPage.goto(`${baseUrl}/#contents`, { waitUntil: 'networkidle' })
    await waitForRoute(directoryPage, 'contents')
    await directoryLinks.nth(index).click()
    const destination = directoryDestinations[index]
    const canonicalId = routes.find(([hash]) => hash === destination)?.[1]
    await waitForRoute(directoryPage, canonicalId)
    const top = await directoryPage.locator(`#${canonicalId}`).evaluate((node) => node.getBoundingClientRect().top)
    record(`directory click ${destination}`, directoryPage.url().endsWith(destination) && Math.abs(top) < 3, { top })
  }

  await directoryPage.goto(`${baseUrl}/#contents`, { waitUntil: 'networkidle' })
  await waitForRoute(directoryPage, 'contents')
  await directoryPage.getByRole('link', { name: /设计案例.*信号 02/ }).click()
  await waitForRoute(directoryPage, 'process-workflow')
  record('directory case study', directoryPage.url().endsWith('#process-workflow'))
  const caseChapter = directoryPage.locator('#process-workflow')
  record('Signal 02 uses one presentation sheet in one chapter',
    await caseChapter.locator('.marlsa-case-art img').count() === 1
    && await caseChapter.locator('#costume-detail').count() === 1
    && await directoryPage.locator('main > #costume-detail').count() === 0)

  await directoryPage.goto(`${baseUrl}/#contents`, { waitUntil: 'networkidle' })
  await waitForRoute(directoryPage, 'contents')
  await directoryPage.getByRole('link', { name: '返回首页', exact: true }).click()
  await directoryPage.waitForFunction(() => !location.hash && scrollY < 3)
  record('directory return home', await directoryPage.locator('#marlsa-portfolio-title').isVisible())

  await directoryPage.goto(`${baseUrl}/#contents`, { waitUntil: 'networkidle' })
  await waitForRoute(directoryPage, 'contents')
  await directoryLinks.first().click()
  await waitForRoute(directoryPage, 'featured-works')
  await directoryPage.goBack({ waitUntil: 'networkidle' })
  await waitForRoute(directoryPage, 'contents')
  const backHash = await directoryPage.evaluate(() => location.hash)
  await directoryPage.goForward({ waitUntil: 'networkidle' })
  await waitForRoute(directoryPage, 'featured-works')
  const forwardHash = await directoryPage.evaluate(() => location.hash)
  record('browser back and forward', backHash === '#contents' && forwardHash === '#featured-works', { backHash, forwardHash })
  await directoryContext.close()

  const reducedContext = await browser.newContext({ viewport: { width: 1672, height: 941 }, reducedMotion: 'reduce' })
  const reducedPage = await reducedContext.newPage()
  for (const [hash, canonicalId] of routes.filter(([, id], index, all) => all.findIndex((entry) => entry[1] === id) === index)) {
    const state = await inspectRoute(reducedPage, hash, canonicalId)
    const visible = await reducedPage.locator(`#${canonicalId}`).evaluate((section) => {
      const important = [...section.querySelectorAll('h1,h2,h3,figure,img,a')].filter((node) => !node.classList.contains('page-deep-link-alias'))
      return important.length > 0 && important.some((node) => {
        const style = getComputedStyle(node)
        return style.display !== 'none' && style.visibility !== 'hidden' && Number.parseFloat(style.opacity || '1') > 0
      })
    })
    record(`reduced motion ${hash}`, visible && state.textLength > 20, { visible, textLength: state.textLength })
  }
  await reducedContext.close()

  const screenshotContext = await browser.newContext({ viewport: { width: 1672, height: 941 }, deviceScaleFactor: 1 })
  const screenshotPage = await screenshotContext.newPage()
  await screenshotPage.goto(`${baseUrl}/#contents`, { waitUntil: 'networkidle' })
  await waitForRoute(screenshotPage, 'contents')
  const png = await screenshotPage.screenshot({ animations: 'disabled' })
  record('desktop screenshot dimensions 1672x941', png.readUInt32BE(16) === 1672 && png.readUInt32BE(20) === 941)
  await screenshotContext.close()

  const profileContext = await browser.newContext({ viewport: { width: 1586, height: 992 }, deviceScaleFactor: 1 })
  const profilePage = await profileContext.newPage()
  await profilePage.goto(`${baseUrl}/#professional-profile`, { waitUntil: 'networkidle' })
  await waitForRoute(profilePage, 'professional-profile')
  const profilePng = await profilePage.screenshot({ animations: 'disabled' })
  record('profile screenshot dimensions 1586x992', profilePng.readUInt32BE(16) === 1586 && profilePng.readUInt32BE(20) === 992)
  await profileContext.close()

  const mobileContext = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, reducedMotion: 'reduce' })
  const mobilePage = await mobileContext.newPage()
  for (const [hash, canonicalId] of routes.filter(([, id], index, all) => all.findIndex((entry) => entry[1] === id) === index)) {
    await mobilePage.goto(`${baseUrl}/${hash}`, { waitUntil: 'networkidle' })
    await waitForRoute(mobilePage, canonicalId)
    const state = await mobilePage.evaluate((id) => ({
      innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      textLength: document.getElementById(id)?.innerText.trim().length || 0,
      placeholder: document.getElementById(id)?.classList.contains('performance-section-placeholder'),
    }), canonicalId)
    record(`mobile overflow ${hash}`, !state.placeholder && state.textLength > 20 && state.scrollWidth <= state.innerWidth + 1, state)
  }
  await mobileContext.close()

  const identityContext = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const identityPage = await identityContext.newPage()
  for (const [hash, canonicalId] of [['#professional-profile', 'professional-profile'], ['#about-the-creator', 'about-the-creator']]) {
    await identityPage.goto(`${baseUrl}/${hash}`, { waitUntil: 'networkidle' })
    await waitForRoute(identityPage, canonicalId)
    const text = await identityPage.locator(`#${canonicalId}`).innerText()
    record(`canonical identity ${hash}`, text.includes('黄先生') && text.includes('2488731102@qq.com') && (hash !== '#about-the-creator' || text.includes('Veiko_9029')) && forbiddenIdentity.every((value) => !text.includes(value)))
    if (hash === '#professional-profile') {
      record('D10.02 verified Professional Profile data',
        text.includes('所在地')
        && text.includes('邮箱')
        && text.includes('2488731102@qq.com')
        && text.includes('微信')
        && text.includes('Veiko_9029')
        && text.includes('可合作时间')
        && text.includes('随时')
        && text.includes('Adobe Photoshop')
        && text.includes('Clip Studio Paint')
        && !text.includes('电话')
        && !text.includes('手机')
        && forbiddenProfileData.every((value) => !text.includes(value)))
    }
  }
  await identityContext.close()

  const keyboardContext = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  for (const id of ['character-sheets', 'selected-works', 'additional-designs', 'professional-profile', 'about-the-creator']) {
    const keyboardPage = await keyboardContext.newPage()
    await keyboardPage.goto(`${baseUrl}/#contents`, { waitUntil: 'networkidle' })
    const entry = keyboardPage.locator(`.marlsa-directory-nav a[href="#${id}"]`)
    await entry.focus()
    await keyboardPage.keyboard.press('Enter')
    await waitForRoute(keyboardPage, id)
    const focusedChapter = await keyboardPage.evaluate(() => document.activeElement?.id)
    await keyboardPage.keyboard.press('Tab')
    const staysInChapter = await keyboardPage.evaluate((targetId) => {
      const chapter = document.getElementById(targetId)
      return chapter.contains(document.activeElement) || Boolean(chapter.nextElementSibling?.matches('.marlsa-chapter-return') && chapter.nextElementSibling.contains(document.activeElement))
    }, id)
    record(`keyboard focus follows directory link #${id}`, focusedChapter === id && staysInChapter, { focusedChapter, staysInChapter })
    await keyboardPage.close()
  }

  const viewerPage = await keyboardContext.newPage()
  await viewerPage.goto(`${baseUrl}/#portrait-studies`, { waitUntil: 'networkidle' })
  const viewerTrigger = viewerPage.locator('.marlsa-portrait-lead a')
  await viewerTrigger.focus()
  const originalScroll = await viewerPage.evaluate(() => window.scrollY)
  await viewerPage.keyboard.press('Enter')
  const artworkDialog = viewerPage.getByRole('dialog')
  const viewerImage = artworkDialog.locator('img')
  await viewerImage.waitFor()
  const fittedWidth = await viewerImage.evaluate((image) => image.width)
  await artworkDialog.getByRole('button', { name: '放大', exact: true }).click()
  const expandedWidth = await viewerImage.evaluate((image) => image.width)
  record('artwork viewer zoom', expandedWidth > fittedWidth, { expandedWidth, fittedWidth })
  await artworkDialog.getByRole('button', { name: '下一张' }).click()
  record('artwork viewer advances to the next original', await artworkDialog.getByRole('heading', { name: '白发肖像' }).isVisible())
  await viewerPage.keyboard.press('Escape')
  await artworkDialog.waitFor({ state: 'hidden' })
  const viewerRestored = await viewerTrigger.evaluate((trigger, scroll) =>
    document.activeElement === trigger && Math.abs(window.scrollY - scroll) < 3 && location.hash === '#portrait-studies', originalScroll)
  record('artwork viewer restores focus and reading position', viewerRestored)
  await keyboardContext.close()

  const lazyContext = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const lazyPage = await lazyContext.newPage()
  await lazyPage.goto(`${baseUrl}/`, { waitUntil: 'networkidle' })
  await lazyPage.evaluate(() => window.__portfolioEnsureSection?.('additional-designs'))
  await waitForRoute(lazyPage, 'additional-designs')
  record('lazy-mounted section becomes visible', await lazyPage.locator('#additional-designs').evaluate((node) => !node.classList.contains('performance-section-placeholder')))
  await lazyContext.close()
} finally {
  await browser.close()
}

const output = {
  generatedAt: new Date().toISOString(),
  suite: 'D10.01 R2 route, navigation, reduced-motion, responsive, and identity validation',
  baseUrl,
  pass: results.every((result) => result.pass),
  tests: results,
}

await writeFile(validationPath, `${JSON.stringify(output, null, 2)}\n`, 'utf8')
console.log(JSON.stringify({ pass: output.pass, tests: results.map(({ name, pass }) => ({ name, pass })) }, null, 2))
if (!output.pass) process.exitCode = 1
