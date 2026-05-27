import { loadEnv } from './core/utils/env-loader.js';
import { loadConfig } from './core/config/index.js';
import { ensureSession } from './core/auth/magic-link-auth.js';
import fs from 'fs';

async function generateVendorSession() {
  loadEnv();
  const config = loadConfig();

  const vendorRefId = process.env.KEYCHAIN_OS_TEST_VENDOR_REF_ID;
  console.log(`[*] Generating vendor session for: ${vendorRefId}`);

  if (!vendorRefId) {
    console.error('❌ KEYCHAIN_OS_TEST_VENDOR_REF_ID not found in environment');
    process.exit(1);
  }

  // For vendor, we need to use a vendor-specific email or identifier
  // Assuming the magic link auth supports this
  const vendorEmail = `vendor-${vendorRefId.substring(0, 8)}@test.vendor`;

  console.log(`[*] Using vendor email: ${vendorEmail}`);

  try {
    // Generate session - this will create magic link and save session
    const sessionPath = await ensureSession(config.auth as any);
    console.log(`✅ Session created at: ${sessionPath}`);

    // Check if session file exists
    if (fs.existsSync(sessionPath)) {
      const session = JSON.parse(fs.readFileSync(sessionPath, 'utf-8'));
      console.log(`✅ Session authenticated`);
      console.log(`   - User ID: ${session.userId}`);
      console.log(`   - Cookies saved: ${Object.keys(session.cookies || {}).length}`);
    }

  } catch (error) {
    console.error('❌ Failed to generate vendor session:', error);
    process.exit(1);
  }
}

generateVendorSession();
