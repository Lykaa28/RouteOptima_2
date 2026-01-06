// usePostHog Composable - For Vue Composition API
import { inject } from 'vue'

export function usePostHog() {
  const posthog = inject('posthog')

  /**
   * Identify a user with PostHog
   * @param {string|number} userId - Unique user identifier
   * @param {object} traits - User properties
   */
  const identify = (userId, traits = {}) => {
    if (!posthog?.__loaded) return

    posthog.identify(userId.toString(), {
      ...traits,
      timestamp: new Date().toISOString()
    })
  }

  /**
   * Track a custom event
   * @param {string} eventName - Name of the event
   * @param {object} properties - Event properties
   */
  const track = (eventName, properties = {}) => {
    if (!posthog?.__loaded) return

    posthog.capture(eventName, {
      ...properties,
      timestamp: new Date().toISOString()
    })
  }

  /**
   * Reset the current user (e.g., on logout)
   */
  const reset = () => {
    if (!posthog?.__loaded) return

    posthog.reset()
  }

  /**
   * Set properties for the current user
   * @param {object} properties - Properties to set
   */
  const setUserProperties = (properties = {}) => {
    if (!posthog?.__loaded) return

    posthog.people.set(properties)
  }

  /**
   * Track a page view
   * @param {object} route - Vue Router route object
   */
  const capturePageView = (route) => {
    if (!posthog?.__loaded) return

    posthog.capture('$pageview', {
      $current_url: window.location.href,
      route_name: route.name,
      route_path: route.path,
      route_params: route.params
    })
  }

  /**
   * Create a feature flag check
   * @param {string} flag - Feature flag key
   * @returns {boolean} Whether the flag is enabled
   */
  const isFeatureEnabled = (flag) => {
    if (!posthog?.__loaded) return false

    return posthog.isFeatureEnabled(flag)
  }

  /**
   * Get feature flag variant
   * @param {string} flag - Feature flag key
   * @returns {string|boolean} The variant value
   */
  const getFeatureFlag = (flag) => {
    if (!posthog?.__loaded) return false

    return posthog.getFeatureFlag(flag)
  }

  return {
    posthog,
    identify,
    track,
    reset,
    setUserProperties,
    capturePageView,
    isFeatureEnabled,
    getFeatureFlag
  }
}
