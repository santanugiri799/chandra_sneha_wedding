# চন্দ্র ও স্নেহা — শুভ বিবাহোৎসব

A Bengali wedding invitation website created for **চন্দ্র (Chandra) ও স্নেহা (Sneha)**. The website presents the couple's wedding details in a traditional Bengali-inspired design and invites family members and guests to view the schedule, find the venue, RSVP, and share blessings.

## ✨ Features

- Wedding hero section with the couple's names, portrait, invitation message, and quick navigation.
- Traditional Bengali wedding theme with maroon, gold, floral, and decorative elements.
- Wedding countdown to the auspicious wedding time.
- Couple's story section with images and relationship milestones.
- Wedding event schedule for ceremonies and auspicious timings.
- Photo gallery with an image lightbox.
- Venue section with an embedded Google Map and a Google Maps link.
- RSVP form for guests to share their name and attendance response.
- Wishes and blessings form with suggested messages and guest categories.
- Interactive effects, including reveal animations, falling flower/petal effects, toast notifications, and a back-to-top control.
- Audio toggle for wedding music, when the corresponding audio asset and JavaScript behavior are configured.
- Responsive layout intended for desktop, tablet, and mobile screens.
- Bengali favicon referenced from `assets/images/favicon.svg`.

## 🧰 Technologies

- HTML5
- CSS3
- JavaScript
- Google Fonts: Cormorant Garamond, Great Vibes, and Montserrat
- Font Awesome 6.4.0
- Google Maps embed

No frontend framework or package manager is required for the static website.

## 📁 Project Structure

The following structure reflects the asset paths referenced by the website. Keep filenames and folder names consistent with the references in `index.html` and `assets/js/script.js`.

```text
wedding-invitation/
├── index.html
└── assets/
    ├── css/
    │   └── styles.css
    ├── js/
    │   └── script.js
    └── images/
        ├── favicon.svg
        ├── hero-bg.jpg
        ├── bride.png
        ├── First Meeting.png
        ├── propose.png
        └── ...other gallery and wedding images
```

> If your local project uses a different HTML filename or additional asset folders, update this example to match your actual directory.

## 🚀 Run the Project Locally

### Option 1: VS Code Live Server

1. Open the project folder in Visual Studio Code.
2. Make sure the `assets` folder is in the same directory as `index.html`.
3. Install the **Live Server** extension if it is not already installed.
4. Right-click `index.html`.
5. Select **Open with Live Server**.

### Option 2: Python local server

If Python is installed, open a terminal in the project directory and run:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

## 🖼️ Assets and Customization

- Replace images inside `assets/images/` while keeping the filenames referenced in the HTML, or update the corresponding image paths in `index.html`.
- Update wedding dates, ceremony timings, venue details, and invitation text in `index.html`.
- The countdown date is configured through the `data-wedding-date` attribute on the countdown section. Keep it aligned with the actual wedding date and time.
- Update the Google Maps query and embedded map URL in the location section if the venue changes.
- Customize colors, typography, spacing, and responsive behavior in `assets/css/styles.css`.
- Add or modify interactions in `assets/js/script.js`.
- The favicon is linked as `assets/images/favicon.svg` in the HTML `<head>`.

## 📝 Important Notes

- This is a **frontend website**. The HTML contains RSVP and blessings forms, but their presence does not by itself guarantee that submissions are stored or delivered.
- To collect responses, connect the forms in `assets/js/script.js` to a backend, database, or form service and configure the required endpoint. Do not put private API keys or database credentials in frontend JavaScript.
- The audio button requires a valid audio file and corresponding playback logic in `assets/js/script.js`.
- Google Fonts, Font Awesome, and Google Maps are loaded from external services, so an internet connection is needed for those resources.
- Before publishing, test the site on mobile devices and verify image paths, map details, countdown timing, and form submission behavior.

## 🌐 Deployment

You can deploy this static website to any hosting provider that serves HTML, CSS, JavaScript, and image files.

1. Upload `index.html` and the complete `assets/` directory.
2. Preserve the folder structure and filenames.
3. Configure the hosting provider's document root to the folder containing `index.html`.
4. Open the live website and test all sections and interactions.

## 💝 Credits

Made with love for the wedding celebration of **চন্দ্র ও স্নেহা**.

---

**শুভ বিবাহ • ভালোবাসা • নতুন পথচলা**
