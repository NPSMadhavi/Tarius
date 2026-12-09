import { useEffect, useState } from 'react'
import Navbar from './components/navbar'
import Hero from './sections/hero'
import About from './sections/about'
import Services from './sections/services'
import Products from './sections/products'
import Contact from './sections/contact'
import Footer from './components/footer'
import AdminPanel from './admin/admin-panel'
import AdminLogin from './admin/login'
import AboutPage from './pages/about'
import ServicesPage from './pages/services'
import ProductsPage from './pages/products'
import ContactPage from './pages/contact'
import TermsAndConditionsPage from './pages/terms-and-conditions'
import PrivacyPolicyPage from './pages/privacy-policy'
import NotFound from './pages/NotFound'
import BannerPopup from './components/banner-popup'
import { loadRecaptchaScript } from './utils/recaptcha'

function isAdminRoute() {
  return (
    window.location.pathname.replace(/\/+$/, '') === '/admin' ||
    window.location.hash === '#admin'
  )
}

function isAboutRoute() {
  return (
    window.location.pathname.replace(/\/+$/, '') === '/about' ||
    window.location.hash === '#about-page'
  )
}

function isServicesRoute() {
  return (
    window.location.pathname.replace(/\/+$/, '') === '/services' ||
    window.location.hash === '#services-page'
  )
}

function isProductsRoute() {
  return (
    window.location.pathname.replace(/\/+$/, '') === '/products' ||
    window.location.hash === '#products-page'
  )
}

function isContactRoute() {
  return (
    window.location.pathname.replace(/\/+$/, '') === '/contact' ||
    window.location.hash === '#contact-page'
  )
}

function isTermsRoute() {
  const path = window.location.pathname.replace(/\/+$/, '')
  return path === '/terms-and-conditions' || path === '/terms'
}

function isPrivacyRoute() {
  const path = window.location.pathname.replace(/\/+$/, '')
  return path === '/privacy-policy' || path === '/privacy'
}

function isNotFoundRoute() {
  const path = window.location.pathname.replace(/\/+$/, '')
  if (path === '' || path === '/') return false
  return (
    !isAdminRoute() &&
    !isAboutRoute() &&
    !isServicesRoute() &&
    !isProductsRoute() &&
    !isContactRoute() &&
    !isTermsRoute() &&
    !isPrivacyRoute()
  )
}

const ADMIN_SESSION_MS = 30 * 60 * 1000 // 30 minutes

function hasValidAdminSession() {
  if (localStorage.getItem('tarius_admin_auth') !== 'true') return false
  const expiresAt = Number(localStorage.getItem('tarius_admin_auth_expires') || 0)
  if (!expiresAt || Date.now() > expiresAt) {
    localStorage.removeItem('tarius_admin_auth')
    localStorage.removeItem('tarius_admin_auth_expires')
    return false
  }
  return true
}

function clearAdminSession() {
  localStorage.removeItem('tarius_admin_auth')
  localStorage.removeItem('tarius_admin_auth_expires')
}

function refreshAdminSession() {
  localStorage.setItem('tarius_admin_auth', 'true')
  localStorage.setItem('tarius_admin_auth_expires', String(Date.now() + ADMIN_SESSION_MS))
}

