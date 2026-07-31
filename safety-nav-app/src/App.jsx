import { useEffect, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import { laPlaces, frequentMeta, generalPrefsMeta, avoidMeta, alertColors, defaultOrigin } from './data';
import { BackChevron, ForwardChevron, PinIcon, SearchIcon, InfoIcon, DestPinIcon, WarningIcon, TurnIcon, Toggle } from './icons';
import MapView from './MapView';
import { fetchRouteAlternatives, classifyRoutes, buildCumulativeDistances, pointAtFraction, currentStepText, OsrmUnavailableError } from './osrm';
import './App.css';

const initialState = {
  screen: 'signup',
  signupName: '', signupPhone: '',
  user: null,
  prefsSet: false,
  fromQuery: 'Current Location', toQuery: '',
  activeField: null,
  destLabel: '', destCoord: null,
  originCoord: defaultOrigin,
  routes: null, routesLoading: false, routesError: null,
  selectedRouteId: null,
  timeSafety: 60,
  prefs: { freeways: false, lefts: true, trucks: false, parking: false, steep: false, busyIntersections: true, schoolZones: false, downtown: false },
  easiestRoute: false,
  prefsMode: 'flow', prefsReturn: 'home', prefsTab: 'general',
  avoided: { spot1: false, spot2: true, spot3: false },
  progress: 0, arrived: false,
  currentAlert: null, shownAlerts: {},
  parentConnected: false, parentName: '', parentContact: '',
  shareLocation: true, notifyEvents: true,
  parentFormOpen: false, parentFormName: '', parentFormContact: '',
};

function initials(name) {
  const src = (name || 'JL').trim();
  return src.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase() || 'JL';
}

export default function App() {
  const [s, setS] = useState(initialState);
  const navTimer = useRef(null);
  const alertTimer = useRef(null);
  const navCumDist = useRef(null);

  const patch = (partial) => setS((prev) => ({ ...prev, ...(typeof partial === 'function' ? partial(prev) : partial) }));

  useEffect(() => () => {
    if (navTimer.current) clearInterval(navTimer.current);
    if (alertTimer.current) clearTimeout(alertTimer.current);
  }, []);

  // Try real browser geolocation for "Current Location"; fall back to the default LA coordinate.
  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => patch({ originCoord: { lat: pos.coords.latitude, lng: pos.coords.longitude } }),
      () => {},
      { timeout: 5000 },
    );
  }, []);

  // Fetch real routes from the local OSRM server whenever we land on Routes with a destination.
  useEffect(() => {
    if (s.screen !== 'routes' || !s.destCoord) return;
    let cancelled = false;
    patch({ routesLoading: true, routesError: null, routes: null, selectedRouteId: null });
    fetchRouteAlternatives(s.originCoord, s.destCoord)
      .then((raw) => {
        if (cancelled) return;
        patch({ routes: classifyRoutes(raw), routesLoading: false });
      })
      .catch((err) => {
        if (cancelled) return;
        const msg = err instanceof OsrmUnavailableError ? err.message : 'Something went wrong fetching routes.';
        patch({ routesError: msg, routesLoading: false });
      });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.screen, s.destCoord]);

  const clearTimers = () => {
    if (navTimer.current) clearInterval(navTimer.current);
    if (alertTimer.current) clearTimeout(alertTimer.current);
  };

  const completeSignup = () => patch((p) => ({ screen: 'home', user: { name: p.signupName, phone: p.signupPhone } }));
  const openProfile = () => patch({ screen: 'profile' });
  const backToHome = () => { clearTimers(); patch({ screen: 'home', activeField: null, toQuery: '' }); };

  const pickPlace = (place) => {
    if (s.activeField === 'from') {
      patch({ fromQuery: place.label, activeField: null, originCoord: { lat: place.lat, lng: place.lng } });
    } else {
      goToPreferencesFlow(place);
    }
  };

  const goToPreferencesFlow = (place) => {
    const destCoord = { lat: place.lat, lng: place.lng };
    patch((p) => p.prefsSet
      ? { screen: 'routes', destLabel: place.label, destCoord, selectedRouteId: null, activeField: null, toQuery: '' }
      : { screen: 'preferences', prefsMode: 'flow', prefsReturn: 'home', prefsTab: 'general', destLabel: place.label, destCoord, selectedRouteId: null, activeField: null, toQuery: '' });
  };

  const openPreferencesEdit = () => patch({ screen: 'preferences', prefsMode: 'edit', prefsReturn: 'profile', prefsTab: 'general' });
  const backFromPreferences = () => patch((p) => ({ screen: p.prefsReturn }));
  const continueToRoutes = () => patch({ screen: 'routes', prefsSet: true });
  const backToPreferences = () => patch({ screen: 'preferences' });
  const selectRoute = (id) => patch({ selectedRouteId: id });

  const startNavigation = () => {
    const route = s.routes?.[s.selectedRouteId];
    if (!route) return;
    navCumDist.current = buildCumulativeDistances(route.coordinates);
    clearTimers();
    patch({ screen: 'navigating', progress: 0, currentAlert: null, shownAlerts: {}, arrived: false });
    navTimer.current = setInterval(() => {
      setS((prevS) => {
        const next = Math.min(100, prevS.progress + 0.9);
        const done = next >= 100;
        if (done && navTimer.current) clearInterval(navTimer.current);
        return { ...prevS, progress: next, arrived: done || prevS.arrived };
      });
    }, 140);
  };

  useEffect(() => {
    if (s.screen !== 'navigating') return;
    const route = s.routes?.[s.selectedRouteId];
    if (!route) return;
    if (s.progress >= 35 && !s.shownAlerts[35]) {
      if (alertTimer.current) clearTimeout(alertTimer.current);
      alertTimer.current = setTimeout(() => patch({ currentAlert: null }), 4500);
      patch((p) => ({ currentAlert: { text: 'Clear roads ahead — no incidents reported on this route', severity: 'info' }, shownAlerts: { ...p.shownAlerts, 35: true } }));
      return;
    }
    if (s.progress >= 99 && s.parentConnected && s.shareLocation && !s.shownAlerts.arrival) {
      if (alertTimer.current) clearTimeout(alertTimer.current);
      alertTimer.current = setTimeout(() => patch({ currentAlert: null }), 4500);
      patch((p) => ({ currentAlert: { text: `${p.parentName} was notified you've arrived`, severity: 'info' }, shownAlerts: { ...p.shownAlerts, arrival: true } }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.progress, s.screen]);

  const endNavigation = () => { clearTimers(); patch({ screen: 'home', selectedRouteId: null, currentAlert: null }); };

  const togglePref = (key) => patch((p) => ({ prefs: { ...p.prefs, [key]: !p.prefs[key] } }));
  const toggleEasiest = () => patch((p) => ({ easiestRoute: !p.easiestRoute }));
  const toggleAvoid = (id) => patch((p) => ({ avoided: { ...p.avoided, [id]: !p.avoided[id] } }));

  const toggleShareLocation = () => patch((p) => ({ shareLocation: !p.shareLocation }));
  const toggleNotify = () => patch((p) => ({ notifyEvents: !p.notifyEvents }));
  const saveParent = () => patch((p) => ({ parentConnected: true, parentName: p.parentFormName || 'Parent', parentContact: p.parentFormContact, parentFormOpen: false }));
  const disconnectParent = () => patch({ parentConnected: false, parentName: '', parentContact: '' });
  const retryRoutes = () => patch({ destCoord: { ...s.destCoord } });

  const route = s.routes?.[s.selectedRouteId] || null;
  const query = (s.activeField === 'from' ? s.fromQuery : s.toQuery) || '';
  const suggestions = laPlaces.filter((p) => p.label.toLowerCase().includes(query.toLowerCase())).slice(0, 5);
  const suggestionsOpen = s.activeField === 'to' && s.toQuery.length > 0 && suggestions.length > 0;

  let markerLatLng = s.originCoord;
  if (s.screen === 'navigating' && route && navCumDist.current) {
    markerLatLng = pointAtFraction(route.coordinates, navCumDist.current, s.progress / 100) || s.originCoord;
  }

  const currentInstruction = s.arrived ? "You've arrived" : (route ? currentStepText(route.steps, s.progress, route.totalDistance) : '');
  const remaining = route ? Math.max(0, route.distance * (1 - s.progress / 100)) : 0;
  const etaRemaining = route ? Math.max(0, Math.round(route.time * (1 - s.progress / 100))) : 0;
  const ac = s.currentAlert ? alertColors[s.currentAlert.severity] : alertColors.info;
  const tsLabel = s.timeSafety < 34 ? 'Leaning speed' : s.timeSafety > 66 ? 'Leaning safety' : 'Balanced';
  const displayInitials = initials((s.user && s.user.name) || s.signupName);

  return (
    <div className="app-shell">
      <div className="phone-frame">
        <div className="phone-screen">

          {s.screen === 'signup' && (
            <div className="screen-pad signup-pad">
              <div>
                <div className="title-lg">Drive with confidence</div>
                <div className="subtext" style={{ marginTop: 6 }}>Built for LA teens — the calmest way to every drive. Tell us a bit about you to get started.</div>
              </div>
              <div className="col-gap-12">
                <div>
                  <div className="field-label">Name</div>
                  <input className="text-input" value={s.signupName} onChange={(e) => patch({ signupName: e.target.value })} placeholder="Jordan Lee" />
                </div>
                <div>
                  <div className="field-label">Phone number</div>
                  <input className="text-input" value={s.signupPhone} onChange={(e) => patch({ signupPhone: e.target.value })} placeholder="(310) 555-0134" />
                </div>
              </div>
              <button className="cta-button" disabled={!s.signupName.trim()} onClick={completeSignup}>Get Started</button>
            </div>
          )}

          {s.screen === 'home' && (
            <div>
              <div className="map-area">
                <MapView
                  center={s.originCoord}
                  zoom={14}
                  interactive={false}
                  markers={[{ position: s.originCoord, color: '#1477E6', size: 20, pulse: true }]}
                />

                <div className="home-overlay">
                  <div className="avatar-row">
                    <div className="avatar" onClick={openProfile}>{displayInitials}</div>
                  </div>
                  <div className="search-card">
                    <div className="search-row bordered">
                      <PinIcon />
                      <input className="search-input" value={s.fromQuery} onChange={(e) => patch({ fromQuery: e.target.value })} onFocus={() => patch({ activeField: 'from' })} placeholder="Current Location" />
                    </div>
                    <div className="search-row">
                      <SearchIcon />
                      <input className="search-input" value={s.toQuery} onChange={(e) => patch({ toQuery: e.target.value, activeField: 'to' })} onFocus={() => patch({ activeField: 'to' })} placeholder="Search a place or address" />
                    </div>
                  </div>
                  {suggestionsOpen && (
                    <div className="suggestions">
                      {suggestions.map((sug) => (
                        <div key={sug.id} className="suggestion-row" onClick={() => pickPlace(sug)}>
                          <div className="suggestion-label">{sug.label}</div>
                          <div className="suggestion-sub">{sug.sub}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="screen-pad" style={{ gap: 18 }}>
                <div className="info-banner">
                  <InfoIcon />
                  <div className="info-banner-text">Routes come from a local OSRM routing server for real driving directions. Safety scores are still a placeholder heuristic — not live collision data.</div>
                </div>
                <div>
                  <div className="section-label">Frequently visited</div>
                  <div className="col-gap-8">
                    {frequentMeta.map((dest) => (
                      <div key={dest.id} className="freq-card" onClick={() => goToPreferencesFlow(dest)}>
                        <div className="freq-icon"><DestPinIcon /></div>
                        <div style={{ flex: 1 }}>
                          <div className="freq-label">{dest.label}</div>
                          <div className="freq-sub">{dest.sub}</div>
                        </div>
                        <ForwardChevron />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {s.screen === 'preferences' && (
            <div className="screen-pad header-pad">
              <div className="header-row">
                <div className="back-btn" onClick={backFromPreferences}><BackChevron /></div>
                <div>
                  <div className="title-md">Driving Preferences</div>
                  {s.prefsMode === 'flow' && <div className="subtext-sm">Before we route you to {s.destLabel}</div>}
                </div>
              </div>

              <div className="segmented">
                <div className={`segment ${s.prefsTab === 'general' ? 'active' : ''}`} onClick={() => patch({ prefsTab: 'general' })}>General</div>
                <div className={`segment ${s.prefsTab === 'map' ? 'active' : ''}`} onClick={() => patch({ prefsTab: 'map' })}>Map Areas</div>
              </div>

              {s.prefsTab === 'general' && (
                <div className="col-gap-14">
                  <div className="toggle-card">
                    <div>
                      <div className="freq-label">Easiest route</div>
                      <div className="freq-sub">Fewer turns and major intersections</div>
                    </div>
                    <Toggle on={s.easiestRoute} onClick={toggleEasiest} />
                  </div>
                  <div className="section-label" style={{ marginTop: 2 }}>Avoid when possible</div>
                  <div className="pref-list">
                    {generalPrefsMeta.map((pref) => (
                      <div key={pref.key} className="pref-row">
                        <span className="pref-label">{pref.label}</span>
                        <Toggle on={s.prefs[pref.key]} onClick={() => togglePref(pref.key)} />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {s.prefsTab === 'map' && (
                <div className="col-gap-14">
                  <div className="subtext">Tap a spot on the map to avoid it on every route.</div>
                  <div className="avoid-map">
                    <MapView
                      center={{ lat: 34.03, lng: -118.35 }}
                      zoom={10}
                      interactive
                      fitTo={avoidMeta}
                      markers={avoidMeta.map((spot) => ({
                        key: spot.id,
                        position: spot,
                        color: s.avoided[spot.id] ? '#F2994A' : '#5C7683',
                        size: 18,
                        onClick: () => toggleAvoid(spot.id),
                      }))}
                    />
                  </div>
                  <div className="col-gap-8">
                    {avoidMeta.map((spot) => {
                      const on = s.avoided[spot.id];
                      return (
                        <div key={spot.id} className="avoid-row">
                          <div className="avoid-row-left">
                            <div className="avoid-dot" style={{ background: on ? '#F2994A' : '#5C7683' }} />
                            <span className="pref-label">{spot.label}</span>
                          </div>
                          <span className="avoid-status" style={{ color: on ? '#F2994A' : '#5C7683' }}>{on ? 'Avoided' : 'Allowed'}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {s.prefsMode === 'flow' && (
                <button className="cta-button" style={{ marginTop: 4 }} onClick={continueToRoutes}>Continue to Routes</button>
              )}
            </div>
          )}

          {s.screen === 'routes' && (
            <div className="screen-pad header-pad">
              <div className="header-row">
                <div className="back-btn" onClick={backToPreferences}><BackChevron /></div>
                <div>
                  <div className="subtext-sm">3 routes to</div>
                  <div className="title-sm">{s.destLabel}</div>
                </div>
              </div>

              <div className="route-map">
                {s.routesLoading && (
                  <div className="map-status"><span>Fetching real routes from local OSRM…</span></div>
                )}
                {s.routesError && (
                  <div className="map-status map-status-error">
                    <span>{s.routesError}</span>
                    <button className="retry-button" onClick={retryRoutes}>Retry</button>
                  </div>
                )}
                {route && (
                  <MapView
                    center={s.originCoord}
                    zoom={12}
                    interactive
                    fitTo={route.coordinates.map(([lng, lat]) => ({ lat, lng }))}
                    polyline={{ positions: route.coordinates.map(([lng, lat]) => ({ lat, lng })), color: route.color, weight: 5 }}
                    markers={[
                      { key: 'origin', position: s.originCoord, color: '#1477E6', size: 14 },
                      { key: 'dest', position: s.destCoord, color: route.color, size: 14 },
                    ]}
                  />
                )}
                {!route && !s.routesLoading && !s.routesError && s.destCoord && (
                  <MapView center={s.originCoord} zoom={11} interactive={false} fitTo={[s.originCoord, s.destCoord]} markers={[
                    { key: 'origin', position: s.originCoord, color: '#1477E6', size: 14 },
                    { key: 'dest', position: s.destCoord, color: '#F2994A', size: 14 },
                  ]} />
                )}
              </div>

              <div className="slider-card">
                <div className="slider-labels">
                  <span>Faster</span><span>{tsLabel}</span><span>Safer</span>
                </div>
                <input type="range" min="0" max="100" value={s.timeSafety} onChange={(e) => patch({ timeSafety: Number(e.target.value) })} className="slider" />
              </div>

              <div className="col-gap-10">
                {s.routes && ['safest', 'balanced', 'fastest'].map((id) => {
                  const r = s.routes[id];
                  const selected = s.selectedRouteId === id;
                  return (
                    <div
                      key={id}
                      className="route-card"
                      style={{ borderColor: selected ? r.color : '#EAD9C6', boxShadow: selected ? '0 4px 12px rgba(0,0,0,0.06)' : 'none' }}
                      onClick={() => selectRoute(id)}
                    >
                      <div className="route-card-top">
                        <div className="route-card-name">
                          <div className="route-dot" style={{ background: r.color }} />
                          <span>{r.name}</span>
                        </div>
                        <span className="route-time">{r.time} min</span>
                      </div>
                      <div className="route-card-bottom">
                        <span className="route-note">{r.distance} mi · {r.note}</span>
                        <span className="route-score" style={{ color: r.scoreColor }}>SAFETY {r.score}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <button className="cta-button" disabled={!s.selectedRouteId} onClick={startNavigation}>Start Navigation</button>
            </div>
          )}

          {s.screen === 'navigating' && (
            <div className="nav-screen">
              <div className="nav-overlay">
                {s.parentConnected && s.shareLocation && (
                  <div className="sharing-pill">Sharing trip with {s.parentName}</div>
                )}
                {s.currentAlert && (
                  <div className="alert-banner" style={{ background: ac.bg, borderColor: ac.border }}>
                    <WarningIcon color={ac.icon} />
                    <div className="alert-text">{s.currentAlert.text}</div>
                  </div>
                )}
              </div>

              <div className="nav-map">
                {route && (
                  <MapView
                    center={markerLatLng}
                    zoom={16}
                    interactive={false}
                    follow={markerLatLng}
                    followZoom={16}
                    polyline={{ positions: route.coordinates.map(([lng, lat]) => ({ lat, lng })), color: route.color, weight: 6 }}
                    markers={[{ key: 'me', position: markerLatLng, color: '#1477E6', size: 20, pulse: true }]}
                  />
                )}
              </div>

              <div className="nav-card">
                <div className="nav-instruction-row">
                  <div className="nav-turn-icon"><TurnIcon /></div>
                  <div className="nav-instruction-text">{currentInstruction}</div>
                </div>
                <div className="nav-eta-row">
                  <div>
                    <div className="nav-eta-min">{etaRemaining} min</div>
                    <div className="nav-eta-dist">{remaining.toFixed(1)} mi remaining</div>
                  </div>
                  <button className="end-button" onClick={endNavigation}>{s.arrived ? 'Done' : 'End'}</button>
                </div>
              </div>
            </div>
          )}

          {s.screen === 'profile' && (
            <div className="screen-pad header-pad" style={{ gap: 18 }}>
              <div className="header-row">
                <div className="back-btn" onClick={backToHome}><BackChevron /></div>
                <div className="title-md">Profile</div>
              </div>

              <div className="profile-row">
                <div className="avatar avatar-lg">{displayInitials}</div>
                <div>
                  <div className="profile-name">{(s.user && s.user.name) || s.signupName || 'Jordan Lee'}</div>
                  <div className="profile-phone">{(s.user && s.user.phone) || s.signupPhone || '—'}</div>
                </div>
              </div>

              <div>
                <div className="section-label">Parent / Guardian</div>
                {s.parentConnected ? (
                  <div className="parent-card">
                    <div className="freq-label">Connected with {s.parentName}</div>
                    <div className="parent-toggle-row">
                      <span className="parent-toggle-label">Share live location during trips</span>
                      <Toggle on={s.shareLocation} onClick={toggleShareLocation} />
                    </div>
                    <div className="parent-toggle-row">
                      <span className="parent-toggle-label">Notify on arrival &amp; route changes</span>
                      <Toggle on={s.notifyEvents} onClick={toggleNotify} />
                    </div>
                    <div className="disconnect-link" onClick={disconnectParent}>Disconnect</div>
                  </div>
                ) : (
                  <div className="parent-card">
                    <div className="subtext">Link a parent or guardian so they can see you're driving safe.</div>
                    {s.parentFormOpen ? (
                      <>
                        <input className="text-input" value={s.parentFormName} onChange={(e) => patch({ parentFormName: e.target.value })} placeholder="Parent name" />
                        <input className="text-input" value={s.parentFormContact} onChange={(e) => patch({ parentFormContact: e.target.value })} placeholder="Phone or email" />
                        <button className="invite-button" onClick={saveParent}>Send Invite</button>
                      </>
                    ) : (
                      <button className="connect-button" onClick={() => patch({ parentFormOpen: true })}>Connect a parent</button>
                    )}
                  </div>
                )}
              </div>

              <div className="prefs-link-row" onClick={openPreferencesEdit}>
                <span className="freq-label">Driving Preferences</span>
                <ForwardChevron />
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
