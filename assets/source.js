// Preserve approved campaign labels on local guide links without carrying free text.
(function () {
  const allowed = {
    utm_source: ['google','facebook','instagram','meta','postcard','email','gbp'],
    utm_medium: ['cpc','paid_social','direct_mail','organic','email'],
    utm_content: ['counter_a','guide_b','tampa_01','orlando_01','search','profile','first_touch','visit_prep','story'],
    utm_campaign: ['bath_plan'], preview: ['events'], market: ['tampa','orlando']
  };
  const src = new URLSearchParams(location.search);
  const query = new URLSearchParams();
  for(const [key, values] of Object.entries(allowed)){
    if(values.includes(src.get(key)))query.set(key,src.get(key));
  }
  if(!query.has('market')){
    const city = location.pathname.match(/\/(tampa|orlando)\.html$/);
    if(city)query.set('market',city[1]);
  }
  if(!query.toString())return;
  document.querySelectorAll('a[href]').forEach(a=>{
    const href=a.getAttribute('href');
    if(!/^(index|orlando|tampa)\.html(#planner)?$/.test(href))return;
    const next=new URL(href,location.href);
    next.search=query.toString();
    a.href=next.href;
  });
})();
