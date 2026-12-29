# Chat and pricing review for Fix Auto Vacaville

Share this private page with the client. The link needs the `CLIENT_REVIEW_KEY` from the server `.env`:

**Local:** http://localhost:3001/client-review?key=CLIENT_REVIEW_KEY  
**Live site, after deploy:** https://fixautovacaville.com/client-review?key=CLIENT_REVIEW_KEY

The page is private and not indexed. Search engines are told not to index or follow it, it is left out of the sitemap, and a visit without the private key or a staff login gets a not-found page. After the key is accepted, the browser keeps access so the client can reopen `/client-review`. The client fills in the boxes and clicks **Send review**. Saved answers stay on that page after a refresh, and you can read them in admin under **Chat review**. Each saved field shows the date it was last changed.

## What the client will see

1. How the chat handles prices today
2. Prices already on the General Price list, ready to confirm or correct
3. The 16 website services, with a blank for the price the chat should use
4. The 3 questions the chat currently asks for each service
5. The FAQ questions and answers already on each service page, with editable answers marked when changed
6. Space for extra notes

## How chat prices work now

- If the customer asks for a price and that service is on the General Price list, the chat shows that posted price.
- If the service is not on the list, the chat says pricing depends on the vehicle, offers to take the request, or gives (707) 898-7313.
- The chat does not show the full price list.

## Posted prices the chat can quote

From `General Price list.docx`, updated 2/1/2026, with the client review corrections of 12/24/2026. Amounts are base prices without cert and tax, plus a 3.5% service fee. At the client's request, the chat does not mention fees, tax, or storage.

| Service | Posted price |
|---------|--------------|
| Diagnostic | $165+ |
| A/C recharge | $110+ |
| Wheel alignment | $105+ |
| New tires | $65+ |
| Tire balance only | $15+ |
| Tire mount and balance | $25+ |
| Tire rotation / with service | $35/25 |
| Oil change, regular | $85+ |
| Brake job | $175+ |
| New battery | $125+ |
| Smog inspection | $65+8.25 |
| Safety check | $350 |
| Vehicle detail | $225+ |

The chat does not quote labor rates, paint and materials, or a minimum service charge. For towing it says to ask for a discounted local tow-in with repairs.

Website services with no posted price, such as suspension, transmission, and collision, use the call or request reply until the client provides a price.
