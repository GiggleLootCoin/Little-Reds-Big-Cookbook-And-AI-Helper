# Private live-web search setup (Android-friendly)

The cookbook's public GitHub Pages site cannot safely store a shared API key. This optional Google Apps Script gateway keeps the Tavily key on Google's servers and gives the cookbook real search results plus extracted webpage text.

## What is needed
- A Google account.
- A free Tavily Researcher account/API key: https://www.tavily.com/
- About 10 minutes in your Android browser.

Tavily currently lists 1,000 free API credits per month with no credit card required. The gateway limits itself to 25 searches per day. Each search uses a basic search request and may use additional credits to extract up to two pages. Free quotas and provider terms can change.

## Set it up on Android
1. Open https://script.google.com/ in your browser and sign in.
2. Tap **New project**.
3. Open the file named **Code.gs**, remove its sample code, and paste the complete contents of the adjacent `Code.gs` file from this repository.
4. In the Apps Script editor, open **Project Settings** (gear icon). Under **Script Properties**, add:
   - Property: `TAVILY_API_KEY`
   - Value: your Tavily API key
   Save the property. Do not paste the key into the cookbook website or a chat.
5. Return to the editor and choose **Deploy → New deployment**.
6. Select the gear/type menu and choose **Web app**.
7. Set **Execute as** to **Me**. Set access to **Anyone** (or the broadest option Google makes available to you).
8. Tap **Deploy** and approve Google's permission request.
9. Copy the deployed web-app URL. It must end in `/exec`.
10. Open the cookbook, go to **AI Companion → Live Web Search Connection**, paste the URL, and tap **SAVE SEARCH CONNECTION**.

## Test it
Ask the companion: **Search the web for the latest NASA Artemis programme update and give me the source links.**

The answer should show source links. The companion will say when the private search service is unavailable instead of inventing a search.

## Security and limits
- The Tavily key remains in Apps Script Script Properties, not in the public website code or browser storage.
- The deployed endpoint is publicly callable, so the script enforces a shared limit of 25 searches per UTC day. Anyone who gets the endpoint URL could use some of that allowance. If the URL is shared widely, disable or redeploy the script.
- The free Tavily allowance is limited, not unlimited. The gateway stops at its daily safety cap, and Tavily may change its quota.
- This gateway is owned by the Google account that deploys it. The site creator cannot deploy it or authorize it inside someone else's Google account.
- Search and extraction depend on Tavily's service and the target websites. Some pages block extraction or require sign-in.
