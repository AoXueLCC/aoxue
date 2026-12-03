(() => {
  const container = document.getElementById('amap');
  if (!container) return;

  const fallback = document.getElementById('mapFallback');
  const cfg = window.AOXUE_MAP_CONFIG || {};
  const markers = Array.isArray(cfg.markers) ? cfg.markers : [];

  const showFallback = () => {
    if (fallback) fallback.classList.remove('is-hidden');
    container.classList.remove('is-ready');
  };

  if (!cfg.key) {
    showFallback();
    return;
  }

  if (cfg.securityJsCode) {
    window._AMapSecurityConfig = { securityJsCode: cfg.securityJsCode };
  }

  const script = document.createElement('script');
  script.src = 'https://webapi.amap.com/maps?v=1.4.15&key=' + encodeURIComponent(cfg.key);
  script.async = true;
  script.onerror = showFallback;
  script.onload = () => {
    if (!window.AMap) {
      showFallback();
      return;
    }

    try {
      const map = new AMap.Map('amap', {
        zoom: cfg.zoom || 11,
        center: cfg.center || [104.07, 30.6],
        viewMode: '2D'
      });

      const overlays = [];
      let pending = markers.filter((item) => !Array.isArray(item.position)).length;
      let geocoder = null;

      const finish = () => {
        try {
          if (overlays.length) map.setFitView(overlays, false, [70, 70, 70, 70]);
        } catch (error) {
          /* keep the map usable even if fitView is unavailable */
        }
        container.classList.add('is-ready');
        if (fallback) fallback.classList.add('is-hidden');
      };

      const addMarker = (item, position) => {
        const marker = new AMap.Marker({
          position,
          map,
          title: item.name,
          label: {
            content: '<div class="amap-label">' + item.name + '</div>',
            offset: new AMap.Pixel(0, -34)
          }
        });

        if (typeof AMap.InfoWindow === 'function') {
          const info = new AMap.InfoWindow({
            content: '<div class="amap-info"><strong>' + item.name + '</strong><span>' + item.address + '</span></div>',
            offset: new AMap.Pixel(0, -34)
          });
          marker.on('click', () => info.open(map, position));
        }
        overlays.push(marker);
      };

      markers.forEach((item) => {
        if (Array.isArray(item.position)) {
          try {
            addMarker(item, item.position);
          } catch (error) {
            /* one bad marker should not break the map */
          }
          return;
        }

        if (typeof AMap.Geocoder !== 'function') {
          pending -= 1;
          if (pending === 0) finish();
          return;
        }
        geocoder = geocoder || new AMap.Geocoder({ city: '成都' });
        geocoder.getLocation(item.address, (status, result) => {
          pending -= 1;
          if (status === 'complete' && result.geocodes && result.geocodes.length) {
            addMarker(item, result.geocodes[0].location);
          }
          if (pending === 0) finish();
        });
      });

      if (!markers.length || pending === 0) finish();
    } catch (error) {
      showFallback();
    }
  };

  document.head.appendChild(script);
})();
