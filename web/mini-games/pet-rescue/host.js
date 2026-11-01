export function connectHost() {
  return new Promise(resolve => {
    let config, notifyPause = () => {}, notifySave = () => {}, lastActive = false;
    const announce = () => parent.postMessage({ type: 'pet-rescue:ready' }, '*');
    const interval = setInterval(announce, 400);
    addEventListener('message', event => {
      if (event.source !== parent || !event.data || typeof event.data !== 'object') return;
      const message = event.data;
      if (!config && message.type === 'pet-rescue:init' && typeof message.token === 'string' && message.token.length > 8 && message.messages && message.progress) {
        config = { ...message, paused: false,
          send: data => parent.postMessage({ ...data, token: message.token }, '*'),
          active: active => { if (active !== lastActive) { lastActive = active; config.send({ type: 'pet-rescue:state', active }); } },
          onPause: callback => { notifyPause = callback; },
          onSaveStatus: callback => { notifySave = callback; callback(config.saveStatus || 'local'); } };
        clearInterval(interval); resolve(config);
      } else if (config && message.type === 'pet-rescue:pause' && message.token === config.token && typeof message.paused === 'boolean') {
        config.paused = message.paused; notifyPause();
      } else if (config && message.type === 'pet-rescue:save-status' && message.token === config.token && ['local', 'syncing', 'saved', 'offline', 'unsaved'].includes(message.status)) {
        config.saveStatus = message.status; notifySave(message.status);
      }
    });
    announce();
  });
}
