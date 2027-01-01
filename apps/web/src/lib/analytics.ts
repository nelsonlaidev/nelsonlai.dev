// Install the filter before the deferred tracker can send its first pageview.
export const analyticsFilter = `
  {
    const excluded = /^(account|admin|unsubscribe|emails|api|og|health)$/i
    const isPrivate = path => decodeURIComponent(path).split('/').some(segment => excluded.test(segment))
    let lastPage

    window.umamiBeforeSend = function (type, payload) {
      try {
        const { pathname } = new URL(payload.url, location.origin)
        if (isPrivate(pathname) || isPrivate(location.pathname)) {
          lastPage = undefined
          return null
        }

        let referrer = ''
        if (payload.referrer) {
          const source = new URL(payload.referrer, location.origin)
          if (source.origin !== location.origin) referrer = source.origin
          else if (!isPrivate(source.pathname)) referrer = source.pathname
        }

        // Rapid redirects can queue multiple pageviews for the same final URL.
        if (type === 'event' && !payload.name) {
          if (window.history.state?.projectPreview) return null
          if (lastPage === pathname) return null
          lastPage = pathname
        }
        return { ...payload, url: pathname, referrer }
      } catch {
        return null
      }
    }
  }
`
