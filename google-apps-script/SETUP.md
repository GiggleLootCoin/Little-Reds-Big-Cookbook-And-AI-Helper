# Gemini Google Search connection

This connects the existing cookbook companion to Gemini's built-in Google Search grounding. The Gemini key stays in Google Apps Script Script Properties and is never committed to this repository.

## 1. Create the private key setting

1. Open https://script.google.com/home and create a new standalone Apps Script project.
2. Open **Project Settings** (gear icon).
3. Under **Script Properties**, add:
   - Property: `GEMINI_API_KEY`
   - Value: your Gemini API key
4. Save. Do not paste the key into this repository or into the cookbook website.

## 2. Add the backend

1. Open the Apps Script editor's `Code.gs`.
2. Replace its contents with the complete contents of this folder's `Code.gs`.
3. Save the project.

## 3. Deploy the web app

1. Select **Deploy → New deployment**.
2. Choose **Web app**.
3. Set **Execute as** to **Me**.
4. Set access to **Anyone** so the cookbook can call it without each visitor authorising your Google account.
5. Deploy and approve Google's permission prompt.
6. Copy the deployment URL ending in `/exec`.
7. Open that URL in a browser. It should return a small JSON status response.

The endpoint is public, so the script includes a shared daily request cap. This is a basic quota guard, not strong per-person authentication; anyone who discovers the endpoint can use the shared allowance. Keep the Gemini key restricted to the Generative Language API in Google AI Studio where available, and monitor usage.

## 4. Connect the cookbook

Open `src/gemini-config.ts` in this repository and replace the empty string in `GEMINI_SEARCH_ENDPOINT` with the deployed `/exec` URL. Commit the change to `main`. GitHub Pages will rebuild the existing cookbook.

The browser sends the request as `text/plain` to avoid a CORS preflight, and follows Google's Content Service redirect. The Gemini key is never sent to the browser.

## 5. Verify

Ask the companion a question that clearly needs current information, such as a current product release or a recent public announcement. A grounded response should include a **Sources** list with clickable links. Ordinary chat continues through the existing AI providers if the Gemini endpoint is not configured or unavailable.

## Notes

- Gemini decides when Google Search is useful; not every conversational reply needs a search.
- The Apps Script endpoint is a shared service for all visitors. The default cap is 100 requests per UTC day, not 100 per visitor.
- Google controls Gemini model availability, quotas and any applicable grounding charges. This setup does not promise unlimited free search.