function App() {
  const [showAdmin, setShowAdmin] = useState(isAdminRoute)
  const [showAbout, setShowAbout] = useState(isAboutRoute)
  const [showServices, setShowServices] = useState(isServicesRoute)
  const [showProducts, setShowProducts] = useState(isProductsRoute)
  const [showContact, setShowContact] = useState(isContactRoute)
  const [showTerms, setShowTerms] = useState(isTermsRoute)
  const [showPrivacy, setShowPrivacy] = useState(isPrivacyRoute)
  const [showNotFound, setShowNotFound] = useState(isNotFoundRoute)
  const [adminAuthenticated, setAdminAuthenticated] = useState(hasValidAdminSession)

  useEffect(() => {
    loadRecaptchaScript()
  }, [])

  useEffect(() => {
    if (!showAdmin || !adminAuthenticated) return
    let active = true
    fetch('/api/admin/session')
      .then((response) => {
        if (!response.ok) throw new Error('Admin session is no longer valid')
      })
      .catch((error) => {
        if (!active) return
        console.error('Admin session validation failed:', error)
        clearAdminSession()
        setAdminAuthenticated(false)
      })
    return () => {
      active = false
    }
  }, [showAdmin, adminAuthenticated])

  useEffect(() => {
    const onRouteChange = () => {
      setShowAdmin(isAdminRoute())
      setShowAbout(isAboutRoute())
      setShowServices(isServicesRoute())
      setShowProducts(isProductsRoute())
      setShowContact(isContactRoute())
      setShowTerms(isTermsRoute())
      setShowPrivacy(isPrivacyRoute())
      setShowNotFound(isNotFoundRoute())
    }
    window.addEventListener('hashchange', onRouteChange)
    window.addEventListener('popstate', onRouteChange)
    return () => {
      window.removeEventListener('hashchange', onRouteChange)
      window.removeEventListener('popstate', onRouteChange)
    }
  }, [])

  useEffect(() => {
    if (!showAdmin || !adminAuthenticated) return
    const onActivity = () => refreshAdminSession()
    const events = ['mousemove', 'keydown', 'click', 'scroll'] as const
    events.forEach((ev) => window.addEventListener(ev, onActivity, { passive: true }))
    const timer = window.setInterval(() => {
      if (!hasValidAdminSession()) {
        setAdminAuthenticated(false)
      }
    }, 15000)
    return () => {
      events.forEach((ev) => window.removeEventListener(ev, onActivity))
      window.clearInterval(timer)
    }
  }, [showAdmin, adminAuthenticated])

  useEffect(() => {
    if (!showAbout && !showServices && !showProducts && !showAdmin) {
      let scrollTarget: string | null = null
      try {
        scrollTarget = sessionStorage.getItem('tarius_scroll_target')
      } catch {
        // ignore
      }
      const hash = window.location.hash
      const targetId = scrollTarget || (hash === '#contact' || hash === '#products' ? hash.slice(1) : null)
      if (targetId) {
        const id = window.setTimeout(() => {
          try {
            if (scrollTarget) sessionStorage.removeItem('tarius_scroll_target')
          } catch {
            // ignore
          }
          document.getElementById(targetId)?.scrollIntoView({ behavior: 'auto', block: 'start' })
        }, 150)
        return () => window.clearTimeout(id)
      }
    }
  }, [showAbout, showServices, showProducts, showAdmin])

  const closeAdmin = () => {
    if (window.location.pathname.replace(/\/+$/, '') === '/admin') {
      window.history.pushState({}, '', '/')
    } else {
      window.location.hash = ''
    }
    setShowAdmin(false)
  }

  if (showAdmin && !adminAuthenticated) {
    return (
      <AdminLogin
        onLoginSuccess={() => {
          refreshAdminSession()
          setAdminAuthenticated(true)
        }}
        onBack={closeAdmin}
      />
    )
  }

  if (showAbout && !showAdmin) {
    return <AboutPage />
  }

  if (showServices && !showAdmin) {
    return <ServicesPage />
  }

  if (showProducts && !showAdmin) {
    return <ProductsPage />
  }

  if (showContact && !showAdmin) {
    return <ContactPage />
  }

  if (showTerms && !showAdmin) {
    return <TermsAndConditionsPage />
  }

  if (showPrivacy && !showAdmin) {
    return <PrivacyPolicyPage />
  }

  if (showNotFound && !showAdmin) {
    return (
      <NotFound
        onBackHome={() => {
          window.history.pushState({}, '', '/')
          setShowNotFound(false)
          window.scrollTo({ top: 0, behavior: 'auto' })
        }}
      />
    )
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main className="tarius-home" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Hero />
        <About />
        <Services />
        <Products />
        <Contact />
      </main>
      <Footer />
      {!showAdmin && <BannerPopup />}
      {showAdmin && adminAuthenticated && (
        <AdminPanel
          onLogout={() => {
            void fetch('/api/admin/logout', { method: 'POST' }).catch((error) => {
              console.error('Failed to end the admin session:', error)
            })
            clearAdminSession()
            setAdminAuthenticated(false)
          }}
        />
      )}
    </div>
  )
}

export default App
