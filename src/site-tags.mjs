export const localBusiness = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  name: 'Used Engine Inc',
  url: 'https://usedengines.us/',
  logo: 'https://usedengines.us/images/logo.png',
  description: 'Buy used engines & transmissions for sale at Used Engines Inc., one of the largest inventories in the USA. Get free shipping on used motors and transmissions',
  telephone: '+1-800-518-9776',
  address: {
    '@type': 'PostalAddress',
    streetAddress: '5444 Westheimer Rd Ste 1000',
    addressLocality: 'Houston',
    addressRegion: 'TX',
    postalCode: '77056',
    addressCountry: 'US'
  },
  aggregateRating: {
    '@type': 'AggregateRating',
    ratingValue: '4.5',
    reviewCount: '732',
    bestRating: '5',
    worstRating: '1'
  },
  review: [
    {
      '@type': 'Review',
      author: {'@type': 'Person', name: 'Abraham Zavaa'},
      reviewRating: {'@type': 'Rating', ratingValue: '5', bestRating: '5'},
      reviewBody: 'Good parts, first time ordering, had a pleasant experience.. everything checked my box list! from the service to the delivery, thank you guys for putting in the work! And making sure parts are clean & worthy ! I\'ll be back!'
    },
    {
      '@type': 'Review',
      author: {'@type': 'Person', name: 'Ernesto Cornejo'},
      reviewRating: {'@type': 'Rating', ratingValue: '5', bestRating: '5'},
      reviewBody: 'Quality parts, excellent customer service...'
    }
  ],
  sameAs: [
    'https://www.facebook.com/usedenginesinc',
    'https://www.instagram.com/usedenginesinc/',
    'https://www.linkedin.com/company/used-engines-inc'
  ],
  subOrganization: {
    '@type': 'LocalBusiness',
    name: 'Used Engines Transmissions Store',
    url: 'https://www.usedengines-transmissions.com',
    description: 'Dedicated online store for purchasing used engines and transmissions.',
    telephone: '+1-800-518-9776',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '5444 Westheimer Rd Ste 1000',
      addressLocality: 'Houston',
      addressRegion: 'TX',
      postalCode: '77056',
      addressCountry: 'US'
    }
  }
};

export const headTags = () => `<meta name="google-site-verification" content="uWYLVwxexX5fnDxMH1qijD8XLvWZc7_okMl_JS0TCkU"><meta name="facebook-domain-verification" content="4slx5hvj3tfwcl7iflm1pr92pcsqfc"><script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-PGDHZ8C4');</script><script async src="https://www.googletagmanager.com/gtag/js?id=G-644X2NYC32"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-644X2NYC32');</script><script>var Tawk_API=Tawk_API||{},Tawk_LoadStart=new Date();(function(){var s1=document.createElement('script'),s0=document.getElementsByTagName('script')[0];s1.async=true;s1.src='https://embed.tawk.to/5d1e5f8722d70e36c2a43373/default';s1.charset='UTF-8';s1.setAttribute('crossorigin','*');s0.parentNode.insertBefore(s1,s0);})();</script><script>(function(h,o,t,j,a,r){h.hj=h.hj||function(){(h.hj.q=h.hj.q||[]).push(arguments)};h._hjSettings={hjid:2640440,hjsv:6};a=o.getElementsByTagName('head')[0];r=o.createElement('script');r.async=1;r.src=t+h._hjSettings.hjid+j+h._hjSettings.hjsv;a.appendChild(r);})(window,document,'https://static.hotjar.com/c/hotjar-','.js?sv=');</script><script>(function(w,d,t,u,o){w[u]=w[u]||[],o.ts=(new Date).getTime();var n=d.createElement(t);n.src='https://bat.bing.net/bat.js?ti='+o.ti+('uetq'!=u?'&q='+u:''),n.async=1,n.onload=n.onreadystatechange=function(){var s=this.readyState;s&&'loaded'!==s&&'complete'!==s||(o.q=w[u],w[u]=new UET(o),w[u].push('pageLoad'),n.onload=n.onreadystatechange=null)};var i=d.getElementsByTagName(t)[0];i.parentNode.insertBefore(n,i);})(window,document,'script','uetq',{ti:'343005342',enableAutoSpaTracking:true});</script>`;

export const bodyTags = () => `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=GTM-PGDHZ8C4" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>`;

export const footerTags = () => `<script async src="https://widget.trustpilot.com/bootstrap/v5/tp.widget.bootstrap.min.js"></script><script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','1125981481463411');fbq('track','PageView');</script><noscript><img height="1" width="1" style="display:none" alt="" src="https://www.facebook.com/tr?id=1125981481463411&ev=PageView&noscript=1"></noscript><div class="wrap footer-badges" style="display:flex;flex-wrap:wrap;gap:18px;align-items:center;padding:0 0 24px"><div class="trustpilot-widget" data-locale="en-US" data-template-id="53aa8807dec7e10d38f59f32" data-businessunit-id="5e0b28a7cd2e63000187a1c0" data-style-width="100%" data-style-height="96px" data-theme="dark"><a href="https://www.trustpilot.com/review/usedengines.us" target="_blank" rel="noopener">Trustpilot</a></div><a href="https://www.dmca.com/Protection/Status.aspx?ID=bf64017f-a007-40d1-8b6f-93932b08e4de" title="DMCA.com Protection Status" target="_blank" rel="noopener"><img src="https://images.dmca.com/Badges/dmca_protected_sml_120n.png?ID=d28fc1b3-10f9-454c-b1bb-68c0cb336b30" alt="DMCA.com Protection Status" width="120" height="24"></a><div class="AuthorizeNetSeal"><script>var ANS_customer_id="3825aec1-5da2-41e8-86f7-0eb269519e17";</script><script src="https://verify.authorize.net/anetseal/seal.js"></script></div></div>`;
