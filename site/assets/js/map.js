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
  script.src = 'https://webapi.amap.com/maps?v=2.0&key=' + encodeURIComponent(cfg.key)
    + '&plugin=AMap.Scale,AMap.ToolBar,AMap.Geocoder,AMap.InfoWindow,AMap.Marker';
  script.async = true;
  script.onerror = showFallback;
  script.onload = () => {
    if (!window.AMap) {
      showFallback();
      return;
    }

    const map = new AMap.Map('amap', {
      zoom: cfg.zoom || 11,
      center: cfg.center || [104.07, 30.6],
      viewMode: '2D',
      mapStyle: 'amap://styles/whitesmoke'
    });

    map.addControl(new AMap.Scale());

    const geocoder = new AMap.Geocoder({ city: '成都' });
    const overlays = [];
    let pending = markers.filter((item) => !Array.isArray(item.position)).length;

    const finish = () => {
      if (overlays.length) {
        map.setFitView(overlays, false, [70, 70, 70, 70]);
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
      const info = new AMap.InfoWindow({
        content: '<div class="amap-info"><strong>' + item.name + '</strong><span>' + item.address + '</span></div>',
        offset: new AMap.Pixel(0, -34)
      });
      marker.on('click', () => info.open(map, position));
      overlays.push(marker);
    };

    markers.forEach((item) => {
      if (Array.isArray(item.position)) {
        addMarker(item, item.position);
        return;
      }
      geocoder.getLocation(item.address, (status, result) => {
        pending -= 1;
        if (status === 'complete' && result.geocodes && result.geocodes.length) {
          addMarker(item, result.geocodes[0].location);
        }
        if (pending === 0) finish();
      });
    });

    if (!markers.length || pending === 0) finish();
  };

  document.head.appendChild(script);
})();
