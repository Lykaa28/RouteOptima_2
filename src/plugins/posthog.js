// PostHog Analytics Plugin for Vue
import posthog from 'posthog-js'

export default {
  install(app) {
    const apiKey = import.meta.env.VITE_POSTHOG_API_KEY
    const apiHost = import.meta.env.VITE_POSTHOG_HOST || 'https://us.i.posthog.com'

    if (!apiKey) {
      console.warn('PostHog API key not found. Analytics will be disabled.')
      return
    }

    // Initialize PostHog
    posthog.init(apiKey, {
      api_host: apiHost,
      person_profiles: 'identified_only',
      capture_pageview: false, // We'll handle this manually in the router
      capture_pageleave: true,
      autocapture: {
        dom_event_allowlist: ['click', 'submit', 'change'], // Only capture specific events
        element_allowlist: ['button', 'a', 'form', 'input', 'select', 'textarea']
      },
      session_recording: {
        recordCrossOriginIframes: false
      },
      loaded: (posthog) => {
        if (import.meta.env.DEV) {
          console.log('PostHog initialized successfully')
        }
      }
    })

    // Add PostHog to global properties
    app.config.globalProperties.$posthog = posthog

    // Provide PostHog instance for composition API
    app.provide('posthog', posthog)
  }
}

// Export utility functions
export const identifyUser = (userId, traits = {}) => {
  if (!posthog.__loaded) return

  posthog.identify(userId, {
    ...traits,
    timestamp: new Date().toISOString()
  })
}

export const trackEvent = (eventName, properties = {}) => {
  if (!posthog.__loaded) return

  posthog.capture(eventName, {
    ...properties,
    timestamp: new Date().toISOString()
  })
}

export const resetUser = () => {
  if (!posthog.__loaded) return

  posthog.reset()
}

export const setUserProperties = (properties = {}) => {
  if (!posthog.__loaded) return

  posthog.people.set(properties)
}

export const capturePageView = (route) => {
  if (!posthog.__loaded) return

  posthog.capture('$pageview', {
    $current_url: window.location.href,
    route_name: route.name,
    route_path: route.path,
    route_params: route.params
  })
}

export { posthog }
