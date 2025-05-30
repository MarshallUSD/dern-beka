// Enhanced Main JavaScript for Dern-Support

// Theme Management
class ThemeManager {
  constructor() {
    this.theme = localStorage.getItem("theme") || "light"
    this.init()
  }

  init() {
    this.applyTheme()
    this.setupToggle()
  }

  applyTheme() {
    document.documentElement.setAttribute("data-theme", this.theme)
    const toggle = document.querySelector(".theme-toggle")
    if (toggle) {
      toggle.classList.toggle("dark", this.theme === "dark")
    }
  }

  toggle() {
    this.theme = this.theme === "light" ? "dark" : "light"
    localStorage.setItem("theme", this.theme)
    this.applyTheme()
  }

  setupToggle() {
    const toggle = document.querySelector(".theme-toggle")
    if (toggle) {
      toggle.addEventListener("click", () => this.toggle())
    }
  }
}

// Notification System
class NotificationManager {
  constructor() {
    this.container = this.createContainer()
    this.notifications = []
  }

  createContainer() {
    let container = document.querySelector(".notification-container")
    if (!container) {
      container = document.createElement("div")
      container.className = "notification-container"
      document.body.appendChild(container)
    }
    return container
  }

  show(message, type = "info", duration = 5000) {
    const notification = document.createElement("div")
    notification.className = `notification ${type}`
    notification.innerHTML = `
      <div class="notification-content">
        <strong>${this.getIcon(type)}</strong>
        <span>${message}</span>
      </div>
      <button class="notification-close" onclick="this.parentElement.remove()">×</button>
    `

    this.container.appendChild(notification)
    this.notifications.push(notification)

    // Auto remove
    setTimeout(() => {
      if (notification.parentElement) {
        notification.style.animation = "slideOutNotification 0.3s ease-in forwards"
        setTimeout(() => notification.remove(), 300)
      }
    }, duration)

    return notification
  }

  getIcon(type) {
    const icons = {
      success: "✅",
      error: "❌",
      warning: "⚠️",
      info: "ℹ️",
    }
    return icons[type] || icons.info
  }
}

// Loading Manager
class LoadingManager {
  static show(element) {
    if (element) {
      element.classList.add("loading")
      element.disabled = true
    }
  }

  static hide(element) {
    if (element) {
      element.classList.remove("loading")
      element.disabled = false
    }
  }

  static showSkeleton(container, count = 3) {
    const skeletons = Array.from(
      { length: count },
      () => `
      <div class="skeleton skeleton-text"></div>
    `,
    ).join("")

    if (container) {
      container.innerHTML = skeletons
    }
  }
}

// Scroll Reveal Animation
class ScrollReveal {
  constructor() {
    this.elements = document.querySelectorAll(".scroll-reveal")
    this.observer = new IntersectionObserver(this.handleIntersection.bind(this), {
      threshold: 0.1,
      rootMargin: "0px 0px -50px 0px",
    })
    this.init()
  }

  init() {
    this.elements.forEach((el) => this.observer.observe(el))
  }

  handleIntersection(entries) {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("revealed")
        this.observer.unobserve(entry.target)
      }
    })
  }
}

// Mobile Navigation
class MobileNavigation {
  constructor() {
    this.toggle = document.querySelector(".mobile-menu-toggle")
    this.nav = document.querySelector(".nav-links")
    this.overlay = document.querySelector(".mobile-nav-overlay")
    this.drawer = document.querySelector(".mobile-drawer")
    this.init()
  }

  init() {
    if (this.toggle) {
      this.toggle.addEventListener("click", () => this.toggleMenu())
    }

    if (this.overlay) {
      this.overlay.addEventListener("click", () => this.closeMenu())
    }

    // Close on escape key
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") this.closeMenu()
    })
  }

  toggleMenu() {
    const isOpen = this.nav?.classList.contains("active") || this.drawer?.classList.contains("active")

    if (isOpen) {
      this.closeMenu()
    } else {
      this.openMenu()
    }
  }

  openMenu() {
    this.nav?.classList.add("active")
    this.drawer?.classList.add("active")
    this.overlay?.classList.add("active")
    this.toggle?.classList.add("active")
    document.body.style.overflow = "hidden"
  }

  closeMenu() {
    this.nav?.classList.remove("active")
    this.drawer?.classList.remove("active")
    this.overlay?.classList.remove("active")
    this.toggle?.classList.remove("active")
    document.body.style.overflow = ""
  }
}

