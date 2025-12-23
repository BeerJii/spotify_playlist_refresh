import { useState, useEffect } from 'react'
import './OnboardingModal.css'

export default function OnboardingModal({
  isOpen,
  currentStep,
  onNext,
  onPrev,
  onSkip,
  onComplete
}) {
  const [redirectUri, setRedirectUri] = useState('')
  const [copyStatus, setCopyStatus] = useState('')

  useEffect(() => {
    // Dynamically get the current URL for redirect URI
    const url = window.location.origin + window.location.pathname
    setRedirectUri(url)
  }, [])

  useEffect(() => {
    // Handle Escape key to close modal
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onSkip()
      }
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [isOpen, onSkip])

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(redirectUri)
      setCopyStatus('Copied!')
      setTimeout(() => setCopyStatus(''), 2000)
    } catch (err) {
      setCopyStatus('Failed to copy')
      setTimeout(() => setCopyStatus(''), 2000)
    }
  }

  if (!isOpen) return null

  const steps = [
    {
      title: 'Welcome to Spotify Refresher',
      content: (
        <div className="step-content">
          <p>This app helps you refresh your Spotify mix playlists with new recommendations based on what you already love.</p>
          <p>To get started, you'll need to set up a Spotify Developer app (it's free and takes just a few minutes).</p>
          <div className="feature-list">
            <div className="feature">
              <span>Renew your favorite mixes</span>
            </div>
            <div className="feature">
              <span>Get fresh recommendations</span>
            </div>
            <div className="feature">
              <span>Secure PKCE authentication</span>
            </div>
          </div>
        </div>
      )
    },
    {
      title: 'Create a Spotify Developer App',
      content: (
        <div className="step-content">
          <p>First, you need to register an app with Spotify:</p>
          <ol className="instruction-list">
            <li>Click the button below to open the Spotify Developer Dashboard</li>
            <li>Log in with your Spotify account</li>
            <li>Click "Create app"</li>
            <li>Fill in the app name (e.g., "My Mix Refresher")</li>
            <li>Add a description (can be anything)</li>
            <li>Accept the terms and click "Save"</li>
          </ol>
          <a
            href="https://developer.spotify.com/dashboard"
            target="_blank"
            rel="noopener noreferrer"
            className="external-link"
          >
            Open Spotify Developer Dashboard →
          </a>
        </div>
      )
    },
    {
      title: 'Get Your Client ID',
      content: (
        <div className="step-content">
          <p>After creating your app, you'll see your app's settings page:</p>
          <ol className="instruction-list">
            <li>Look for "Client ID" in the app settings</li>
            <li>Click the "Copy" button next to it</li>
            <li>Keep this handy - you'll need to paste it in the app</li>
          </ol>
          <div className="info-box">
            <strong>Note:</strong> You don't need the Client Secret for this app. We use PKCE authentication which is more secure for browser-based apps.
          </div>
        </div>
      )
    },
    {
      title: 'Configure Redirect URI',
      content: (
        <div className="step-content">
          <p>Finally, you need to tell Spotify where to redirect after authentication:</p>
          <ol className="instruction-list">
            <li>In your Spotify app settings, click "Edit Settings"</li>
            <li>Scroll to "Redirect URIs"</li>
            <li>Copy the URL below and paste it into the Redirect URIs field</li>
            <li>Click "Add"</li>
            <li>Scroll down and click "Save"</li>
          </ol>
          <div className="redirect-uri-box">
            <code>{redirectUri}</code>
            <button onClick={copyToClipboard} className="copy-btn">
              {copyStatus || 'Copy'}
            </button>
          </div>
          <div className="info-box success">
            <strong>Almost done!</strong> After saving the redirect URI in Spotify, you can close this guide and paste your Client ID below to connect.
          </div>
        </div>
      )
    }
  ]

  const currentStepData = steps[currentStep]
  const isLastStep = currentStep === steps.length - 1

  return (
    <div className="onboarding-overlay" onClick={onSkip}>
      <div className="onboarding-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2>{currentStepData.title}</h2>
            <div className="step-indicator">
              Step {currentStep + 1} of {steps.length}
            </div>
          </div>
          <button className="close-btn" onClick={onSkip} aria-label="Close">
            ✕
          </button>
        </div>

        <div className="modal-body">
          {currentStepData.content}
        </div>

        <div className="modal-footer">
          <div className="progress-dots">
            {steps.map((_, index) => (
              <span
                key={index}
                className={`dot ${index === currentStep ? 'active' : ''} ${index < currentStep ? 'completed' : ''}`}
              />
            ))}
          </div>
          <div className="button-group">
            {currentStep > 0 && (
              <button onClick={onPrev} className="secondary">
                Previous
              </button>
            )}
            {!isLastStep ? (
              <button onClick={onNext} className="primary">
                Next
              </button>
            ) : (
              <button onClick={onComplete} className="primary">
                Got it!
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
