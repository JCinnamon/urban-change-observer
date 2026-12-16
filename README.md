# urban-change-observer — Urban Change Observer

A browser-based tool for conducting systematic visual audits of urban change.
Supports structured data collection on urban features using multitemporal street view imagery.

**[Live →](https://www.jonathancinnamon.com/urban-change-observer/)**

---

## Features

- Integrated google street view panoramic viewer
- Structured audit form with fields for observer ID, imagery date, feature type, change type, and estimated year of change. Download data with location (lat/lon coordinates)
- Address search to navigate to any location
- Designed for systematic data collection across multiple sites

## Usage

Open the tool in a browser. Search for an address or navigate the map to your target location. Complete the audit form fields for each site. Download as CSV file. No account or installation required.

## Saving to Google Sheets (optional)

The tool can also save each observation to a Google Sheet. Each audit module gets its own tab. If an observation is edited, its row is updated.

1. Open your Google Sheet. Go to **Extensions → Apps Script**.
2. Replace the code there with the code in [`apps-script/Code.gs`](apps-script/Code.gs). Save.
3. Click **Deploy → New deployment**. Choose **Web app**. Set **Execute as: Me** and **Who has access: Anyone**. Click **Deploy** and allow access.
4. Copy the web app URL. Paste it as `SHEETS_WEBHOOK_URL` near the top of `index.html`.

To update the script later, use **Deploy → Manage deployments**, click the pencil, pick **New version**, and click **Deploy**. This keeps the same URL.

To check it's running, open the web app URL in a browser. You should see "Virtual Street Audit logger is running."

## License

MIT. Free to use and adapt with attribution.

---

*Jonathan Cinnamon · [jonathancinnamon.com](https://www.jonathancinnamon.com) · UBC Okanagan *