// Form Enhancements
class FormEnhancer {
  constructor() {
    this.forms = document.querySelectorAll("form")
    this.init()
  }

  init() {
    this.forms.forEach((form) => {
      this.enhanceForm(form)
    })
  }

  enhanceForm(form) {
    // Add ripple effect to buttons
    const buttons = form.querySelectorAll(".btn")
    buttons.forEach((btn) => {
      btn.classList.add("ripple")
    })

    // Add floating labels
    const inputs = form.querySelectorAll("input, textarea")
    inputs.forEach((input) => {
      if (input.type !== "checkbox" && input.type !== "radio") {
        this.addFloatingLabel(input)
      }
    })

    // Form validation feedback
    form.addEventListener("submit", (e) => {
      this.handleSubmit(e, form)
    })
  }

  addFloatingLabel(input) {
    const group = input.closest(".form-group")
    if (group && !group.classList.contains("form-group-animated")) {
      group.classList.add("form-group-animated")
      input.placeholder = " " // Required for CSS selector
    }
  }

  handleSubmit(e, form) {
    const submitBtn = form.querySelector('button[type="submit"]')
    if (submitBtn) {
      LoadingManager.show(submitBtn)

      // Re-enable after 3 seconds (adjust based on your needs)
      setTimeout(() => {
        LoadingManager.hide(submitBtn)
      }, 3000)
    }
  }
}

// Progress Bar Animation
class ProgressBar {
  constructor(element, targetValue, duration = 1000) {
    this.element = element
    this.targetValue = targetValue
    this.duration = duration
    this.currentValue = 0
  }

  animate() {
    const startTime = performance.now()
    const animate = (currentTime) => {
      const elapsed = currentTime - startTime
      const progress = Math.min(elapsed / this.duration, 1)

      this.currentValue = this.targetValue * progress
      this.element.style.width = `${this.currentValue}%`

      if (progress < 1) {
        requestAnimationFrame(animate)
      }
    }

    requestAnimationFrame(animate)
  }
}

// Card Animations
class CardAnimator {
  constructor() {
    this.cards = document.querySelectorAll(".card")
    this.init()
  }

  init() {
    this.cards.forEach((card, index) => {
      card.classList.add("card-animated")
      card.style.animationDelay = `${index * 0.1}s`
    })
  }
}

// Tooltip Manager
class TooltipManager {
  constructor() {
    this.tooltips = document.querySelectorAll("[data-tooltip]")
    this.init()
  }

  init() {
    this.tooltips.forEach((element) => {
      element.classList.add("tooltip")
    })
  }
}

// Initialize everything when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  // Initialize managers
  window.themeManager = new ThemeManager()
  window.notificationManager = new NotificationManager()
  window.mobileNav = new MobileNavigation()
  window.formEnhancer = new FormEnhancer()
  window.scrollReveal = new ScrollReveal()
  window.cardAnimator = new CardAnimator()
  window.tooltipManager = new TooltipManager()

  // Add stagger animation to grid containers
  const gridContainers = document.querySelectorAll(".stats-cards, .service-grid, .dashboard-grid")
  gridContainers.forEach((container) => {
    container.classList.add("stagger-animation")
  })

  // Initialize progress bars
  const progressBars = document.querySelectorAll(".progress-fill")
  progressBars.forEach((bar) => {
    const targetValue = Number.parseInt(bar.dataset.value) || 0
    const progressBar = new ProgressBar(bar, targetValue)

    // Animate when in view
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          progressBar.animate()
          observer.unobserve(entry.target)
        }
      })
    })

    observer.observe(bar)
  })

  // Add interactive classes to clickable elements
  const interactiveElements = document.querySelectorAll(".card, .btn, .stat-card")
  interactiveElements.forEach((el) => {
    el.classList.add("interactive")
  })

  // Add hover effects
  const hoverElements = document.querySelectorAll(".service-card, .stat-card")
  hoverElements.forEach((el) => {
    el.classList.add("hover-lift")
  })
})

// Utility functions
window.showNotification = (message, type = "info") => {
  if (window.notificationManager) {
    window.notificationManager.show(message, type)
  }
}

window.toggleTheme = () => {
  if (window.themeManager) {
    window.themeManager.toggle()
  }
}

// Export for use in other scripts
window.DernSupport = {
  ThemeManager,
  NotificationManager,
  LoadingManager,
  ScrollReveal,
  MobileNavigation,
  FormEnhancer,
  ProgressBar,
  CardAnimator,
  TooltipManager,
}
