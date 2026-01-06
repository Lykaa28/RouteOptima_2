import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '../components/LoginView.vue'
import ResetPasswordView from '../components/ResetPasswordView.vue'
import RiderDashboard from '../components/RiderDashboard.vue'
import RiderDashboardView from '../components/RiderDashboardView.vue'
import AdminDashboard from '../components/AdminDashboard.vue'
import AdminDashboardView from '../components/AdminDashboardView.vue'
import RouteFinderView from '../components/RouteFinderView.vue'
import DeliveryHistoryView from '../components/DeliveryHistoryView.vue'
import RiderManagementView from '../components/RiderManagementView.vue'
import ProfileView from '../components/ProfileView.vue'
import { posthog } from '../plugins/posthog'

const routes = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'Login',
    component: LoginView,
    meta: { requiresAuth: false }
  },
  {
    path: '/reset-password',
    name: 'ResetPassword',
    component: ResetPasswordView,
    meta: { requiresAuth: false }
  },
  {
    path: '/rider',
    name: 'RiderDashboard',
    component: RiderDashboard,
    meta: { requiresAuth: true, role: 'rider' },
    redirect: '/rider/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'RiderDashboardHome',
        component: RiderDashboardView
      },
      {
        path: 'route',
        name: 'RouteFinder',
        component: RouteFinderView
      },
      {
        path: 'history',
        name: 'DeliveryHistory',
        component: DeliveryHistoryView
      },
      {
        path: 'profile',
        name: 'RiderProfile',
        component: ProfileView
      }
    ]
  },
  {
    path: '/admin',
    component: AdminDashboard,
    meta: { requiresAuth: true, role: 'admin' },
    redirect: '/admin/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'AdminDashboardHome',
        component: AdminDashboardView
      },
      {
        path: 'riders',
        name: 'RiderManagement',
        component: RiderManagementView
      },
      {
        path: 'deliveries',
        name: 'DeliveryMonitoring',
        component: DeliveryHistoryView
      },
      {
        path: 'profile',
        name: 'AdminProfile',
        component: ProfileView
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// Navigation guard for authentication
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  const user = JSON.parse(localStorage.getItem('user') || '{}')

  if (to.meta.requiresAuth && !token) {
    next('/login')
  } else if (to.meta.role && user.role !== to.meta.role) {
    next('/login')
  } else {
    next()
  }
})

// PostHog page view tracking
router.afterEach((to, from) => {
  if (posthog?.__loaded) {
    // Track page view with route metadata
    posthog.capture('$pageview', {
      $current_url: window.location.href,
      route_name: to.name,
      route_path: to.path,
      route_params: to.params,
      route_meta: to.meta,
      from_route: from.name,
      from_path: from.path
    })
  }
})

export default router