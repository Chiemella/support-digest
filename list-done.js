// Runs only after Telegram accepted the digest, so a failed send is tried again next time.
return $('Build digest').first().json.ids.map(id => ({ json: { id } }));
