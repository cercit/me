/* Google Tag Manager for the sites served under samsm.vercel.app/<site>/ (main pages load it inline).
   "Don't count me" on /analytics/ sets sm-off, and the owner's browser has sm-owner: then neither Google nor the site's own counter starts. */
(function(w,d,s,l,i){try{if(localStorage.getItem('sm-off')||localStorage.getItem('sm-owner'))return}catch(e){}w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-PLPQ33M5');

/* "Chat with Sameer" on every sub-site too: load the same widget the main pages use, once the page is ready.
   Main pages load ask.js themselves (and not this file); the check below stops a second copy anyway. */
(function(d){function go(){if(d.getElementById('cws-host')||d.querySelector('script[src*="/assets/ask.js"]'))return;var s=d.createElement('script');s.defer=true;s.src='https://samsm.vercel.app/assets/ask.js';d.body.appendChild(s);}if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',go);else go();})(document);

/* The site's own counter (count.js): what happens, not who does it. */
(function(d){var s=d.createElement('script');s.async=true;s.src='https://samsm.vercel.app/assets/count.js';d.head.appendChild(s);})(document);

/* Credit on copy (credit.js): copied text carries the author and the link. Nothing shows on the page. */
(function(d){var s=d.createElement('script');s.async=true;s.src='https://samsm.vercel.app/assets/credit.js';d.head.appendChild(s);})(document);
