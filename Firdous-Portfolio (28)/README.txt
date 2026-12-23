MUHAMMED FIRDOUS CH - PORTFOLIO WEBSITE
=======================================

Open index.html in a browser to preview. No build step or backend needed.
The site works on GitHub Pages: upload all files, keeping index.html in the
root, then enable Pages in the repository settings.

Bootstrap 5 and the fonts (Anton, Inter) are bundled in the ZIP, so the site
also works offline.


HOW TO REPLACE IMAGES
---------------------
Rename your own PNG to the exact filename below and overwrite the file in the
"images" folder. No code changes needed. All images must be PNG.

File               Recommended size (px)   Notes
-----------------  ----------------------  ---------------------------------
image1.png         900 x 1100              Hero portrait. Best as a cut-out
                                           with a TRANSPARENT background so the
                                           headline shows behind and around you
                                           (black-and-white looks closest to the
                                           reference design).
image2.png         800 x 1000              About photo (4:5, any background).
project1.png       1200 x 750              Project previews (3:2).
project2.png
project3.png
project4.png
project5.png
project6.png
project7.png
certificate1.png   1000 x 700              Certificate previews (10:7):
certificate2.png                             certificate1 = Google Ads
certificate3.png                             certificate2 = HubSpot
certificate4.png                             certificate3 = Google Analytics
certificate5.png                             certificate4 = IPCS Global, Kannur
certificate6.png                             certificate5 = BDOT Academy
                                             certificate6 = BliZ
                                           (current images are provided logos;
                                           replace with certificate scans anytime)
image3.png         900 x 900 (max)         Education section emblem (transparent PNG works best).
logo.png           ~ 600 x 525 (any ratio)  Transparent background; shown in the nav and footer.
favicon.png        128 x 128               Square browser-tab icon.
resume.pdf         -                       Replace the placeholder with your
                                           own resume (same filename).

Images keep their proportions: photos are cropped to fit their frames
(object-fit), never stretched. Using the recommended sizes avoids cropping.


THINGS TO EDIT IN index.html
----------------------------
1. Projects: each project is a link (search for class="project-card").
   Change href="#" to your project URL and edit the title and type text.
   Seven projects are shown (Ezrehyn Dreams, Nooty Liode, Bara'ah, Tech Vision, Bdot Marketing Academy, Nexa Docs, Fareej Eshafqan). Clicking a card with href="#" opens a large preview; replace "#" with a URL to link out instead.
2. LinkedIn: the link currently points to https://www.linkedin.com.
   Replace it with your profile URL (search "linkedin.com").
3. Education / Experience: add dates or details if you wish.

COLOURS
-------
All main colours are CSS variables at the top of css/style.css
(--primary, --secondary, --bg, --surface, --text, --muted, --line).

FILE STRUCTURE
--------------
index.html
services.html         (SEO, Social Media, Paid Ads, Content, Design - edit text here)
resume.pdf
css/style.css          (your styles; colours at the top)
css/vendor/            (Bootstrap 5)
js/main.js             (your scripts)
js/vendor/             (Bootstrap 5)
fonts/                 (Anton, Inter)
images/                (all PNG)
README.txt


ANIMATIONS
----------
js/bird.js       The little bird that perches on a heading in each section and flies to
                 the next one as you scroll (GSAP + ScrollTrigger). Edit the TARGETS list
                 at the top to change where it lands.
js/scroll-fx.js  Scroll entrances for each section (progress bar, photo unveil, timeline
                 line drawing, skill cards popping, project/certificate cards, etc.).
Both respect "reduce motion" settings: the bird then stays on the D and the
section animations are skipped.
