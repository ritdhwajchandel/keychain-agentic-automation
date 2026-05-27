import { chromium } from "playwright";
import * as fs from "fs";
import * as path from "path";

const BASE_URL = process.env.UI_BASE_URL || "https://uat-os.keychain.com";

async function main() {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();
  const sessionFile = "session-uat-test-os.json";
  
  if (fs.existsSync(sessionFile)) {
    const cookies = JSON.parse(fs.readFileSync(sessionFile, "utf-8"));
    await page.context().addCookies(cookies);
  }
  
  await page.goto(`${BASE_URL}/purchasing/orders`, { waitUntil: "networkidle" });
  
  // Take screenshot
  await page.screenshot({ path: "intermediate/purchase-order-journey/logs/debug_page.png", fullPage: true });
  
  // Save HTML
  const html = await page.content();
  fs.writeFileSync("intermediate/purchase-order-journey/logs/debug_page.html", html);
  
  // Get all data-testid elements
  const testIds = await page.evaluate(() => {
    return Array.from(document.querySelectorAll("[data-testid]")).map(el => el.getAttribute("data-testid"));
  });
  
  console.log("Data-testid elements found:", testIds);
  
  // Look for vendor search patterns
  const vendorElements = await page.evaluate(() => {
    const elements: any = {};
    
    // Search for vendor in various ways
    document.querySelectorAll("input").forEach((el, i) => {
      if (el.placeholder?.toLowerCase().includes("vendor") || el.id?.includes("vendor")) {
        elements[`input_${i}`] = {
          placeholder: el.placeholder,
          id: el.id,
          name: el.name,
          type: el.type,
          testid: el.getAttribute("data-testid")
        };
      }
    });
    
    // Search for selects
    document.querySelectorAll("select").forEach((el, i) => {
      if (el.getAttribute("aria-label")?.includes("vendor") || el.id?.includes("vendor")) {
        elements[`select_${i}`] = {
          id: el.id,
          label: el.getAttribute("aria-label"),
          testid: el.getAttribute("data-testid")
        };
      }
    });
    
    return elements;
  });
  
  console.log("Vendor-related elements:", JSON.stringify(vendorElements, null, 2));
  
  await browser.close();
}

main().catch(console.error);
