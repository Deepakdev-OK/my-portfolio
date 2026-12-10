// Creates one shared Supabase client. Returns null if config is not filled in yet.
(function () {
  const c = window.APP_CONFIG;
  const ready = c && c.SUPABASE_URL.startsWith("http") && !c.SUPABASE_ANON_KEY.startsWith("YOUR_");
  window.sb = ready ? window.supabase.createClient(c.SUPABASE_URL, c.SUPABASE_ANON_KEY) : null;
})();
