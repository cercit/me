/* Google Tag Manager for the sites served under samsm.vercel.app/<site>/ (main pages load it inline). */
(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-PLPQ33M5');

/* "Chat with Sameer" on every sub-site too: load the same widget the main pages use, once the page is ready.
   Main pages load ask.js themselves (and not this file); the check below stops a second copy anyway. */
(function(d){function go(){if(d.getElementById('cws-host')||d.querySelector('script[src*="/assets/ask.js"]'))return;var s=d.createElement('script');s.defer=true;s.src='https://samsm.vercel.app/assets/ask.js?v=41';d.body.appendChild(s);}if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',go);else go();})(document);
