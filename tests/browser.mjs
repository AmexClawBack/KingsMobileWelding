import { chromium } from 'playwright'
import fs from 'node:fs'
export const executablePath = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].find((p) => p && fs.existsSync(p))
export const launch = () => chromium.launch({ executablePath, headless: true })
