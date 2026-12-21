import { Component } from 'react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, message: '' }
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'Terjadi kesalahan yang tidak terduga.',
    }
  }

  componentDidCatch(error) {
    console.error('DOLAN ErrorBoundary:', error)
  }

  handleReload = () => {
    this.setState({ hasError: false, message: '' })
    window.location.reload()
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="error-boundary-screen" role="alert">
          <div className="error-boundary-card">
            <h1>Terjadi kesalahan</h1>
            <p>{this.state.message}</p>
            <p className="error-boundary-hint">
              Tenang, progres yang sudah tersimpan tetap aman. Coba muat ulang aplikasi.
            </p>
            <button type="button" onClick={this.handleReload}>
              Muat ulang aplikasi
            </button>
          </div>
        </main>
      )
    }

    return this.props.children
  }
}
