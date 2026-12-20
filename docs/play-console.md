# Candy Bounce on Google Play

## Before publishing

- Confirm Coderschain is the correct provider, support@coderschain.com accepts mail, and the contact, support-message retention and effective date in the policy are accurate. Check relevant child privacy laws in the markets you select.
- Deploy the Coderschain Next.js changes. Open https://www.coderschain.com/candybounce/privacy signed out on a phone. Confirm the page loads without authentication, geographic restrictions or a download. Enter the URL in Play Console only after it is live. Check Settings → Privacy on the installed release with airplane mode enabled.
- The in-game source is src/game/privacy.json. Keep the Coderschain copy at src/app/(public)/candybounce/privacy/policy.json identical. Run npm run privacy to regenerate the standalone HTML fallback. Only the Next.js page needs to be deployed.
- Review the signed Android App Bundle's merged permissions, native SDKs, network requests and backup behavior before declaring what leaves the device. Test the release independently of Expo Go. Check startup, gameplay, settings and backgrounding. Confirm no advertising ID access, ads, tracking or unexpected telemetry. Recheck if SDKs change.
- Verify the final package identifier com.candybounce.game, version, original launcher artwork, signing credentials, store screenshots and support details before the first upload. Save signing keys securely.

## App content

- Select Game → Puzzle if that describes the listing. State no ads, no sign-in and no purchases for the current game. Explain that levels unlock through play. Complete the IARC questionnaire accurately. Google assigns ratings.
- Select the ages the game was actually designed for. The artwork and tutorial appeal to children. If targeting children, review the Families requirements for content, SDKs, identifiers and data practices. Do not declare adults only to bypass this review.
- Complete Data safety even if nothing is collected. The source shows local scores, preferences, hint and tutorial flags. On-device processing alone is not collection under the form. Only declare no collection or sharing after confirming this for every shipped SDK and build. No account creation is present.
- Candy Bounce has no social, dating or anonymous chat features. Google's separate Child Safety Standards declaration does not appear to apply. The policy includes family information and a contact for safety concerns.
- If Play Console requires closed testing for a personal account created after 13 November 2023, keep at least 12 testers continuously opted in for 14 days before applying for production access. Record actual feedback and fixes.

## Google guidance

[App review checklist](https://support.google.com/googleplay/android-developer/answer/9859455) · [Privacy policy](https://support.google.com/googleplay/android-developer/answer/10144311) · [Data safety](https://support.google.com/googleplay/android-developer/answer/10787469) · [Families](https://support.google.com/googleplay/android-developer/answer/9893335) · [Child Safety Standards scope](https://support.google.com/googleplay/android-developer/answer/14747720) · [Testing requirements](https://support.google.com/googleplay/android-developer/answer/14151465)
