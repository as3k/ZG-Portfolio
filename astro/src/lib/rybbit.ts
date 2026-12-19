/**
 * Rybbit tracking helpers. Analytics is optional and must never affect product behavior.
 * Works in the browser (reads window.rybbit) and safely no-ops during SSR.
 */
type Props = Record<string, unknown>;

declare global {
  interface Window {
    rybbit?: { event?: (name: string, props: Props) => void };
  }
}

export function track(eventName: string, properties: Props = {}): void {
  if (typeof window === 'undefined' || !window.rybbit?.event) return;

  const safeProperties = Object.fromEntries(
    Object.entries(properties)
      .filter(([, value]) => value !== null && value !== undefined)
      .map(([key, value]) => [key, typeof value === 'boolean' ? String(value) : value]),
  );

  try {
    window.rybbit.event(eventName, safeProperties);
  } catch {
    // Analytics failures must never interrupt the user flow.
  }
}

export function trackContactFormSubmit(type: string, status: string, errorType: string | null = null) {
  track('contact_form_submit', {
    status,
    form_type: type,
    form_location: type === 'consulting' ? 'consulting_page' : 'lets_talk_page',
    error_type: errorType,
  });
}

export function trackLetsTalkCTA(location: string) { track('cta_lets_talk_click', { location }); }
export function trackGetInTouchCTA(location: string) { track('cta_get_in_touch', { location }); }
export function trackResumeDownload(location: string, format = 'pdf') { track('resume_download_click', { location, format }); }
export function trackProjectCardClick(projectSlug: string, location: string, options: Props = {}) {
  track('project_card_click', { project_slug: projectSlug, location, ...options });
}
export function trackProjectCardHover(projectSlug: string, location: string) { track('project_card_hover', { project_slug: projectSlug, location }); }
export function trackExternalLinkClick(destination: string, location: string) { track('external_link_click', { destination, location }); }
export function trackNavigationClick(destination: string, navType = 'desktop') { track('nav_click', { destination, nav_type: navType }); }
export function trackFooterNavClick(destination: string) { track('footer_nav_click', { destination }); }
export function trackProjectNavigation(direction: string, fromProject: string, toProject: string) {
  track('project_navigation_click', { direction, from_project: fromProject, to_project: toProject });
}
export function trackBackToProjects(fromProject: string) { track('navigation_back_to_projects', { from_project: fromProject }); }
export function trackMobileMenuToggle(action: string) { track('mobile_menu_toggle', { action }); }
export function trackLogoClick(location = 'header') { track('logo_click', { location }); }
export function trackCTAClick(ctaType: string, location: string) { track(`cta_${ctaType}`, { location }); }
export function trackTimelineScroll(yearReached: string | number) { track('timeline_scroll_interaction', { year_reached: yearReached }); }

export function trackAudioStart({ slug, contentType, provider, chunkIndex, playbackRate }: { slug: string; contentType: string; provider: string; chunkIndex: number; playbackRate: number }) {
  track('audio_started', {
    content_slug: slug,
    content_type: contentType,
    provider,
    chunk_index: chunkIndex,
    playback_rate: playbackRate,
  });
}

export function trackAudioResume({ slug, contentType, provider, chunkIndex, playbackRate }: { slug: string; contentType: string; provider: string; chunkIndex: number; playbackRate: number }) {
  track('audio_resumed', {
    content_slug: slug,
    content_type: contentType,
    provider,
    chunk_index: chunkIndex,
    playback_rate: playbackRate,
  });
}

export function trackAudioChunkError({ slug, contentType, provider, chunkIndex }: { slug: string; contentType: string; provider: string; chunkIndex: number }) {
  track('audio_chunk_error', { content_slug: slug, content_type: contentType, provider, chunk_index: chunkIndex });
}

export function trackAudioComplete({ slug, contentType, provider, chunks, totalDuration }: { slug: string; contentType: string; provider: string; chunks: number; totalDuration: number }) {
  track('audio_completed', {
    content_slug: slug,
    content_type: contentType,
    provider,
    chunk_count: chunks,
    total_duration: totalDuration,
  });
}

/** Listen for clicks on elements with `data-track-*` attributes inside a root, and forward to Rybbit. */
export function bindTrackingEvents(root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>('[data-track-event]').forEach((el) => {
    if (el.dataset.trackBound === '1') return;
    el.dataset.trackBound = '1';
    const eventName = el.dataset.trackEvent;
    if (!eventName) return;
    el.addEventListener('click', () => {
      let props: Props = {};
      try {
        props = el.dataset.trackProps ? JSON.parse(el.dataset.trackProps) : {};
      } catch {
        props = {};
      }
      track(eventName, props);
    });
  });
}
